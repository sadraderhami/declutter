const s=session(),app=document.querySelector('#app'),system=matchMedia('(prefers-color-scheme: dark)')
let fa=false,advanced=false,theme=0,page='home',tour=true,phase='idle',percent=0,paused=false,index=0,review=false,level=0,target=0,preset=1,sort=0,filter=0
const historyRows=[]
const t=(en,ir)=>fa?ir:en
const path=x=>'<bdi>'+x+'</bdi>'
const size=n=>path(n+' MB')
const icon=d=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+d+'"/></svg>'
const button=(id,label,style='',disabled=false)=>'<button id="'+id+'" class="'+style+'" '+(disabled?'disabled':style==='active'?'aria-current="page"':'')+'>'+label+'</button>'
const select=(id,name,items,current)=>'<select id="'+id+'" aria-label="'+name+'">'+items.map((v,i)=>'<option '+(i===current?'selected':'')+'>'+v+'</option>').join('')+'</select>'
const box=(body,style='')=>'<section class="'+style+'">'+body+'</section>'
const row=body=>'<div class="row">'+body+'</div>'
const title=x=>'<h2>'+x+'</h2>'
const note=x=>'<p>'+x+'</p>'
const roots=['C:\\','C:\\Downloads\\','C:\\Pictures\\']
const targets=[...s.visible().map(f=>f.path),...roots.slice(1),'.mov','.iso','.zip','.txt']
const levels=()=>[t('Lock selection','قفل انتخاب'),t('Full exclusion','حفاظت کامل')]
const reason=f=>f.group==='coast'?t('Exact duplicates','نسخه‌های یکسان'):f.size?t('Large file','فایل حجیم'):t('Empty file','فایل خالی')
const groups=()=>{
 const list=s.groups().filter(g=>!s.hidden.has(g[0].group)&&(!filter||g[0].group==='coast'))
 return sort?list.sort((a,b)=>b[0].size-a[0].size):list
}
const glyph={
 apps:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 shield:'M12 2l9 4v6q0 6-9 10-9-4-9-10V6zM8 12l3 3 5-6',
 folder:'M2 7V5h7l2 2h11v13H2zM2 10h20',
 arrow:'M4 12h16m-6-6 6 6-6 6',
 disk:'M3 14l3-10h12l3 10v6H3zM3 14h18M7 17h1m3 0h1',
 scan:'M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5M6 12h12',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v5m0-9v.2',
 lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 4v3',
 moon:'M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z',
 sun:'M17 12a5 5 0 1 0-10 0 5 5 0 1 0 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
 close:'M6 6l12 12M18 6 6 18'
}
const symbol=name=>icon(glyph[name])
let category=-1,section=0
const darkMode=()=>theme===2||(!theme&&system.matches)
const heading=(name,detail)=>'<div>'+title(name)+note(detail)+'</div>'
const split=body=>'<div class="split">'+body+'</div>'
const safeguards=()=>[
 [t('Windows & recovery','ویندوز و بازیابی'),'Windows · System32 · Windows.old · Boot · Recovery · System Volume Information · $Recycle.Bin',t('Operating system and recovery data','داده‌های سیستم‌عامل و بازیابی')],
 [t('Application installation files','فایل‌های برنامه‌های نصب‌شده'),'Program Files · Program Files (x86) · ProgramData · WindowsApps',t('Removing individual files can break an app. Review installed apps under Applications.','حذف فایل‌های تکی ممکن است برنامه را از کار بیندازد. فهرست برنامه‌های نصب‌شده را در بخش «برنامه‌ها» ببینید.')],
 [t('Browser profiles','پروفایل مرورگرها'),'Chrome · Firefox · Edge · BraveSoftware · Mozilla · Opera Software · Vivaldi · Chromium',t('Excluded from file scans. Browser cleanup offers separate category previews.','از اسکن فایل‌ها مستثناست. پاک‌سازی مرورگر پیش‌نمایش جداگانه دارد.')],
 [t('Cloud storage','فضای ابری'),'OneDrive · OneDrive - … · Dropbox · Google Drive · Box · iCloudPhotos · Google Drive File Stream · Google Drive Streaming · DriveFS',t('Avoid downloading online-only files','جلوگیری از دانلود فایل‌های ابری')],
 [t('Declutter files','فایل‌های برنامه'),'Declutter · DeclutterData',t('The application folder and its local data','پوشه برنامه و داده‌های محلی آن')],
 [t('Special files & links','فایل‌های خاص و پیوندها'),t('Reparse points, hard links, offline files and ambiguous paths','نقاط بازپردازش، پیوندهای سخت، فایل‌های آفلاین و مسیرهای مبهم'),t('Location or file identity may be uncertain','مسیر یا هویت فایل ممکن است نامشخص باشد')]
]
function coverage(){
 return '<div class="coverage">'+symbol('shield')+'<span>'+t('Sample files in scope','فایل‌های نمونه در محدوده')+' · '+s.visible().length+'</span>'+button('rules',t('View exclusions','مشاهده استثناها'),'link')+
 (s.root===roots[0]&&phase==='done'?button('skipped',t('1 unavailable location','۱ مسیر غیرقابل دسترس'),'warn'):'')+'</div>'
}
function drive(){
 const parts=[
 [t('Personal files','فایل‌های شخصی'),246,[t('Videos','ویدیوها'),t('Photos','عکس‌ها'),t('Documents','اسناد')],[136,74,36]],
 [t('Apps','برنامه‌ها'),96,[t('Desktop apps','برنامه‌های دسکتاپ'),t('Store apps','برنامه‌های فروشگاه')],[68,28]],
 [t('System','سیستم'),52,[t('Windows','ویندوز'),t('Reserved','رزروشده')],[38,14]],
 [t('Free','آزاد'),118]]
 const focused=category>=0?parts[category]:null
 const data=focused?focused[2].map((label,i)=>[label,focused[3][i]]):parts
 const unit=n=>path(n+' GB')
 return box(split(row('<span class="badge">'+symbol('disk')+'</span>'+title(focused?focused[0]:t('Local disk (C:)','دیسک محلی (C:)')))+
 (focused?button('backDisk',t('All storage','کل حافظه'),'link'): '<span class="muted">'+t('512 GB capacity','ظرفیت ۵۱۲ گیگابایت')+'</span>'))+
 '<div class="metric">'+(focused?unit(focused[1]):unit(118))+' <span>'+ (focused?t('total','در مجموع'):t('available','آزاد'))+'</span></div>'+
 '<div class="bar" aria-hidden="true">'+data.map(([,n],i)=>'<i class="c'+i+'" style="flex:'+n+'"></i>').join('')+'</div>'+
 '<div class="legend">'+data.map(([label,n],i)=>{
 const key='<span><i class="c'+i+'"></i>'+label+'</span><b>'+unit(n)+'</b>'
 return !focused&&i<3?button('disk'+i,key,'key'):'<div class="key">'+key+'</div>'
 }).join('')+'</div>','drive')
}
function home(){
 return (desktop?'':designLink())+drive()+box(title(t('Start a scan','شروع اسکن'))+
 '<div class="picker"><label>'+t('Location','مسیر')+select('root',t('Location','مسیر'),roots,roots.indexOf(s.root))+'</label><label>'+t('Scan type','نوع اسکن')+
 select('kind',t('Scan type','نوع اسکن'),[t('Smart · includes duplicates','هوشمند با فایل‌های تکراری'),t('Quick · size only','سریع بر اساس اندازه')],+s.quick)+'</label>'+
 button('start',symbol('scan')+t('Start scan','شروع اسکن'),'primary')+'</div>'+
 (advanced?row(select('preset',t('Performance','کارایی'),[t('Eco','اقتصادی'),t('Balanced','متعادل'),t('Performance','سریع')],preset)+button('openMap',t('Storage map','نقشه حافظه'),'link')):'')+
 coverage(),'scanbox')+
 (tour?box(split(row(symbol('info')+'<span>'+t('Review suggestions, then preview your selection. Recovery is planned for a later release.','پیشنهادها را بررسی کنید و پیش‌نمایش انتخاب‌هایتان را ببینید. بازیابی در نسخه‌های بعدی اضافه می‌شود.')+'</span>')+button('dismiss',t('Got it','متوجه شدم'),'link')),'tour'):'')
}
let appFilter=0,appSort=0
function applications(){
 const types=[t('All applications','همه برنامه‌ها'),t('Desktop apps','برنامه‌های دسکتاپ'),t('Store apps','برنامه‌های فروشگاه')]
 const entries=[
  ['Atlas Studio',42,1,'2026-12-20'],['Orbit Maps',24,2,null],
  ['Canvas Tools',18,1,'2026-05-04'],['Field Notes',4,2,'2026-12-17'],
  ['Ember Edit',8,1,null]
 ].filter(([, ,kind])=>!appFilter||kind===appFilter)
 entries.sort((a,b)=>appSort?a[0].localeCompare(b[0]):b[1]-a[1])
 const total=entries.reduce((sum,entry)=>sum+entry[1],0)
 return box(split(title(t('Installed applications','برنامه‌های نصب‌شده'))+path(total+' GB'))+
 note(t('Sample inventory. Program folders are protected from file cleanup. Uninstalling apps is planned for a later release.','فهرست نمونه است. پوشه‌های برنامه‌ها در برابر پاک‌سازی فایل‌ها محافظت می‌شوند. حذف برنامه‌ها برای نسخه‌های بعدی در نظر گرفته شده است.'))+
 row(select('appFilter',t('Application type','نوع برنامه'),types,appFilter)+select('appSort',t('Order','ترتیب'),[t('Largest first','بزرگ‌ترین'),t('Name','نام')],appSort))+
 entries.map(([name,gb,kind,date])=>'<hr>'+split(row('<span class="badge">'+symbol('apps')+'</span><div><b>'+path(name)+'</b><div class="muted">'+types[kind]+' · '+t('Last used ','آخرین استفاده ')+(date?path(date):t('unknown','نامشخص'))+'</div></div>')+'<b>'+path(gb+' GB')+'</b>')).join('')+
 '<hr>'+button('rules',symbol('shield')+t('View exclusions','مشاهده استثناها'),'link'))
}
function storageMap(){
 if(phase==='done')return sampleExplorer()
 const folders=roots.slice(1).map(r=>[r,s.visible().filter(f=>f.path.startsWith(r))]).filter(([,files])=>files.length)
 return box(title(t('Sample folder sizes','اندازه پوشه‌های نمونه'))+note(t('Choose a folder to inspect the included files.','برای بررسی فایل‌ها یک پوشه انتخاب کنید.'))+
 (folders.length?'<div class="trees">'+folders.map(([r,files])=>{
 const mb=files.reduce((a,f)=>a+f.size,0)
 return '<details style="flex:'+Math.max(mb,1)+'"><summary>'+path(r)+' · '+size(mb)+'</summary>'+files.map(f=>note(path(f.path)+' · '+size(f.size))).join('')+'</details>'
 }).join('')+'</div>':note(t('No included files','فایلی باقی نمانده است')))+coverage())
}
function fileRow(f){
 const block=s.block(f)
 return '<hr><label><input id="pick'+f.id+'" type="checkbox" '+(s.picked.has(f.id)?'checked ':'')+(block?'disabled':'')+'><b>'+path(f.path.split('\\').pop())+'</b>'+size(f.size)+'</label>'+path(f.path)+
 (block?note(block==='last'?t('Keep one independent copy','یک نسخه مستقل نگه دارید'):levels()[0]):'')+
 '<details><summary>'+t('Properties & protection','مشخصات و حفاظت')+'</summary>'+note(t('Modified ','آخرین تغییر ')+path(f.date)+t(' · Created 2023-01-01',' · ایجاد 2023-01-01'))+
 row(button('lock'+f.id,t('Protect','محافظت'))+button('exclude'+f.id,t('Exclude fully','حذف از بررسی'))+button('copy'+f.id,t('Copy path','کپی مسیر'))+button('folder'+f.id,t('Show sample folder','نمایش پوشه نمونه')))+'</details>'
}
function results(){
 const list=groups()
 if(index>=list.length)index=list.length
 const g=list[index],f=g?.[0]
 const tools=advanced?row(select('filter',t('Category','دسته'),[t('All','همه'),reason({group:'coast'})],filter)+select('sort',t('Order','ترتیب'),[t('Category order','ترتیب دسته'),t('Largest first','بزرگ‌ترین')],sort)):''
 const content=g?title(reason(f)+' · '+(index+1)+' / '+list.length)+note(f.group==='coast'?t('These sample files have identical content. Keep at least one copy.','محتوای این فایل‌های نمونه یکسان است. حداقل یک نسخه نگه دارید.'):f.size?t('Over 800 MB. Size alone does not mean it is unused.','بیش از ۸۰۰ مگابایت. حجم بالا به معنی بلااستفاده بودن نیست.'):t('Zero bytes. Removing this would save no space.','صفر بایت. حذف این فایل فضایی آزاد نمی‌کند.'))+
 (review?g.map(fileRow).join('')+'<hr>':'')+row(button(review?'next':'review',review?t('Next','بعدی'):t('Review','بررسی'),'primary')+button('skip',t('Skip','رد کردن'))+button('hide',t('Never suggest again','دیگر پیشنهاد نده'))):
 title(list.length?t('Review complete','پایان بررسی'):t('No matching suggestions','پیشنهاد منطبق وجود ندارد'))+(list.length?button('again',t('Review again','بررسی دوباره')):'')
 return sampleExplorer()+tools+box(content+coverage())+'<footer>'+button('new',t('New scan','اسکن جدید'))+previewAction()+'</footer>'
}
function scan(){
 if(phase==='idle')return home()
 if(phase==='done')return results()
 return box('<div class="scanmotion">'+symbol('scan')+'</div>'+title(t('Scanning ','در حال اسکن ')+path(s.root))+'<progress max="100" value="'+percent+'"></progress>'+note(percent+'%')+row(button('pause',paused?t('Resume','ادامه'):t('Pause','مکث'))+button('cancel',t('Cancel','لغو'))),'running')
}
function protectedItems(){
 const tabs=[t('Permanent','دائمی'),t('Your rules','قوانین شما')+' · '+s.rules.size,t('Skipped locations','مسیرهای ردشده'),t('Categories','دسته‌ها')]
 const nav='<div class="tabs">'+tabs.map((name,i)=>button('tab'+i,name,section===i?'chosen':'')).join('')+'</div>'
 const rules=box(title(t('Add a protection rule','افزودن قانون حفاظت'))+note(t('A lock keeps a file visible but prevents selection. Full exclusion hides matching results.','قفل انتخاب فایل را غیرفعال می‌کند. حفاظت کامل نتیجه را پنهان می‌کند.'))+
 row(select('target',t('Path or extension','مسیر یا پسوند'),targets,target)+select('level',t('Protection level','سطح حفاظت'),levels(),level)+button('add',t('Add rule','افزودن قانون'),'primary')))+
 box(title(t('Active rules','قوانین فعال'))+([...s.rules].map(([k,v],i)=>'<hr>'+split('<div>'+path(k)+note(levels()[+(v==='full')])+'</div>'+button('remove'+i,t('Remove','برداشتن')))).join('')||note(t('You haven’t added any rules yet.','هنوز قانونی اضافه نکرده‌اید.'))))
 const skipped=box(title(t('Access & coverage','دسترسی و پوشش'))+(phase!=='done'?note(t('Finish a scan to see unavailable locations.','برای مشاهده مسیرهای غیرقابل دسترس، اسکن را کامل کنید.'))+button('home',t('Go to scan','رفتن به اسکن')):s.root===roots[0]?'<hr>'+row(symbol('folder')+path('C:\\Private'))+note(t('Access denied. Contents are unknown and were not counted as empty.','دسترسی ممکن نیست. محتوای پوشه نامشخص است و خالی در نظر گرفته نشده است.')):note(t('No access errors in this sample folder.','خطای دسترسی در این پوشه نمونه وجود ندارد.'))))
 const built=box(split(title(t('Always excluded','همیشه مستثنا'))+symbol('shield'))+note(t('Examples of Windows safeguards. Excluded folders stay closed, so their contents are never listed here.','نمونه‌هایی از حفاظت ویندوز. پوشه‌های مستثنا باز نمی‌شوند و محتوای آن‌ها در اینجا فهرست نمی‌شود.'))+
 safeguards().map(([name,paths,why])=>'<div class="guard">'+symbol('lock')+'<div><b>'+name+'</b>'+note(why)+'<bdi>'+paths+'</bdi></div></div>').join(''))
 return nav+[built,rules,skipped,categoryPolicy()][section]
}
function preview(){
 const files=s.plan()
 return box(title(t('Simulation only','فقط شبیه‌سازی'))+note(t('Selected items','موارد انتخاب شده')+' · '+combinedCount())+files.map(f=>row(reason(f)+path(f.path)+size(f.size))).join('')+extraPreview()+'<hr>'+
 title(t('Estimated savings','فضای قابل بازیابی تخمینی')+' · '+size(combinedTotal()))+note(t('Logical size ','حجم منطقی ')+size(combinedTotal())+t(' · Actual change 0 MB. Future actions may fail.',' · تغییر واقعی صفر است. عملیات آینده ممکن است ناموفق باشد.'))+
 s.groups().flat().filter(f=>s.block(f)).map(f=>note(path(f.path)+' · '+(s.block(f)==='lock'?levels()[0]:t('Last copy','آخرین نسخه')))).join('')+coverage()+button('home',t('Back to scan','بازگشت به اسکن')))
}
function settings(){
 return box(title(t('Appearance','ظاهر'))+select('theme',t('Theme','پوسته'),[t('System','سیستم'),t('Light','روشن'),t('Dark','تیره')],theme)+'<hr>'+button('tour',t('Show tour','نمایش راهنما'))+button('reset',t('Reset hidden suggestions','بازنشانی پیشنهادهای پنهان'))+note(t('Session only. Reload to reset everything.','تنظیمات فقط در این نشست حفظ می‌شوند.'))+title(t('What’s new','تازه‌ها'))+note(t('Interactive sample scans and read-only previews.','اسکن نمونه تعاملی و پیش‌نمایش فقط خواندنی.')))
}
function diagnostics(){
 const data='engine,included,excluded,errors\nsample,'+s.visible().length+','+(s.scope().length-s.visible().length)+','+Number(s.root===roots[0])
 return box(title(t('Sample performance preset','تنظیم کارایی نمونه'))+select('preset',t('Performance','کارایی'),[t('Eco','اقتصادی'),t('Balanced','متعادل'),t('Performance','سریع')],preset)+coverage()+note(t('No device metrics or logs collected. Report contains counts only.','هیچ اطلاعات سیستمی ثبت نمی‌شود. گزارش فقط شامل شمارش است.'))+'<a download="sample.csv" href="data:text/csv,'+encodeURIComponent(data)+'">'+t('Export sample CSV','خروجی نمونه CSV')+'</a>')
}
let lastPage,ruleFocus
function render(){
 if(!desktop&&designActive())return renderDesign()
 const focus=document.activeElement.id
 const positions=['.branches','.types'].map(selector=>{
   const el=app.querySelector?.(selector)
   return el?[selector,el.scrollLeft,el.scrollTop]:null
 })
 const doc=document.documentElement
 doc.dir=fa?'rtl':'ltr';doc.lang=fa?'fa':'en'
 doc.classList.toggle('dark',theme===2||(!theme&&system.matches))
 const pages={
 home:[phase==='idle'?t('Overview','نمای کلی'):t('Scan','اسکن'),'M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5M6 12h12',scan],
 browser:[t('Browser cleanup','پاک‌سازی مرورگر'),'M3 4h18v16H3zM3 9h18M6 6.5h1m2 0h1',browserCleanup],
 temporary:[t('Temporary files','فایل‌های موقت'),glyph.folder,temporaryCleanup],
 applications:[t('Applications','برنامه‌ها'),glyph.apps,applications],
 protected:[t('Protection rules','قوانین حفاظت'),'M12 2l9 4v6q0 6-9 10-9-4-9-10V6zM8 12l3 3 5-6',protectedItems],
 map:[t('Storage map','نقشه حافظه'),'M3 4h18v16H3zM13 4v16m0-9h8',storageMap],
 history:[t('History','تاریخچه'),'M3 12a9 9 0 1 0 2-6L3 8m0-5v5h5m4-1v6l4 2',()=>box(historyRows.join('')||note(t('No completed scans','اسکنی کامل نشده است')))],
 preview:[advanced?t('Dry run','اجرای آزمایشی'):t('Preview','پیش‌نمایش'),'M3 12Q12-3 21 12Q12 27 3 12M9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0',preview],
 diagnostics:[t('Diagnostics','عیب‌یابی'),'M2 12h5l3-8 4 16 3-8h5',diagnostics],
 settings:[t('Settings','تنظیمات'),'M3 7h6m4 0h8M3 17h10m4 0h4M9 4h4v6H9zM13 14h4v6h-4z',settings]}
 if(desktop) desktopPages(pages)
 app.innerHTML='<aside><strong>'+icon('M21 3L12 12M10 10l4 4-3 7H2l2-7zM5 14l7 3M7 17l-1 4')+'Declutter</strong><nav>'+
 Object.entries(pages).filter(([k])=>!(['diagnostics','map'].includes(k)&&!advanced||!desktop&&k==='preview'&&!advanced&&!combinedCount())).map(([k,[name,d]])=>button('nav-'+k,icon(d)+name,page===k?'active':'',!desktop&&k==='preview'&&phase!=='done'&&!combinedCount())).join('')+'</nav><div class="offline">'+symbol('shield')+t('Local session','نشست محلی')+'</div></aside><main><header><small>'+(desktop?desktopLabel():t('Sample data · Read only','داده نمونه · فقط خواندنی'))+'</small>'+row(select('mode',t('Mode','حالت نمایش'),[t('Simple','ساده'),t('Advanced','پیشرفته')],+advanced)+button('lang',fa?'English':'فارسی')+'<button id="appearance" aria-label="'+t('Toggle theme','تغییر پوسته')+'">'+symbol(darkMode()?'sun':'moon')+'</button>')+'</header><h1 tabindex="-1">'+(page==='home'&&phase==='idle'?t('Storage overview','نمای کلی حافظه'):pages[page][0])+'</h1>'+pages[page][2]()+'</main>'
 syncDividers()
 if(lastPage!==page)globalThis.scrollTo?.(0,0)
 lastPage=page
 const el=document.getElementById(ruleFocus||focus)
 if(ruleFocus){el?.scrollIntoView({block:'center'});ruleFocus=null}
 if(el?.closest('details'))el.closest('details').open=true
 if(el&&!el.disabled)el.focus({preventScroll:true})
 else if(focus)document.querySelector('h1').focus({preventScroll:true})
 revealTab()
 for(const position of positions){
   if(position)app.querySelector(position[0])?.scrollTo(position[1],position[2])
 }
}
function revealTab(){
 // Reveal the current tab without moving the page back to the top on every update.
 const active=app.querySelector?.('nav button:focus,nav button.active')
 if(active){
   const nav=active.parentElement
   if(nav.scrollWidth>nav.clientWidth){
     const bar=nav.getBoundingClientRect(),tab=active.getBoundingClientRect()
     nav.scrollLeft+=tab.left<bar.left?tab.left-bar.left:Math.max(0,tab.right-bar.right)
   }
 }
}
function rule(key,value){
 section=1
 if(value)s.rules.set(key,value)
 else s.rules.delete(key)
 s.reconcile()
}
function tick(){
 if(phase!=='running'||paused)return
 percent+=[2,4,5][preset]
 if(percent>=100){
 phase='done'
 historyRows.unshift(note(path(s.root)+' · '+s.visible().length+' · '+path(new Date().toLocaleTimeString())))
 render()
 }else if(page==='home'){
 document.querySelector('progress').value=percent
 document.querySelector('progress + p').textContent=percent+'%'
 }
}
app.onchange=({target:el})=>{
 if(el.id.startsWith('pickTree')){s.toggle(+el.id.slice(8));render();return}
 if(desktop&&desktopChange(el))return
 const i=el.selectedIndex
 pendingItem=null
 pendingRule=null
 if(el.id.startsWith('policy-')){
   const key=el.id.slice(7)
   if(i>cleanup.policies[key])pendingRule={key,level:i}
   else cleanup.apply(key,i)
 }else if(el.id.startsWith('extra')){
   const id=Number(el.id.slice(5))
   if(!cleanup.choose(id)&&cleanup.policies[cleanup.entries[id].group]===2)pendingItem=id
 }
 switch(el.id){
 case 'browser':browserIndex=i;break
 case 'appFilter':appFilter=i;break
 case 'appSort':appSort=i;break
 case 'root':s.root=roots[i];break
 case 'kind':s.quick=!!i;break
 case 'mode':advanced=!!i;if(!advanced){filter=sort=0;if(page==='diagnostics'||page==='map')page='home'}break
 case 'theme':theme=i;break
 case 'level':level=i;break
 case 'target':target=i;break
 case 'preset':preset=i;break
 case 'sort':sort=i;index=0;review=false;break
 case 'filter':filter=i;index=0;review=false;break
 default:if(el.id.startsWith('pick'))s.toggle(+el.id.slice(4))
 }
 if(desktop&&['mode','theme','preset'].includes(el.id))savePreferences()
 render()
}
app.onclick=async e=>{
 const el=e.target.closest('button')
 if(!el)return
 const id=el.id
 if(el.dataset?.parent)return storageClick('st-go-'+el.dataset.parent)
 if(el.classList?.contains('typeLine'))return
 if(id.startsWith('st-')){storageClick(id);return}
 if(id==='density'){app.classList.toggle('roomy');render();return}
 if(!desktop&&designActive())return designAction(id)
 if(id.startsWith('nav-')||id==='home'||id==='preview'){pendingRule=null;pendingItem=null}
 if(desktop&&desktopClick(id))return
 if((id==='confirmItem'||id==='cancelItem')&&pendingItem!==null)ruleFocus='extra'+pendingItem
 if((id==='confirmPolicy'||id==='cancelPolicy')&&pendingRule)ruleFocus='policy-'+pendingRule.key
 if(id==='confirmItem'&&pendingItem!==null)cleanup.choose(pendingItem,true)
 if(id==='confirmPolicy'&&pendingRule)cleanup.apply(pendingRule.key,pendingRule.level)
 if(!['appearance','lang'].includes(id)){pendingRule=null;pendingItem=null}
 const n=Number(id.match(/\d+$/)?.[0])
 const f=s.visible().find(x=>x.id===n)
 if(id.startsWith('nav-'))page=id.slice(4)
 else if(id.startsWith('drop')){if(cleanup.has(n))cleanup.choose(n)}
 else if(id==='categories'||id.startsWith('manage-')){page='protected';section=3;ruleFocus='policy-'+(id==='categories'?'cache':id.slice(7))}
 else if(id.startsWith('tab'))section=n
 else if(id==='disk1'){page='applications';appFilter=0}
 else if(id.startsWith('disk'))category=n
 else if(id.startsWith('remove'))rule([...s.rules.keys()][n])
 else if(id.startsWith('lock'))rule(f.path,'lock')
 else if(id.startsWith('exclude'))rule(f.path,'full')
 else if(id.startsWith('folder')){el.textContent=f.path.slice(0,f.path.lastIndexOf('\\'));return}
 else if(id.startsWith('copy')){
 try{await navigator.clipboard.writeText(f.path);el.textContent=t('Copied','کپی شد')}
 catch{el.textContent=f.path}
 return
 }
 else switch(id){
 case 'advanced':advanced=true;break
 case 'add':rule(targets[target],level?'full':'lock');break
 case 'rules':page='protected';section=0;break
 case 'skipped':page='protected';section=2;break
 case 'backDisk':category=-1;break
 case 'openMap':page='map';break
 case 'appearance':theme=darkMode()?1:2;if(desktop)savePreferences();break
 case 'dismiss':tour=false;break
 case 'tour':tour=true;page='home';break
 case 'lang':fa=!fa;break
 case 'start':tour=false;phase='running';percent=0;paused=false;break
 case 'pause':paused=!paused;break
 case 'cancel':case 'new':phase='idle';s.picked.clear();index=filter=sort=0;review=false;break
 case 'review':review=true;break
 case 'skip':case 'next':index++;review=false;break
 case 'again':index=0;review=false;break
 case 'hide':s.hidden.add(groups()[index][0].group);s.reconcile();review=false;break
 case 'reset':s.hidden.clear();index=0;break
 case 'preview':case 'home':page=id;break
 }
 render()
}
if(app.addEventListener){
 wireExplorer()
 window.addEventListener('resize',revealTab)
}
system.onchange=render
if(desktop) connectDesktop()
else {initDesign();setInterval(tick,120);render()}
