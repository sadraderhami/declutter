#pragma once
// Included in the app namespace. Only a native Save dialog can supply the path.
void exportReport(const Path& action){
    const bool csv=action==L"saveCsv",html=action==L"saveHtml";
    const COMDLG_FILTERSPEC type=csv?COMDLG_FILTERSPEC{L"Masked CSV",L"*.csv"}:
        html?COMDLG_FILTERSPEC{L"Masked HTML",L"*.html"}:COMDLG_FILTERSPEC{L"Diagnostics",L"*.zip"};
    const Path suffix=csv?L".csv":html?L".html":L".zip";
    Microsoft::WRL::ComPtr<IFileSaveDialog> dialog;
    if(FAILED(CoCreateInstance(CLSID_FileSaveDialog,nullptr,CLSCTX_INPROC_SERVER,IID_PPV_ARGS(&dialog))) ||
       FAILED(dialog->SetOptions(FOS_FORCEFILESYSTEM|FOS_PATHMUSTEXIST|FOS_DONTADDTORECENT|
                                  FOS_NOTESTFILECREATE|FOS_STRICTFILETYPES)) ||
       FAILED(dialog->SetFileTypes(1,&type)) || FAILED(dialog->SetDefaultExtension(suffix.c_str()+1))){
        info(t(L"Save dialog unavailable.",L"پنجره ذخیره در دسترس نیست."));return;
    }
    dialog->SetFileName(csv||html?L"Declutter-report":L"Declutter-diagnostics");
    if(FAILED(dialog->Show(window))) return;
    Microsoft::WRL::ComPtr<IShellItem> item;
    PWSTR name=nullptr;
    if(FAILED(dialog->GetResult(&item)) || FAILED(item->GetDisplayName(SIGDN_FILESYSPATH,&name))) return;
    const Path target(name);
    CoTaskMemFree(name);
    bool ok=false;
    if(target.size()>suffix.size() && fold(target.substr(target.size()-suffix.size()))==suffix){
        try {
            const auto data=csv?reports::csv(review):html?reports::html(review):
                reports::diagnostics(review,store.state.options,GetActiveProcessorCount(ALL_PROCESSOR_GROUPS));
            ok=createExport(target,data);
        } catch(...) {ok=false;}
    }
    info(ok?t(L"Export saved without names or paths.",L"گزارش بدون نام و مسیر ذخیره شد."):
        t(L"Could not finish saving. Choose a new filename in a writable local NTFS folder.",
          L"ذخیره کامل نشد. نام تازه‌ای در یک پوشه محلی و قابل نوشتن NTFS انتخاب کنید."));
}
