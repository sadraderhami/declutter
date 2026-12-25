#include "../windows/fixture.h"
#include <cassert>

int main() {
    using probe::Result;
    probe::Fixture fixture;
    assert(fixture.finish(true) == Result::mismatch);
    fixture.observe(L"other.txt", 3, false);
    fixture.observe(L"sample.txt", 3, true);
    fixture.observe(L"sample.txt", 0, false);
    fixture.observe(L"sample.txt", (1ULL << 32) + 3, false);
    assert(fixture.finish(true) == Result::mismatch);
    fixture.observe(L"sample.txt", 3, false);
    assert(fixture.finish(true) == Result::passed);
    assert(fixture.finish(false) == Result::incomplete);
    fixture.observe(L"sample.txt", 3, false);
    assert(fixture.finish(true) == Result::mismatch);
}
