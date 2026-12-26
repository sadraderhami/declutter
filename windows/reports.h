#pragma once
#include <cstdint>
#include <sstream>
#include <string>
#include <utility>
#include <vector>

// Only fixed labels and numeric fields cross this boundary. Never serialize a path or inventory.
namespace reports {
template<class Review> const char* engine(const Review& r) {
    return r.indexed?"Everything (index snapshot)":r.fallback?"Windows (fallback)":"Windows";
}
template<class Review> std::string csv(const Review& r) {
    std::ostringstream out;
    out<<"ID,Bytes,Group,Old,Large,EmptyFolder,Locked,Selected\r\n";
    size_t id=0;
    for(const auto& item:r.items)
        out<<++id<<','<<item.size<<','<<item.group<<','<<item.old<<','<<item.large
           <<','<<item.folder<<','<<item.locked<<','<<item.picked<<"\r\n";
    return out.str();
}
template<class Review> std::string summary(const Review& r) {
    std::ostringstream out;
    out<<"Engine: "<<engine(r)<<"\nFiles scanned: "<<r.scanned<<"\nSkipped: "<<r.skipped
       <<"\nErrors: "<<r.errors<<"\nElapsed ms: "<<r.ms<<"\nBytes read for duplicates: "<<r.read
       <<"\nReview items: "<<r.items.size()<<"\nSelected logical bytes: "<<r.selected()<<"\n";
    if(r.errors) out<<"Partial results. Some entries could not be checked.\n";
    if(r.indexed) out<<"Index coverage may be incomplete. Empty folders are not included.\n";
    return out.str();
}
template<class Review> std::string html(const Review& r) {
    std::ostringstream out;
    out<<"<!doctype html><html lang=en><meta charset=utf-8><title>Declutter scan report</title>"
       <<"<style>body{max-width:60rem;margin:3rem auto;padding:1rem;font:16px system-ui;color:#201c30}"
       <<"th,td{padding:.5rem;text-align:right;border-bottom:1px solid #ccc}pre{white-space:pre-wrap;line-height:1.6}</style>"
       <<"<h1>Declutter scan report</h1><p>Simulation only. No files changed. Names and paths are omitted.</p><pre>"
       <<summary(r)<<"</pre><h2>Review items</h2><p>IDs apply to this report. Zero means no duplicate group.</p>"
       <<"<table><thead><tr><th>ID<th>Bytes<th>Group<th>Old<th>Large<th>Empty folder<th>Locked<th>Selected</tr></thead><tbody>";
    size_t id=0;
    for(const auto& item:r.items){
        out<<"<tr><td>"<<++id<<"<td>"<<item.size<<"<td>"<<item.group;
        for(bool flag:{item.old,item.large,item.folder,item.locked,item.picked})out<<"<td>"<<(flag?"Yes":"No");
        out<<"</tr>";
    }
    return out.str()+"</tbody></table></html>";
}

// ZIP store method for the small fixed set of diagnostic records. No external archiver.
inline std::string archive(const std::vector<std::pair<std::string,std::string>>& files) {
    std::string bytes, catalog;
    auto append=[](std::string& target, size_t value, unsigned count=2){
        for(unsigned i=0;i<count;++i)target.push_back(static_cast<char>((value>>(8*i))&255));
    };
    for(const auto& entry:files){
        const auto& name=entry.first;
        const auto& body=entry.second;
        uint32_t crc=0xffffffffu;
        for(unsigned char c:body){
            crc^=c;
            for(int i=0;i<8;++i)crc=(crc>>1)^((crc&1)?0xedb88320u:0u);
        }
        const auto offset=bytes.size();
        std::string fields;
        append(fields,20);append(fields,0);append(fields,0);append(fields,0);append(fields,33);
        crc^=0xffffffffu;append(fields,crc,4);append(fields,body.size(),4);append(fields,body.size(),4);
        append(fields,name.size());append(fields,0);
        bytes+="PK\x03\x04"+fields+name+body;
        catalog+="PK\x01\x02";
        append(catalog,20);catalog+=fields;catalog.append(10,'\0');append(catalog,offset,4);catalog+=name;
    }
    const auto start=bytes.size();
    bytes+=catalog;bytes+="PK\x05\x06";bytes.append(4,'\0');
    append(bytes,files.size());append(bytes,files.size());append(bytes,catalog.size(),4);
    append(bytes,start,4);append(bytes,0);
    return bytes;
}
template<class Review> std::string diagnostics(const Review& r,const std::string& options,unsigned processors){
    return archive({{"summary.txt","Declutter read-only preview\n"+summary(r)+
        "Unavailable: crash records, event logs, hardware inventory.\n"},
        {"system.json","{\"platform\":\"Windows x64\",\"logicalProcessors\":"+std::to_string(processors)+"}"},
        {"settings.json","{\"language\":"+options.substr(0,1)+",\"advanced\":"+options.substr(1,1)+
         ",\"theme\":"+options.substr(2,1)+",\"resources\":"+options.substr(3,1)+"}"}});
}
}
