#include "../windows/analysis.h"
int main(int argc,char**){
    wchar_t path[MAX_PATH]{};
    if(!GetFullPathNameW(L"fixture",MAX_PATH,path,nullptr)) return 1;
    scan::Control c;
    auto r=scan::analyze(scan::Path(path)+L"\\",scan::fixtureRules,c,false,12,1, true);
    if(r.indexed!=(argc==2) || r.scanned!=1004 || r.errors || r.read || r.items.size()!=1004) return 2;
    if(r.fallback!=(argc==1)) return 3;
    const scan::Path root=scan::Path(path)+L"\\";
    scan::everything::CandidateCursor cursor;
    scan::Report partial;
    scan::Path missing=root+L"missing-index-parent";
    if(cursor.accept(root,scan::fixtureRules,c,partial,missing,L"stale.txt")) return 4;
    return 0;
}
