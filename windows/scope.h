#pragma once
#include "index.h"
namespace scan {
inline bool within(const Path& root, const Path& test) {
    return test.size() >= root.size() && CompareStringOrdinal(root.c_str(), static_cast<int>(root.size()),
        test.c_str(), static_cast<int>(root.size()), TRUE) == CSTR_EQUAL;
}

// Reject selecting a protected subtree and prune protected descendants of a wider scope.
inline bool scopeRules(const Path& root, std::vector<Rule>& rules) {
    if (!supported(root)) return false;
    Parents parents;
    if (!parents.pin(root)) return false;
    wchar_t buffer[1024]{};
    DWORD n = GetModuleFileNameW(nullptr,buffer,1024);
    if (!n || n >= 1024) return false;
    const Path exe(buffer);
    std::vector<Path> denied{exe.substr(0,exe.find_last_of(L'\\')+1)};
    for (auto name : {L"OneDrive",L"OneDriveConsumer",L"OneDriveCommercial",L"ProgramFiles",
                      L"ProgramFiles(x86)",L"ProgramData",L"SystemRoot"}) {
        n = GetEnvironmentVariableW(name,buffer,1024);
        if (n>=1024) return false;
        if (n) denied.push_back(Path(buffer)+L"\\");
    }
    for (const auto& path : denied) {
        if (within(path,root)) return false;
        if (within(root,path)) rules.push_back({path.substr(root.size(),path.size()-root.size()-1),Access::exclude});
    }
    return true;
}
}
