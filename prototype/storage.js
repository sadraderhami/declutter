// Storage navigation is separate from marking a suggestion for simulation.
const escapeLabel=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replace(/[\u202a-\u202e\u2066-\u2069]/g,'�')
const swatches=['#e58b29','#5688ed','#1db99c','#ae59df','#df486a','#9bc635','#12abdc','#e1bf26','#ef7041','#56814b','#bd56a3','#417ed0']
function storageTree(label){
 const nodes=[],suggestions=new Map()
 function make(name,parent,folder){
   const node={id:nodes.length,name,parent,children:folder?[]:null,dirs:folder?new Map():null,
     size:0,allocated:0,modified:0,count:0,review:0,ref:-1,ext:'',group:0,old:false,large:false,locked:false,picked:false}
   nodes.push(node)
   if(parent)parent.children.push(node)
   return node
 }
 const base=make(label,null,true)
 function add([relative,size,allocated,modified,ref,group,old,large,locked,picked,kind=0]){
   const parts=relative.split('\\')
   const name=parts.pop()
   let parent=base
   for(const part of parts){
     if(!parent.dirs.has(part))parent.dirs.set(part,make(part,parent,true))
     parent=parent.dirs.get(part)
   }
   const node=name?make(name,parent,false):parent
   if(name){
     const dot=name.lastIndexOf('.')
     node.ext=dot>0?name.slice(dot+1).toLowerCase():''
   }
   if(ref>=0){
     Object.assign(node,{ref,group,old,large,locked,picked,kind})
     suggestions.set(ref,node)
   }
   for(let p=node;p;p=p.parent){
     p.size+=size
     p.allocated=allocated<0||p.allocated<0?-1:p.allocated+allocated
     p.modified=Math.max(p.modified,modified)
     if(name)p.count++
     if(ref>=0)p.review+=size
   }
 }
 return {base,nodes,suggestions,add,focus:base,active:base,open:new Set(),starts:new Map(),key:'size',direction:-1}
}
function ordered(tree,node){
 const {key,direction}=tree
 return [...node.children].sort((a,b)=>{
   if(key==='allocated' && (a.allocated<0)!==(b.allocated<0))return a.allocated<0?1:-1
   return direction*(key==='name'?a.name.localeCompare(b.name):a[key]-b[key])||a.name.localeCompare(b.name)
 })
}
const pageSize=60
function sortedChildren(tree,folder){
 const order=tree.key+tree.direction
 if(folder.order!==order){folder.sorted=ordered(tree,folder);folder.order=order}
 return folder.sorted
}
function breakdown(folder,palette){
 const types=new Map()
 const visit=n=>{
   if(n.children){for(const c of n.children)visit(c);return}
   if(!types.has(n.ext))types.set(n.ext,{ext:n.ext,size:0,count:0})
   const type=types.get(n.ext)
   type.size+=n.size;type.count++
 }
 visit(folder)
 const list=[...types.values()].sort((a,b)=>b.size-a.size)
 list.forEach((type,i)=>{
   type.index=i
   type.color=palette?.get(type.ext)?.color ?? (type.ext?(swatches[i]||'hsl('+((i*137.508)%360).toFixed(2)+' 68% 53%)'):'#8995a5')
 })
 return {list,types}
}
// Recursively split the longest edge near half the logical bytes.
function rectangles(items,w=100,h=100,x=0,y=0,result=[]){
 if(!items.length)return result
 if(items.length===1){result.push({item:items[0],w,h,x,y});return result}
 const total=items.reduce((v,n)=>v+n.size,0)
 let cut=1,sum=items[0].size
 while(cut<items.length-1 && sum+items[cut].size/2<total/2)sum+=items[cut++].size
 const fraction=sum/total
 const dw=w* fraction,dh=h*fraction
 if(w*2.6>=h){
   rectangles(items.slice(0,cut),dw,h,x,y,result)
   rectangles(items.slice(cut),w-dw,h,x+dw,y,result)
 }else{
   rectangles(items.slice(0,cut),w,dh,x,y,result)
   rectangles(items.slice(cut),w,h-dh,x,y+dh,result)
 }
 return result
}
let explorer=null,lastHit=null
function sampleExplorer(){
 const files=s.visible()
 const signature=s.root+'|'+files.map(f=>f.id).join()+s.quick+[...s.hidden].join()
 if(explorer?.signature!==signature){
   explorer=storageTree(s.root)
   explorer.signature=signature
   const offered=new Set(s.groups().flat().filter(f=>!s.hidden.has(f.group)).map(f=>f.id))
   for(const f of files)explorer.add([f.path.slice(s.root.length),f.size*1048576,f.size*1048576,
     +f.date.replaceAll('-',''),offered.has(f.id)?f.id:-1,f.group==='coast'?1:0,false,f.size>800])
 }
 for(const f of files){
   const n=explorer.suggestions.get(f.id)
   if(n){n.locked=!!s.level(f);n.picked=s.picked.has(f.id)}
 }
 return storageView()
}
const storageSize=n=>{
 if(n<0)return '—'
 const power=n?Math.min(5,Math.floor(Math.log2(n)/10)):0
 return path(+(n/1024**power).toFixed(2)+' '+['B','KiB','MiB','GiB','TiB','PiB'][power])
}
const storageDate=n=>n?String(n).replace(/(\d{4})(\d\d)(\d\d)/,'$1-$2-$3'):'—'
function densityButton(){
 return button('density',icon('M4 6h16M4 12h16M4 18h16')+(app.classList?.contains('roomy')?t('Compact','فشرده'):t('Roomy','باز')),'link')
}
function storageView(mapFirst=true,comparison=false){
 const e=explorer,focus=e.focus
 const trail=[]
 for(let p=focus;p;p=p.parent)trail.unshift(button('st-go-'+p.id,path(escapeLabel(p.name)),'crumb'))
 const columns=[['name',t('Name','نام')],['size',t('Size','حجم')],['allocated',t('Allocated','تخصیص‌یافته')],['count',t('Files','فایل‌ها')],['modified',t('Modified','تغییر')]]
 const head=columns.map(([key,label])=>'<th aria-sort="'+(key===e.key?(e.direction===1?'ascending':'descending'):'none')+'">'+button('st-sort-'+key,label+(key===e.key?(e.direction===1?' ↑':' ↓'):''))+'</th>').join('')
 if(!e.palette)e.palette=breakdown(e.base)
 const stats=e.stats??=focus===e.base?e.palette:breakdown(focus,e.palette.types)
 const color=n=>n.children?'#08796e':stats.types.get(n.ext)?.color
 const dot=c=>'<i class="spot" style="background:'+c+'"></i>'
 function rows(folder,depth){
   const list=sortedChildren(e,folder),start=e.starts.get(folder.id)||0
   const end=Math.min(start+pageSize,list.length)
   const pager=list.length<=pageSize?'':'<tr><td colspan="5"><div class="row">'+
     button('st-prev-'+folder.id,t('Previous','قبلی'),'link',!start)+
     path((start+1)+'–'+end+' / '+list.length)+
     button('st-more-'+folder.id,t('Next','بعدی'),'link',end===list.length)+'</div></td></tr>'
   return pager+list.slice(start,end).map(n=>{
     const pct=folder.size?100*n.size/folder.size:0
     const itemLabel=' · '+escapeLabel(n.name).replaceAll('"','&quot;')
     const twist=n.children?.length?button('st-fold-'+n.id,e.open.has(n.id)?'▾':'▸','twist').replace('<button','<button aria-expanded="'+e.open.has(n.id)+'" aria-label="'+t('Expand or collapse folder','باز یا بسته کردن پوشه')+itemLabel+'"'):''
     const check=n.ref<0?'':'<input type="checkbox" aria-label="'+t('Include in preview','افزودن به پیش‌نمایش')+itemLabel+'" id="'+(desktop?'file':'pickTree')+n.ref+'" '+(n.picked?'checked ':'')+(n.locked?'disabled':'')+'>'
     const mark=n.ref<0?'':n.group?'#'+n.group:n.large?t('Large','حجیم'):n.old?t('Old','قدیمی'):n.kind?kindLabel(n.kind):t('Empty','خالی')
     return '<tr class="'+(e.active===n?'focused':'')+'"><td><div class="branch" style="padding-inline-start:'+Math.min(130,depth*16)+'px">'+twist+check+
       button('st-hit-'+n.id,(n.children?symbol('folder'):dot(color(n)))+path(escapeLabel(n.name)),'node')+
       (mark?'<span class="tag">'+mark+'</span>':'')+
       (desktop&&n.ref>=0?button('guard'+n.ref,symbol('lock'),n.locked?'locked':'guardButton').replace('<button','<button aria-label="'+(n.locked?t('Unlock','باز کردن'):t('Lock','قفل'))+itemLabel+'"'):'')+
       '</div></td><td>'+storageSize(n.size)+'<div class="share" title="'+pct.toFixed(2)+'%"><i style="width:'+pct+'%"></i></div></td><td>'+storageSize(n.allocated)+'</td><td>'+n.count.toLocaleString()+'</td><td>'+path(storageDate(n.modified))+'</td></tr>'+
       (e.open.has(n.id)?rows(n,depth+1):'')
   }).join('')
 }
 const pctText=n=>focus.size?(100*n/focus.size).toFixed(1)+'%':'—'
 const types=stats.list.slice(0,e.typeLimit||100).map((a,i)=>{
   const ext=a.ext?'.'+escapeLabel(a.ext):t('No extension','بدون پسوند')
   return '<button class="typeLine" data-type="'+i+'" title="'+ext.replaceAll('"','&quot;')+'">'+dot(a.color)+path(ext)+
     '<span class="typePct" style="--share:'+pctText(a.size)+'">'+pctText(a.size)+'</span>'+storageSize(a.size)+'<span>'+a.count.toLocaleString()+'</span></button>'
 }).join('')
 const selected=e.active
 const detail=selected===focus?'':split(path(escapeLabel(fullName(selected)))+' · '+storageSize(selected.size)+' · '+(selected.parent.size?100*selected.size/selected.parent.size:0).toFixed(2)+'% '+t('of parent','از پوشه بالاتر')+(selected.children?button('st-go-'+selected.id,t('Open folder','باز کردن پوشه'),'link'):''))
 const divider=(axis,label)=>'<div role="separator" tabindex="0" aria-valuenow="0" aria-label="'+label+'" aria-orientation="'+axis+'" class="divider '+axis+'"></div>'
 const top='<section class="explorer"'+(mapFirst?' data-map-first':'')+'><div class="explorerTop"><div class="crumbs">'+trail.join(' / ')+'</div>'+
 '<span>'+storageSize(focus.size)+' · '+focus.count.toLocaleString()+t(' files',' فایل')+'</span><span>'+t('Flagged for review','برای بررسی')+' · '+storageSize(focus.review)+'</span>'+(comparison?'':densityButton())+'</div>'
 const tables='<div class="storageGrid"><div class="branches"><table><thead><tr>'+head+'</tr></thead><tbody>'+rows(focus,0)+'</tbody></table></div>'+
 divider('vertical',t('Folder panel width','عرض پوشه‌ها'))+
 '<div class="types"><div class="typeHead"><b>'+t('File types','نوع فایل')+'</b><span>%</span><span>'+t('Size','حجم')+'</span><span>'+t('Files','فایل‌ها')+'</span></div>'+types+(stats.list.length>(e.typeLimit||100)?button('st-types-0',t('More','بیشتر'),'link'):'')+'</div></div>'
 const handle=divider('horizontal',t('Table height','ارتفاع جدول'))
 const skip=mapFirst?button('st-skip-map',t('Skip to folder table','رفتن به جدول پوشه‌ها'),'skipMap'):''
 const map='<div class="mapTitle">'+skip+title(t('Storage map','نقشه حافظه'))+note(t('Double-click a folder to explore · Hover a file type to highlight','برای ورود دوبار کلیک کنید · برای برجسته کردن نشانگر را روی نوع فایل ببرید'))+'</div>'+
 storageMapTiles(e,stats)
 return top+(mapFirst?map+handle+tables:tables+handle+map)+detail+
 '<div class="hint">'+t('Scanned files only · Modified shows the latest file date · Flagged bytes are not guaranteed savings.','فقط فایل‌های اسکن‌شده · تاریخ آخرین تغییر فایل · فضای بازیابی قطعی نیست.')+'</div></section>'
}
function fullName(n){
 const parts=[]
 while(n.parent){parts.push(n.name);n=n.parent}
 return n.name+parts.reverse().join('\\')
}
// Limit the DOM to a display-sized sample. Combine the smallest siblings by
// extension and keep their byte weight rather than painting a gray remainder.
function mapLayout(folder,active,budget=2400){
 const tiles=[]
 const branch=new Map()
 for(let a=active;a;a=a.parent)branch.set(a.parent,a)
 function group(parent,rect,limit,depth){
   const list=parent.bySize??=parent.children.filter(n=>n.size).sort((a,b)=>b.size-a.size)
   let items=list
   if(list.length>limit){
     const keep=Math.max(0,limit-Math.min(12,Math.ceil(limit/3)))
     items=list.slice(0,keep)
     // The scan is immutable. Reuse the small-file totals on selection, resize and sort.
     const collect=(n,totals,sign)=>{
       if(n.children){for(const child of n.children)collect(child,totals,sign);return}
       if(!n.size)return
       const size=(totals.get(n.ext)||0)+sign*n.size
       if(size)totals.set(n.ext,size)
       else totals.delete(n.ext)
     }
     if(parent.tail?.keep!==keep){
       const totals=new Map()
       for(let i=keep;i<list.length;i++)collect(list[i],totals,1)
       parent.tail={keep,totals}
     }
     let groups=parent.tail.totals
     const reveal=branch.get(parent)
     if(reveal?.size&&!items.includes(reveal)){
       items.push(reveal)
       groups=new Map(groups)
       collect(reveal,groups,-1)
     }
     const buckets=Array.from(groups,([ext,size])=>({ext,size,aggregate:true,parent})).sort((a,b)=>b.size-a.size)
     const room=Math.max(1,limit-items.length)
     if(buckets.length>room){
       const rest=buckets.splice(room-1)
       buckets.push({size:rest.reduce((s,n)=>s+n.size,0),ext:rest[0].ext,mixed:rest,aggregate:true,parent})
     }
     items.push(...buckets)
   }
   for(const r of rectangles(items,rect.w,rect.h,rect.x,rect.y)){
     const {item:n,w,h,x,y}=r
     if(!n.children){tiles.push({...r,depth});continue}
     const header=w>9 && h>12 && depth<4?4:0
     tiles.push({...r,depth,header})
     group(n,{x,y:y+header,w,h:h-header},Math.max(1,Math.floor(limit*n.size/parent.size)),depth+1)
   }
 }
 group(folder,{x:0,y:0,w:100,h:100},budget,0)
 return tiles
}
function storageMapTiles(e,stats){
 const tiles=mapLayout(e.focus,e.active)
 const stop=tiles.find(r=>r.item===e.active&&(!r.item.children||r.header))||tiles.find(r=>!r.item.children||r.header)
 const help=t('Storage map. Use arrow keys to move between tiles.','نقشه حافظه. با کلیدهای جهت‌نما بین خانه‌ها حرکت کنید.')
 return !tiles.length?note(t('No nonempty files in this folder','فایل غیرخالی وجود ندارد')):'<div class="mosaic" role="group" aria-label="'+help+'">'+tiles.map(tile=>{
   const {item:n,w,h,x,y,header}=tile
   const tab=' tabindex="'+(tile===stop?0:-1)+'" '
   const pos='left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%;'
   const label=n.aggregate?(n.mixed?t('Other types','انواع دیگر'):n.ext?'*.'+n.ext:t('No extension','بدون پسوند')):n.name
   const name=escapeLabel(label).replaceAll('"','&quot;')
   const tooltip=escapeLabel(n.aggregate?fullName(n.parent)+' / '+label:fullName(n)).replaceAll('"','&quot;')+' · '+storageSize(n.size).replace(/<[^>]*>/g,'')
   const active=n===e.active?' outlined':''
   const caption=path(name)+(w>17&&h>12?' '+storageSize(n.size):'')
   if(n.children)return '<div class="frame'+active+'" style="'+pos+'"></div>'+(header?'<button'+tab+'class="caption" id="st-tile-'+n.id+'" title="'+tooltip+'" style="'+pos+'height:'+header+'%">'+caption+'</button>':'')
   const type=stats.types.get(n.ext)
   let ids=type.index,paint='background-color:'+type.color
   if(n.mixed){
     let sum=0
     const stops=n.mixed.map(part=>{
       const start=sum
       sum+=part.size
       return stats.types.get(part.ext).color+' '+(100*start/n.size).toFixed(2)+'% '+(100*sum/n.size).toFixed(2)+'%'
     })
     ids=n.mixed.map(part=>stats.types.get(part.ext).index).join(' ')
     paint='background-image:linear-gradient('+(w*2.6>h?'90':'180')+'deg,'+stops.join(',')+')'
   }
   return '<button'+tab+(n.aggregate?'data-parent="'+n.parent.id+'"':'id="st-tile-'+n.id+'"')+' title="'+tooltip+'" aria-label="'+tooltip+'" data-type="'+ids+'" class="leaf'+active+'" style="'+pos+paint+'">'+
     (w>6&&h>6?caption:'')+'</button>'
 }).join('')+'</div>'
}
function maxTableHeight(){return Math.max(148,Math.floor(innerHeight*.62))}
function syncDividers(){
 const grid=app.querySelector?.('.storageGrid')
 if(!grid)return
 const panel=grid.firstElementChild
 const width=Math.round(100*panel.offsetWidth/grid.offsetWidth)
 const height=grid.offsetHeight
 for(const el of app.querySelectorAll('.divider')){
   const vertical=el.classList.contains('vertical')
   const value=vertical?Math.max(32,Math.min(76,width)):height
   el.setAttribute('aria-valuemin',vertical?32:100)
   el.setAttribute('aria-valuemax',vertical?76:Math.max(height,maxTableHeight()))
   el.setAttribute('aria-valuenow',value)
   el.setAttribute('aria-valuetext',value+(vertical?'%':t(' pixels',' پیکسل')))
 }
}
function wireExplorer(){
 window.addEventListener('resize',syncDividers)
 let drag=null
 function resize(axis,value){
   const vertical=axis==='vertical'
   const bounded=vertical?Math.max(32,Math.min(76,value)):Math.max(100,Math.min(maxTableHeight(),value))
   app.style.setProperty(vertical?'--treeWidth':'--tablesHeight',bounded+(vertical?'%':'px'))
   syncDividers()
 }
 app.addEventListener('focusin',event=>{
   if(!event.target.matches('.mosaic button')||event.target.tabIndex===0)return
   const previous=event.target.parentNode.querySelector('[tabindex="0"]')
   if(previous)previous.tabIndex=-1
   event.target.tabIndex=0
 })
 app.addEventListener('pointerdown',event=>{
   const el=event.target.closest('.divider')
   if(!el)return
   event.preventDefault()
   const grid=app.querySelector('.storageGrid')
   drag={axis:el.getAttribute('aria-orientation'),rect:grid.getBoundingClientRect(),start:event.clientY,height:grid.offsetHeight}
   el.setPointerCapture(event.pointerId)
 })
 app.addEventListener('pointermove',event=>{
   if(!drag)return
   const {axis,rect}=drag
   resize(axis,axis==='vertical'?100*(fa?rect.right-event.clientX:event.clientX-rect.left)/rect.width:drag.height+(event.clientY-drag.start)*(app.querySelector('[data-map-first]')?-1:1))
 })
 app.addEventListener('lostpointercapture',()=>{drag=null})
 app.addEventListener('keydown',event=>{
   const key=event.key
   const edge=key==='Home'||key==='End'
   if(event.target.matches('.mosaic button')&&(key.startsWith('Arrow')||edge)){
     event.preventDefault()
     const buttons=Array.from(event.target.parentNode.querySelectorAll('button'))
     const step=['ArrowRight','ArrowDown'].includes(key)?1:-1
     const next=key==='Home'?buttons[0]:key==='End'?buttons.at(-1):buttons[buttons.indexOf(event.target)+step]
     if(next){
       event.target.tabIndex=-1
       next.tabIndex=0
       next.focus()
     }
     return
   }
   if(!event.target.matches('.divider'))return
   const axis=event.target.getAttribute('aria-orientation')
   const keys=axis==='vertical'?['ArrowLeft','ArrowRight']:['ArrowUp','ArrowDown']
   if(!edge&&!keys.includes(key))return
   event.preventDefault()
   if(edge)return resize(axis,key==='Home'?0:Infinity)
   const grid=app.querySelector('.storageGrid')
   const step=['ArrowRight','ArrowDown'].includes(event.key)?1:-1
   resize(axis,axis==='vertical'?100*grid.firstElementChild.offsetWidth/grid.offsetWidth+step*(fa?-3:3):grid.offsetHeight+step*(app.querySelector('[data-map-first]')?-14:14))
 })
 function highlight(event){
   const line=event.target.closest('.typeLine')
   if(!line||line.contains(event.relatedTarget))return
   const show=event.type==='pointerover'||event.type==='focusin'
   const map=app.querySelector('.mosaic')
   if(!map)return
   map.classList.toggle('highlight',show)
   for(const b of map.querySelectorAll('.leaf'))b.classList.toggle('match',show&&b.dataset.type.split(' ').includes(line.dataset.type))
 }
 for(const event of ['pointerover','pointerout','focusin','focusout'])app.addEventListener(event,highlight)
}
function storageClick(id){
 const e=explorer,[,op,key]=id.split('-')
 const action=op==='rank'?'tile':op
 const n=e.nodes[Number(key)]
 if(action==='skip'){document.getElementById('st-sort-name').focus();return}
 if(action==='types')e.typeLimit=(e.typeLimit||100)+100
 else if(action==='sort'){
   e.direction=e.key===key?-e.direction:key==='name'?1:-1;e.key=key
   e.starts.clear()
 }else if(action==='more'||action==='prev'){
   const start=e.starts.get(n.id)||0
   e.starts.set(n.id,start+(action==='more'?pageSize:-pageSize))
 }else if(action==='fold'){
   if(e.open.has(n.id))e.open.delete(n.id);else e.open.add(n.id)
 }else{
   const now=Date.now()
   if(action==='go'||(n.children&&lastHit?.node===n&&now-lastHit.time<500)){
     e.focus=n;e.active=n;e.stats=null;e.open.clear();lastHit=null
   }else{
     lastHit={node:n,time:now};e.active=n
     for(let p=n.parent;p&&p!==e.focus;p=p.parent)e.open.add(p.id)
     if(action==='tile'){
       for(let a=n;a!==e.focus;a=a.parent){
         const rank=sortedChildren(e,a.parent).indexOf(a)
         e.starts.set(a.parent.id,Math.floor(rank/pageSize)*pageSize)
       }
     }
   }
 }
 render()
 if(action==='go'||action==='sort'){
   const panel=app.querySelector?.('.branches')
   if(panel)panel.scrollTop=0
 }
 if(action==='more'||action==='prev'){
   const next=document.getElementById('st-hit-'+sortedChildren(e,n)[e.starts.get(n.id)].id)
   next?.focus?.()
 }
 if(action==='tile')app.querySelector?.('.focused')?.scrollIntoView({block:'nearest'})
}
if(typeof module!=='undefined')module.exports={storageTree,ordered,breakdown,rectangles,mapLayout,fullName}
