#pragma once
#include <array>
#include <string>
#include <vector>

namespace demo {
enum Group { Cache, Sensitive, Temp, Developer, GroupCount };
enum Level { Exclude, Locked, Allow };
struct Entry {
    Group group;
    unsigned mb;
    const wchar_t* name;
    const wchar_t* persian;
    const wchar_t* warning;
    const wchar_t* persianWarning;
    int browser = -1;
    bool picked = false;
};

struct Categories {
    std::array<Level, GroupCount> levels{Allow, Locked, Allow, Locked};
    std::vector<Entry> entries;
    Categories() {
        constexpr unsigned cache[]{624,280,355,128}, temp[]{36,22,17,9};
        for (int i=0;i<4;++i) {
            const auto offset=static_cast<unsigned>(i);
            entries.push_back({Cache,cache[i],L"Cached images and files",L"تصاویر و فایل‌های کش",nullptr,nullptr,i});
            entries.push_back({Cache,temp[i],L"Temporary browser files",L"فایل‌های موقت مرورگر",nullptr,nullptr,i});
            entries.push_back({Sensitive,12+offset,L"Cookies",L"کوکی‌ها",L"Sites could sign you out.",L"ممکن است از حساب‌ها خارج شوید.",i});
            entries.push_back({Sensitive,24+offset,L"Browsing history",L"تاریخچه مرور",L"History could disappear on synced devices.",L"ممکن است تاریخچه دستگاه‌های دیگر هم پاک شود.",i});
            entries.push_back({Sensitive,2+offset,L"Download history",L"تاریخچه دانلود",L"Only the list would be cleared, leaving downloads intact.",L"فقط فهرست پاک می‌شود و فایل‌ها باقی می‌مانند.",i});
            entries.push_back({Sensitive,145+offset,L"Site storage",L"داده‌های سایت",L"Offline drafts and preferences could be lost.",L"ممکن است پیش‌نویس‌ها و تنظیمات از دست بروند.",i});
        }
        entries.push_back({Temp,312,L"Inactive temporary files",L"فایل‌های موقت غیرفعال",nullptr,nullptr});
        entries.push_back({Temp,82,L"Thumbnail cache",L"کش تصاویر بندانگشتی",nullptr,nullptr});
        entries.push_back({Temp,53,L"Old setup logs",L"گزارش‌های قدیمی نصب",L"Troubleshooting information could be lost.",L"اطلاعات عیب‌یابی ممکن است از دست برود."});
        for (auto pair : {std::pair<const wchar_t*,unsigned>{L"npm",420},{L"pip",168},{L"__pycache__",28},{L"Build cache",720}})
            entries.push_back({Developer,pair.second,pair.first,pair.first,L"Rebuilding may require time and new downloads.",L"بازسازی ممکن است به زمان و دانلود دوباره نیاز داشته باشد."});
    }
    bool apply(size_t group,Level next,bool confirmed=false) {
        if (group>=levels.size() || next<Exclude || next>Allow || (next>levels[group] && !confirmed)) return false;
        levels[group]=next;
        for(auto& e:entries) if(e.group==group && next!=Allow) e.picked=false;
        return true;
    }
    bool toggle(size_t id,bool confirmed=false) {
        if(id>=entries.size()) return false;
        auto& e=entries[id];
        if(levels[e.group]!=Allow || (!e.picked && e.warning && !confirmed)) return false;
        e.picked=!e.picked;
        return true;
    }
    unsigned total() const {
        unsigned mb=0;
        for(const auto& e:entries) if(e.picked && levels[e.group]==Allow) mb+=e.mb;
        return mb;
    }
};
}
