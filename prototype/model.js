function session(){
 const files=['Downloads\\Coast.mov','Pictures\\Summer.mov','Downloads\\Archive\\Coast copy.mov','Downloads\\Studio.iso','Pictures\\Library.zip','Downloads\\Notes.txt'].map((path,id)=>({
 id,path:'C:\\'+path,size:[480,480,480,1200,820,0][id],date:id<3?'2025-07-08':'2023-03-12',group:id<3?'coast':'single'+id}))
 const s={root:'C:\\',rules:new Map(),picked:new Set(),hidden:new Set(),quick:false}
 s.level=f=>{
 let level=''
 for(const [key,value] of s.rules){
 if(key===f.path || (key.endsWith('\\')&&f.path.startsWith(key)) || (key.startsWith('.')&&f.path.endsWith(key))){
 if(value==='full')return value
 level=value
 }}
 return level
 }
 s.scope=()=>files.filter(f=>f.path.startsWith(s.root))
 s.visible=()=>s.scope().filter(f=>s.level(f)!=='full')
 s.groups=()=>Object.values(Object.groupBy(s.visible(),f=>f.group)).filter(g=>g[0].group!=='coast'||(!s.quick&&g.length>1))
 s.block=f=>s.level(f)|| (f.group==='coast'&&s.visible().filter(x=>x.group===f.group&&!s.picked.has(x.id)&&x!==f).length===0?'last':'')
 s.toggle=id=>{
 const f=s.groups().flat().find(x=>x.id===id)
 if(!s.picked.delete(id)&&f&&!s.block(f)&&!s.hidden.has(f.group))s.picked.add(id)
 }
 s.reconcile=()=>{
 const old=[...s.picked];s.picked.clear()
 for(const id of old)s.toggle(id)
 }
 s.plan=()=>s.groups().flat().filter(f=>s.picked.has(f.id))
 s.total=()=>s.plan().reduce((n,f)=>n+f.size,0)
 return s
}
if(typeof module!=='undefined')module.exports=session
