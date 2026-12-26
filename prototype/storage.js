// Storage navigation is separate from marking a suggestion for simulation.
const escapeLabel=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replace(/[\u202a-\u202e\u2066-\u2069]/g,'�')
const swatches=['#08796e','#5656b7','#2468af','#ac5521','#a23963','#487335','#7546a1','#036d89','#8e6a11','#565f74']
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
 function add([relative,size,allocated,modified,ref,group,old,large,locked,picked]){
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
     Object.assign(node,{ref,group,old,large,locked,picked})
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
 return {base,nodes,suggestions,add,focus:base,active:base,open:new Set(),limits:new Map(),key:'size',direction:-1}
}
function ordered(tree,node){
 const {key,direction}=tree
 return [...node.children].sort((a,b)=>{
   if(key==='allocated' && (a.allocated<0)!==(b.allocated<0))return a.allocated<0?1:-1
   return direction*(key==='name'?a.name.localeCompare(b.name):a[key]-b[key])||a.name.localeCompare(b.name)
 })
}
function breakdown(folder){
 const types=new Map()
 const visit=n=>{
   if(n.children){for(const c of n.children)visit(c);return}
   if(!types.has(n.ext))types.set(n.ext,{ext:n.ext,size:0,count:0})
   const type=types.get(n.ext)
   type.size+=n.size;type.count++
 }
 visit(folder)
 const list=[...types.values()].sort((a,b)=>b.size-a.size)
 list.forEach((type,i)=>type.color=swatches[Math.min(i,swatches.length-1)])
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
function storageView(){
 const e=explorer,focus=e.focus
 const trail=[]
 for(let p=focus;p;p=p.parent)trail.unshift(button('st-go-'+p.id,path(escapeLabel(p.name)),'crumb'))
 const columns=[['name',t('Name','نام')],['size',t('Size','حجم')],['allocated',t('Allocated','تخصیص‌یافته')],['count',t('Files','فایل‌ها')],['modified',t('Modified','تغییر')]]
 const head=columns.map(([key,label])=>'<th aria-sort="'+(key===e.key?(e.direction===1?'ascending':'descending'):'none')+'">'+button('st-sort-'+key,label+(key===e.key?(e.direction===1?' ↑':' ↓'):''))+'</th>').join('')
 const stats=e.stats??=breakdown(focus)
 const color=n=>n.children?'#08796e':stats.types.get(n.ext)?.color
 const dot=c=>'<i class="spot" style="background:'+c+'"></i>'
 function rows(folder,depth){
   const order=e.key+e.direction
   if(folder.order!==order){folder.sorted=ordered(e,folder);folder.order=order}
   const list=folder.sorted,limit=e.limits.get(folder.id)||60
   return list.slice(0,limit).map(n=>{
     const pct=folder.size?100*n.size/folder.size:0
     const twist=n.children?.length?button('st-fold-'+n.id,e.open.has(n.id)?'▾':'▸','twist').replace('<button','<button aria-expanded="'+e.open.has(n.id)+'" aria-label="'+t('Expand or collapse folder','باز یا بسته کردن پوشه')+'"'):''
     const check=n.ref<0?'':'<input type="checkbox" aria-label="'+t('Include in preview','افزودن به پیش‌نمایش')+'" id="'+(desktop?'file':'pickTree')+n.ref+'" '+(n.picked?'checked ':'')+(n.locked?'disabled':'')+'>'
     const mark=n.ref<0?'':n.group?'#'+n.group:n.large?t('Large','حجیم'):n.old?t('Old','قدیمی'):t('Empty','خالی')
     return '<tr class="'+(e.active===n?'focused':'')+'"><td><div class="branch" style="padding-inline-start:'+Math.min(130,depth*16)+'px">'+twist+check+
       button('st-hit-'+n.id,(n.children?symbol('folder'):dot(color(n)))+path(escapeLabel(n.name)),'node')+
       (mark?'<span class="tag">'+mark+'</span>':'')+
       (desktop&&n.ref>=0?button('guard'+n.ref,symbol('lock'),n.locked?'locked':'guardButton').replace('<button','<button aria-label="'+(n.locked?t('Unlock','باز کردن'):t('Lock','قفل'))+'"'):'')+
       '</div></td><td>'+storageSize(n.size)+'<div class="share" title="'+pct.toFixed(2)+'%"><i style="width:'+pct+'%;background:'+color(n)+'"></i></div></td><td>'+storageSize(n.allocated)+'</td><td>'+n.count.toLocaleString()+'</td><td>'+path(storageDate(n.modified))+'</td></tr>'+
       (e.open.has(n.id)?rows(n,depth+1):'')
   }).join('')+(list.length>limit?'<tr><td colspan="5">'+button('st-more-'+folder.id,t('Show more','بیشتر')+' · '+(list.length-limit),'link')+'</td></tr>':'')
 }
 const types=stats.list.slice(0,e.typeLimit||100).map(a=>'<div class="typeLine">'+dot(a.color)+path(a.ext?'.'+escapeLabel(a.ext):t('No extension','بدون پسوند'))+'<span>'+a.count.toLocaleString()+'</span><b>'+storageSize(a.size)+'</b></div>').join('')
 const selected=e.active
 const detail=selected===focus?'':split(path(escapeLabel(selected.name))+' · '+storageSize(selected.size)+' · '+(selected.parent.size?100*selected.size/selected.parent.size:0).toFixed(2)+'% '+t('of parent','از پوشه بالاتر')+(selected.children?button('st-go-'+selected.id,t('Open folder','باز کردن پوشه'),'link'):''))
 return '<section class="explorer"><div class="crumbs">'+trail.join(' / ')+'</div>'+
 split(title(storageSize(focus.size)+' · '+focus.count.toLocaleString()+t(' files',' فایل'))+note(t('Flagged for review','برای بررسی')+' · '+storageSize(focus.review)))+
 '<div class="storageGrid"><div class="branches"><table><thead><tr>'+head+'</tr></thead><tbody>'+rows(focus,0)+'</tbody></table></div>'+
 '<div class="types"><b>'+t('File types','نوع فایل')+'</b>'+types+(stats.list.length>(e.typeLimit||100)?button('st-types-0',t('More','بیشتر'),'link'):'')+'</div></div>'+
 '<div class="mapTitle">'+title(t('Storage map','نقشه حافظه'))+note(t('Double-click a folder to explore it. Size bars show share of parent.','برای ورود به پوشه دوبار کلیک کنید. نوارها سهم از پوشه بالاتر را نشان می‌دهند.'))+'</div>'+
 storageMapTiles(e,stats)+detail+
 '<div class="hint">'+t('Scanned files only · Modified shows the latest file date · Flagged bytes are not guaranteed savings.','فقط فایل‌های اسکن‌شده · تاریخ آخرین تغییر فایل · فضای بازیابی قطعی نیست.')+'</div></section>'
}
function storageMapTiles(e,stats){
 const tiles=[]
 function group(folder,rect,budget){
   const list=folder.bySize??=folder.children.filter(n=>n.size).sort((a,b)=>b.size-a.size)
   const items=list.slice(0,budget)
   if(list.length>budget){
     let chosen=e.active
     while(chosen && chosen.parent!==folder)chosen=chosen.parent
     if(chosen?.size && !items.includes(chosen))items[budget-1]=chosen
     items.push({name:t('Other','سایر'),size:folder.size-items.reduce((v,n)=>v+n.size,0),other:true})
   }
   for(const r of rectangles(items,rect.w,rect.h,rect.x,rect.y)){
     const {item:n,w,h,x,y}=r
     if(n.children && w*h>170 && w>6 && h>10){
       tiles.push({n,w,h:Math.min(10,h/3),x,y})
       const header=Math.min(10,h/3)
       group(n,{x,y:y+header,w,h:h-header},Math.max(2,Math.floor(w*h/100)))
     }else tiles.push({n,w,h,x,y})
   }
 }
 group(e.focus,{x:0,y:0,w:100,h:100},70)
 return !tiles.length?note(t('No nonempty files in this folder','فایل غیرخالی وجود ندارد')):'<div class="mosaic">'+tiles.map(({n,w,h,x,y})=>{
   const color=n.other?'#576474':n.children?'#123b43':stats.types.get(n.ext).color
   const name=escapeLabel(n.name).replaceAll('"','&quot;')
   return '<button '+(n.other?'disabled':'id="st-tile-'+n.id+'"')+' title="'+name+' · '+storageSize(n.size).replace(/<[^>]*>/g,'')+'" class="'+(n===e.active?'outlined':'')+'" style="left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%;background:'+color+'">'+
      (w>5&&h>6?path(name)+(w>14&&h>17?storageSize(n.size):''):'')+'</button>'
 }).join('')+'</div>'
}
function storageClick(id){
 const e=explorer,[,action,key]=id.split('-')
 const n=e.nodes[Number(key)]
 if(action==='types')e.typeLimit=(e.typeLimit||100)+100
 else if(action==='sort'){
   e.direction=e.key===key?-e.direction:key==='name'?1:-1;e.key=key
 }else if(action==='more')e.limits.set(n.id,(e.limits.get(n.id)||60)+60)
 else if(action==='fold'){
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
         const rank=ordered(e,a.parent).indexOf(a)
         if(rank>=60)e.limits.set(a.parent.id,rank+1)
       }
     }
   }
 }
 render()
 if(action==='go'||action==='sort'){
   const panel=app.querySelector?.('.branches')
   if(panel)panel.scrollTop=0
 }
 if(action==='tile')app.querySelector?.('.focused')?.scrollIntoView({block:'nearest'})
}
if(typeof module!=='undefined')module.exports={storageTree,ordered,breakdown,rectangles}
