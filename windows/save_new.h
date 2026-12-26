#pragma once
#include "index.h"
namespace scan {
inline bool createExport(const Path& target,const std::string& bytes){
    const auto slash=target.find_last_of(L'\\');
    if(slash==Path::npos || target.size()>=MAX_PATH || !supported(target.substr(0,slash+1)) ||
       !safeComponent(target.substr(slash+1)) || target.find(L':',2)!=Path::npos) return false;
    Parents parents;
    if(!parents.pin(target)) return false;
    auto file=hold(CreateFileW(target.c_str(),GENERIC_WRITE,0,nullptr,CREATE_NEW,
        FILE_ATTRIBUTE_NORMAL|FILE_FLAG_OPEN_REPARSE_POINT,nullptr));
    if(!file) return false;
    for(size_t offset=0;offset<bytes.size();){
        const auto block=static_cast<DWORD>(std::min<size_t>(1048576,bytes.size()-offset));
        DWORD written=0;
        if(!WriteFile(file.get(),bytes.data()+offset,block,&written,nullptr) || written!=block) return false;
        offset+=written;
    }
    return FlushFileBuffers(file.get())!=FALSE;
}

}
