#include "analysis.h"
#include "scope.h"
#include "portable.h"
#include "save_new.h"
#include <shobjidl.h>
#include <shlobj.h>
#include "measure.h"
#include <thread>
#include <wrl.h>
#include <WebView2.h>
#include "categories.h"
#include "inventory.h"
#pragma comment(lib,"ole32.lib")
#pragma comment(lib,"uuid.lib")
#pragma comment(lib,"user32.lib")
#pragma comment(lib,"gdi32.lib")

namespace {
using namespace scan;
using std::to_wstring;
enum Id { Header=1, Mode, Language, Theme, Folder, Start, Depth, Age, Pause, Cancel,
          Location, Status, List, Pick, Lock, Preview, Export, History, Total, Brand, Overview, Browser, Temporary, Apps, Rules, Past, End };
HWND window, widgets[End]{};
HFONT font;
HBRUSH paper;
bool automatic=true;
bool fa=false, advanced=false, dark=false, smart=false, busy=false, closing=false;
unsigned age=2;
constexpr unsigned months[]{3,6,12,24,60};
Path root;
Control control;
Review review;
std::thread worker;
std::vector<Path> history;
portable::Store store;
portable::CacheStore scanCache;
constexpr UINT finished=WM_APP+1;
Path t(const wchar_t* en,const wchar_t* ir) { return fa ? ir : en; }
void label(int id,const Path& text){ SetWindowTextW(widgets[id],text.c_str()); }
void info(const Path& text){ MessageBoxW(window,text.c_str(),L"Declutter",MB_OK|(fa?MB_RTLREADING:0)); }
int cursor(){ return static_cast<int>(SendMessageW(widgets[List],LB_GETCURSEL,0,0)); }

#include "dashboard.h"

Path counts(const Review& r){
    return Path(r.indexed?L"Everything (indexed files only)  ·  ":r.fallback?L"Windows (fallback)  ·  ":L"Windows  ·  ")+to_wstring(r.scanned)+t(L" files",L" فایل")+
        L"   /   "+to_wstring(r.skipped)+t(L" skipped",L" مستثنا")+
        L"   /   "+to_wstring(r.errors)+t(L" errors",L" خطا")+
        L"   /   "+to_wstring(r.ms)+L" ms"+(r.errors?t(L"   Partial results",L"   نتایج ناقص"):L"");
}
void rebuildHistory(){
    history.clear();
    for(const auto& row:store.state.history){
        Review summary;
        summary.indexed=row.engine==1; summary.fallback=row.engine==2;
        summary.scanned=row.files;summary.skipped=static_cast<unsigned>(row.skipped);
        summary.errors=static_cast<unsigned>(row.errors);summary.ms=row.ms;
        history.push_back(counts(summary)+L"   /   "+to_wstring(row.read)+t(L" bytes read",L" بایت خوانده شده"));
    }
}
ULONGLONG started=0;
void activity(){
    const auto stage=control.stage.load();
    const auto elapsed=(GetTickCount64()-started)/1000;
    Path phase=stage==Control::Listing?t(L"Scanning",L"اسکن"):
        stage==Control::Comparing?t(L"Checking duplicates",L"مقایسه فایل‌ها"):t(L"Preparing results",L"آماده‌سازی نتایج");
    if(control.paused) phase=t(L"Paused",L"مکث");
    if(control.cancel) phase=t(L"Canceling",L"در حال لغو");
    Path detail=to_wstring(control.processed.load())+t(L" entries",L" مورد");
    if(stage==Control::Comparing) detail+=L"   /   "+to_wstring(control.bytes.load()/1024)+t(L" KiB read",L" کیلوبایت خوانده شده");
    label(Status,phase+L"   /   "+detail+L"   /   "+to_wstring(elapsed)+t(L" s elapsed",L" ثانیه"));
}
void refresh(){
    const auto current=cursor();
    label(Header,heading(page));
    label(Brand,L"Declutter");
    for(int id=Overview;id<End;++id){
        label(id,heading(id)); EnableWindow(widgets[id],!busy);
        InvalidateRect(widgets[id],nullptr,TRUE);
    }
    label(Mode,advanced?t(L"Simple mode",L"حالت ساده"):t(L"Advanced",L"پیشرفته"));
    label(Language,fa?L"English":L"فارسی");
    label(Theme,dark?t(L"Light",L"روشن"):t(L"Dark",L"تیره"));
    label(Folder,t(L"Drive or folder",L"درایو یا پوشه"));
    label(Start,t(L"Start scan",L"شروع اسکن"));
    label(Depth,smart?t(L"Smart",L"هوشمند"):t(L"Quick",L"سریع"));
    label(Age,to_wstring(months[age])+t(L" months",L" ماه"));
    label(Pause,control.paused?t(L"Resume",L"ادامه"):t(L"Pause",L"مکث"));
    label(Cancel,t(L"Cancel",L"لغو"));
    label(Location,root.empty()?t(L"Choose a fixed NTFS drive or folder. Quick checks metadata only.",
        L"یک درایو ثابت NTFS یا پوشه انتخاب کنید. اسکن سریع فقط فراداده را می‌خواند."):root);
    if(!busy && page==Overview && !root.empty()){
        ULARGE_INTEGER available{},capacity{};
        if(GetDiskFreeSpaceExW(root.substr(0,3).c_str(),&available,&capacity,nullptr))
            label(Location,root+L"    /    "+to_wstring(available.QuadPart>>30)+t(L" GiB available on drive",L" گیگابایت فضای در دسترس درایو"));
    }
    label(Pick,t(L"Toggle selection",L"تغییر انتخاب"));
    label(Lock,t(L"Lock / unlock",L"قفل / باز کردن"));
    label(Preview,t(L"Preview",L"پیش‌نمایش"));
    label(Export,t(L"Copy masked CSV",L"کپی گزارش بی‌نام"));
    label(History,t(L"Diagnostics",L"گزارش نشست"));
    for(int id : {Folder,Depth,Age,Pick,Lock,Preview,Export}) EnableWindow(widgets[id],!busy);
    EnableWindow(widgets[Start],!busy && !root.empty());
    EnableWindow(widgets[Pause],busy); EnableWindow(widgets[Cancel],busy);
    if (!busy) label(Status,!hasScan || root.empty() ? t(L"Windows scanner · Local session only",L"اسکن ویندوز · فقط نشست فعلی") : counts(review));
    if (busy) activity();
    HWND list=widgets[List];
    SendMessageW(list,WM_SETREDRAW,FALSE,0);
    SendMessageW(list,LB_RESETCONTENT,0,0);
    if(busy) label(Total,t(L"Windows scanner  •  Read only  •  Protected locations are skipped",L"اسکن ویندوز • فقط خواندنی • مسیرهای محافظت‌شده رد می‌شوند"));
    else if(page!=Overview) otherPages();
    else {
        unsigned selected=0;
        for(const auto& i:review.items){
            Path text=i.locked?t(L"[Locked] ",L"[قفل] "):i.picked?L"[x] ":L"[  ] ";
            if(i.picked) ++selected;
            if(i.group) text+=t(L"Duplicate #",L"تکراری ")+to_wstring(i.group)+L"   ";
            if(i.large) text+=t(L"Large   ",L"حجیم   ");
            if(i.old) text+=t(L"Old   ",L"قدیمی   ");
            if(!i.size) text+=i.folder?t(L"Empty folder   ",L"پوشه خالی   "):t(L"Empty file   ",L"فایل خالی   ");
            text+=to_wstring(i.size)+L" B    "+i.name;
            SendMessageW(list,LB_ADDSTRING,0,reinterpret_cast<LPARAM>(text.c_str()));
        }
        label(Total,to_wstring(selected)+t(L" selected  ·  ",L" انتخاب شده  ·  ")+to_wstring(review.selected())+
            t(L" logical bytes  ·  Actual change 0 B",L" بایت منطقی  ·  تغییر واقعی صفر"));
    }
    if(current>=0) SendMessageW(list,LB_SETCURSEL,current,0);
    SendMessageW(list,WM_SETREDRAW,TRUE,0);
    InvalidateRect(list,nullptr,TRUE);
    layout();
}

void choose(){
    IFileOpenDialog* dialog=nullptr;
    if(FAILED(CoCreateInstance(CLSID_FileOpenDialog,nullptr,CLSCTX_INPROC_SERVER,IID_PPV_ARGS(&dialog)))) return;
    dialog->SetOptions(FOS_PICKFOLDERS|FOS_FORCEFILESYSTEM|FOS_PATHMUSTEXIST|FOS_DONTADDTORECENT);
    IShellItem* item=nullptr;
    if(SUCCEEDED(dialog->Show(window)) && SUCCEEDED(dialog->GetResult(&item))){
        PWSTR name=nullptr;
        if(SUCCEEDED(item->GetDisplayName(SIGDN_FILESYSPATH,&name))){
            Path candidate(name);
            CoTaskMemFree(name);
            if(candidate.back()!=L'\\') candidate+=L'\\';
            std::vector<Rule> rules;
            if(scopeRules(candidate,rules)){root=candidate;review={};hasScan=false;}
            else if(!supported(candidate))
                info(t(L"Choose a local fixed NTFS drive or folder. Network paths, removable drives, aliases and long paths are unsupported.",
                       L"یک درایو ثابت NTFS یا پوشه محلی انتخاب کنید. مسیر شبکه، درایو قابل حمل، نام مستعار و مسیر طولانی پشتیبانی نمی‌شوند."));
            else info(t(L"This location or a parent is protected, linked or inaccessible. Choose the drive to scan eligible folders.",
                        L"این مسیر یا یکی از پوشه‌های بالاتر محافظت‌شده، پیوندی یا غیرقابل دسترسی است. درایو را انتخاب کنید."));
        }
        item->Release();
    }
    dialog->Release();
}

void start(){
    std::vector<Rule> rules;
    if(!scopeRules(root,rules)){info(t(L"Folder unavailable or protected.",L"پوشه در دسترس نیست یا محافظت شده است."));return;}
    if(smart && MessageBoxW(window,t(L"Read eligible files across the selected location to verify duplicates? This can take a long time. Use Quick for metadata only.",
        L"برای یافتن موارد تکراری، محتوای فایل‌های مجاز خوانده شود؟ این کار ممکن است طول بکشد. برای فراداده از اسکن سریع استفاده کنید.").c_str(),
        L"Declutter",MB_OKCANCEL|MB_DEFBUTTON2)!=IDOK) return;
    review={}; hasScan=false; busy=true; control.cancel=false; control.paused=false; control.processed=0;
    started=GetTickCount64();
    control.stage=Control::Listing; control.bytes=0;
    SetTimer(window,1,200,nullptr);
    const char resource=store.state.options[3];
    worker=std::thread([rules,resource]{
        if(resource=='0') SetThreadPriority(GetCurrentThread(),THREAD_MODE_BACKGROUND_BEGIN);
        else if(resource=='1') SetThreadPriority(GetCurrentThread(),THREAD_PRIORITY_BELOW_NORMAL);
        auto result=std::make_unique<Review>();
        try { *result=analyze(root,rules,control,smart,months[age],100ULL*1024*1024,automatic,scanCache.writable?&scanCache.state:nullptr); }
        catch (...) { result->errors=1; }
        PostMessageW(window,finished,0,reinterpret_cast<LPARAM>(result.release()));
    });
}

void copyCsv(){
    const auto data=review.csv();
    const auto bytes=(data.size()+1)*sizeof(wchar_t);
    HGLOBAL storage=GlobalAlloc(GMEM_MOVEABLE,bytes);
    if(!storage) return;
    void* output=GlobalLock(storage);
    if(!output){GlobalFree(storage);return;}
    memcpy(output,data.c_str(),bytes);
    GlobalUnlock(storage);
    bool ok=false;
    if(OpenClipboard(window)){
        ok=EmptyClipboard() && SetClipboardData(CF_UNICODETEXT,storage);
        CloseClipboard();
    }
    if(!ok) GlobalFree(storage);
    info(ok?t(L"Masked CSV copied.",L"گزارش بی‌نام کپی شد."):t(L"Clipboard unavailable.",L"کپی انجام نشد."));
}

void command(int id){
    if(busy && id!=Pause && id!=Cancel && id!=Language && id!=Theme && id!=Mode && id!=History) return;
    const auto index=static_cast<size_t>(cursor());
    if(id>=Overview && id<End){navigate(id);refresh();return;}
    if(page!=Overview && id!=Mode && id!=Theme && id!=Language && id!=History){
        otherCommand(id,index); refresh();return;
    }
    switch(id){
    case Mode: advanced=!advanced; break;
    case Language:
        fa=!fa;
        for(int i=1;i<End;++i){
            auto style=GetWindowLongPtrW(widgets[i],GWL_EXSTYLE);
            SetWindowLongPtrW(widgets[i],GWL_EXSTYLE,fa?style|WS_EX_RTLREADING:style&~static_cast<LONG_PTR>(WS_EX_RTLREADING));
        }
        break;
    case Theme:
        dark=!dark;
        DeleteObject(panel);panel=CreateSolidBrush(card());
        DeleteObject(paper);
        paper=CreateSolidBrush(base());
        InvalidateRect(window,nullptr,TRUE);
        break;
    case Folder: choose(); break;
    case Start: start(); break;
    case Depth: smart=!smart; break;
    case Age: age=(age+1)%5; break;
    case Pause: control.paused=!control.paused; break;
    case Cancel: control.cancel=true; break;
    case Lock:
        if(index<review.items.size()){
            auto& item=review.items[index];
            if(item.picked) review.toggle(index);
            item.locked=!item.locked;
        }
        break;
    case Pick:
        if(index<review.items.size() && !review.toggle(index))
            info(t(L"Locked or last independent copy. Keep at least one copy.",L"فایل قفل است یا آخرین نسخه است. یک نسخه نگه دارید."));
        break;
    case Preview:{
        Path text=t(L"Simulation only. No files changed.\n",L"فقط شبیه‌سازی. هیچ فایلی تغییر نکرد.\n");
        text+=counts(review)+L"\n"+to_wstring(review.selected())+t(L" logical bytes selected.\n",L" بایت منطقی انتخاب شده است.\n");
        unsigned shown=0;
        for(const auto& item:review.items) if(item.picked) {
            if(++shown>12){text+=L"…";break;}
            text+=item.name+L"\n";
        }
        info(text);
        break;
    }
    case Export: copyCsv(); break;
    case History:{
        Path text=t(L"Last 10 scans · session only\n",L"۱۰ اسکن اخیر · فقط همین نشست\n");
        for(const auto& line:history) text+=line+L"\n";
        info(text);break;
    }
    default:return;
    }
    refresh();
}

#include "export.h"
#include "web.h"

LRESULT CALLBACK procedure(HWND hwnd,UINT message,WPARAM wp,LPARAM lp){
    switch(message){
    case WM_GETMINMAXINFO: reinterpret_cast<MINMAXINFO*>(lp)->ptMinTrackSize={930,560};return 0;
    case WM_CREATE:
        window=hwnd;
        font=CreateFontW(-17,0,0,0,FW_NORMAL,FALSE,FALSE,FALSE,DEFAULT_CHARSET,0,0,CLEARTYPE_QUALITY,0,L"Segoe UI");
        paper=CreateSolidBrush(base());
        panel=CreateSolidBrush(card());
        headline=CreateFontW(-25,0,0,0,FW_SEMIBOLD,FALSE,FALSE,FALSE,DEFAULT_CHARSET,0,0,CLEARTYPE_QUALITY,0,L"Segoe UI");
        for(int id=1;id<End;++id){
            bool caption=id==Brand || id==Header || id==Location || id==Status || id==Total;
            const auto cls=caption?L"STATIC":id==List?L"LISTBOX":L"BUTTON";
            DWORD flags=caption?SS_NOPREFIX|SS_PATHELLIPSIS:WS_TABSTOP;
            if(id==List) flags|=LBS_NOTIFY|LBS_NOINTEGRALHEIGHT|WS_VSCROLL|WS_HSCROLL;
            else if(!caption) flags|=BS_OWNERDRAW;
            widgets[id]=CreateWindowExW(0,cls,L"",WS_VISIBLE|WS_CHILD|flags,0,0,0,0,hwnd,
                reinterpret_cast<HMENU>(static_cast<INT_PTR>(id)),GetModuleHandleW(nullptr),nullptr);
            if(!widgets[id]) return -1;
            SendMessageW(widgets[id],WM_SETFONT,reinterpret_cast<WPARAM>((id==Brand||id==Header)?headline:font),TRUE);
        }
        SendMessageW(widgets[List],LB_SETHORIZONTALEXTENT,3500,0);
        SendMessageW(widgets[List],LB_SETITEMHEIGHT,0,34);
        refresh();return 0;
    case webAction:{
        std::unique_ptr<Path> action(reinterpret_cast<Path*>(lp));
        handleWeb(*action);return 0;
    }
    case WM_SIZE: if(webActive) webBounds(); else if(widgets[List]) layout();return 0;
    case WM_DRAWITEM:
        drawButton(*reinterpret_cast<DRAWITEMSTRUCT*>(lp));return TRUE;
    case WM_ERASEBKGND:
        background(reinterpret_cast<HDC>(wp));return 1;
    case WM_CTLCOLORSTATIC: case WM_CTLCOLORLISTBOX:{
        auto dc=reinterpret_cast<HDC>(wp);
        HWND child=reinterpret_cast<HWND>(lp);
        const bool top=child==widgets[Header] || child==widgets[Brand];
        SetTextColor(dc,ink());SetBkColor(dc,top?base():card());
        return reinterpret_cast<LRESULT>(top?paper:panel);
    }
    case WM_COMMAND:
        if(LOWORD(wp)==List){
            if(HIWORD(wp)==LBN_DBLCLK && page!=Rules) command(Pick);
        } else if(HIWORD(wp)==BN_CLICKED) command(LOWORD(wp));
        return 0;
    case WM_TIMER:
        if(wp==2 && loading) webFallback();
        if(busy){
            activity();
            if(webActive){
                wchar_t text[256]{};
                GetWindowTextW(widgets[Status],text,256);
                view->PostWebMessageAsJson((L"{\"tick\":"+quotedText(text)+L"}").c_str());
            }
        }
        return 0;
    case measurementFinished:{
        measurementThread.join();
        if(!cancelMeasurement) {
            measurements[measuring]=pendingMeasurement;
            measured[measuring]=true;
        }
        measuring=-1;
        if(closing)DestroyWindow(hwnd);else postState();
        return 0;
    }
    case finished:{
        std::unique_ptr<Review> result(reinterpret_cast<Review*>(lp));
        worker.join();busy=false;control.paused=false;KillTimer(hwnd,1);
        if(closing){DestroyWindow(hwnd);return 0;}
        if(!control.cancel){
            review=std::move(*result);hasScan=true;
            store.state.add({review.indexed?1u:review.fallback?2u:0u,review.scanned,review.skipped,
                             review.errors,review.ms,review.read});
            if(webActive) store.save();
            if(smart && scanCache.writable && scanCache.state.enabled) scanCache.save();
            rebuildHistory();
        }
        if(webActive){
            postState();
            return 0;
        }
        refresh();
        if(control.cancel) label(Status,t(L"Scan canceled",L"اسکن لغو شد"));
        else if(review.items.empty() && !review.errors)
            label(Status,counts(review)+t(L" · No matches",L" · بدون نتیجه"));
        return 0;
    }
    case WM_CLOSE:
        if(measuring>=0){closing=true;cancelMeasurement=true;return 0;}
        if(busy){closing=true;control.cancel=true;} else DestroyWindow(hwnd);
        return 0;
    case WM_DESTROY:
        loading=false;
        if(controller) controller->Close();
        view.Reset();controller.Reset();
        DeleteObject(font);DeleteObject(headline);DeleteObject(panel);DeleteObject(paper);PostQuitMessage(0);return 0;
    }
    return DefWindowProcW(hwnd,message,wp,lp);
}
}

int WINAPI wWinMain(HINSTANCE instance,HINSTANCE,PWSTR args,int show){
    SetProcessDPIAware();
    if(FAILED(CoInitializeEx(nullptr,COINIT_APARTMENTTHREADED))) return 1;
    WNDCLASSW wc{};
    wc.hInstance=instance;wc.lpszClassName=L"DeclutterPreview";wc.lpfnWndProc=procedure;
    wc.hCursor=LoadCursorW(nullptr,IDC_ARROW);
    if(!RegisterClassW(&wc)) return 2;
    HWND mainWindow=CreateWindowW(wc.lpszClassName,L"Declutter  ·  Experimental",WS_OVERLAPPEDWINDOW|WS_CLIPCHILDREN,
        CW_USEDEFAULT,CW_USEDEFAULT,1120,730,nullptr,nullptr,instance,nullptr);
    if(!mainWindow) return 3;
    if(Path(args)==L"--ui-test"){
        // Hidden windows still expose child geometry in screen coordinates.
        for(int direction=0;direction<2;++direction){
            if(fa!=(direction==1)) return 7;
            for(int target=Overview;target<End;++target){
                command(target);
                RECT header{},previous{};
                if(page!=target || !GetWindowRect(widgets[Header],&header)) return 7;
                for(int id=Overview;id<End;++id){
                    RECT tab{};
                    if(!GetWindowRect(widgets[id],&tab) || IsRectEmpty(&tab) || tab.bottom>header.top) return 7;
                    if(id!=Overview && (tab.top!=previous.top || (fa?tab.right>previous.left:tab.left<previous.right))) return 7;
                    previous=tab;
                }
            }
            command(Language);
        }
        command(Overview);
        wchar_t dir[1024]{};
        DWORD length=GetFullPathNameW(L"fixture",1024,dir,nullptr);
        if(!length || length>=1024) return 5;
        root=Path(dir)+L"\\";
        command(Start);
        MSG testMessage{};
        while(busy && GetMessageW(&testMessage,nullptr,0,0)>0)
            DispatchMessageW(&testMessage);
        if(history.size()!=1 || review.errors || review.scanned!=2 ||
           SendMessageW(widgets[List],LB_GETCOUNT,0,0)!=2) return 6;
        review={};
        review.items.push_back({L"Sample",10});
        refresh();
        SendMessageW(widgets[List],LB_SETCURSEL,0,0);
        command(Pick);command(Mode);command(Language);command(Theme);
        bool ok=review.selected()==10 && fa && advanced && dark && cursor()==0;
        command(Lock);
        ok=ok && !review.selected() && review.items[0].locked;
        command(Browser);
        ok=ok && visible.size()==6 && categories.total()==0;
        SendMessageW(widgets[List],LB_SETCURSEL,0,0);
        command(Pick);command(Temporary);
        ok=ok && visible.size()==7 && categories.total()==624;
        command(Rules);
        SendMessageW(widgets[List],LB_SETCURSEL,0,0);
        command(Lock);
        ok=ok && categories.total()==0 && categories.levels[0]==demo::Locked;
        command(Apps);
        apps.programs={{L"Sample A",0},{L"Sample B",1040}};
        command(Depth);
        ok=ok && !apps.loaded && apps.programs.front().kib==1040;
        command(Past);command(Overview);
        ok=ok && review.items.size()==1 && review.items.front().locked;
        DestroyWindow(mainWindow);CoUninitialize();return ok?0:4;
    }
    webTest=Path(args)==L"--web-test";
    ShowWindow(mainWindow,webTest?SW_HIDE:show);
    if(Path(args)!=L"--native") startWeb();
    MSG msg{};
    while(GetMessageW(&msg,nullptr,0,0)>0){
        if(webActive){TranslateMessage(&msg);DispatchMessageW(&msg);}
        else if(msg.message==WM_KEYDOWN && msg.wParam==VK_SPACE && msg.hwnd==widgets[List] && page!=Rules) command(Pick);
        else if(!IsDialogMessageW(mainWindow,&msg)){TranslateMessage(&msg);DispatchMessageW(&msg);}
    }
    CoUninitialize();return webTest&&!webPassed?webStep:0;
}
