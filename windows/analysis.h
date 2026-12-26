#pragma once
#include "everything.h"
#include "reports.h"
#include "cache.h"
#include <algorithm>
#include <array>
#include <sstream>
#include <bcrypt.h>
#pragma comment(lib, "bcrypt.lib")

namespace scan {
using Bytes = unsigned long long;
struct Item {
    Path name;
    Bytes size;
    unsigned group = 0;
    bool locked = false, old = false, large = false, folder = false, picked = false;
    unsigned kind = 0;
};

struct StorageEntry {
    Path name;
    Bytes size;
    LONGLONG allocated;
    DWORD modified;
    int suggestion;
};
struct Review {
    std::vector<StorageEntry> storage;
    bool indexed=false, fallback=false;
    std::vector<Item> items;
    std::map<unsigned, size_t> remaining;
    unsigned skipped = 0, errors = 0;
    Bytes scanned = 0, read = 0, ms = 0, reused = 0;
    bool toggle(size_t i) {
        if (i >= items.size()) return false;
        auto& item = items[i];
        if (item.locked || (item.group && !item.picked && remaining.at(item.group) <= 1)) return false;
        if (item.group) {
            auto& count = remaining.at(item.group);
            if (item.picked) ++count; else --count;
        }
        item.picked = !item.picked;
        return true;
    }
    Bytes selected() const {
        Bytes sum = 0;
        for (const auto& i : items) if (i.picked) sum += i.size;
        return sum;
    }
    Path csv() const {
        const auto text=reports::csv(*this);
        return Path(text.begin(),text.end());
    }
};

inline FILETIME threshold(SYSTEMTIME now, unsigned months) {
    const unsigned total = now.wYear*12u + now.wMonth - 1u - months;
    now.wYear = static_cast<WORD>(total/12);
    now.wMonth = static_cast<WORD>(total%12+1);
    FILETIME result{};
    while (now.wDay && !SystemTimeToFileTime(&now, &result)) --now.wDay;
    return result;
}

// Hold a verified parent chain for adjacent siblings during fingerprinting.
// No handle permits delete sharing. Recheck attributes before each sibling,
// and always open and validate the file itself, even for a cache hit.
struct ReadDirectory {
    Parents parents;
    Path pinned;
    bool prepare(const Path& path) {
        const auto end=path.find_last_of(L'\\');
        if(end==Path::npos)return false;
        const auto folder=path.substr(0,end+1);
        if(folder==pinned){
            for(const auto& dir:parents.handles){
                BY_HANDLE_FILE_INFORMATION info{};
                if(!GetFileInformationByHandle(dir.get(),&info) ||
                   (info.dwFileAttributes & unsafe) || !(info.dwFileAttributes & FILE_ATTRIBUTE_DIRECTORY))
                    return false;
            }
            return true;
        }
        pinned.clear();
        parents.handles.clear();
        if(!parents.pin(folder))return false;
        pinned=folder;
        return true;
    }
};

struct Reader {
    Parents parents;
    Handle file;
    const Record& expected;
    bool valid() const {
        BY_HANDLE_FILE_INFORMATION info{};
        return file && GetFileInformationByHandle(file.get(), &info) &&
            !(info.dwFileAttributes & (unsafe | FILE_ATTRIBUTE_DIRECTORY | FILE_ATTRIBUTE_ENCRYPTED)) &&
            info.nNumberOfLinks == 1 && info.dwVolumeSerialNumber == expected.volume &&
            info.nFileIndexHigh == expected.high && info.nFileIndexLow == expected.low &&
            (static_cast<Bytes>(info.nFileSizeHigh)<<32 | info.nFileSizeLow) == expected.size &&
            CompareFileTime(&info.ftLastWriteTime, &expected.modified) == 0;
    }
    Reader(const Path& path, const Record& record, ReadDirectory* batch=nullptr) : expected(record) {
        if (batch) {
            if(!batch->prepare(path))return;
            parents=batch->parents;
        } else if (!parents.pin(path)) return;
        file = hold(CreateFileW(path.c_str(), GENERIC_READ, FILE_SHARE_READ, nullptr, OPEN_EXISTING,
            FILE_FLAG_OPEN_REPARSE_POINT | FILE_FLAG_OPEN_NO_RECALL | FILE_FLAG_SEQUENTIAL_SCAN, nullptr));
        if (!valid() || !canonical(file.get(), path)) file.reset();
    }
    bool block(BYTE* data, DWORD count, Review& review, Control& control) const {
        DWORD got = 0;
        if (!file || !ReadFile(file.get(), data, count, &got, nullptr)) return false;
        review.read += got;
        control.bytes=review.read;
        return got == count;
    }
};

using Digest = std::array<BYTE,32>;
inline bool fingerprint(Reader& reader, Bytes length, Digest& digest, Control& control, Review& review) {
    BCRYPT_ALG_HANDLE algorithm{};
    BCRYPT_HASH_HANDLE hash{};
    if (!reader.file || BCryptOpenAlgorithmProvider(&algorithm, BCRYPT_SHA256_ALGORITHM, nullptr, 0) < 0)
        return false;
    bool ok = BCryptCreateHash(algorithm, &hash, nullptr, 0, nullptr, 0, 0) >= 0;
    std::vector<BYTE> buffer(static_cast<size_t>(std::min<Bytes>(65536,length)));
    while (ok && length && !control.stop()) {
        const DWORD n = static_cast<DWORD>(std::min<Bytes>(length, buffer.size()));
        ok = reader.block(buffer.data(), n, review, control) && BCryptHashData(hash, buffer.data(), n, 0) >= 0;
        length -= n;
    }
    ok = ok && !length && reader.valid() && BCryptFinishHash(hash, digest.data(), 32, 0) >= 0;
    if (hash) BCryptDestroyHash(hash);
    BCryptCloseAlgorithmProvider(algorithm, 0);
    return ok;
}

inline bool cachedFingerprint(Reader& reader, Bytes length, Digest& digest, Control& control, Review& review,
                              portable::Cache* cache) {
    FILE_BASIC_INFO before{};
    if(!cache || !cache->enabled || !reader.file ||
       !GetFileInformationByHandleEx(reader.file.get(),FileBasicInfo,&before,sizeof(before)) ||
       !before.ChangeTime.QuadPart)
        return fingerprint(reader,length,digest,control,review);
    const auto& r=reader.expected;
    const portable::Key key{r.volume,r.high,r.low,r.size,static_cast<Bytes>(before.CreationTime.QuadPart),
        static_cast<Bytes>(before.LastWriteTime.QuadPart),static_cast<Bytes>(before.ChangeTime.QuadPart),length};
    const auto match=cache->entries.find(key);
    if(match!=cache->entries.end()){
        if(!reader.valid())return false;
        digest=match->second;
        ++review.reused;
        return true;
    }
    if(!fingerprint(reader,length,digest,control,review))return false;
    FILE_BASIC_INFO after{};
    if(!GetFileInformationByHandleEx(reader.file.get(),FileBasicInfo,&after,sizeof(after)) ||
       before.ChangeTime.QuadPart!=after.ChangeTime.QuadPart)return false;
    cache->put(key,digest);
    return true;
}

inline bool identical(Reader& a, Reader& b, Control& control, Review& review) {
    if (a.expected.volume == b.expected.volume && a.expected.high == b.expected.high &&
        a.expected.low == b.expected.low) return false;
    const auto capacity=static_cast<size_t>(std::min<Bytes>(65536,a.expected.size));
    std::vector<BYTE> x(capacity), y(capacity);
    for (Bytes left = a.expected.size; left; ) {
        if (control.stop()) return false;
        DWORD n = static_cast<DWORD>(std::min<Bytes>(left, x.size()));
        if (!a.block(x.data(), n, review, control) || !b.block(y.data(), n, review, control) || memcmp(x.data(), y.data(), n))
            return false;
        left -= n;
    }
    return a.valid() && b.valid();
}

inline Review analyze(const Path& root, const std::vector<Rule>& rules, Control& control,
                      bool smart, unsigned months, Bytes largeLimit = 100ULL*1024*1024, bool automatic=false,
                      portable::Cache* cache=nullptr) {
    const auto start = Clock::now();
    SYSTEMTIME now{};
    GetSystemTime(&now);
    const auto cutoff = threshold(now, months);
    std::set<Path> empty;
    control.stage=Control::Listing;
    control.processed=0;
    control.bytes=0;
    Review review;
    Report report;
    if(automatic) review.indexed=everything::query(root,rules,control,report);
    if(control.cancel) return {};
    if(!review.indexed){
        review.fallback=automatic;
        report={};
        control.processed=0;
        report=enumerate(root,rules,&control,&empty);
    }
    review.scanned = report.rows.size();
    review.skipped = report.skipped;
    review.errors = report.errors;
    std::map<Bytes,std::vector<Path>> sizes;
    std::map<Path,unsigned> groups;
    if (smart) {
        control.stage=Control::Comparing;
        for (const auto& row : report.rows) {
            if (control.stop()) return {};
            if (row.second.size) sizes[row.second.size].push_back(row.first);
        }
    }
    unsigned group = 0;
    for (const auto& bucket : sizes) {
        if (control.stop()) return {};
        if (bucket.second.size() < 2) continue;
        auto partition = [&](const std::vector<Path>& paths, Bytes length) {
            std::map<Digest,std::vector<Path>> sets;
            ReadDirectory directory;
            for (const auto& name : paths) {
                if (control.stop()) break;
                Reader reader(root+name, report.rows.at(name), &directory);
                Digest digest{};
                if (cachedFingerprint(reader, length, digest, control, review, cache)) sets[digest].push_back(name);
                else ++review.errors;
            }
            return sets;
        };
        const auto prefix = std::min<Bytes>(4096, bucket.first);
        for (const auto& partial : partition(bucket.second, prefix)) {
            if (partial.second.size() < 2) continue;
            auto full = prefix == bucket.first ? std::map<Digest,std::vector<Path>>{partial}
                                               : partition(partial.second, bucket.first);
            for (const auto& match : full) {
                if (match.second.size() < 2) continue;
                const auto& first = match.second.front();
                ++group;
                for (size_t j=1; j<match.second.size(); ++j) {
                    if (control.stop()) return {};
                    const auto& other = match.second[j];
                    Reader a(root+first, report.rows.at(first)), b(root+other, report.rows.at(other));
                    if (!identical(a,b,control,review)) { ++review.errors; continue; }
                    groups[first] = groups[other] = group;
                }
            }
        }
    }
    control.stage=Control::Results;
    for (const auto& row : report.rows) {
        if (control.stop()) return {};
        const auto& r = row.second;
        const auto match=groups.find(row.first);
        Item item{row.first, r.size, match==groups.end()?0u:match->second, r.locked,
                  CompareFileTime(&r.modified, &cutoff) <= 0, r.size >= largeLimit};
        if (item.group) ++review.remaining[item.group];
        item.kind=candidateKind(row.first);
        if (item.old || item.large || !item.size || item.group || item.kind) review.items.push_back(item);
    }
    std::stable_sort(review.items.begin(), review.items.end(),
        [](const Item& a, const Item& b){return a.group > b.group;});
    for (const auto& name : empty)
        review.items.push_back({name,0,0,policy(name.substr(0,name.size()-1),rules) == Access::locked,false,false,true});
    review.storage.reserve(report.rows.size()+empty.size());
    for(size_t id=0;id<review.items.size();++id){
        const auto& item=review.items[id];
        if(item.folder) review.storage.push_back({item.name,0,0,0,static_cast<int>(id)});
        else report.rows.at(item.name).suggestion=static_cast<int>(id);
    }
    while(!report.rows.empty()){
        if(control.stop()) return {};
        auto node=report.rows.extract(report.rows.begin());
        const auto& r=node.mapped();
        SYSTEMTIME time{};
        FileTimeToSystemTime(&r.modified,&time);
        const DWORD date=time.wYear*10000u+time.wMonth*100u+time.wDay;
        review.storage.push_back({std::move(node.key()),r.size,r.allocated,date,r.suggestion});
    }
    review.ms = static_cast<Bytes>(std::chrono::duration_cast<std::chrono::milliseconds>(Clock::now()-start).count());
    return review;
}
}
