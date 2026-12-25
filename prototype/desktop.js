// Bundled only into the Windows resource. Native values are data, never markup.
const desktop=true
let live,kind=0,engine=0,ageIndex=2
const send=message=>window.chrome.webview.postMessage(message)
const safe=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replace(/[\u202a-\u202e\u2066-\u2069]/g,'�')
function bytes(n){
 const i=n?Math.min(4,Math.floor(Math.log2(n)/10)):0
 return path(+(n/1024**i).toFixed(2)+' '+['B','KiB','MiB','GiB','TiB'][i])
}
const desktopLabel=()=>['browser','temporary'].includes(page)?t('Sample data · Simulation','داده نمونه · شبیه‌سازی'):t('On this device · Read only','روی این دستگاه · فقط خواندنی')
function desktopDrive(){
 const d=live.disk
 if(!d)return ''
 return box(split(row('<span class="badge">'+symbol('disk')+'</span>'+title(path(safe(d.name))))+bytes(d.total))+
 '<div class="metric">'+bytes(d.free)+' <span>'+t('available','آزاد')+'</span></div>'+
 '<div class="bar"><i class="c0" style="flex:'+(d.total-d.free)+'"></i><i class="c3" style="flex:'+d.free+'"></i></div>'+
 '<div class="legend">'+[t('Used','مصرف شده'),t('Available','آزاد')].map((name,i)=>'<div class="key"><span><i class="c'+(i?3:0)+'"></i>'+name+'</span><b>'+bytes(i?d.free:d.total-d.free)+'</b></div>').join('')+'</div>','drive')
}
function desktopHome(){
 if(live.busy)return box('<div class="scanmotion">'+symbol('scan')+'</div>'+title(path(safe(live.root)))+
 '<progress aria-label="Scan" '+(live.paused?'value="0"':'')+'></progress><p id="progress" role="status">'+safe(live.status)+'</p>'+
 row(button('pauseNative',live.paused?t('Resume','ادامه'):t('Pause','مکث'))+button('stopNative',t('Cancel','لغو'))),'running')
 const picker=box(split(title(t('Scan location','محدوده اسکن'))+button('chooseNative',symbol('folder')+t('Drive or folder','درایو یا پوشه')))+
 note(path(safe(live.root||t('Choose a fixed NTFS drive or folder','یک پوشه یا درایو ثابت NTFS انتخاب کنید'))))+
 '<div class="picker"><label>'+t('Scan type','نوع اسکن')+select('scanType','Scan',[t('Quick','سریع'),t('Smart · duplicates','هوشمند · تکراری')],kind)+'</label><label>'+
 t('Scanner','اسکنر')+select('engine','Scanner',[t('Auto · Everything first','خودکار · اول Everything'),t('Windows · include empty folders','ویندوز · شامل پوشه خالی')],engine)+'</label>'+
 button('runNative',symbol('scan')+t('Start scan','شروع اسکن'),'primary',!live.root)+'</div>'+
 row(t('Older than','قدیمی‌تر از')+select('cutoff','Age',[3,6,12,24,60].map(n=>n+t(' months',' ماه')),ageIndex))+
 '<div class="coverage">'+symbol('shield')+t('Protected locations are skipped.','مسیرهای محافظت‌شده رد می‌شوند.')+button('rules',t('View exclusions','مشاهده استثناها'),'link')+'</div>')
 if(!live.done)return desktopDrive()+picker
 return box(split(title(t('Scan results','نتایج اسکن'))+button('resetScan',t('New scan','اسکن جدید')))+
 note(path(safe(live.root)))+note(safe(live.summary))+
 (live.indexed?note(t('Index snapshot · New files may be missing. Use Windows for a full walk including empty folders.','نمایه ممکن است ناقص باشد. برای بررسی پوشه‌های خالی اسکن ویندوز را انتخاب کنید.')):'')+
 (advanced?button('exportNative',t('Copy masked CSV','کپی گزارش بی‌نام'),'link'):''))+(live.entries===undefined?fileResults():storageView())+
 '<footer>'+bytes(live.selected)+button('preview',t('Preview','پیش‌نمایش')+' · '+live.count,'primary')+'</footer>'
}
function fileResults(){
 const list=live.rows.map(([id,name,n,group,old,large,folder,locked,picked])=>{
 const why=[group?'#'+group+' '+t('Duplicate','تکراری'):'',old?t('Old','قدیمی'):'',large?t('Large','حجیم'):'',!n?(folder?t('Empty folder','پوشه خالی'):t('Empty file','فایل خالی')):''].filter(Boolean).join(' · ')
 return '<div class="candidate"><label><input type="checkbox" id="file'+id+'" '+(picked?'checked ':'')+(locked?'disabled':'')+'><span>'+path(safe(name))+'<span class="hint">'+why+'</span></span><span class="amount">'+bytes(n)+'</span></label>'+
 button('guard'+id,symbol('lock')+(locked?t('Unlock','باز کردن'):t('Lock','قفل')),'link')+'</div>'
 }).join('')
 return (list||note(t('No matches in scanned files.','موردی در فایل‌های اسکن‌شده یافت نشد.')))+
 (live.total>40?split(button('prevNative',t('Previous','قبلی'),'',!live.offset)+(live.offset+1)+'–'+(live.offset+live.rows.length)+' / '+live.total+button('nextNative',t('Next','بعدی'),'',live.offset+40>=live.total)):'')
}
function desktopPages(p){
 delete p.map;delete p.diagnostics
 p.home[2]=desktopHome
 p.applications[2]=()=>box(split(title(t('Desktop applications','برنامه‌های دسکتاپ'))+button('inventory',t('List / refresh','نمایش / به‌روزرسانی'),'primary'))+
 note(t('Registry estimates · No uninstall actions','برآورد رجیستری · بدون امکان حذف'))+
 (live.apps?button('sortApps',t('Sort by size / name','مرتب‌سازی اندازه / نام'))+note(live.apps.length+' · '+live.appErrors+t(' unreadable',' غیرقابل خواندن'))+
 live.apps.map(([name,k])=>'<hr>'+split(path(safe(name))+(k?bytes(k*1024):t('Unknown','نامشخص')))).join(''):''))
 p.protected[2]=()=>box(title(t('Always excluded','همیشه مستثنا'))+safeguards().map(([name,paths,why])=>'<div class="guard">'+symbol('lock')+'<div><b>'+name+'</b>'+note(why)+path(paths)+'</div></div>').join(''))+
 note(t('Sample categories only','فقط دسته‌های نمونه'))+categoryPolicy()
 p.history[2]=()=>box(live.history.map(x=>note(safe(x))).join('')||note(t('No completed scans','اسکنی کامل نشده است')))
 p.preview[2]=()=>box(title(t('Simulation · No changes','شبیه‌سازی · بدون تغییر'))+note(live.count+' · '+bytes(live.selected))+fileResults()+button('home',t('Back to scan','بازگشت به اسکن')))+
 (cleanup.plan().length?box(title(t('Separate samples','نمونه‌های جداگانه'))+extraPreview()+size(cleanup.total())):'')
 p.settings[2]=()=>box(title(t('Appearance','ظاهر'))+select('theme','Theme',[t('System','سیستم'),t('Light','روشن'),t('Dark','تیره')],theme)+note(t('Session only · Read only','فقط نشست فعلی · فقط خواندنی')))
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
 if(id==='runNative')send('run'+kind+engine+ageIndex)
 else if(/^guard\d+$/.test(id)||['chooseNative','pauseNative','stopNative','exportNative','inventory','sortApps','nextNative','prevNative','resetScan'].includes(id))send(id)
 else if(id==='lang'){fa=!fa;send(fa?'fa':'en')}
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
     live=data
     if(!live.done){explorer=null;buffered=0}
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
       app.innerHTML='<main>'+box(title(t('Building folder tree','ساخت درخت پوشه‌ها'))+'<progress id="buildTree" max="'+live.entries+'"></progress>')+'</main>'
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
