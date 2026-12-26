#include "../windows/cache.h"
#include <cassert>
int main(){
    portable::Cache cache;
    portable::Key key{1,2,3,4,5,6,7,8};
    portable::Fingerprint digest{};
    digest.fill(126);
    cache.put(key,digest);
    assert(cache.entries.empty());
    cache.enabled=true;
    cache.put(key,digest);
    portable::Cache restored;
    const auto data=cache.save();
    assert(restored.load(data) && restored.enabled && restored.entries.at(key)==digest);
    for(size_t i=0;i<key.size();++i){
        auto changed=key;
        ++changed[i];
        assert(!restored.entries.count(changed));
    }
    auto corrupted=data;
    corrupted.back()^=1;
    assert(!restored.load(corrupted) && !restored.load(data.substr(0,8)));
    restored.entries.clear();
    assert(cache.load(restored.save()) && cache.enabled && cache.entries.empty());
}
