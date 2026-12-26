#include "../windows/analysis.h"
#include "../windows/scope.h"
#include "../windows/portable.h"
#include "../windows/save_new.h"
#include "../windows/measure.h"
#define CHECK(x) do { if (!(x)) { std::cout << "::error::Analysis assertion line " << __LINE__ << std::endl; return 1; } } while(false)
int main() {
    using namespace scan;
    wchar_t dir[1024]{};
    CHECK(GetFullPathNameW(L"fixture", 1024, dir, nullptr));
    Path root = Path(dir)+L"\\";
    const Path drive=root.substr(0,3);
    const Path work=root.substr(0,root.size()-8);
    const Path data=work+L"DeclutterData";
    const auto local=work+L"Local\\";
    std::atomic<bool> stop{false};
    const auto chrome=measure::check(local,0,stop);
    CHECK(chrome.available && chrome.files==1 && chrome.bytes==3 && chrome.skipped==1);
    CHECK(!measure::check(local,1,stop).available);
    CHECK(measure::check(local,2,stop).bytes==7);
    CHECK(measure::check(local,4,stop).bytes==4);
    CHECK(!measure::check(local,9,stop).available);
    stop=true;
    CHECK(!measure::check(local,0,stop).available);
    CHECK(CreateDirectoryW(data.c_str(),nullptr));
    {
        portable::Store prefs;
        prefs.open(data);
        CHECK(prefs.firstVisit && prefs.writable && prefs.state.set("1122"));
        prefs.state.add({1,10,2,0,54,100});
        CHECK(prefs.save());
    }
    {
        portable::Store prefs;
        prefs.open(data);
        CHECK(!prefs.firstVisit && prefs.writable && prefs.state.options=="1122" && prefs.state.history.size()==1);
        prefs.state.history.clear();
        CHECK(prefs.save());
    }
    portable::Store fresh;
    fresh.open(data);
    CHECK(fresh.writable && fresh.state.history.empty() && fresh.state.options=="1122");
    std::vector<Rule> rules;
    CHECK(supported(drive) && scopeRules(drive,rules));
    CHECK(policy(L"Windows\\system32\\file",rules)==Access::exclude);
    CHECK(policy(L"Program Files\\sample",rules)==Access::exclude);
    CHECK(policy(L"Users\\Sample\\Documents\\file",rules)==Access::allow);
    rules.clear();
    protectExecutable(drive,drive+L"Declutter.exe",rules);
    CHECK(policy(L"DECLUTTER.EXE",rules)==Access::exclude);
    CHECK(policy(L"DeclutterData\\state",rules)==Access::exclude);
    CHECK(policy(L"Downloads\\sample",rules)==Access::allow);
    protectExecutable(drive,drive+L"Tools\\App.exe",rules);
    CHECK(policy(L"Tools\\App.exe",rules)==Access::exclude);
    CHECK(policy(L"Tools\\Other.txt",rules)==Access::allow);
    CHECK(!scopeRules(drive+L"Windows\\",rules));
    CHECK(!supported(L"C:"));
    CHECK(SetEnvironmentVariableW(L"OneDriveCommercial",root.c_str()));
    rules.clear();
    CHECK(!scopeRules(root,rules));
    CHECK(scopeRules(drive,rules));
    CHECK(policy(root.substr(3)+L"a.bin",rules)==Access::exclude);
    CHECK(SetEnvironmentVariableW(L"OneDriveCommercial",nullptr));
    CHECK(!supported(L"\\\\server\\share\\"));
    SYSTEMTIME date{};
    date.wYear=2024; date.wMonth=5; date.wDay=31;
    auto earlier = threshold(date,3);
    CHECK(FileTimeToSystemTime(&earlier,&date) && date.wMonth==2 && date.wDay==29);
    Control control;
    auto localRules=fixtureRules;
    protectExecutable(root,root+L"a.bin",localRules);
    const auto siblings=enumerate(root,localRules);
    CHECK(!siblings.errors && siblings.rows.size()==4);
    CHECK(!siblings.rows.count(L"a.bin") && siblings.rows.count(L"b.bin"));
    {
        // Only adjacent files in the exact same pinned directory may reuse handles.
        ReadDirectory pins;
        CHECK(pins.prepare(root+L"a.bin"));
        const auto held=pins.parents.handles.back();
        CHECK(pins.prepare(root+L"b.bin") && held==pins.parents.handles.back());
        CHECK(pins.prepare(root+L"hidden\\item.secret") && held!=pins.parents.handles.back());
        CHECK(!pins.prepare(root+L"missing\\item.bin"));
        CHECK(pins.prepare(root+L"a.bin") && held!=pins.parents.handles.back());
        CHECK(!pins.prepare(root+L"OneDrive\\item.bin"));
    }
    auto quick = analyze(root,fixtureRules,control,false,12,60000);
    std::cout << "::notice::Quick errors, bytes, rows, results: " << quick.errors << " " << quick.read << " " << quick.scanned << " " << quick.items.size() << std::endl;
    CHECK(control.processed>0 && control.stage==Control::Results && control.bytes==0);
    CHECK(quick.storage.size()==6);
    for(const auto& file:quick.storage){
        CHECK(file.allocated>=0 && file.suggestion>=0);
        CHECK(quick.items[file.suggestion].name==file.name);
        if(file.name==L"old.txt") CHECK(file.modified==20110313);
    }
    CHECK(!quick.errors && quick.read==0 && quick.scanned==5 && quick.items.size()==6);
    auto review = analyze(root,fixtureRules,control,true,12,60000);
    portable::CacheStore cache;
    cache.open(data);
    CHECK(cache.writable && !cache.state.enabled);
    cache.state.enabled=true;
    auto cold=analyze(root,fixtureRules,control,true,12,60000,false,&cache.state);
    CHECK(!cold.reused && !cold.errors && cache.save());
    portable::CacheStore loaded;
    loaded.open(data);
    auto warm=analyze(root,fixtureRules,control,true,12,60000,false,&loaded.state);
    CHECK(warm.reused>0 && warm.read<cold.read && warm.read>=140000 && warm.remaining==cold.remaining);
    CHECK(!warm.errors && !warm.selected());
    loaded.state.entries.clear();
    CHECK(loaded.save() && fresh.state.options=="1122");
    CHECK(review.read>0 && review.read==cold.read);
    CHECK(control.bytes==warm.read && control.bytes>0);
    CHECK(!review.errors && review.remaining.size()==1 && review.items.size()==6);
    CHECK(review.items[0].group && review.items[1].group && !review.items[2].group);
    CHECK(review.items[0].large && review.items.back().folder);
    CHECK(review.selected()==0 && review.toggle(0) && !review.toggle(1));
    CHECK(review.selected()==70000 && review.toggle(0) && review.toggle(1));
    for (size_t i=0;i<review.items.size();++i) {
        const auto& item=review.items[i];
        if (item.name==L"protected.key") CHECK(item.locked && !review.toggle(i));
        if (item.name==L"old.txt") CHECK(item.old);
        CHECK(review.csv().find(item.name)==Path::npos);
    }
    CHECK(reports::html(review).find("protected.key")==std::string::npos);
    CHECK(reports::diagnostics(review,"0001",2).find("protected.key")==std::string::npos);
    const Path output=data.substr(0,data.find_last_of(L'\\')+1)+L"summary.zip";
    CHECK(createExport(output,reports::diagnostics(review,"0001",2)));
    CHECK(!createExport(output,"replace"));
    CHECK(!createExport(output+L":data","alternate"));
    CHECK(!createExport(root+L"a.bin","replace"));
    control.cancel=true;
    CHECK(analyze(root,fixtureRules,control,true,12).items.empty());
    return 0;
}
