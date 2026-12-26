#pragma once
#include <string>
#include <vector>

namespace scan {
using Path = std::wstring;
enum class Access { allow, locked, exclude };
struct Rule {
    Path value;
    Access access;
    bool extension = false;
};

inline Path fold(Path s) {
    // Built-in protected component names are ASCII.
    for (auto& c : s) if (c >= L'A' && c <= L'Z') c = static_cast<wchar_t>(c + 32);
    return s;
}

// Descriptive hints only. These never select a result or relax a protection.
inline unsigned candidateKind(const Path& relative) {
    const auto dot=relative.find_last_of(L'.');
    if(dot==Path::npos) return 0;
    const auto ext=fold(relative.substr(dot));
    if(ext==L".tmp" || ext==L".temp") return 1;
    if(ext==L".msi" || ext==L".msix" || ext==L".msixbundle") return 2;
    if(ext==L".zip" || ext==L".7z" || ext==L".rar" || ext==L".tar" || ext==L".gz") return 3;
    if(ext==L".png" || ext==L".jpg" || ext==L".jpeg"){
        const auto path=L"\\"+fold(relative);
        if(path.find(L"\\screenshots\\")!=Path::npos || path.find(L"\\screenshot ")!=Path::npos) return 4;
    }
    return 0;
}

inline bool safeComponent(const Path& name) {
    // DOS device names also resolve with an extension or spaces before the dot.
    for (wchar_t c : name) if (c < 32) return false;
    Path base = fold(name.substr(0, name.find(L'.')));
    while (!base.empty() && base.back() == L' ') base.pop_back();
    if (base == L"con" || base == L"aux" || base == L"nul" || base == L"prn" ||
        base == L"conin$" || base == L"conout$") return false;
    if (base.size() == 4 && (base.compare(0,3,L"com") == 0 || base.compare(0,3,L"lpt") == 0) &&
        Path(L"123456789\u00b9\u00b2\u00b3").find(base.back()) != Path::npos) return false;
    return !name.empty() && name.back() != L'.' && name.back() != L' ' &&
        name.find_first_of(L"\\/:*?\"<>|~") == Path::npos &&
        name.find_first_of(L"\r\n\t") == Path::npos;
}

inline Access policy(const Path& relative, const std::vector<Rule>& rules) {
    const Path key = fold(relative);
    static const std::vector<Path> blocked = {
        L"windows", L"program files", L"program files (x86)", L"programdata",
        L"boot", L"efi", L"recovery", L"system volume information", L"$recycle.bin",
        L"declutter", L"declutterdata", L"onedrive", L"dropbox", L"google drive",
        L"icloud drive", L"chrome", L"firefox", L"edge", L"bravesoftware", L"mozilla", L"opera software", L"vivaldi", L"chromium",
        L"system32", L"windows.old", L"windowsapps", L"box", L"icloudphotos",
        L"google drive file stream", L"google drive streaming", L"drivefs", L"iclouddrive",
        L"chrome beta", L"chrome dev", L"chrome sxs", L"edge beta", L"edge dev", L"edge sxs",
        L"firefox developer edition", L"waterfox", L"librewolf", L"tor browser"
    };
    size_t start = 0;
    for (;;) {
        const auto end = key.find(L'\\', start);
        const auto part = key.substr(start, end - start);
        if (!safeComponent(part) || part.rfind(L"onedrive - ", 0) == 0 || part.rfind(L"dropbox (", 0) == 0) return Access::exclude;
        for (const auto& name : blocked) if (name == part) return Access::exclude;
        if (end == Path::npos) break;
        start = end + 1;
    }
    Access result = Access::allow;
    for (const auto& rule : rules) {
        const auto value = fold(rule.value);
        const bool match = rule.extension ?
            (key.size() >= value.size() && key.compare(key.size()-value.size(), value.size(), value) == 0) :
            (key == value || key.rfind(value + L"\\", 0) == 0);
        if (match && rule.access == Access::exclude) return Access::exclude;
        if (match && rule.access == Access::locked) result = Access::locked;
    }
    return result;
}
}
