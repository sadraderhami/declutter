#include "../windows/reports.h"
#include <cassert>
#include <iostream>
#include <vector>
struct Row {
    std::string name;
    unsigned size,group;
    bool old,large,folder,locked,picked;
};
struct Fixture {
    bool indexed=false,fallback=true;
    unsigned scanned=12,skipped=4,errors=1,ms=32,read=990;
    std::vector<Row> items{{"=SECRET(<script>)",42,1,true,false,false,false,true}};
    unsigned selected() const {return 42;}
};
int main(){
    Fixture r;
    auto csv=reports::csv(r),html=reports::html(r),zip=reports::diagnostics(r,"0121",4);
    assert(csv.find("1,42,1,1,0,0,0,1\r\n")!=std::string::npos);
    for(auto& file:{csv,html,zip})assert(file.find("SECRET")==std::string::npos);
    assert(html.find("Windows (fallback)")!=std::string::npos);
    assert(html.find("Partial")!=std::string::npos);
    assert(html.find("42")!=std::string::npos);
    assert(zip.find("summary.txt")!=std::string::npos);
    assert(zip.find("settings.json")!=std::string::npos);
    std::cout.write(zip.data(),static_cast<std::streamsize>(zip.size()));
}
