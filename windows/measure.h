#pragma once
#include "index.h"

// A separate metadata-only view. Scope is fixed by the category, never by a web path.
namespace measure {
using scan::Path;
struct Result {
    bool available=false;
    unsigned files=0;
    unsigned long long bytes=0;
    unsigned skipped=0;
};
struct Search {
    HANDLE value;
    ~Search(){if(value!=INVALID_HANDLE_VALUE)FindClose(value);}
};
// Pin each component of a known cache location without relaxing the generic scan policy.
inline bool descend(scan::Parents& pins,Path& base,const Path& relative){
    size_t from=0;
    while(from<relative.size()){
        const auto end=relative.find(L'\\',from);
        const Path part=relative.substr(from,end-from);
        if(!scan::safeComponent(part) || base.size()+part.size()>=MAX_PATH-3)return false;
        base+=part;
        const auto attributes=GetFileAttributesW(base.c_str());
        if((attributes&scan::unsafe) || !(attributes&FILE_ATTRIBUTE_DIRECTORY))return false;
        auto dir=scan::hold(CreateFileW(base.c_str(),FILE_READ_ATTRIBUTES,FILE_SHARE_READ|FILE_SHARE_WRITE,
            nullptr,OPEN_EXISTING,FILE_FLAG_BACKUP_SEMANTICS|FILE_FLAG_OPEN_REPARSE_POINT|FILE_FLAG_OPEN_NO_RECALL,nullptr));
        BY_HANDLE_FILE_INFORMATION info{};
        if(!dir || !GetFileInformationByHandle(dir.get(),&info) || (info.dwFileAttributes&scan::unsafe) ||
           !(info.dwFileAttributes&FILE_ATTRIBUTE_DIRECTORY) || !scan::canonical(dir.get(),base))return false;
        pins.handles.push_back(dir);
        base+=L'\\';
        if(end==Path::npos)break;
        from=end+1;
    }
    return true;
}
inline void total(const Path& base,bool temporary,const std::atomic<bool>& stop,Result& result){
    WIN32_FIND_DATAW entry{};
    Search search{FindFirstFileW((base+L"*").c_str(),&entry)};
    if(search.value==INVALID_HANDLE_VALUE){++result.skipped;return;}
    result.available=true;
    do {
        if(stop)return;
        const Path name=entry.cFileName;
        if(name==L"." || name==L"..")continue;
        if((entry.dwFileAttributes&(FILE_ATTRIBUTE_DIRECTORY|scan::unsafe)) ||
           name.size()+base.size()>=MAX_PATH || !scan::safeComponent(name)){++result.skipped;continue;}
        if(temporary && scan::candidateKind(name)!=1)continue;
        scan::Report record;
        scan::inspect(base,name,record,{},true);
        if(record.rows.size()!=1){++result.skipped;continue;}
        ++result.files;
        result.bytes+=record.rows.begin()->second.size;
    }while(FindNextFileW(search.value,&entry));
    if(GetLastError()!=ERROR_NO_MORE_FILES)++result.skipped;
}
inline Result check(Path local,unsigned id,const std::atomic<bool>& stop){
    static constexpr const wchar_t* locations[]={
        L"Google\\Chrome\\User Data\\Default\\Cache\\Cache_Data",
        L"Microsoft\\Edge\\User Data\\Default\\Cache\\Cache_Data",
        L"Mozilla\\Firefox\\Profiles",
        L"BraveSoftware\\Brave-Browser\\User Data\\Default\\Cache\\Cache_Data",
        L"Temp"};
    scan::Parents pins;
    Result result;
    if(id>=5 || stop || !scan::supported(local) || !pins.pin(local) || !descend(pins,local,locations[id]))return {};
    if(id==2){
        WIN32_FIND_DATAW entry{};
        Search profiles{FindFirstFileW((local+L"*").c_str(),&entry)};
        if(profiles.value==INVALID_HANDLE_VALUE)return {};
        do{
            if(stop)return {};
            const Path profile=entry.cFileName;
            if(profile==L"." || profile==L".." || !(entry.dwFileAttributes&FILE_ATTRIBUTE_DIRECTORY))continue;
            scan::Parents child;
            Path sub=local;
            if(!scan::safeComponent(profile) || !descend(child,sub,profile+L"\\cache2\\entries")){++result.skipped;continue;}
            total(sub,false,stop,result);
        }while(FindNextFileW(profiles.value,&entry));
        if(GetLastError()!=ERROR_NO_MORE_FILES)++result.skipped;
    }else total(local,id==4,stop,result);
    return stop?Result{}:result;
}
}
