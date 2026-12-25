#pragma once
#define NOMINMAX
#include <windows.h>
#include <psapi.h>

#include "policy.h"
#include <atomic>
#include <memory>
#include <set>
#include <chrono>
#include <iostream>
#include <map>

namespace scan {
using Clock = std::chrono::steady_clock;
struct Record {
    unsigned long long size;
    bool locked;
    FILETIME modified;
    DWORD volume, high, low;
    LONGLONG allocated=-1;
    int suggestion=-1;
};
struct Report {
    std::map<Path, Record> rows;
    unsigned skipped = 0;
    unsigned errors = 0;
    DWORD firstError = 0;
    void fail(DWORD code) {
        if (!errors++) firstError = code;
    }
};
const std::vector<Rule> fixtureRules = {
    {L"Private", Access::exclude}, {L".secret", Access::exclude, true},
    {L"Keep", Access::locked}, {L".key", Access::locked, true}
};
constexpr DWORD unsafe = FILE_ATTRIBUTE_REPARSE_POINT | FILE_ATTRIBUTE_OFFLINE |
    FILE_ATTRIBUTE_SYSTEM | 0x40000u | 0x400000u; // recall on open/data access

// Both engines supply relative candidates. Recheck parents before any file handle.
bool inspect(const Path& root, const Path& rel, Report& out, const std::vector<Rule>& rules = fixtureRules, bool pinnedParent = false) {
    const auto access = policy(rel, rules);
    if (access == Access::exclude) { ++out.skipped; return false; }
    DWORD attributes;
    // Native traversal already holds and verifies all ancestors for this directory.
    size_t end = pinnedParent ? rel.size() : 0;
    do {
        end = rel.find(L'\\', end);
        attributes = GetFileAttributesW((root + rel.substr(0, end)).c_str());
        if (attributes == INVALID_FILE_ATTRIBUTES) { out.fail(GetLastError()); return false; }
        if (attributes & unsafe) { ++out.skipped; return false; }
        if (end == Path::npos) break;
        if (!(attributes & FILE_ATTRIBUTE_DIRECTORY)) { out.fail(ERROR_DIRECTORY); return false; }
        ++end;
    } while (true);
    if (attributes & FILE_ATTRIBUTE_DIRECTORY) return true;
    HANDLE file = CreateFileW((root + rel).c_str(), FILE_READ_ATTRIBUTES,
        FILE_SHARE_READ | FILE_SHARE_WRITE | FILE_SHARE_DELETE, nullptr, OPEN_EXISTING,
        FILE_FLAG_OPEN_REPARSE_POINT | FILE_FLAG_OPEN_NO_RECALL, nullptr);
    if (file == INVALID_HANDLE_VALUE) { out.fail(GetLastError()); return false; }
    BY_HANDLE_FILE_INFORMATION info{};
    if (!GetFileInformationByHandle(file, &info)) out.fail(GetLastError());
    else if (info.nNumberOfLinks != 1 || (info.dwFileAttributes & (unsafe | FILE_ATTRIBUTE_DIRECTORY)))
        ++out.skipped;
    else {
        const auto size = (static_cast<unsigned long long>(info.nFileSizeHigh) << 32) | info.nFileSizeLow;
        FILE_STANDARD_INFO details{};
        const LONGLONG allocated=GetFileInformationByHandleEx(file,FileStandardInfo,&details,sizeof(details))
            ?details.AllocationSize.QuadPart:-1;
        if (!out.rows.emplace(rel, Record{size, access == Access::locked, info.ftLastWriteTime,
            info.dwVolumeSerialNumber, info.nFileIndexHigh, info.nFileIndexLow,allocated}).second)
            out.fail(ERROR_DUP_NAME);
    }
    CloseHandle(file);
    return false;
}

using Handle = std::shared_ptr<void>;
inline Handle hold(HANDLE handle) {
    if (handle == INVALID_HANDLE_VALUE) return {};
    return Handle(handle, [](HANDLE value){ CloseHandle(value); });
}

struct Control {
    std::atomic<bool> cancel{false}, paused{false};
    enum Stage { Listing, Comparing, Results };
    std::atomic<Stage> stage{Listing};
    std::atomic<unsigned long long> bytes{0};
    std::atomic<unsigned> processed{0};
    bool stop() const {
        while (paused && !cancel) Sleep(40);
        return cancel;
    }
};

// This experiment accepts conventional absolute, local NTFS folders only.
inline bool supported(const Path& root) {
    if (root.size() < 3 || root.size() >= MAX_PATH || root.substr(1,2) != L":\\" ||
        root.back() != L'\\' || !iswalpha(root.front())) return false;
    const auto volume = root.substr(0,3);
    wchar_t fs[64]{};
    // Reject mapped aliases (including SUBST) that could bypass a protected ancestor.
    wchar_t device[1024]{};
    return GetDriveTypeW(volume.c_str()) == DRIVE_FIXED &&
        QueryDosDeviceW(volume.substr(0,2).c_str(),device,1024) &&
        Path(device).rfind(L"\\Device\\HarddiskVolume",0)==0 &&
        GetVolumeInformationW(volume.c_str(), nullptr, 0, nullptr, nullptr, nullptr, fs, 64) &&
        Path(fs) == L"NTFS";
}

inline bool canonical(HANDLE handle, const Path& path) {
    wchar_t finalName[1024]{};
    DWORD n = GetFinalPathNameByHandleW(handle, finalName, 1024, FILE_NAME_NORMALIZED);
    return n && n < 1024 && CompareStringOrdinal(finalName, -1,
        (L"\\\\?\\" + path).c_str(), -1, TRUE) == CSTR_EQUAL;
}

// Hold every ancestor without delete sharing while inspecting a directory or reading a file.
struct Parents {
    std::vector<Handle> handles;
    bool pin(const Path& path) {
        for (auto end = path.find(L'\\', 3); end != Path::npos; end = path.find(L'\\', end+1)) {
            const auto current = path.substr(0,end);
            if (policy(current.substr(3), {}) == Access::exclude) return false;
            const DWORD flags = GetFileAttributesW(current.c_str());
            if (flags == INVALID_FILE_ATTRIBUTES || (flags & unsafe) || !(flags & FILE_ATTRIBUTE_DIRECTORY))
                return false;
            auto dir = hold(CreateFileW(current.c_str(), FILE_READ_ATTRIBUTES, FILE_SHARE_READ | FILE_SHARE_WRITE,
                nullptr, OPEN_EXISTING, FILE_FLAG_BACKUP_SEMANTICS | FILE_FLAG_OPEN_REPARSE_POINT |
                FILE_FLAG_OPEN_NO_RECALL, nullptr));
            BY_HANDLE_FILE_INFORMATION info{};
            if (!dir || !GetFileInformationByHandle(dir.get(), &info) || (info.dwFileAttributes & unsafe)
                || !(info.dwFileAttributes & FILE_ATTRIBUTE_DIRECTORY) || !canonical(dir.get(), current)) return false;
            handles.push_back(dir);
        }
        return true;
    }
};

inline Report enumerate(const Path& root, const std::vector<Rule>& rules = fixtureRules,
                        Control* control = nullptr, std::set<Path>* empty = nullptr) {
    Report out;
    if (!supported(root)) { out.fail(ERROR_BAD_PATHNAME); return out; }
    std::vector<Path> pending{L""};
    while (!pending.empty()) {
        if (control && control->stop()) break;
        const Path parent = pending.back();
        pending.pop_back();
        Parents guard;
        if (!guard.pin(root + parent)) { out.fail(ERROR_ACCESS_DENIED); continue; }
        WIN32_FIND_DATAW data{};
        HANDLE search = FindFirstFileW((root + parent + L"*").c_str(), &data);
        if (search == INVALID_HANDLE_VALUE) {
            out.fail(GetLastError());
            continue;
        }
        bool seen = false;
        do {
            const Path name = data.cFileName;
            if (name == L"." || name == L"..") continue;
            seen = true;
            if (control && control->stop()) break;
            const auto rel = parent + name;
            if (root.size()+rel.size() >= MAX_PATH-2) { ++out.skipped; continue; }
            if (inspect(root, rel, out, rules, true)) pending.push_back(rel + L"\\");
            if (control) ++control->processed;
        } while (FindNextFileW(search, &data));
        const DWORD error = GetLastError();
        FindClose(search);
        if (control && control->cancel) break;
        if (error != ERROR_NO_MORE_FILES) out.fail(error);
        else if (!seen && empty && !parent.empty()) empty->insert(parent);
    }
    return out;
}
}
