#pragma once

#include <cstdint>
#include <cwchar>

namespace probe {
enum class Result : int {
    passed = 0,
    unavailable = 1,
    mismatch = 2,
    incomplete = 3,
    unsafeRoot = 4
};

// Fixed synthetic contract only. No paths supplied by a caller.
struct Fixture {
    unsigned matches = 0;

    void observe(const wchar_t* name, std::uint64_t bytes, bool excluded) {
        if (!excluded && bytes == 3 && std::wcscmp(name, L"sample.txt") == 0)
            ++matches;
    }

    Result finish(bool complete) const {
        if (!complete) return Result::incomplete;
        return matches == 1 ? Result::passed : Result::mismatch;
    }
};
}
