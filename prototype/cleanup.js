// Synthetic categories are disjoint from the file-scan fixtures.
function cleanupSession(){
 const browsers=['Chrome','Edge','Firefox','Brave']
 const entries=[]
 const selected=new Set()
 const policies={cache:2,private:1,temp:2,developer:1}
 const add=(group,owner,sizes)=>sizes.forEach(([kind,mb,warn=false])=>{
   entries.push({id:entries.length,group,owner,kind,mb,warn})
 })
 browsers.forEach((browser,i)=>{
   add('cache',browser,[['web',[624,280,355,128][i]],['session',[36,22,17,9][i]]])
   add('private',browser,[['cookies',12+i,true],['history',24+i,true],['downloads',2+i,true],['sites',145+i,true]])
 })
 add('temp','',[['temp',312],['thumb',82],['logs',53,true]])
 add('developer','',[['npm',420,true],['pip',168,true],['python',28,true],['build',720,true]])
 // 0 excludes a category, 1 shows it locked, 2 allows manual review.
 function apply(group,level){
   if(!Object.hasOwn(policies,group)||![0,1,2].includes(level))return false
   policies[group]=level
   if(level!==2)for(const item of entries)if(item.group===group)selected.delete(item.id)
   return true
 }
 function choose(id,confirmed=false){
   const item=entries[id]
   if(!item||policies[item.group]!==2)return false
   if(selected.delete(id))return true
   if(item.warn&&!confirmed)return false
   selected.add(id)
   return true
 }
 const plan=()=>entries.filter(x=>selected.has(x.id)&&policies[x.group]===2)
 const total=()=>plan().reduce((sum,x)=>sum+x.mb,0)
 return {browsers,entries,policies,apply,choose,plan,total,has:id=>selected.has(id)}
}
if(typeof module!=='undefined')module.exports=cleanupSession
