// Run only against the synthetic working directory created by scale.py.
#include "../windows/analysis.h"
#include <psapi.h>
#include <thread>

int main(){
    wchar_t path[MAX_PATH]{};
    const auto length=GetFullPathNameW(L"fixture",MAX_PATH,path,nullptr);
    if(!length || length>=MAX_PATH) return 1;
    const auto root=scan::Path(path)+L"\\";
    constexpr size_t count=12000;
    portable::Cache cache;
    cache.enabled=true;
    for(int pass=0;pass<3;++pass){
        scan::Control c;
        const bool smart=pass!=0;
        auto r=scan::analyze(root,scan::fixtureRules,c,smart,12,1,false,&cache);
        PROCESS_MEMORY_COUNTERS memory{};
        if(!GetProcessMemoryInfo(GetCurrentProcess(),&memory,sizeof(memory)))return 2;
        std::cout<<(pass==0?"Quick":pass==1?"Smart":"Repeat")<<" "<<r.scanned<<" "<<r.ms
                 <<" "<<memory.PeakWorkingSetSize<<" "<<r.read<<" "<<r.reused<<" "<<r.errors<<"\n";
        if(r.indexed || r.errors || r.skipped!=1 || r.scanned!=count || r.storage.size()!=count ||
           r.items.size()!=count || r.selected() || r.remaining.size()!=(smart?1u:0u))return 3;
        if(pass==0 && r.read)return 4;
        if(pass==1 && (r.read!=(count+2)*8 || r.reused))return 5;
        if(pass==2 && (!r.reused || r.read!=(count-r.reused+2)*8))return 6;
        if(smart && (r.remaining.begin()->second!=2 || !r.toggle(0) || r.toggle(1)))return 7;
        for(const auto& row:r.storage){
            if(row.suggestion<0 || r.items.at(row.suggestion).name!=row.name || row.size!=8)return 8;
        }
    }
    scan::Control c;
    c.paused=true;
    std::thread cancel([&]{Sleep(100);c.cancel=true;});
    const auto start=scan::Clock::now();
    auto stopped=scan::analyze(root,scan::fixtureRules,c,true,12);
    cancel.join();
    if(c.processed || stopped.scanned || !stopped.items.empty() ||
       scan::Clock::now()-start>std::chrono::seconds(3))return 9;
    return 0;
}
