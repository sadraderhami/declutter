// Bundled only into the Windows resource. Native values are data, never markup.
const desktop=true
let live,kind=0,engine=0,ageIndex=2
function savePreferences(){
 send('prefs'+Number(fa)+Number(advanced)+theme+preset)
}
const send=message=>window.chrome.webview.postMessage(message)
const safe=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replace(/[\u202a-\u202e\u2066-\u2069]/g,'�')
function bytes(n){
 const i=n?Math.min(4,Math.floor(Math.log2(n)/10)):0
 return path(+(n/1024**i).toFixed(2)+' '+['B','KiB','MiB','GiB','TiB'][i])
}
const desktopLabel=()=>(!deviceView&&['browser','temporary'].includes(page))||(page==='preview'&&!live.count&&cleanup.plan().length)?t('Sample data · Simulation','داده نمونه · شبیه‌سازی'):t('On this device · Read only','روی این دستگاه · فقط خواندنی')
function desktopDrive(){
 const d=live.disk
 if(!d)return ''
 return box(split(row('<span class="badge">'+symbol('disk')+'</span>'+title(path(safe(d.name))))+bytes(d.total))+
 '<div class="metric">'+bytes(d.free)+' <span>'+t('available','آزاد')+'</span></div>'+
 '<div class="bar"><i class="c0" style="flex:'+(d.total-d.free)+'"></i><i class="c3" style="flex:'+d.free+'"></i></div>'+
 '<div class="legend">'+[t('Used','مصرف شده'),t('Available','آزاد')].map((name,i)=>'<div class="key"><span><i class="c'+(i?3:0)+'"></i>'+name+'</span><b>'+bytes(i?d.free:d.total-d.free)+'</b></div>').join('')+'</div>','drive')
}
let guided=null,step=0,copyStart=0,showGuide=false
function scanGuide(){
 return box(split(title(t('Your first scan','اولین اسکن'))+button('dismissGuide',t('Dismiss','بستن'),'link'))+
   note(t('Quick checks file details. Smart also reads files to compare exact copies.','اسکن سریع مشخصات فایل را بررسی می‌کند. اسکن هوشمند محتوا را هم برای تشخیص نسخه‌های یکسان می‌خواند.'))+
   note(t('Review suggestions, then check only the items you want to preview. This version cannot delete or restore files.','پیشنهادها را بررسی کنید و فقط موارد دلخواه را برای پیش‌نمایش علامت بزنید. این نسخه امکان حذف یا بازیابی فایل ندارد.')),'tour')
}
const kindLabel=k=>['',t('Temporary file','فایل موقت'),t('Installer','نصاب'),t('Archive','بایگانی'),t('Screenshot','تصویر صفحه')][k]||''
function reviewGroups(){
 const groups=[],copies=new Map()
 for(const file of explorer.suggestions.values()){
   if(!file.group){groups.push([file]);continue}
   if(!copies.has(file.group))copies.set(file.group,[])
   copies.get(file.group).push(file)
 }
 return [...copies.values(),...groups]
}
function guidedReview(){
 const files=guided[step],first=files[0]
 let remaining=0
 for(const file of files)if(!file.picked&&++remaining===2)break
 const last=remaining<=1
 const end=Math.min(copyStart+pageSize,files.length)
 const pager=files.length<=pageSize?'':row(button('prevCopies',t('Previous copies','نسخه‌های قبلی'),'link',!copyStart)+
   path((copyStart+1)+'–'+end+' / '+files.length)+button('nextCopies',t('Next copies','نسخه‌های بعدی'),'link',end===files.length))
 const heading=first.group?t('Exact duplicates','نسخه‌های یکسان'):kindLabel(first.kind)||
   (first.children?t('Empty folder','پوشه خالی'):!first.size?t('Empty file','فایل خالی'):first.large?t('Large file','فایل حجیم'):t('Old file','فایل قدیمی'))
 const explanation=first.group?t('The contents matched byte for byte. Keep at least one independent copy.','محتوا بایت‌به‌بایت یکسان است. حداقل یک نسخه مستقل نگه دارید.'):
   first.kind===1?t('The extension suggests a temporary file. It may still be in use.','پسوند فایل نشان می‌دهد که احتمالاً موقت است. ممکن است هنوز در حال استفاده باشد.'):
   t('Check whether you still need this item. Nothing is selected automatically.','نیاز به این مورد را بررسی کنید. چیزی به‌صورت خودکار انتخاب نمی‌شود.')
 return box(split(title(heading)+button('backAtlas',t('Back to map','بازگشت به نقشه'),'link'))+
   note(explanation)+pager+files.slice(copyStart,end).map(f=>{
     const disabled=f.locked||(first.group&&last&&!f.picked)
     const name=fullName(f)
     return '<div class="candidate"><label><input type="checkbox" id="file'+f.ref+'" '+(f.picked?'checked ':'')+(disabled?'disabled':'')+'><span>'+
       path(safe(name))+'<span class="hint">'+t('Modified','تاریخ تغییر')+' · '+path(storageDate(f.modified))+'</span></span>'+
       '<span class="amount">'+bytes(f.size)+'</span></label>'+
       button('guard'+f.ref,symbol('lock')+(f.locked?t('Unlock','باز کردن'):t('Lock','قفل')),'link')+'</div>'
   }).join('')+'<hr>'+split(button('prevScan',t('Previous','قبلی'),'',!step)+path((step+1)+' / '+guided.length)+
     button('skipScan',step+1===guided.length?t('Finish review','پایان بررسی'):t('Skip to next','مورد بعدی'))))+
   '<footer>'+bytes(live.selected)+button('preview',t('Preview','پیش‌نمایش')+' · '+live.count,'primary')+'</footer>'
}
function desktopHome(){
 if(guided&&live.done)return guidedReview()
 if(live.busy)return box(title(live.paused?t('Scan paused','اسکن متوقف است'):t('Scanning','در حال اسکن'))+'<div class="scanmotion">'+symbol('scan')+'</div>'+title(path(safe(live.root)))+
 (live.paused?'':'<progress aria-label="'+t('Scanning','در حال اسکن')+'"></progress>')+'<p id="progress" role="status">'+safe(live.status)+'</p>'+
 row(button('pauseNative',live.paused?t('Resume','ادامه'):t('Pause','مکث'))+button('stopNative',t('Cancel','لغو'))),'running')
 const picker=box(split(title(t('Scan location','محدوده اسکن'))+button('chooseNative',symbol('folder')+t('Choose drive or folder','انتخاب درایو یا پوشه'),live.root?'':'primary'))+
 note(path(safe(live.root||t('To start scanning, choose a folder or drive on a fixed NTFS volume.','برای شروع اسکن، یک درایو ثابت با فرمت NTFS یا پوشه‌ای روی آن انتخاب کنید.'))))+
 '<div class="picker"><label>'+t('Scan type','نوع اسکن')+select('scanType',t('Scan type','نوع اسکن'),[t('Quick','سریع'),t('Smart · duplicates','هوشمند · تکراری')],kind)+'</label><label>'+
 t('Scanner','اسکنر')+select('engine',t('Scanner','اسکنر'),[t('Auto · Everything first','خودکار · اول Everything'),t('Windows · include empty folders','ویندوز · شامل پوشه خالی')],engine)+'</label>'+
 button('runNative',symbol('scan')+t('Start scan','شروع اسکن'),live.root?'primary':'',!live.root||live.measuring>=0)+'</div>'+
 row(t('Flag files older than','علامت‌گذاری فایل‌های قدیمی‌تر از')+select('cutoff',t('Flag files older than','علامت‌گذاری فایل‌های قدیمی‌تر از'),[3,6,12,24,60].map(n=>n+t(' months',' ماه')),ageIndex))+
 '<div class="coverage">'+symbol('shield')+t('Protected locations are skipped.','مسیرهای محافظت‌شده رد می‌شوند.')+button('rules',t('View exclusions','مشاهده استثناها'),'link')+'</div>')
 if(!live.done)return (live.measuring>=0?note(t('A size check is running. Wait for it to finish or cancel it.','بررسی حجم در حال اجراست. تا پایان آن صبر کنید یا آن را لغو کنید.'))+button('cancelMeasurement',t('Cancel size check','لغو بررسی حجم')):'')+(live.canceled?note(t('Scan canceled. No files changed.','اسکن لغو شد. فایلی تغییر نکرد.')):'')+(showGuide?scanGuide()+picker+desktopDrive():desktopDrive()+picker)
 return box(split(title(t('Scan results','نتایج اسکن'))+
 (explorer?.suggestions.size?button('reviewScan',t('Review suggestions','بررسی پیشنهادها')):'')+button('resetScan',t('New scan','اسکن جدید')))+
 note(path(safe(live.root)))+note(safe(live.summary))+
 (live.indexed?note(t('Index snapshot · New files may be missing. Use Windows for a full walk including empty folders.','نمایه ممکن است ناقص باشد. برای بررسی پوشه‌های خالی اسکن ویندوز را انتخاب کنید.')):'')+
 (advanced&&Number.isFinite(live.read)?note(bytes(live.read)+t(' read for duplicate checks',' برای تشخیص تکراری خوانده شد')+' · '+
   (live.ms?Math.round(live.files*1000/live.ms).toLocaleString()+t(' files/s',' فایل در ثانیه'):t('Under 1 ms','کمتر از ۱ میلی‌ثانیه'))):'')+
 (advanced&&live.reused?note(live.reused+t(' cached fingerprints reused',' اثر انگشت از کش استفاده شد')):'')+
 (advanced?'<details><summary>'+t('Reports and diagnostics','گزارش‌ها و عیب‌یابی')+'</summary>'+
    note(t('Reports use numeric IDs. Diagnostics include scan totals, processor count and settings. Names and paths are omitted.','گزارش‌ها شناسه عددی دارند. فایل عیب‌یابی شامل آمار اسکن، تعداد پردازنده‌ها و تنظیمات است. نام و مسیر ذخیره نمی‌شود.'))+
    row(button('saveHtml',t('Save HTML','ذخیره HTML'))+button('saveCsv',t('Save CSV','ذخیره CSV'))+
        button('saveDiagnostics',t('Save diagnostics ZIP','ذخیره ZIP عیب‌یابی'))+
        button('exportNative',t('Copy masked CSV','کپی گزارش بی‌نام'),'link'))+'</details>':''),'summaryStrip')+(live.entries===undefined?fileResults():storageView())+
 '<footer>'+bytes(live.selected)+button('preview',t('Preview','پیش‌نمایش')+' · '+live.count,'primary')+'</footer>'
}
function fileResults(){
 const list=live.rows.map(([id,name,n,group,old,large,folder,locked,picked,kind])=>{
 const why=[kindLabel(kind),group?'#'+group+' '+t('Duplicate','تکراری'):'',old?t('Old','قدیمی'):'',large?t('Large','حجیم'):'',!n?(folder?t('Empty folder','پوشه خالی'):t('Empty file','فایل خالی')):''].filter(Boolean).join(' · ')
 return '<div class="candidate"><label><input type="checkbox" id="file'+id+'" '+(picked?'checked ':'')+(locked?'disabled':'')+'><span>'+path(safe(name))+'<span class="hint">'+why+'</span></span><span class="amount">'+bytes(n)+'</span></label>'+
 button('guard'+id,symbol('lock')+(locked?t('Unlock','باز کردن'):t('Lock','قفل')),'link')+'</div>'
 }).join('')
 return (list||note(t('No matches in scanned files.','موردی در فایل‌های اسکن‌شده یافت نشد.')))+
 (live.total>40?split(button('prevNative',t('Previous','قبلی'),'',!live.offset)+(live.offset+1)+'–'+(live.offset+live.rows.length)+' / '+live.total+button('nextNative',t('Next','بعدی'),'',live.offset+40>=live.total)):'')
}
let deviceView=false
function measurementPanel(browser){
 const id=browser?browserIndex:4
 if(!deviceView)return row(button('deviceView',t('Check sizes on this device','بررسی حجم روی این دستگاه'),'link'))+(browser?browserCleanup():temporaryCleanup())
 const result=live.measurements?.[id]
 const running=live.measuring>=0
 const scope=!browser?t('Only .tmp and .temp files directly in your local Temp folder. Files may still be in use.','فقط فایل‌های ‎.tmp و ‎.temp در پوشه موقت محلی شما. ممکن است هنوز استفاده شوند.'):
   id===2?t('Firefox disk cache entries in local profiles.','فقط داده‌های کش دیسک در نمایه‌های محلی فایرفاکس.'):
   t('Disk cache files in the Default profile only. Other profiles and cache locations are omitted.','فقط کش دیسک نمایه Default بررسی می‌شود. سایر نمایه‌ها و محل‌های کش در نظر گرفته نمی‌شوند.')
 const status=!result?'':!result[0]?note(t('No accessible cache folder found. Size unknown.','پوشه در دسترس نیست. حجم نامشخص است.')):
   title(bytes(result[2]))+note(result[1]+t(' files',' فایل')+' · '+result[3]+t(' skipped',' رد شده'))+
   note(t('Logical size only. No files are selected for cleanup.','فقط حجم منطقی است. هیچ فایلی برای پاک‌سازی انتخاب نشده است.'))
 return split((browser?select('browser',t('Browser','مرورگر'),cleanup.browsers,browserIndex):'')+
   button('sampleView',t('View sample simulation','نمایش شبیه‌سازی نمونه'),'link'))+
   box(title(browser?t('Browser disk cache','کش دیسک مرورگر'):t('Local temporary files','فایل‌های موقت محلی'))+
   note(scope)+note(t('Checks file metadata only. No file contents, cookies or browsing history are read.','فقط مشخصات فایل بررسی می‌شود. محتوا، کوکی‌ها و تاریخچه مرور خوانده نمی‌شوند.'))+
   (running?row(note(t('Measuring…','در حال اندازه‌گیری…'))+button('cancelMeasurement',t('Cancel','لغو'))):
   status+button('measureNow',browser?t('Measure cache','محاسبه حجم کش'):t('Measure temporary files','محاسبه حجم فایل‌های موقت'),'primary',live.busy))+
   (live.busy?note(t('Wait for the scan to finish.','منتظر پایان اسکن بمانید.')):''))
}
function desktopPages(p){
 p.browser[2]=()=>measurementPanel(true)
 p.temporary[2]=()=>measurementPanel(false)
 delete p.map;delete p.diagnostics
 p.home[2]=desktopHome
 p.applications[2]=()=>box(split(title(t('Desktop applications','برنامه‌های دسکتاپ'))+button('inventory',live.apps?t('Refresh list','به‌روزرسانی فهرست'):t('List installed apps','نمایش برنامه‌های نصب‌شده'),'primary'))+
 note(t('View estimated sizes from the Windows registry. You can’t uninstall apps here.','اندازه‌های تخمینی از رجیستری ویندوز خوانده می‌شوند. حذف برنامه از اینجا ممکن نیست.'))+
 (live.apps?button('sortApps',live.bySize?t('Sort by name','مرتب‌سازی بر اساس نام'):t('Largest first','بزرگ‌ترین ابتدا'))+note(live.apps.length+t(' apps',' برنامه')+(live.appErrors?' · '+live.appErrors+t(' unreadable entries',' مورد ناخوانا'):''))+
 live.apps.map(([name,k])=>'<hr>'+split(path(safe(name))+(k?bytes(k*1024):t('Unknown','نامشخص')))).join(''):''))
 p.protected[2]=()=>box(title(t('Always excluded','همیشه مستثنا'))+safeguards().map(([name,paths,why])=>'<div class="guard">'+symbol('lock')+'<div><b>'+name+'</b>'+note(why)+path(paths)+'</div></div>').join(''))+
 note(t('Sample categories only','فقط دسته‌های نمونه'))+categoryPolicy()
 p.history[2]=()=>box(split(title(t('Recent scans','اسکن‌های اخیر'))+
   (live.history.length&&live.portable?button('clearHistory',t('Clear history','پاک کردن تاریخچه'),'link'):''))+
   note(live.portable?t('DeclutterData keeps the last 10 scan summaries without names or paths.','۱۰ خلاصه آخر بدون نام یا مسیر در DeclutterData ذخیره می‌شوند.'):
     t('Storage unavailable. Changes last for this session only.','ذخیره‌سازی در دسترس نیست. تغییرات فقط برای این نشست است.'))+
   (live.history.length?live.history.map(x=>'<hr>'+note(safe(x))).join(''):note(t('No completed scans yet.','هنوز اسکنی کامل نشده است.'))+button('home',t('Go to overview','نمای کلی'),'link')))
 p.preview[2]=()=>{
   const samples=cleanup.plan().length
   const back=button('home',live.done?t('Back to results','بازگشت به نتایج'):t('Go to overview','نمای کلی'))
   const sampleList=samples?box(split(title(t('Sample selections','انتخاب‌های نمونه'))+size(cleanup.total()))+
     note(t('Simulation only. No files will change.','فقط شبیه‌سازی است. هیچ فایلی تغییر نمی‌کند.'))+extraPreview()):''
   if(samples&&!live.count)return sampleList+back
   const empty=live.busy?t('Scan in progress. You can choose files when it finishes.','پس از پایان اسکن می‌توانید فایل‌ها را انتخاب کنید.'):
     !live.done?t('Scan a drive or folder to preview your file choices.','برای پیش‌نمایش فایل‌ها ابتدا یک درایو یا پوشه را اسکن کنید.'):
     live.noFlags?t('No files were flagged in the scanned locations.','در مسیرهای اسکن‌شده فایلی برای بررسی پیدا نشد.'):
     t('Nothing selected. Check files in the folder table to preview them.','چیزی انتخاب نشده است. فایل‌ها را در جدول پوشه‌ها انتخاب کنید.')
   return box(title(t('Simulation · No changes','شبیه‌سازی · بدون تغییر'))+
     (live.count?note(live.count+t(' selected · ',' انتخاب شده · ')+bytes(live.selected))+fileResults():note(empty))+back)+sampleList
 }
 p.settings[2]=()=>box(title(t('Appearance','ظاهر'))+select('theme',t('Theme','پوسته'),[t('System','سیستم'),t('Light','روشن'),t('Dark','تیره')],theme)+
   note(live.portable?t('Language, mode, theme and scan resources are saved in DeclutterData.','زبان، حالت، پوسته و منابع اسکن در DeclutterData ذخیره می‌شوند.'):
   t('Could not save preferences. Changes last for this session only.','ذخیره تنظیمات ممکن نیست. تغییرات فقط برای این نشست است.')))+
   box(title(t('Scan resources','منابع اسکن'))+select('preset',t('Scan resources','منابع اسکن'),[t('Eco','اقتصادی'),t('Balanced','متعادل'),t('Performance','کارایی بالا')],preset)+
   note(t('Applies to the next scan. Eco uses background priority. Balanced runs below normal. Performance uses normal priority.','برای اسکن بعدی اعمال می‌شود. حالت اقتصادی در پس‌زمینه، متعادل با اولویت کمتر از عادی و کارایی بالا با اولویت عادی اجرا می‌شود.')))+
   box(title(t('Smart scan cache','کش اسکن هوشمند'))+
     note(t('Optional. Keep file IDs, dates, sizes and fingerprints in DeclutterData to speed up repeat scans. A fingerprint can identify a known file. Copies are still compared byte for byte.',
       'اختیاری است. شناسه، تاریخ، اندازه و اثر انگشت فایل در DeclutterData ذخیره می‌شود تا اسکن بعدی سریع‌تر باشد. اثر انگشت می‌تواند فایل شناخته‌شده را مشخص کند. نسخه‌ها همچنان بایت‌به‌بایت مقایسه می‌شوند.'))+
     (!live.cacheAvailable?note(t('Disk cache unavailable.','کش دیسک در دسترس نیست.')):
       row(button('enableCache',live.cacheEnabled?t('Disable and clear','غیرفعال و پاک کردن'):t('Enable cache','فعال کردن کش'),'',live.busy)+
         (live.cacheEnabled?button('clearCache',t('Clear cache','پاک کردن کش'),'link',live.busy):''))))+
   box(title(t('What’s new','تازه‌ها'))+
     note(t('Review exact copies together, measure cache sizes and save masked reports from Advanced results.','نسخه‌های یکسان را کنار هم ببینید، حجم کش را اندازه بگیرید و از نتایج پیشرفته گزارش بی‌نام ذخیره کنید.'))+
     (!live.done&&!live.busy?button('showGuide',t('Show first scan guide','نمایش راهنمای اسکن اول'),'link'):''))

}
function desktopChange(el){
 if(el.id==='scanType')kind=el.selectedIndex
 else if(el.id==='engine')engine=el.selectedIndex
 else if(el.id==='cutoff')ageIndex=el.selectedIndex
 else if(/^file\d+$/.test(el.id))send(el.id)
 else return false
 return true
}
function desktopClick(id){
 if(id==='dismissGuide'){showGuide=false;savePreferences();render();return true}
 if(id==='showGuide'){showGuide=true;page='home';send('all');return true}
 if(id==='deviceView'||id==='sampleView'){deviceView=id==='deviceView';render();return true}
 if(id==='measureNow'){send('measure'+(page==='browser'?browserIndex:4));return true}
 if(id==='cancelMeasurement'){send(id);return true}
 if(['reviewScan','backAtlas','prevScan','skipScan','nextCopies','prevCopies'].includes(id)){
   if(id==='nextCopies')copyStart+=pageSize
   else if(id==='prevCopies')copyStart-=pageSize
   else copyStart=0
   if(id==='reviewScan'){guided=reviewGroups();step=0}
   if(id==='prevScan')step=Math.max(0,step-1)
   if(id==='backAtlas'||(id==='skipScan'&&++step>=guided.length))guided=null
   render()
   globalThis.scrollTo?.(0,0)
   document.querySelector('h1')?.focus?.()
   return true
 }
 if(id==='runNative')send('run'+kind+engine+ageIndex)
 else if(/^guard\d+$/.test(id)||['chooseNative','pauseNative','stopNative','exportNative','saveHtml','saveCsv','saveDiagnostics','inventory','sortApps','nextNative','prevNative','resetScan','clearHistory','enableCache','clearCache'].includes(id))send(id)
 else if(id==='lang'){fa=!fa;savePreferences();send(fa?'fa':'en')}
 else if(id.startsWith('nav-')||['home','preview'].includes(id)){
   page=id.replace(/^nav-/,'');send(page==='preview'?'selected':'all')
 }else return false
 return true
}
let buffered=0
function connectDesktop(){
 window.chrome.webview.addEventListener('message',({data})=>{
   if(data.tick){const el=document.getElementById('progress');if(el)el.textContent=data.tick;return}
   if(data.batch){
     if(!explorer||data.first!==buffered)return
     for(const entry of data.batch)explorer.add(entry)
     buffered+=data.batch.length
     data=live
   }else{
     if(!live)showGuide=!!data.firstVisit
     if(data.done)showGuide=false
     if(!live && /^[01][01][012][012]$/.test(data.preferences)){
       const [language,mode,appearance,resource]=Array.from(data.preferences,Number)
       fa=!!language;advanced=!!mode;theme=appearance;preset=resource
     }
     live=data
     if(!live.done){explorer=null;buffered=0;guided=null}
     if(live.done && !explorer)explorer=storageTree(live.root)
     if(data.changed){
       const [id,locked,picked]=data.changed
       const file=explorer.suggestions.get(id)
       if(file)Object.assign(file,{locked,picked})
     }
   }
   if(live.done && buffered<live.entries){
     if(!data.batch && !explorer.requested){
       explorer.requested=true
       app.innerHTML='<main>'+box(title(t('Building folder tree','ساخت درخت پوشه‌ها'))+'<progress id="buildTree" aria-label="'+t('Building folder tree','ساخت درخت پوشه‌ها')+'" max="'+live.entries+'"></progress>')+'</main>'
     }
     const progress=document.getElementById('buildTree')
     if(progress)progress.value=buffered
     send('tree'+buffered)
     return
   }
   render()
   if(data.testRows){
     const checks=document.querySelectorAll('input[id^=file]')
     if(checks.length!==2)send('missing')
     else if([...checks].some(c=>c.checked))send('checked')
     else checks[0].click()
   }
   if(!window.declutterReady){window.declutterReady=true;send('ready')}
 })
 send('init')
}
