#include "../windows/categories.h"
#include <cassert>
int main(){
    using namespace demo;
    Categories c;
    assert(c.entries.size()==31 && c.total()==0);
    assert(!c.apply(GroupCount,Allow,true) && !c.toggle(999));
    assert(!c.toggle(2,true) && !c.apply(Sensitive,Allow));
    assert(c.apply(Sensitive,Allow,true) && !c.toggle(2));
    assert(c.toggle(2,true) && c.toggle(0) && c.toggle(6) && c.total()==916);
    assert(c.apply(Cache,Exclude) && c.total()==12 && !c.toggle(0,true));
    assert(c.apply(Sensitive,Locked) && c.total()==0);
    assert(c.apply(Cache,Allow,true) && c.total()==0);
    assert(!c.toggle(27,true) && c.apply(Developer,Allow,true));
    assert(!c.toggle(27) && c.toggle(27,true) && c.total()==420);
}
