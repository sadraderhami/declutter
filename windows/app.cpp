#include "analysis.h"
#include "scope.h"
#include <shobjidl.h>
#include <thread>
#pragma comment(lib,"ole32.lib")
#pragma comment(lib,"user32.lib")
#pragma comment(lib,"gdi32.lib")

namespace {
using namespace scan;
using std::to_wstring;
enum Id { Header=1, Mode, Language, Theme, Folder, Start, Depth, Age, Pause, Cancel,
          Location, Status, List, Pick, Lock, Preview, Export, History, Total, End };
HWND window, widgets[End]{};
HFONT font;
HBRUSH paper;
bool fa=false, advanced=false, dark=false, smart=false, busy=false, closing=false;
unsigned age=2;
constexpr unsigned months[]{3,6,12,24,60};
Path root;
Control control;
Review review;
std::thread worker;
std::vector<Path> history;
constexpr UINT finished=WM_APP+1;
Path t(const wchar_t* en,const wchar_t* ir) { return fa ? ir : en; }
void label(int id,const Path& text){ SetWindowTextW(widgets[id],text.c_str()); }
void info(const Path& text){ MessageBoxW(window,text.c_str(),L"Declutter",MB_OK|(fa?MB_RTLREADING:0)); }
int cursor(){ return static_cast<int>(SendMessageW(widgets[List],LB_GETCURSEL,0,0)); }

void layout(){
    RECT rect{};
    GetClientRect(window,&rect);
    int width=rect.right-32, height=rect.bottom;
    auto place=[&](int id,int x,int y,int w,int h=34){
        MoveWindow(widgets[id],16+(fa?width-x-w:x),y,w,h,TRUE);
    };
    place(Header,0,14,width-378);
    place(Mode,width-370,12,128); place(Language,width-236,12,112); place(Theme,width-118,12,118);
    int column=width/6;
    for(int i=0;i<6;++i) place(Folder+i,column*i,61,column-5);
    place(Location,0,107,width,26); place(Status,0,138,width,28);
    place(List,0,170,width,height-278);
    place(Total,0,height-97,width,30);
    column=width/(advanced?5:3);
    for(int i=0;i<5;++i) place(Pick+i,column*i,height-56,column-6,38);
    ShowWindow(widgets[History],advanced?SW_SHOW:SW_HIDE);
    ShowWindow(widgets[Export],advanced?SW_SHOW:SW_HIDE);
}

Path counts(const Review& r){
    return L"Windows  ·  "+to_wstring(r.scanned)+t(L" files",L" فایل")+
        L"   /   "+to_wstring(r.skipped)+t(L" skipped",L" مستثنا")+
        L"   /   "+to_wstring(r.errors)+t(L" errors",L" خطا")+
        L"   /   "+to_wstring(r.ms)+L" ms"+(r.errors?t(L"   Partial results",L"   نتایج ناقص"):L"");
}
void refresh(){
    const auto current=cursor();
    label(Header,t(L"Declutter    /    Read-only preview",L"Declutter    /    فقط خواندنی"));
    label(Mode,advanced?t(L"Simple mode",L"حالت ساده"):t(L"Advanced",L"پیشرفته"));
    label(Language,fa?L"English":L"فارسی");
    label(Theme,dark?t(L"Light",L"روشن"):t(L"Dark",L"تیره"));
    label(Folder,t(L"Choose folder",L"انتخاب پوشه"));
    label(Start,t(L"Start scan",L"شروع اسکن"));
    label(Depth,smart?t(L"Smart",L"هوشمند"):t(L"Quick",L"سریع"));
    label(Age,to_wstring(months[age])+t(L" months",L" ماه"));
    label(Pause,control.paused?t(L"Resume",L"ادامه"):t(L"Pause",L"مکث"));
    label(Cancel,t(L"Cancel",L"لغو"));
    label(Location,root.empty()?t(L"Choose a local NTFS folder. Smart reads files to verify duplicates.",
        L"یک پوشه محلی NTFS انتخاب کنید. حالت هوشمند محتوای فایل‌ها را برای مقایسه می‌خواند."):root);
    label(Pick,t(L"Toggle selection",L"تغییر انتخاب"));
    label(Lock,t(L"Lock / unlock",L"قفل / باز کردن"));
    label(Preview,t(L"Preview",L"پیش‌نمایش"));
    label(Export,t(L"Copy masked CSV",L"کپی گزارش بی‌نام"));
    label(History,t(L"Diagnostics",L"گزارش نشست"));
    for(int id : {Folder,Depth,Age,Pick,Lock,Preview,Export}) EnableWindow(widgets[id],!busy);
    EnableWindow(widgets[Start],!busy && !root.empty());
    EnableWindow(widgets[Pause],busy); EnableWindow(widgets[Cancel],busy);
    if (!busy) label(Status,history.empty() || root.empty() ? t(L"Windows scanner · Local session only",L"اسکن ویندوز · فقط نشست فعلی") : counts(review));
    if (busy) label(Status,t(L"Scanning…",L"در حال بررسی…"));
    HWND list=widgets[List];
    SendMessageW(list,WM_SETREDRAW,FALSE,0);
    SendMessageW(list,LB_RESETCONTENT,0,0);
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
    if(current>=0) SendMessageW(list,LB_SETCURSEL,current,0);
    SendMessageW(list,WM_SETREDRAW,TRUE,0);
    InvalidateRect(list,nullptr,TRUE);
    label(Total,to_wstring(selected)+t(L" selected  ·  ",L" انتخاب شده  ·  ")+to_wstring(review.selected())+
        t(L" logical bytes  ·  Actual change 0 B",L" بایت منطقی  ·  تغییر واقعی صفر"));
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
            if(scopeRules(candidate,rules)){root=candidate;review={};}
            else info(t(L"Choose a fixed NTFS subfolder outside protected locations and the application folder.",
                        L"یک زیرپوشه محلی NTFS خارج از مسیرهای محافظت‌شده و پوشه برنامه انتخاب کنید."));
        }
        item->Release();
    }
    dialog->Release();
}

void start(){
    std::vector<Rule> rules;
    if(!scopeRules(root,rules)){info(t(L"Folder unavailable or protected.",L"پوشه در دسترس نیست یا محافظت شده است."));return;}
    if(smart && MessageBoxW(window,t(L"Read file contents locally for exact duplicate checks? Use only a trusted offline test folder.",
        L"برای تشخیص فایل‌های یکسان، محتوای فایل‌ها خوانده شود؟ فقط از پوشه آزمایشی محلی استفاده کنید.").c_str(),
        L"Declutter",MB_OKCANCEL|MB_DEFBUTTON2)!=IDOK) return;
    review={}; busy=true; control.cancel=false; control.paused=false; control.processed=0;
    SetTimer(window,1,200,nullptr);
    worker=std::thread([rules]{
        auto result=std::make_unique<Review>();
        try { *result=analyze(root,rules,control,smart,months[age]); }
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
        DeleteObject(paper);
        paper=CreateSolidBrush(dark?RGB(24,32,48):RGB(244,247,252));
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

LRESULT CALLBACK procedure(HWND hwnd,UINT message,WPARAM wp,LPARAM lp){
    switch(message){
    case WM_GETMINMAXINFO: reinterpret_cast<MINMAXINFO*>(lp)->ptMinTrackSize={850,485};return 0;
    case WM_CREATE:
        window=hwnd;
        font=CreateFontW(-17,0,0,0,FW_NORMAL,FALSE,FALSE,FALSE,DEFAULT_CHARSET,0,0,CLEARTYPE_QUALITY,0,L"Segoe UI");
        paper=CreateSolidBrush(RGB(244,247,252));
        for(int id=1;id<End;++id){
            bool caption=id==Header || id==Location || id==Status || id==Total;
            const auto cls=caption?L"STATIC":id==List?L"LISTBOX":L"BUTTON";
            DWORD flags=caption?SS_NOPREFIX|SS_PATHELLIPSIS:WS_TABSTOP;
            if(id==List) flags|=LBS_NOTIFY|LBS_NOINTEGRALHEIGHT|WS_VSCROLL|WS_HSCROLL|WS_BORDER;
            widgets[id]=CreateWindowExW(0,cls,L"",WS_VISIBLE|WS_CHILD|flags,0,0,0,0,hwnd,
                reinterpret_cast<HMENU>(static_cast<INT_PTR>(id)),GetModuleHandleW(nullptr),nullptr);
            if(!widgets[id]) return -1;
            SendMessageW(widgets[id],WM_SETFONT,reinterpret_cast<WPARAM>(font),TRUE);
        }
        SendMessageW(widgets[List],LB_SETHORIZONTALEXTENT,3500,0);
        refresh();return 0;
    case WM_SIZE: if(widgets[List]) layout();return 0;
    case WM_ERASEBKGND:{
        RECT rect{};GetClientRect(hwnd,&rect);FillRect(reinterpret_cast<HDC>(wp),&rect,paper);return 1;
    }
    case WM_CTLCOLORSTATIC: case WM_CTLCOLORLISTBOX:{
        auto dc=reinterpret_cast<HDC>(wp);
        SetTextColor(dc,dark?RGB(235,241,254):RGB(27,43,72));
        SetBkColor(dc,dark?RGB(24,32,48):RGB(244,247,252));
        return reinterpret_cast<LRESULT>(paper);
    }
    case WM_COMMAND:
        if(LOWORD(wp)==List){
            if(HIWORD(wp)==LBN_DBLCLK) command(Pick);
        } else if(HIWORD(wp)==BN_CLICKED) command(LOWORD(wp));
        return 0;
    case WM_TIMER:
        if(busy) label(Status,(control.paused?t(L"Paused  ",L"مکث  "):t(L"Scanning  ",L"اسکن  "))+to_wstring(control.processed.load()));
        return 0;
    case finished:{
        std::unique_ptr<Review> result(reinterpret_cast<Review*>(lp));
        worker.join();busy=false;control.paused=false;KillTimer(hwnd,1);
        if(closing){DestroyWindow(hwnd);return 0;}
        if(!control.cancel){
            review=std::move(*result);
            history.push_back(counts(review)+L"   /   "+to_wstring(review.read)+L" B");
            if(history.size()>10) history.erase(history.begin());
        }
        refresh();
        if(control.cancel) label(Status,t(L"Scan canceled",L"اسکن لغو شد"));
        else if(review.items.empty() && !review.errors)
            label(Status,counts(review)+t(L" · No matches",L" · بدون نتیجه"));
        return 0;
    }
    case WM_CLOSE:
        if(busy){closing=true;control.cancel=true;} else DestroyWindow(hwnd);
        return 0;
    case WM_DESTROY:
        DeleteObject(font);DeleteObject(paper);PostQuitMessage(0);return 0;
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
        CW_USEDEFAULT,CW_USEDEFAULT,1000,650,nullptr,nullptr,instance,nullptr);
    if(!mainWindow) return 3;
    if(Path(args)==L"--ui-test"){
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
        DestroyWindow(mainWindow);CoUninitialize();return ok?0:4;
    }
    ShowWindow(mainWindow,show);
    MSG msg{};
    while(GetMessageW(&msg,nullptr,0,0)>0){
        if(msg.message==WM_KEYDOWN && msg.wParam==VK_SPACE && msg.hwnd==widgets[List]) command(Pick);
        else if(!IsDialogMessageW(mainWindow,&msg)){TranslateMessage(&msg);DispatchMessageW(&msg);}
    }
    CoUninitialize();return 0;
}
