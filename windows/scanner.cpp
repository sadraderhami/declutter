// Phase 2 console harness. Only accepts the fixed synthetic tree under its cwd.
#include "index.h"
#ifdef WITH_EVERYTHING
#include <Everything.h>
#endif
namespace scan {
#ifdef WITH_EVERYTHING
bool indexed(const Path& root, DWORD pid, Report& out) {
    DWORD owner = 0;
    HWND ipc = FindWindowW(L"EVERYTHING_TASKBAR_NOTIFICATION", nullptr);
    if (!ipc || !GetWindowThreadProcessId(ipc, &owner) || owner != pid ||
        Everything_GetMajorVersion() != 1 || Everything_GetMinorVersion() != 4 ||
        Everything_GetBuildNumber() != 1032 || !Everything_IsDBLoaded()) return false;
    const Path query = L"file: path:\"" + root + L"\"";
    Everything_SetSearchW(query.c_str());
    constexpr DWORD page = 32;
    Everything_SetMax(page);
    DWORD total = 0;
    for (DWORD offset = 0; ; offset += page) {
        Everything_SetOffset(offset);
        if (!Everything_QueryW(TRUE)) return false;
        if (!offset) total = Everything_GetTotResults();
        if (!total || total > 100000 || total != Everything_GetTotResults()) return false;
        DWORD count = Everything_GetNumResults();
        if (count != (total - offset < page ? total - offset : page)) return false;
        for (DWORD i = 0; i < count; ++i) {
            wchar_t buffer[32768]{};
            const DWORD length = Everything_GetResultFullPathNameW(i, buffer, 32768);
            if (!length || length >= 32767) return false;
            const Path full(buffer);
            if (full.rfind(root, 0) != 0 || inspect(root, full.substr(root.size()), out)) return false;
        }
        if (offset + count == total) break;
    }
    return !out.errors && out.rows.count(L"ready.txt") == 1;
}
#endif
}

int wmain(int argc, wchar_t** argv) {
    using namespace scan;
    if (argc != 2 || Path(argv[1]) != L"--fixture") return 2;
    wchar_t buffer[32768]{};
    const DWORD length = GetFullPathNameW(L"fixture", 32768, buffer, nullptr);
    if (!length || length >= 32768 || GetDriveTypeW(nullptr) != DRIVE_FIXED) return 3;
    const DWORD attr = GetFileAttributesW(buffer);
    if (attr == INVALID_FILE_ATTRIBUTES || !(attr & FILE_ATTRIBUTE_DIRECTORY) || (attr & unsafe)) return 4;
    const Path root = Path(buffer) + L"\\";
    const auto start = Clock::now();
    Report out;
    bool used = false;
#ifdef WITH_EVERYTHING
    wchar_t pid[16]{};
    const DWORD n = GetEnvironmentVariableW(L"DECLUTTER_TEST_PID", pid, 16);
    if (n && n < 16) used = indexed(root, wcstoul(pid, nullptr, 10), out);
    Everything_CleanUp();
#endif
    if (!used) out = enumerate(root);
    const double elapsed = std::chrono::duration<double, std::milli>(Clock::now()-start).count();
    PROCESS_MEMORY_COUNTERS memory{};
    if (!GetProcessMemoryInfo(GetCurrentProcess(), &memory, sizeof(memory))) return 5;
    std::cout << (used ? "everything" : "windows") << ' ' << out.rows.size() << ' '
              << out.skipped << ' ' << out.errors << ' ' << out.firstError << ' '
              << elapsed << ' ' << memory.PeakWorkingSetSize << '\n';
    // Only the test harness consumes relative names. Never include this output in logs.
    for (const auto& row : out.rows) {
        const auto& path = row.first;
        std::string utf8(path.size()*4, 0);
        const int bytes = WideCharToMultiByte(CP_UTF8, WC_ERR_INVALID_CHARS, path.c_str(),
            static_cast<int>(path.size()), utf8.data(), static_cast<int>(utf8.size()), nullptr, nullptr);
        if (!bytes) return 6;
        utf8.resize(static_cast<size_t>(bytes));
        std::cout << row.second.size << '\t' << row.second.locked << '\t' << utf8 << '\n';
    }
    return out.errors ? 1 : 0;
}
