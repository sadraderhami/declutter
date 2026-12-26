#include "../windows/policy.h"
#include <cassert>
int main() {
    using namespace scan;
    const std::vector<Rule> rules = {{L"Private", Access::exclude}, {L".key", Access::locked, true}};
    for (const auto* path : {L"..\\file", L"\\escape", L"x:ads", L"x. ", L"WINDOWS\\a",
        L"foo\\Onedrive - org\\x", L"PROGRA~1", L"private\\a.key", L"a/b", L"x\\\\y"})
        assert(policy(path, rules) == Access::exclude);
    for (const auto* path : {L"CON.txt", L"aux", L"folder\\Lpt9.log", L"COM1", L"nul .txt",
                             L"bad\x0001name", L"EFI\\Microsoft", L"Chrome Beta\\User Data",
                             L"Edge SxS\\User Data", L"iCloudDrive\\file", L"Dropbox (Personal)\\item"})
        assert(policy(path, rules) == Access::exclude);
    for (const auto* path : {L"Console.txt", L"Company", L"com10.txt", L"EFI-backup", L"Chrome notes.txt"})
        assert(policy(path, rules) == Access::allow);
    assert(policy(L"private2\\a", rules) == Access::allow);
    assert(policy(L"folder\\a.KEY", rules) == Access::locked);
    assert(candidateKind(L"Cache\\foo.TMP")==1);
    assert(candidateKind(L"one\\setup.MSI")==2);
    assert(candidateKind(L"one\\test.7Z")==3);
    assert(candidateKind(L"Pictures\\Screenshots\\img.png")==4);
    assert(!candidateKind(L"backup.zip.txt"));
    assert(!candidateKind(L"Documents\\regular.png"));
    assert(policy(L"AppData\\ordinary", rules) == Access::allow);
}
