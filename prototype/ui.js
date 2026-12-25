const s=session(),app=document.querySelector('#app'),system=matchMedia('(prefers-color-scheme: dark)')
let fa=false,advanced=false,theme=0,page='home',tour=true,phase='idle',percent=0,paused=false,index=0,review=false,level=0,target=0,preset=1,sort=0,filter=0
const historyRows=[]
const t=(en,ir)=>fa?ir:en
const path=x=>'<bdi>'+x+'</bdi>'
const size=n=>path(n+' MB')
const icon=d=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+d+'"/></svg>'
const button=(id,label,style='',disabled=false)=>'<button id="'+id+'" class="'+style+'" '+(disabled?'disabled':'')+'>'+label+'</button>'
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
function coverage(){
 return note(t('Sample engine · Included ','موتور نمونه · شامل ')+s.visible().length+t(' · Excluded by rules ',' · مستثنا طبق قوانین ')+(s.scope().length-s.visible().length))+
 (s.root===roots[0]?note(t('Partial coverage · C:\\Private unavailable. System folders excluded.','پوشش ناقص · دسترسی به C:\\Private ممکن نیست. پوشه‌های سیستمی مستثنا هستند.')):'')
}
function home(){
 const start=button('start',t('Start scan','شروع اسکن'),'primary')
 return (tour?box(title(t('Your first scan','اولین اسکن شما'))+note(t('Choose a location, review each suggestion, then preview your picks. Recovery is planned for a later release.','یک مسیر انتخاب کنید، پیشنهادها را بررسی کنید و پیش‌نمایش را ببینید. بازیابی در نسخه‌های بعدی اضافه می‌شود.'))+button('dismiss',t('Got it','متوجه شدم')),'tour'):'')+
 box(row('<div class="ring"><b>77%</b>'+t('used','مصرف‌شده')+'</div><div>'+title(t('Local disk (C:)','دیسک محلی (C:)'))+note(t('394 GB used of 512 GB','۳۹۴ گیگابایت مصرف‌شده از ۵۱۲ گیگابایت'))+t('🔵 Files  ·  🟢 Apps  ·  🟠 System','🔵 فایل‌ها  ·  🟢 برنامه‌ها  ·  🟠 سیستم')+'</div>')+'<hr>'+title(t('Where should we scan?','کجا را اسکن کنیم؟'))+
 row(select('root','Location',roots,roots.indexOf(s.root))+select('kind','Scan',[t('Smart · includes duplicates','هوشمند با فایل‌های تکراری'),t('Quick · size only','سریع بر اساس اندازه')],+s.quick)+start)+coverage())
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
 const tools=advanced?row(select('filter','Category',[t('All','همه'),reason({group:'coast'})],filter)+select('sort','Order',[t('Category order','ترتیب دسته'),t('Largest first','بزرگ‌ترین')],sort)):''
 const content=g?title(reason(f)+' · '+(index+1)+' / '+list.length)+note(f.group==='coast'?t('These sample files have identical content. Keep at least one copy.','محتوای این فایل‌های نمونه یکسان است. حداقل یک نسخه نگه دارید.'):f.size?t('Over 800 MB. Size alone does not mean it is unused.','بیش از ۸۰۰ مگابایت. حجم بالا به معنی بلااستفاده بودن نیست.'):t('Zero bytes. Removing this would save no space.','صفر بایت. حذف این فایل فضایی آزاد نمی‌کند.'))+
 (review?g.map(fileRow).join('')+'<hr>':'')+row(button(review?'next':'review',review?t('Next','بعدی'):t('Review','بررسی'),'primary')+button('skip',t('Skip','رد کردن'))+button('hide',t('Never suggest again','دیگر پیشنهاد نده'))):
 title(list.length?t('Review complete','پایان بررسی'):t('No matching suggestions','پیشنهاد منطبق وجود ندارد'))+(list.length?button('again',t('Review again','بررسی دوباره')):'')
 return tools+box(content+coverage())+'<footer>'+button('new',t('New scan','اسکن جدید'))+button('preview',t('Preview','پیش‌نمایش')+' · '+s.picked.size+' · '+size(s.total()),'primary')+'</footer>'
}
function scan(){
 if(phase==='idle')return home()
 if(phase==='done')return results()
 return box(title(t('Scanning ','در حال اسکن ')+path(s.root))+'<progress max="100" value="'+percent+'"></progress>'+note(percent+'%')+row(button('pause',paused?t('Resume','ادامه'):t('Pause','مکث'))+button('cancel',t('Cancel','لغو'))))
}
function protectedItems(){
 return box(row(select('target','Path or extension',targets,target)+select('level','Protection',levels(),level)+button('add',t('Add rule','افزودن قانون'),'primary'))+
 note(t('Lock keeps files visible. Full exclusion removes them from review.','قفل، فایل را قابل مشاهده نگه می‌دارد. حفاظت کامل آن را از بررسی خارج می‌کند.'))+
 [...s.rules].map(([k,v],i)=>'<hr>'+row(path(k)+levels()[+(v==='full')]+button('remove'+i,t('Remove','برداشتن')))).join(''))
}
function preview(){
 const files=s.plan()
 return box(title(t('Simulation only','فقط شبیه‌سازی'))+note(t('Eligible files','فایل‌های مجاز')+' · '+files.length)+files.map(f=>row(reason(f)+path(f.path)+size(f.size))).join('')+'<hr>'+
 title(t('Estimated savings','فضای قابل بازیابی تخمینی')+' · '+size(s.total()))+note(t('Logical size ','حجم منطقی ')+size(s.total())+t(' · Actual change 0 MB. Future actions may fail.',' · تغییر واقعی صفر است. عملیات آینده ممکن است ناموفق باشد.'))+
 s.groups().flat().filter(f=>s.block(f)).map(f=>note(path(f.path)+' · '+(s.block(f)==='lock'?levels()[0]:t('Last copy','آخرین نسخه')))).join('')+coverage()+button('home',t('Back to scan','بازگشت به اسکن')))
}
function settings(){
 return box(title(t('Appearance','ظاهر'))+select('theme','Theme',[t('System','سیستم'),t('Light','روشن'),t('Dark','تیره')],theme)+'<hr>'+button('tour',t('Show tour','نمایش راهنما'))+button('reset',t('Reset hidden suggestions','بازنشانی پیشنهادهای پنهان'))+note(t('Session only. Reload to reset everything.','تنظیمات فقط در این نشست حفظ می‌شوند.'))+title(t('What’s new','تازه‌ها'))+note(t('Interactive sample scans and read-only previews.','اسکن نمونه تعاملی و پیش‌نمایش فقط خواندنی.')))
}
function diagnostics(){
 const data='engine,included,excluded,errors\nsample,'+s.visible().length+','+(s.scope().length-s.visible().length)+','+Number(s.root===roots[0])
 return box(title(t('Sample performance preset','تنظیم کارایی نمونه'))+select('preset','Performance',[t('Eco','اقتصادی'),t('Balanced','متعادل'),t('Performance','سریع')],preset)+coverage()+note(t('No device metrics or logs collected. Report contains counts only.','هیچ اطلاعات سیستمی ثبت نمی‌شود. گزارش فقط شامل شمارش است.'))+'<a download="sample.csv" href="data:text/csv,'+encodeURIComponent(data)+'">'+t('Export sample CSV','خروجی نمونه CSV')+'</a>')
}
function render(){
 const focus=document.activeElement.id
 const doc=document.documentElement
 doc.dir=fa?'rtl':'ltr';doc.lang=fa?'fa':'en'
 doc.classList.toggle('dark',theme===2||(!theme&&system.matches))
 const pages={
 home:[t('Scan','اسکن'),'M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5M6 12h12',scan],
 protected:[t('Protected items','موارد محافظت‌شده'),'M12 2l9 4v6q0 6-9 10-9-4-9-10V6zM8 12l3 3 5-6',protectedItems],
 history:[t('History','تاریخچه'),'M3 12a9 9 0 1 0 2-6L3 8m0-5v5h5m4-1v6l4 2',()=>box(historyRows.join('')||note(t('No completed scans','اسکنی کامل نشده است')))],
 preview:[advanced?t('Dry run','اجرای آزمایشی'):t('Preview','پیش‌نمایش'),'M3 12Q12-3 21 12Q12 27 3 12M9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0',preview],
 diagnostics:[t('Diagnostics','عیب‌یابی'),'M2 12h5l3-8 4 16 3-8h5',diagnostics],
 settings:[t('Settings','تنظیمات'),'M3 7h6m4 0h8M3 17h10m4 0h4M9 4h4v6H9zM13 14h4v6h-4z',settings]}
 app.innerHTML='<aside><strong>'+icon('M21 3L12 12M10 10l4 4-3 7H2l2-7zM5 14l7 3M7 17l-1 4')+'Declutter</strong><nav>'+
 Object.entries(pages).filter(([k])=>!(['preview','diagnostics'].includes(k)&&!advanced)).map(([k,[name,d]])=>button('nav-'+k,icon(d)+name,page===k?'active':'',k==='preview'&&phase!=='done')).join('')+'</nav></aside><main><header><small>'+t('Sample data · Read only','داده نمونه · فقط خواندنی')+'</small>'+row(select('mode','Mode',[t('Simple','ساده'),t('Advanced','پیشرفته')],+advanced)+button('lang',fa?'English':'فارسی'))+'</header><h1 tabindex="-1">'+(page==='home'&&phase==='idle'?t('Storage overview','نمای کلی حافظه'):pages[page][0])+'</h1>'+pages[page][2]()+'</main>'
 const el=document.getElementById(focus)
 if(el?.closest('details'))el.closest('details').open=true
 if(el&&!el.disabled)el.focus({preventScroll:true})
 else if(focus)document.querySelector('h1').focus()
}
function rule(key,value){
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
 const i=el.selectedIndex
 switch(el.id){
 case 'root':s.root=roots[i];break
 case 'kind':s.quick=!!i;break
 case 'mode':advanced=!!i;if(!advanced){filter=sort=0;if(page==='diagnostics')page='home'}break
 case 'theme':theme=i;break
 case 'level':level=i;break
 case 'target':target=i;break
 case 'preset':preset=i;break
 case 'sort':sort=i;index=0;review=false;break
 case 'filter':filter=i;index=0;review=false;break
 default:if(el.id.startsWith('pick'))s.toggle(+el.id.slice(4))
 }
 render()
}
app.onclick=async e=>{
 const el=e.target.closest('button')
 if(!el)return
 const id=el.id
 const n=Number(id.match(/\d+$/)?.[0])
 const f=s.visible().find(x=>x.id===n)
 if(id.startsWith('nav-'))page=id.slice(4)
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
 case 'add':rule(targets[target],level?'full':'lock');break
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
system.onchange=render
setInterval(tick,120)
render()
