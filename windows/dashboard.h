constexpr int rail=210;
int page=Overview, browser=0;
demo::Categories categories;
inventory::Catalog apps;
bool bySize=false, hasScan=false;
std::vector<size_t> visible;
const Path browserNames[]={L"Chrome",L"Edge",L"Firefox",L"Brave"};
HFONT headline;
HBRUSH panel;
Path heading(int id){
    switch(id){
    case Overview:return t(L"Overview",L"نمای کلی");
    case Browser:return t(L"Browser cleanup",L"پاک‌سازی مرورگر");
    case Temporary:return t(L"Temporary files",L"فایل‌های موقت");
    case Apps:return t(L"Applications",L"برنامه‌ها");
    case Rules:return t(L"Protection rules",L"قوانین حفاظت");
    case Past:return t(L"Scan history",L"تاریخچه اسکن");
    default:return L"Declutter";
    }
}
Path modeName(demo::Level value){
    if(value==demo::Exclude) return t(L"Excluded",L"مستثنا");
    return value==demo::Locked?t(L"Locked",L"قفل"):t(L"Review",L"بررسی");
}
bool confirm(const Path& message){
    return MessageBoxW(window,message.c_str(),L"Declutter",MB_OKCANCEL|MB_DEFBUTTON2|
        (fa?MB_RTLREADING:0))==IDOK;
}
COLORREF base(){return dark?RGB(12,24,30):RGB(244,246,249);}
COLORREF card(){return dark?RGB(21,39,47):RGB(255,255,255);}
COLORREF ink(){return dark?RGB(239,246,248):RGB(22,42,53);}
void fill(HDC dc,RECT area,COLORREF color,int radius=0){
    HBRUSH brush=CreateSolidBrush(color);
    auto old=SelectObject(dc,brush);
    auto pen=SelectObject(dc,GetStockObject(NULL_PEN));
    RoundRect(dc,area.left,area.top,area.right,area.bottom,radius,radius);
    SelectObject(dc,pen);SelectObject(dc,old);DeleteObject(brush);
}
void background(HDC dc){
    RECT r{};GetClientRect(window,&r);
    fill(dc,r,base());
    RECT sidebar{fa?r.right-rail:0,0,fa?r.right:rail,r.bottom};
    fill(dc,sidebar,RGB(16,40,48));
    RECT content{fa?16:rail+16,86,fa?r.right-rail-16:r.right-16,r.bottom-18};
    fill(dc,content,card(),24);
    if(page==Overview && !root.empty()){
        ULARGE_INTEGER free{},capacity{};
        if(GetDiskFreeSpaceExW(root.substr(0,3).c_str(),&free,&capacity,nullptr) && capacity.QuadPart){
            RECT bar{content.left+18,content.top+50,content.right-18,content.top+58};
            fill(dc,bar,RGB(197,215,218),8);
            const LONG used=static_cast<LONG>((bar.right-bar.left)*(1.0-static_cast<double>(free.QuadPart)/static_cast<double>(capacity.QuadPart)));
            if(fa) bar.left=bar.right-used; else bar.right=bar.left+used;
            fill(dc,bar,RGB(19,161,138),8);
        }
    }
}
void drawButton(const DRAWITEMSTRUCT& item){
    const int id=static_cast<int>(item.CtlID);
    const bool nav=id>=Overview;
    const bool active=id==page;
    const bool primary=(id==Start || id==Preview) && !(item.itemState&ODS_DISABLED);
    auto dc=item.hDC;
    RECT r=item.rcItem;
    fill(dc,r,nav?RGB(16,40,48):id<=Theme?base():card());
    const COLORREF bg=nav?(active?RGB(38,69,75):RGB(16,40,48)):
        primary?RGB(0,115,97):dark?RGB(38,61,71):RGB(230,239,240);
    fill(dc,r,(item.itemState&ODS_SELECTED)?RGB(36,99,95):bg,14);
    auto old=SelectObject(dc,font);
    SetBkMode(dc,TRANSPARENT);
    SetTextColor(dc,(item.itemState&ODS_DISABLED)?RGB(124,144,148):
        active?RGB(137,245,214):primary || (item.itemState&ODS_SELECTED)?RGB(255,255,255):nav?RGB(211,230,232):ink());
    wchar_t text[256]{};
    GetWindowTextW(item.hwndItem,text,256);
    InflateRect(&r,nav?-14:-4,0);
    DrawTextW(dc,text,-1,&r,DT_VCENTER|DT_SINGLELINE|DT_NOPREFIX|DT_END_ELLIPSIS|
        (fa?DT_RTLREADING:0)|(nav?(fa?DT_RIGHT:DT_LEFT):DT_CENTER));
    if(item.itemState&ODS_FOCUS){InflateRect(&r,0,-4);DrawFocusRect(dc,&r);}
    SelectObject(dc,old);
}

void layout(){
    RECT rect{};
    GetClientRect(window,&rect);
    int width=rect.right-rail-68, height=rect.bottom;
    auto place=[&](int id,int x,int y,int w,int h=38){
        const int left=rail+34+x;
        MoveWindow(widgets[id],fa?rect.right-left-w:left,y,w,h,TRUE);
    };
    for(int id=Overview;id<End;++id)place(id,14-rail-34,94+(id-Overview)*50,rail-28,44);
    place(Brand,24-rail-34,26,rail-40,40);
    place(Header,0,25,width-340,46);
    place(Mode,width-330,25,126);place(Language,width-196,25,94);place(Theme,width-94,25,94);
    place(Location,0,102,width,28);
    place(Status,0,155,width,27);
    const bool home=page==Overview, sample=page==Browser||page==Temporary;
    bool shown[End]{};
    auto line=[&](std::vector<int> ids,int y){
        if(ids.empty()) return;
        const int cell=(width+8)/static_cast<int>(ids.size());
        int x=0;
        for(int id:ids){place(id,x,y,cell-8);shown[id]=true;x+=cell;}
    };
    if(home) line(busy?std::vector<int>{Pause,Cancel}:std::vector<int>{Folder,Depth,Age,Start},189);
    if(page==Browser) line({Depth,Lock},189);
    if(page==Apps) line({Depth,Start},189);
    if(page==Temporary) line({Lock},189);
    const int top=home||sample||page==Apps?243:190;
    place(List,0,top,width,height-top-136);
    place(Total,0,height-123,width,30);
    if(home) line(advanced?std::vector<int>{Pick,Lock,Preview,Export,History}:std::vector<int>{Pick,Lock,Preview},height-78);
    if(sample) line({Pick,Preview},height-78);
    if(page==Rules) line({Pick,Lock,Preview},height-78);
    if(page==Past) line({History},height-78);
    for(int id=Folder;id<=History;++id){
        if(id!=List && id!=Location && id!=Status)
            ShowWindow(widgets[id],shown[id]?SW_SHOWNA:SW_HIDE);
    }
    InvalidateRect(window,nullptr,TRUE);
}

void addLine(const Path& value){
    SendMessageW(widgets[List],LB_ADDSTRING,0,reinterpret_cast<LPARAM>(value.c_str()));
}
void otherPages(){
    visible.clear();
    label(Total,t(L"Read only  •  Nothing will be removed",L"فقط خواندنی • چیزی حذف نمی‌شود"));
    EnableWindow(widgets[Start],page==Apps);
    if(page==Apps){
        label(Location,t(L"Desktop applications  /  Local Windows registry",L"برنامه‌های دسکتاپ / رجیستری ویندوز"));
        label(Status,t(L"Reported sizes may be missing. Store apps and usage history are unavailable.",L"اندازه ممکن است نامشخص باشد. تاریخچه استفاده و برنامه‌های فروشگاه در دسترس نیستند."));
        label(Depth,bySize?t(L"Sort by name",L"مرتب‌سازی با نام"):t(L"Sort by size",L"مرتب‌سازی با اندازه"));
        label(Start,apps.loaded?t(L"Refresh list",L"به‌روزرسانی"):t(L"List installed apps",L"فهرست برنامه‌ها"));
        apps.sort(bySize);
        for(const auto& app:apps.programs)
            addLine(L"   "+(app.kib?to_wstring(app.kib)+L" KiB":t(L"Unknown",L"نامشخص"))+L"      "+app.name);
        if(apps.loaded) label(Total,to_wstring(apps.programs.size())+t(L" registrations   /   ",L" مورد   /   ")+
            to_wstring(apps.errors)+t(L" unreadable   •   No uninstall actions",L" غیرقابل خواندن • حذف غیرفعال است"));
        return;
    }
    if(page==Past){
        label(Location,t(L"Last ten scans on this device",L"ده اسکن اخیر این دستگاه"));
        label(Status,t(L"Session only  •  No names or paths stored",L"فقط این نشست • بدون ذخیره نام یا مسیر"));
        for(auto i=history.rbegin();i!=history.rend();++i) addLine(L"   "+*i);
        if(history.empty()) addLine(t(L"   No completed scans yet",L"   هنوز اسکنی انجام نشده است"));
        return;
    }
    label(Location,t(L"Sample data only  •  No browser or cache files accessed",L"فقط نمونه • فایل‌ها و مرورگر بررسی نمی‌شوند"));
    if(page==Rules){
        label(Status,t(L"Select a sample category, then choose a rule. Changes last for this session.",L"یک دسته نمونه و سپس قانون آن را انتخاب کنید. تغییرات فقط برای این نشست هستند."));
        const Path names[]={t(L"Browser cache",L"کش مرورگر"),t(L"Cookies, history and site storage",L"کوکی، تاریخچه و داده‌های سایت"),
            t(L"Temporary files",L"فایل‌های موقت"),t(L"Developer caches",L"کش توسعه")};
        for(size_t i=0;i<categories.levels.size();++i)
            addLine(L"   "+modeName(categories.levels[i])+L"    /    "+names[i]);
        addLine(t(L"   Built-in exclusions for known locations",L"   همیشه مستثنا از اسکن فایل‌ها"));
        for(auto str:{t(L"Windows, boot and recovery",L"ویندوز و بازیابی"),t(L"Application installation files",L"فایل‌های برنامه‌های نصب‌شده"),
                     t(L"Known browser profile folders",L"پوشه‌های شناخته‌شده مرورگر"),t(L"Known cloud roots and system links",L"پوشه‌های ابری شناخته‌شده و پیوندهای سیستمی")})
            addLine(L"      •  "+str);
        label(Pick,t(L"Exclude",L"مستثنا کن"));label(Lock,t(L"Lock selection",L"قفل انتخاب"));label(Preview,t(L"Allow review",L"اجازه بررسی"));
        label(Total,t(L"File scan safeguards are permanent. Sample rules affect the demo only.",L"حفاظت اسکن فایل‌ها دائمی است. این قوانین فقط برای نمونه هستند."));
        return;
    }
    label(Depth,browserNames[browser]+t(L"  /  Next browser",L"  /  مرورگر بعدی"));
    label(Lock,heading(Rules));
    label(Status,page==Browser?t(L"Passwords, bookmarks and extensions stay protected.",L"گذرواژه‌ها، نشانک‌ها و افزونه‌ها محافظت می‌شوند."):
        advanced?t(L"Rebuilding caches can take time and require downloads.",L"بازسازی کش ممکن است نیازمند زمان و دانلود باشد."):
                 t(L"Switch to Advanced for developer caches.",L"برای کش توسعه به حالت پیشرفته بروید."));
    for(size_t i=0;i<categories.entries.size();++i){
        const auto& e=categories.entries[i];
        const auto level=categories.levels[e.group];
        if(level==demo::Exclude || (e.group==demo::Developer && !advanced)) continue;
        if(e.browser!=(page==Browser?browser:-1)) continue;
        visible.push_back(i);
        Path state=level==demo::Locked?t(L"[Locked]",L"[قفل]"):e.picked?L"[x]":L"[  ]";
        addLine(L"   "+state+L"     "+to_wstring(e.mb)+L" MB     "+t(e.name,e.persian));
    }
    if(visible.empty())addLine(t(L"   No visible categories. Check protection rules.",L"   قوانین حفاظت را بررسی کنید."));
    label(Total,t(L"Across sample lists   /   ",L"مجموع نمونه‌ها   /   ")+to_wstring(categories.total())+
        t(L" MB selected   •   Actual change 0 B",L" مگابایت انتخاب شده   •   تغییر واقعی صفر"));
}
void navigate(int id){
    page=id;
    SendMessageW(widgets[List],LB_SETCURSEL,static_cast<WPARAM>(-1),0);
}
void otherCommand(int id,size_t index){
    if(page==Apps){
        if(id==Start) apps.load();
        if(id==Depth) bySize=!bySize;
    } else if(page==Rules){
        if(index>=categories.levels.size() || (id!=Pick && id!=Lock && id!=Preview)) return;
        auto level=id==Pick?demo::Exclude:id==Lock?demo::Locked:demo::Allow;
        if(!categories.apply(index,level) && confirm(t(L"Reduce protection for this sample category? No items will be selected automatically.",
            L"سطح حفاظت این دسته نمونه کاهش یابد؟ چیزی خودکار انتخاب نمی‌شود."))) categories.apply(index,level,true);
    } else if(page==Browser || page==Temporary){
        if(id==Depth){browser=(browser+1)%4;navigate(Browser);}
        if(id==Lock) navigate(Rules);
        if(id==Pick && index<visible.size()){
            auto key=visible[index];
            const auto& e=categories.entries[key];
            if(categories.levels[e.group]==demo::Locked) info(t(L"Locked. Open Protection rules to allow review.",L"قفل است. به قوانین حفاظت بروید."));
            else if(!categories.toggle(key) && e.warning &&
                confirm(t(e.warning,e.persianWarning)+t(L"\nInclude in this simulation?",L"\nبه شبیه‌سازی اضافه شود؟")))
                categories.toggle(key,true);
        }
        if(id==Preview){
            Path text=t(L"Simulation only  •  Sample data\n",L"شبیه‌سازی داده‌های نمونه\n");
            for(const auto& e:categories.entries) if(e.picked)
                text+=(e.browser<0?L"":browserNames[e.browser]+L" / ")+t(e.name,e.persian)+L"   "+to_wstring(e.mb)+L" MB\n";
            info(text+to_wstring(categories.total())+L" MB");
        }
    }
}
