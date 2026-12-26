#pragma once
#include "index.h"
#include "preferences.h"
#include "cache.h"

namespace portable {
// Keep the application directory pinned while the WebView and settings store use it.
// Unknown formats, aliases and linked files always leave the existing data untouched.
template<class Data> struct FileStore {
    Data state;
    scan::Handle directory;
    scan::Path path;
    bool writable=false,firstVisit=false;
    void open(const scan::Path& dir) {
        directory=scan::hold(CreateFileW(dir.c_str(),FILE_READ_ATTRIBUTES,FILE_SHARE_READ|FILE_SHARE_WRITE,
            nullptr,OPEN_EXISTING,FILE_FLAG_BACKUP_SEMANTICS|FILE_FLAG_OPEN_REPARSE_POINT,nullptr));
        BY_HANDLE_FILE_INFORMATION info{};
        if(!directory || !GetFileInformationByHandle(directory.get(),&info) ||
           !(info.dwFileAttributes&FILE_ATTRIBUTE_DIRECTORY) || (info.dwFileAttributes&scan::unsafe) ||
           !scan::canonical(directory.get(),dir)) return;
        path=dir+L"\\"+Data::filename;
        auto file=scan::hold(CreateFileW(path.c_str(),GENERIC_READ,FILE_SHARE_READ,nullptr,OPEN_EXISTING,
            FILE_FLAG_OPEN_REPARSE_POINT|FILE_FLAG_OPEN_NO_RECALL,nullptr));
        if(!file){
            writable=GetLastError()==ERROR_FILE_NOT_FOUND;
            firstVisit=writable;
            return;
        }
        if(!GetFileInformationByHandle(file.get(),&info) || info.nNumberOfLinks!=1 ||
           (info.dwFileAttributes&(scan::unsafe|FILE_ATTRIBUTE_DIRECTORY|FILE_ATTRIBUTE_READONLY)) ||
           info.nFileSizeHigh || info.nFileSizeLow>Data::maxBytes || !scan::canonical(file.get(),path)) return;
        std::string bytes(info.nFileSizeLow,'\0');
        DWORD got=0;
        writable=ReadFile(file.get(),bytes.data(),info.nFileSizeLow,&got,nullptr) &&
                 got==info.nFileSizeLow && state.load(bytes);
    }
    bool save() {
        if(!writable) return false;
        const auto pending=path+L"."+std::to_wstring(GetCurrentProcessId())+L".tmp";
        auto file=scan::hold(CreateFileW(pending.c_str(),GENERIC_WRITE,0,nullptr,CREATE_NEW,
            FILE_ATTRIBUTE_NORMAL,nullptr));
        if(!file) return writable=false;
        const auto data=state.save();
        DWORD written=0;
        bool ok=WriteFile(file.get(),data.data(),static_cast<DWORD>(data.size()),&written,nullptr) &&
                written==data.size() && FlushFileBuffers(file.get());
        file.reset();
        if(ok) ok=MoveFileExW(pending.c_str(),path.c_str(),MOVEFILE_REPLACE_EXISTING|MOVEFILE_WRITE_THROUGH)!=FALSE;
        if(ok) firstVisit=false;
        writable=ok;
        return ok;
    }
};
using Store=FileStore<State>;
using CacheStore=FileStore<Cache>;
}
