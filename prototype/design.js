// Browser-only design review. The fixture never enters the scan or preview model.
const directions=['graphite','ledger','atlas']
const designActive=()=>directions.includes(globalThis.location?.hash.slice(1))
const designLink=()=>'<a class="compareLink" href="#graphite">'+symbol('apps')+t('Compare three storage layouts','مقایسه سه چیدمان حافظه')+'</a>'
let demoTree,previousTree,previousTheme
function initDesign(){
 globalThis.addEventListener?.('hashchange',()=>{
   app.style.removeProperty('--tablesHeight')
   app.style.removeProperty('--treeWidth')
   if(!designActive() && explorer===demoTree){
     explorer=previousTree
     theme=previousTheme
     delete app.dataset.design
   }
   lastHit=null
   render()
 })
}
function demoDrive(){
 const e=storageTree('C:\\')
 const library=[
   ['Videos','Documentary|Interviews|Exports|Camera roll','mp4 mov mp4 mkv wav',84,184],
   ['Virtual machines','Linux|Snapshots','vhdx vhdx iso',6,4200],
   ['Downloads','Installers|Archives|Courses|Transfers','zip exe pdf iso rar',220,39],
   ['Pictures','RAW|Travel|Family|Screenshots','cr3 jpg png heic jpg',480,13],
   ['Projects','Studio|Research|Web|Design','psd tif svg ts json fig',780,5],
   ['Music','Albums|Recordings|Mixes','flac mp3 m4a wav',310,12],
   ['Documents','Books|Reports|Notes|مقاله‌ها','pdf docx xlsx txt pptx',450,3],
   ['Desktop','Work|Inbox','pdf png txt',120,1]
 ]
 let seed=7921
 function random(){
   seed=(Math.imul(1664525,seed)+1013904223)>>>0
   return seed/4294967296
 }
 for(const [dir,folders,extensions,count,scale] of library){
   const types=extensions.split(' ')
   for(const folder of folders.split('|')){
     for(let i=1;i<=count;i++){
       const ext=types[Math.floor(random()*types.length)]
       const size=Math.floor((0.01+random()**4*3.5)*scale*1048576)
       const date=20200000+Math.floor(random()*6)*10000+(1+Math.floor(random()*12))*100+1+Math.floor(random()*28)
       const name=folder==='Research'&&i===1?'Longitudinal study — final figures and supplementary material':folder+' '+String(i).padStart(3,'0')
       e.add([[dir,folder,name+'.'+ext].join('\\'),size,Math.ceil(size/4096)*4096,date,-1])
     }
   }
 }
 return e
}
function designAction(id){
 if(id==='lang')fa=!fa
 else if(id==='appearance')theme=darkMode()?1:2
 else if(id==='density')app.classList.toggle('roomy')
 else return
 render()
}
function renderDesign(){
 const variant=location.hash.slice(1),doc=document.documentElement
 if(!demoTree||explorer!==demoTree){
   previousTree=explorer
   previousTheme=theme
   explorer=demoTree??=demoDrive()
   if(!theme)theme=variant==='ledger'?1:2
 }
 const active=document.activeElement.id
 const panels=['.branches','.types'].map(k=>{
   const panel=app.querySelector(k)
   return panel?[k,panel.scrollLeft,panel.scrollTop]:null
 })
 const e=explorer,f=e.focus
 doc.dir=fa?'rtl':'ltr';doc.lang=fa?'fa':'en'
 doc.classList.toggle('dark',darkMode())
 app.dataset.design=variant
 const tabs=directions.map((v,i)=>'<a href="#'+v+'" '+(v===variant?'aria-current="page"':'')+'>'+['Graphite','Ledger','Atlas'][i]+'</a>').join('')
 const demo=t('Sample data · Read only','داده نمونه · فقط خواندنی')
 const bar=ordered({...e,key:'size',direction:-1},f).slice(0,5).map(n=>{
   const pct=f.size?100*n.size/f.size:0
   return button('st-rank-'+n.id,path(escapeLabel(n.name))+'<i><i style="width:'+pct+'%"></i></i>'+storageSize(n.size),'rank')
 }).join('')
 const ledger=variant==='ledger'?'<div class="ranking"><h2>'+t('Largest items','بزرگ‌ترین موارد')+'</h2>'+bar+'</div>':''
 const heading=t('Storage explorer','مرور حافظه')
 const controls=button('density',icon('M4 6h16M4 12h16M4 18h16')+ (app.classList.contains('roomy')?t('Compact','فشرده'):t('Roomy','باز')))+
   button('lang',fa?'English':'فارسی')+button('appearance',symbol(darkMode()?'sun':'moon')).replace('<button','<button aria-label="'+t('Toggle theme','تغییر پوسته')+'"')
 app.innerHTML='<main><div class="reviewBar"><a href="#" class="return">'+symbol('arrow')+'Declutter</a><div class="variants" dir="ltr">'+tabs+'</div><small>'+demo+'</small></div>'+
 '<div class="reviewTitle"><h1>'+symbol('disk')+heading+'</h1><div class="row">'+controls+'</div></div>'+
 '<div class="board">'+ledger+storageView()+'</div></main>'
 const sec=app.querySelector('.explorer')
 sec.querySelector('.explorerTop>span:last-child').remove()
 sec.querySelector('.hint').textContent=t('Sizes are simulated. Select a tile to locate its file.','حجم‌ها فرضی است. برای یافتن فایل روی خانه کلیک کنید.')
 if(variant==='atlas'){
   const grid=sec.querySelector('.storageGrid')
   sec.insertBefore(sec.querySelector('.mapTitle'),grid)
   const map=sec.querySelector('.mosaic')
   if(map)sec.insertBefore(map,grid)
   sec.insertBefore(sec.querySelector('.horizontal'),grid)
 }
 for(const p of panels)if(p)app.querySelector(p[0]).scrollTo(p[1],p[2])
 document.getElementById(active)?.focus({preventScroll:true})
}
