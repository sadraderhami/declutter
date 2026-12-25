#pragma once
#include <windows.h>
#include <algorithm>
#include <string>
#include <vector>
#pragma comment(lib,"advapi32.lib")

namespace inventory {
struct Program {
    std::wstring name;
    DWORD kib;
};
struct Catalog {
    std::vector<Program> programs;
    unsigned errors=0;
    bool loaded=false;
    static DWORD number(HKEY key,const wchar_t* field) {
        DWORD value{},bytes=sizeof(value);
        return RegGetValueW(key,nullptr,field,RRF_RT_REG_DWORD,nullptr,&value,&bytes)==ERROR_SUCCESS ? value:0;
    }
    void read(HKEY hive,REGSAM view) {
        HKEY root{};
        const LONG opened=RegOpenKeyExW(hive,L"Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall",
            0,KEY_ENUMERATE_SUB_KEYS|view,&root);
        if(opened==ERROR_FILE_NOT_FOUND) return;
        if(opened!=ERROR_SUCCESS){++errors;return;}
        for(DWORD index=0;;++index){
            wchar_t key[256]{};
            DWORD length=256;
            const LONG result=RegEnumKeyExW(root,index,key,&length,nullptr,nullptr,nullptr,nullptr);
            if(result==ERROR_NO_MORE_ITEMS) break;
            if(result!=ERROR_SUCCESS){++errors;break;}
            HKEY entry{};
            if(RegOpenKeyExW(root,key,0,KEY_QUERY_VALUE|view,&entry)!=ERROR_SUCCESS){++errors;continue;}
            wchar_t display[512]{};
            DWORD bytes=sizeof(display);
            if(!number(entry,L"SystemComponent") &&
               RegGetValueW(entry,nullptr,L"DisplayName",RRF_RT_REG_SZ,nullptr,display,&bytes)==ERROR_SUCCESS && display[0]){
                std::wstring name(display);
                for(auto& ch:name) if(ch<32 || (ch>=0x202a && ch<=0x202e) || (ch>=0x2066 && ch<=0x2069)) ch=L' ';
                programs.push_back({name,number(entry,L"EstimatedSize")});
            }
            RegCloseKey(entry);
        }
        RegCloseKey(root);
    }
    void load(){
        programs.clear();errors=0;
        read(HKEY_CURRENT_USER,KEY_WOW64_64KEY);
        read(HKEY_LOCAL_MACHINE,KEY_WOW64_64KEY);
        read(HKEY_LOCAL_MACHINE,KEY_WOW64_32KEY);
        loaded=true;
    }
    void sort(bool bySize){
        std::sort(programs.begin(),programs.end(),[bySize](const Program& a,const Program& b){
            if(bySize && a.kib!=b.kib) return a.kib>b.kib;
            return _wcsicmp(a.name.c_str(),b.name.c_str())<0;
        });
    }
};
}
