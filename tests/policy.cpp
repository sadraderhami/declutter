#include "../windows/policy.h"
#include <cassert>
int main() {
    using namespace scan;
    const std::vector<Rule> rules = {{L"Private", Access::exclude}, {L".key", Access::locked, true}};
    for (const auto* path : {L"..\\file", L"\\escape", L"x:ads", L"x. ", L"WINDOWS\\a",
        L"foo\\Onedrive - org\\x", L"PROGRA~1", L"private\\a.key", L"a/b", L"x\\\\y"})
        assert(policy(path, rules) == Access::exclude);
    assert(policy(L"private2\\a", rules) == Access::allow);
    assert(policy(L"folder\\a.KEY", rules) == Access::locked);
    assert(policy(L"AppData\\ordinary", rules) == Access::allow);
}
