// Included inside the app namespace, after the native commands.
using Microsoft::WRL::Callback;
using Microsoft::WRL::ComPtr;
ComPtr<ICoreWebView2Controller> controller;
ComPtr<ICoreWebView2> view;
bool webActive=false,webTest=false,webPassed=false,selectedOnly=false,loading=false;
size_t offset=0;
int webStep=7;
constexpr UINT webAction=WM_APP+2;
Path quotedText(const Path& text){
    Path result=L"\"";
    for(auto c:text){
        if(c==L'\\'||c==L'"') result+=L'\\';
        result+=c<32?L' ':c;
    }
    return result+L"\"";
}
// Stream a bounded batch only when the page has consumed the previous one.
void postStorage(size_t first){
    if(first>review.storage.size()) return;
    const auto end=std::min(first+2048,review.storage.size());
    std::wostringstream out;
    out<<L"{\"first\":"<<first<<L",\"batch\":[";
    for(size_t i=first;i<end;++i){
        const auto& f=review.storage[i];
        if(i!=first) out<<L",";
        out<<L"["<<quotedText(f.name)<<L","<<f.size<<L","<<f.allocated<<L","<<f.modified<<L","<<f.suggestion;
        if(f.suggestion>=0){
            const auto& item=review.items[f.suggestion];
            out<<L","<<item.group<<L","<<item.old<<L","<<item.large<<L","<<item.locked<<L","<<item.picked<<L","<<item.kind;
        }
        out<<L"]";
    }
    out<<L"]}";
    if(FAILED(view->PostWebMessageAsJson(out.str().c_str()))) webStep=20;
}
constexpr UINT measurementFinished=WM_APP+3;
std::thread measurementThread;
std::atomic<bool> cancelMeasurement{false};
int measuring=-1;
measure::Result measurements[5]{},pendingMeasurement{};
bool measured[5]{};
void beginMeasurement(int index){
    PWSTR folder=nullptr;
    if(FAILED(SHGetKnownFolderPath(FOLDERID_LocalAppData,KF_FLAG_DONT_VERIFY,nullptr,&folder))){
        measured[index]=true;measurements[index]={};return;
    }
    const Path local=Path(folder)+L"\\";
    CoTaskMemFree(folder);
    cancelMeasurement=false;
    measuring=index;
    try{
        measurementThread=std::thread([local,index]{
            try{pendingMeasurement=measure::check(local,static_cast<unsigned>(index),cancelMeasurement);}
            catch(...){pendingMeasurement={};}
            PostMessageW(window,measurementFinished,0,0);
        });
    }catch(...){measuring=-1;measured[index]=true;measurements[index]={};}
}

void postState(int changed=-1){
    if(!view) return;
    std::wostringstream out;
    out<<L"{\"root\":"<<quotedText(root)<<L",\"done\":"<<hasScan<<L",\"busy\":"<<busy
       <<L",\"canceled\":"<<control.cancel.load()<<L",\"paused\":"<<control.paused.load()<<L",\"status\":\"…\",\"indexed\":"<<review.indexed
       <<L",\"summary\":"<<quotedText(counts(review))<<L",\"selected\":"<<review.selected();
    wchar_t systemDir[MAX_PATH]{};
    GetWindowsDirectoryW(systemDir,MAX_PATH);
    Path disk=(root.empty()?Path(systemDir):root).substr(0,3);
    ULARGE_INTEGER capacity{},available{};
    if(GetDiskFreeSpaceExW(disk.c_str(),&available,&capacity,nullptr) && capacity.QuadPart)
        out<<L",\"disk\":{\"name\":"<<quotedText(disk)<<L",\"free\":"<<available.QuadPart<<L",\"total\":"<<capacity.QuadPart<<L"}";
    size_t count=0;
    for(const auto& i:review.items) if(i.picked) ++count;
    out<<L",\"noFlags\":"<<review.items.empty();
    size_t total=selectedOnly?count:review.items.size();
    if(offset>=total) offset=total?(total-1)/40*40:0;
    out<<L",\"count\":"<<count<<L",\"total\":"<<total<<L",\"offset\":"<<offset<<L",\"rows\":[";
    size_t seen=0,seenIndex=0;
    for(size_t id=selectedOnly?0:offset;id<review.items.size() && seen<40;++id){
        const auto& i=review.items[id];
        if(selectedOnly && !i.picked) continue;
        if(selectedOnly && seenIndex++<offset) continue;
        if(seen++) out<<L",";
        out<<L"["<<id<<L","<<quotedText(i.name)<<L","<<i.size<<L","<<i.group<<L","<<i.old<<L","
           <<i.large<<L","<<i.folder<<L","<<i.locked<<L","<<i.picked<<L","<<i.kind<<L"]";
    }
    out<<L"],\"cacheAvailable\":"<<scanCache.writable<<L",\"cacheEnabled\":"<<scanCache.state.enabled
       <<L",\"reused\":"<<review.reused;
    const auto& options=store.state.options;
    out<<L",\"preferences\":\""<<Path(options.begin(),options.end())<<L"\",\"portable\":"<<store.writable<<L",\"firstVisit\":"<<store.firstVisit
       <<L",\"files\":"<<review.scanned<<L",\"ms\":"<<review.ms<<L",\"read\":"<<review.read
       <<L",\"errors\":"<<review.errors<<L",\"skipped\":"<<review.skipped<<L",\"history\":[";
    for(auto i=history.rbegin();i!=history.rend();++i){
        if(i!=history.rbegin()) out<<L",";
        out<<quotedText(*i);
    }
    out<<L"]";
    out<<L",\"measuring\":"<<measuring<<L",\"measurements\":[";
    for(int i=0;i<5;++i){
        if(i)out<<L",";
        const auto& result=measurements[i];
        if(!measured[i])out<<L"null";
        else out<<L"["<<result.available<<L","<<result.files<<L","<<result.bytes<<L","<<result.skipped<<L"]";
    }
    out<<L"]";
    if(apps.loaded){
        out<<L",\"bySize\":"<<bySize<<L",\"appErrors\":"<<apps.errors<<L",\"apps\":[";
        bool comma=false;
        for(const auto& app:apps.programs){
            if(comma) out<<L",";
            comma=true;
            out<<L"["<<quotedText(app.name)<<L","<<app.kib<<L"]";
        }
        out<<L"]";
    }
    out<<L",\"entries\":"<<review.storage.size();
    if(changed>=0){
        const auto& item=review.items[changed];
        out<<L",\"changed\":["<<changed<<L","<<item.locked<<L","<<item.picked<<L"]";
    }
    if(webTest && hasScan) out<<L",\"testRows\":true";
    out<<L"}";
    if(FAILED(view->PostWebMessageAsJson(out.str().c_str()))) webStep=20;
}
void webBounds(){
    RECT bounds{};
    GetClientRect(window,&bounds);
    if(controller) controller->put_Bounds(bounds);
}
void webFallback(){
    loading=false;
    KillTimer(window,2);
    if(controller) controller->Close();
    controller.Reset(); view.Reset();
    SetWindowTextW(window,L"Declutter · Native fallback (WebView2 unavailable)");
    if(webTest) PostMessageW(window,WM_CLOSE,0,0);
    else EnableWindow(window,TRUE);
}
void handleWeb(const Path& action){
    if(!view || closing) return;
    if(action==L"ready" && loading){
        loading=false;webActive=true;
        KillTimer(window,2);
        for(int id=1;id<End;++id) ShowWindow(widgets[id],SW_HIDE);
        EnableWindow(window,TRUE);
        webBounds();
        controller->put_IsVisible(TRUE);
        if(webTest){
            webStep=12;
            wchar_t fixture[MAX_PATH]{};
            GetFullPathNameW(L"fixture",MAX_PATH,fixture,nullptr);
            root=Path(fixture)+L"\\";
            start();
        }
    } else if(action==L"init"){webStep=11;postState();return;}
    else if(!webActive) return;
    else if(webTest && (action==L"checked" || action==L"missing")){
        webPassed=action==L"checked" && review.items.size()==2 && (review.items.front().picked || review.items.back().picked);
        webStep=action==L"missing"?21:22;
        PostMessageW(window,WM_CLOSE,0,0);
        return;
    }
    else if(action.size()==9 && action.rfind(L"prefs",0)==0){
        const auto value=action.substr(5);
        if(value.find_first_not_of(L"012")!=Path::npos) return;
        std::string digits;
        for(wchar_t c:value) digits.push_back(static_cast<char>(c));
        if(!store.state.set(digits)) return;
        fa=value[0]==L'1';
        if(store.save()) return;
    }
    else if(action==L"clearHistory"){
        store.state.history.clear();history.clear();store.save();
    }
    else if(action==L"selected" || action==L"all"){selectedOnly=action==L"selected";offset=0;}
    else if(action==L"fa"||action==L"en"){fa=action==L"fa";rebuildHistory();}
    else if(busy){
        if(action==L"stopNative") control.cancel=true;
        if(action==L"pauseNative") control.paused=!control.paused;
    } else if(action==L"cancelMeasurement"){cancelMeasurement=true;}
    else if(action.size()==8 && action.rfind(L"measure",0)==0 && action[7]>=L'0' && action[7]<=L'4'){
        if(measuring<0)beginMeasurement(action[7]-L'0');
    } else if(action==L"enableCache" || action==L"clearCache"){
        if(!scanCache.writable) return;
        if(action==L"enableCache") scanCache.state.enabled=!scanCache.state.enabled;
        if(!scanCache.state.enabled || action==L"clearCache")scanCache.state.entries.clear();
        if(!scanCache.save())info(t(L"Could not update the disk cache.",L"ذخیره تغییرات کش ممکن نیست."));
        else if(action==L"clearCache")info(t(L"Scan cache cleared.",L"کش اسکن پاک شد."));
    } else if(action==L"chooseNative"){choose();offset=0;}
    else if((action.size()==6 && action.compare(0,3,L"run")==0 &&
            (action[3]==L'0'||action[3]==L'1') && (action[4]==L'0'||action[4]==L'1') &&
            action[5]>=L'0' && action[5]<=L'4')){
        smart=action[3]==L'1';automatic=action[4]==L'0';age=action[5]-L'0';
        offset=0;selectedOnly=false;
        if(!root.empty() && measuring<0) start();
    } else if(hasScan && action.rfind(L"tree",0)==0){
        postStorage(wcstoul(action.c_str()+4,nullptr,10));
        return;
    } else if(action==L"resetScan"){review={};hasScan=false;offset=0;}
    else if(hasScan && (action==L"saveCsv" || action==L"saveHtml" || action==L"saveDiagnostics")){
        exportReport(action);
        return;
    }
    else if(action==L"exportNative") copyCsv();
    else if(action==L"inventory"){apps.load();apps.sort(bySize);}
    else if(action==L"sortApps"){bySize=!bySize;apps.sort(bySize);}
    else if(action==L"nextNative") offset+=40;
    else if(action==L"prevNative" && offset>=40) offset-=40;
    else {
        const bool lock=action.rfind(L"guard",0)==0;
        if(!lock && action.rfind(L"file",0)!=0) return;
        const Path number=action.substr(lock?5:4);
        if(number.empty() || number.size()>9 || number.find_first_not_of(L"0123456789")!=Path::npos) return;
        const size_t id=wcstoul(number.c_str(),nullptr,10);
        if(id>=review.items.size()) return;
        auto& item=review.items[id];
        if(lock){
            if(item.picked) review.toggle(id);
            item.locked=!item.locked;
        } else if(!review.toggle(id)) info(t(L"Locked or last independent copy.",L"قفل یا آخرین نسخه مستقل است."));
        postState(static_cast<int>(id));
        return;
    }
    postState();
}
HRESULT openPage(){
    ComPtr<ICoreWebView2Settings> settings;
    if(FAILED(view->get_Settings(&settings))) return E_FAIL;
    settings->put_AreHostObjectsAllowed(FALSE);
    settings->put_AreDevToolsEnabled(FALSE);
    settings->put_AreDefaultContextMenusEnabled(FALSE);
    ComPtr<ICoreWebView2Settings3> accelerator;
    if(SUCCEEDED(settings.As(&accelerator))) accelerator->put_AreBrowserAcceleratorKeysEnabled(FALSE);
    EventRegistrationToken token{};
    auto nav=Callback<ICoreWebView2NavigationStartingEventHandler>(
        [](ICoreWebView2*,ICoreWebView2NavigationStartingEventArgs* args)->HRESULT{
            LPWSTR uri=nullptr;
            args->get_Uri(&uri);
            const bool local=uri && (!wcscmp(uri,L"about:blank") || !wcsncmp(uri,L"data:text/html",14));
            if(!loading || !local){webStep=14;args->put_Cancel(TRUE);}
            else webStep=15;
            CoTaskMemFree(uri);
            return S_OK;
        });
    if(FAILED(view->add_NavigationStarting(nav.Get(),&token))) return E_FAIL;
    auto loaded=Callback<ICoreWebView2NavigationCompletedEventHandler>(
        [](ICoreWebView2* sender,ICoreWebView2NavigationCompletedEventArgs* args)->HRESULT{
            BOOL success=FALSE;
            args->get_IsSuccess(&success);
            if(!success){if(webStep!=14) webStep=16;return S_OK;}
            if(webTest && loading) sender->ExecuteScript(
                L"typeof desktop==='undefined'?17:typeof live==='undefined'?18:19",
                Callback<ICoreWebView2ExecuteScriptCompletedHandler>([](HRESULT,LPCWSTR json)->HRESULT{
                    if(loading && json && webStep!=11 && _wtoi(json)>=17) webStep=_wtoi(json);
                    return S_OK;
                }).Get());
            return S_OK;
        });
    if(FAILED(view->add_NavigationCompleted(loaded.Get(),&token))) return E_FAIL;
    auto receive=Callback<ICoreWebView2WebMessageReceivedEventHandler>(
        [](ICoreWebView2*,ICoreWebView2WebMessageReceivedEventArgs* args)->HRESULT{
            LPWSTR value=nullptr;
            if(SUCCEEDED(args->TryGetWebMessageAsString(&value)) && value && wcslen(value)<32){
                auto action=std::make_unique<Path>(value);
                if(PostMessageW(window,webAction,0,reinterpret_cast<LPARAM>(action.get()))) action.release();
            }
            CoTaskMemFree(value);
            return S_OK;
        });
    if(FAILED(view->add_WebMessageReceived(receive.Get(),&token))) return E_FAIL;
    auto resource=FindResourceW(nullptr,MAKEINTRESOURCEW(101),RT_RCDATA);
    if(!resource) return E_FAIL;
    auto html=static_cast<const char*>(LockResource(LoadResource(nullptr,resource)));
    auto length=static_cast<int>(SizeofResource(nullptr,resource));
    if(!html || length<=0) return E_FAIL;
    Path content(length,L'\0');
    if(!MultiByteToWideChar(CP_UTF8,MB_ERR_INVALID_CHARS,html,length,content.data(),length)) return E_FAIL;
    webStep=13;
    return view->NavigateToString(content.c_str());
}
void startWeb(){
    EnableWindow(window,FALSE);
    loading=true;
    SetTimer(window,2,20000,nullptr);
    wchar_t exe[MAX_PATH]{};
    DWORD n=GetModuleFileNameW(nullptr,exe,MAX_PATH);
    if(!n||n>=MAX_PATH){webFallback();return;}
    Path dir=Path(exe).substr(0,Path(exe).find_last_of(L'\\')+1)+L"DeclutterData";
    if((!CreateDirectoryW(dir.c_str(),nullptr)&&GetLastError()!=ERROR_ALREADY_EXISTS) ||
        (GetFileAttributesW(dir.c_str())&unsafe)){webFallback();return;}
    store.open(dir);
    scanCache.open(dir);
    fa=store.state.options[0]=='1';
    rebuildHistory();
    auto ready=Callback<ICoreWebView2CreateCoreWebView2EnvironmentCompletedHandler>(
        [](HRESULT hr,ICoreWebView2Environment* env)->HRESULT{
            if(!loading) return S_OK;
            webStep=hr<0?8:9;
            auto created=Callback<ICoreWebView2CreateCoreWebView2ControllerCompletedHandler>(
                [](HRESULT result,ICoreWebView2Controller* host)->HRESULT{
                    if(!loading) return S_OK;
                    if(FAILED(result)||!host){webFallback();return S_OK;}
                    webStep=10;
                    controller=host;
                    controller->put_IsVisible(FALSE);
                    webBounds();
                    if(FAILED(host->get_CoreWebView2(&view))||FAILED(openPage())) webFallback();
                    return S_OK;
                });
            if(FAILED(hr)||!env||FAILED(env->CreateCoreWebView2Controller(window,created.Get()))) webFallback();
            return S_OK;
        });
    if(FAILED(CreateCoreWebView2EnvironmentWithOptions(nullptr,dir.c_str(),nullptr,ready.Get()))) webFallback();
}
