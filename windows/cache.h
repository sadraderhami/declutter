#pragma once
#include <array>
#include <cstdint>
#include <cstring>
#include <map>
#include <string>

namespace portable {
// x64, little endian. No paths, file content or selection state.
using Key=std::array<uint64_t,8>;
using Fingerprint=std::array<unsigned char,32>;
struct Cache {
    static constexpr size_t limit=16384, width=sizeof(Key)+sizeof(Fingerprint);
    static constexpr size_t maxBytes=5+sizeof(uint32_t)+limit*width;
    static constexpr auto filename=L"fingerprints-v1.bin";
    bool enabled=false;
    std::map<Key,Fingerprint> entries;
    void put(const Key& key,const Fingerprint& value){
        if(!enabled) return;
        if(entries.size()>=limit) entries.erase(entries.begin());
        entries[key]=value;
    }
    // Detect accidental damage. A cache hit is never proof that two files match.
    static uint32_t checksum(const std::string& bytes,size_t count){
        uint32_t result=2166136261u;
        for(size_t i=0;i<count;++i)result=(result^static_cast<unsigned char>(bytes[i]))*16777619u;
        return result;
    }
    std::string save() const {
        std::string bytes=enabled?"DCF11":"DCF10";
        if(enabled) for(const auto& entry:entries){
            bytes.append(reinterpret_cast<const char*>(entry.first.data()),sizeof(Key));
            bytes.append(reinterpret_cast<const char*>(entry.second.data()),sizeof(Fingerprint));
        }
        const auto check=checksum(bytes,bytes.size());
        bytes.append(reinterpret_cast<const char*>(&check),sizeof(check));
        return bytes;
    }
    bool load(const std::string& bytes){
        if(bytes.size()<9 || bytes.size()>maxBytes || (bytes.size()-9)%width ||
           (bytes.compare(0,5,"DCF11") && (bytes.compare(0,5,"DCF10") || bytes.size()!=9)))return false;
        uint32_t check=0;
        std::memcpy(&check,bytes.data()+bytes.size()-4,sizeof(check));
        if(check!=checksum(bytes,bytes.size()-4))return false;
        enabled=bytes[4]=='1';
        entries.clear();
        for(size_t i=5;i<bytes.size()-4;i+=width){
            Key key{};
            Fingerprint value{};
            std::memcpy(key.data(),bytes.data()+i,sizeof(key));
            std::memcpy(value.data(),bytes.data()+i+sizeof(key),sizeof(value));
            put(key,value);
        }
        return true;
    }
};
}
