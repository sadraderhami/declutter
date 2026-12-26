#pragma once
#include <sstream>
#include <string>
#include <vector>

namespace portable {
struct Summary {
    unsigned engine;
    unsigned long long files, skipped, errors, ms, read;
};
struct State {
    static constexpr auto filename=L"preferences-v1.txt";
    static constexpr size_t maxBytes=2048;
    // Language, mode, theme and resource preset. Never restore a target or selection.
    std::string options="0001";
    std::vector<Summary> history;
    bool set(const std::string& value) {
        if(value.size()!=4 || value.find_first_not_of("012")!=std::string::npos ||
           value[0]>'1' || value[1]>'1') return false;
        options=value;
        return true;
    }
    void add(Summary entry) {
        if(history.size()==10) history.erase(history.begin());
        history.push_back(entry);
    }
    std::string save() const {
        std::ostringstream out;
        out<<"D1 "<<options<<" "<<history.size()<<"\n";
        for(const auto& r:history)
            out<<r.engine<<" "<<r.files<<" "<<r.skipped<<" "<<r.errors<<" "<<r.ms<<" "<<r.read<<"\n";
        return out.str();
    }
    bool load(const std::string& text) {
        if(text.size()>maxBytes || text.find_first_not_of("D0123456789 \n")!=std::string::npos) return false;
        State parsed;
        std::istringstream in(text);
        std::string version, settings;
        unsigned count=0;
        if(!(in>>version>>settings>>count) || version!="D1" || !parsed.set(settings) || count>10) return false;
        for(unsigned i=0;i<count;++i){
            Summary r{};
            if(!(in>>r.engine>>r.files>>r.skipped>>r.errors>>r.ms>>r.read) || r.engine>2) return false;
            parsed.add(r);
        }
        if(parsed.save()!=text) return false;
        *this=parsed;
        return true;
    }
};
}
