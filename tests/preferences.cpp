#include "../windows/preferences.h"
#include <cassert>
int main() {
    portable::State original;
    assert(original.options=="0001");
    assert(!original.set("1123") && !original.set("x100") && !original.set("112"));
    assert(original.set("1120"));
    for(unsigned i=0;i<14;i++) original.add({2,i,3,4,560,7800});
    portable::State restored;
    assert(restored.load(original.save()));
    assert(restored.options=="1120" && restored.history.size()==10);
    assert(restored.history.front().files==4 && restored.history.back().read==7800);
    auto saved=restored.save();
    for(auto bad:{"D2 1120 0","D1 1120 99","D1 1120 1 0 3","D1 1120 0 extra",
                  "D1 1120 1 3 0 0 0 0 0","D1 1120 1 2 -1 0 0 0 0"}){
        assert(!restored.load(bad));
        assert(restored.save()==saved);
    }
    restored.history.clear();
    assert(original.load(restored.save()) && original.history.empty());
}
