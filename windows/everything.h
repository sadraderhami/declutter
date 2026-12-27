#pragma once
#include "scope.h"
#include <bcrypt.h>
#include <algorithm>
#pragma comment(lib,"bcrypt.lib")
#pragma comment(lib,"user32.lib")

namespace scan::everything {
// Only talk to the executable from the pinned x64 1.4.1.1032 archive.
inline bool trusted(HWND server,DWORD& pid) {
    if(!server || !GetWindowThreadProcessId(server,&pid)) return false;
    auto process=hold(OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION,FALSE,pid));
    wchar_t name[MAX_PATH]{};
    DWORD n=MAX_PATH;
    if(!process || !QueryFullProcessImageNameW(process.get(),0,name,&n) ||
       !supported(Path(name,3)) || (GetFileAttributesW(name)&unsafe)) return false;
    auto file=hold(CreateFileW(name,GENERIC_READ,FILE_SHARE_READ,nullptr,OPEN_EXISTING,
        FILE_FLAG_OPEN_REPARSE_POINT|FILE_FLAG_OPEN_NO_RECALL,nullptr));
    LARGE_INTEGER size{};
    if(!file || !GetFileSizeEx(file.get(),&size) || size.QuadPart<=0 || size.QuadPart>8000000) return false;
    std::vector<BYTE> data(size.LowPart);
    DWORD got=0;
    if(!ReadFile(file.get(),data.data(),size.LowPart,&got,nullptr) || got!=size.LowPart) return false;
    BYTE digest[32]{};
    BCRYPT_ALG_HANDLE provider{};
    if(BCryptOpenAlgorithmProvider(&provider,BCRYPT_SHA256_ALGORITHM,nullptr,0)<0) return false;
    auto status=BCryptHash(provider,nullptr,0,data.data(),got,digest,32);
    BCryptCloseAlgorithmProvider(provider,0);
    if(status<0) return false;
    Path hex;
    for(auto b:digest){
        constexpr auto digits=L"0123456789abcdef";
        hex+=digits[b>>4];hex+=digits[b&15];
    }
    return hex==L"f191f756996a14a11e5445fa7103d302efd510cf2fbf920e6c0c8ed51d512e36";
}

// Everything IPC v1 Unicode. The receiver lives on the scan worker only.
struct Receiver {
    DWORD token=0;
    std::vector<DWORD> words;
    size_t length=0;
    HWND hwnd=nullptr;
    ~Receiver(){if(hwnd) DestroyWindow(hwnd);}
    static LRESULT CALLBACK receive(HWND h,UINT msg,WPARAM wp,LPARAM lp){
        if(msg==WM_COPYDATA){
            auto self=reinterpret_cast<Receiver*>(GetWindowLongPtrW(h,GWLP_USERDATA));
            auto packet=reinterpret_cast<COPYDATASTRUCT*>(lp);
            if(!self || !packet || !packet->lpData || packet->dwData!=self->token ||
               packet->cbData<28 || packet->cbData>4194304 || self->length) return FALSE;
            self->length=packet->cbData;
            memcpy(self->words.data(),packet->lpData,self->length);
            return TRUE;
        }
        return DefWindowProcW(h,msg,wp,lp);
    }
    bool open(){
        words.resize(4194304/4);
        WNDCLASSW wc{};
        wc.lpfnWndProc=receive;wc.hInstance=GetModuleHandleW(nullptr);wc.lpszClassName=L"DeclutterIndexReply";
        if(!RegisterClassW(&wc) && GetLastError()!=ERROR_CLASS_ALREADY_EXISTS) return false;
        hwnd=CreateWindowW(wc.lpszClassName,L"",0,0,0,0,0,HWND_MESSAGE,nullptr,wc.hInstance,nullptr);
        if(!hwnd) return false;
        SetWindowLongPtrW(hwnd,GWLP_USERDATA,reinterpret_cast<LONG_PTR>(this));
        return true;
    }
    bool field(DWORD offset,Path& value) const {
        if(offset<28+12*words[5] || offset>=length || offset%2) return false;
        const auto p=reinterpret_cast<const wchar_t*>(reinterpret_cast<const BYTE*>(words.data())+offset);
        size_t max=(length-offset)/2;
        size_t n=wcsnlen(p,max);
        if(!n || n==max) return false;
        value.assign(p,n);
        return true;
    }
};
// A stale parent invalidates the whole indexed pass, just like a missing file.
// The caller discards accumulated rows before starting Windows enumeration.
struct CandidateCursor {
    Parents parents;
    Path pinned;
    bool accept(const Path& root,const std::vector<Rule>& rules,Control& control,
                Report& out,Path& folder,const Path& name){
        if(folder.back()!=L'\\') folder+=L'\\';
        if(!within(root,folder)) return false;
        ++control.processed;
        const Path rel=folder.substr(root.size())+name;
        if(!safeComponent(name) || folder.size()+name.size()>=MAX_PATH-2 || policy(rel,rules)==Access::exclude){
            ++out.skipped;return true;
        }
        if(folder!=pinned){
            parents.handles.clear();
            pinned.clear();
            if(!parents.pin(folder)) return false;
            pinned=folder;
        }
        const auto errors=out.errors;
        if(inspect(root,rel,out,rules,true) || out.errors!=errors) return false;
        return true;
    }
};
inline bool query(const Path& root,const std::vector<Rule>& rules,Control& control,Report& out){
    HWND server=FindWindowW(L"EVERYTHING_TASKBAR_NOTIFICATION",nullptr);
    DWORD pid=0;
    if(!trusted(server,pid)) return false;
    DWORD_PTR answer=0;
    constexpr UINT flags=SMTO_ABORTIFHUNG|SMTO_ERRORONEXIT;
    if(!SendMessageTimeoutW(server,WM_USER,401,0,flags,1500,&answer) || !answer) return false;
    Receiver reply;
    if(!reply.open()) return false;
    const Path search=L"file: path:\""+root+L"\"";
    constexpr DWORD batch=1024;
    DWORD total=0;
    CandidateCursor cursor;
    for(DWORD offset=0;;offset+=batch){
        if(control.stop()) return false;
        DWORD owner=0;
        if(!GetWindowThreadProcessId(server,&owner) || owner!=pid) return false;
        reply.length=0;
        ++reply.token;
        const DWORD bytes=20+static_cast<DWORD>((search.size()+1)*2);
        std::vector<DWORD> request((bytes+3)/4);
        request[0]=HandleToULong(reply.hwnd); request[1]=reply.token;
        request[3]=offset;request[4]=batch;
        memcpy(request.data()+5,search.c_str(),bytes-20);
        COPYDATASTRUCT packet{2,bytes,request.data()};
        if(!SendMessageTimeoutW(server,WM_COPYDATA,reinterpret_cast<WPARAM>(reply.hwnd),
            reinterpret_cast<LPARAM>(&packet),flags,3000,&answer) || !answer) return false;
        const auto deadline=GetTickCount64()+4000;
        while(!reply.length){
            MSG msg{};
            PeekMessageW(&msg,reply.hwnd,0,0,PM_NOREMOVE);
            if(control.cancel || GetTickCount64()>=deadline) return false;
            if(!reply.length) MsgWaitForMultipleObjects(0,nullptr,FALSE,40,QS_SENDMESSAGE);
        }
        auto& data=reply.words;
        if(!offset) total=data[2];
        if(!total || total>3000000 || data[2]!=total || data[6]!=offset ||
           data[5]!=std::min(batch,total-offset) || reply.length<28+12*data[5]) return false;
        for(DWORD i=0;i<data[5];++i){
            if(control.stop()) return false;
            const DWORD j=7+3*i;
            Path folder,name;
            if(data[j]&1 || !reply.field(data[j+1],name) || !reply.field(data[j+2],folder)) return false;
            if(!cursor.accept(root,rules,control,out,folder,name)) return false;
        }
        if(offset+data[5]==total) return !out.rows.empty();
    }
}
}
