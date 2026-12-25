#include <windows.h>
#include "fixture.h"

static_assert(sizeof(void*) == 8, "x64 required");

static probe::Result checkFixture() {
    using probe::Result;
    constexpr DWORD blocked = FILE_ATTRIBUTE_REPARSE_POINT | FILE_ATTRIBUTE_OFFLINE;
    const DWORD root = GetFileAttributesW(L"fixture");
    if (root == INVALID_FILE_ATTRIBUTES) return Result::unavailable;
    if (!(root & FILE_ATTRIBUTE_DIRECTORY) || (root & blocked)) return Result::unsafeRoot;

    WIN32_FIND_DATAW record{};
    HANDLE search = FindFirstFileW(L"fixture\\*", &record);
    if (search == INVALID_HANDLE_VALUE) return Result::unavailable;

    probe::Fixture fixture;
    do {
        const auto bytes = (static_cast<std::uint64_t>(record.nFileSizeHigh) << 32)
                         | record.nFileSizeLow;
        fixture.observe(record.cFileName, bytes,
                        (record.dwFileAttributes & (blocked | FILE_ATTRIBUTE_DIRECTORY)) != 0);
    } while (FindNextFileW(search, &record));
    const DWORD error = GetLastError();
    const BOOL closed = FindClose(search);
    return fixture.finish(error == ERROR_NO_MORE_FILES && closed != FALSE);
}

int WINAPI wWinMain(HINSTANCE, HINSTANCE, PWSTR args, int) {
    if (std::wcscmp(args, L"--self-test") == 0)
        return static_cast<int>(checkFixture());
    MessageBoxW(nullptr, L"Packaging test only. No scan performed.", L"Declutter", MB_OK);
    return 0;
}
