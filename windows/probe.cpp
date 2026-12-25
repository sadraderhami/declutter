#include <windows.h>
#include <cwchar>

static_assert(sizeof(void*) == 8, "x64 required");

int WINAPI wWinMain(HINSTANCE, HINSTANCE, PWSTR args, int) {
    if (std::wcscmp(args, L"--self-test") == 0) {
        WIN32_FIND_DATAW record{};
        HANDLE search = FindFirstFileW(L"fixture\\*", &record);
        if (search == INVALID_HANDLE_VALUE) return 1;
        unsigned matches = 0;
        do {
            if (record.dwFileAttributes & (FILE_ATTRIBUTE_DIRECTORY | FILE_ATTRIBUTE_REPARSE_POINT)) continue;
            if (!std::wcscmp(record.cFileName, L"sample.txt") &&
                !record.nFileSizeHigh && record.nFileSizeLow == 3) ++matches;
        } while (FindNextFileW(search, &record));
        DWORD error = GetLastError();
        FindClose(search);
        return error == ERROR_NO_MORE_FILES && matches == 1 ? 0 : 2;
    }
    MessageBoxW(nullptr, L"Packaging test only. No scan performed.", L"Declutter", MB_OK);
    return 0;
}
