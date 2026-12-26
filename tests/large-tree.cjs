const assert=require('node:assert/strict')
const {storageTree,breakdown,mapLayout}=require('../prototype/storage.js')
const tree=storageTree('F:\\')
const start=performance.now()
const count=1000000
for(let i=0;i<count;i++){
 tree.add(['Folder'+(i%1000)+'\\sample'+i+'.type'+(i%7),i+1,4096,20240101,-1])
}
const loaded=performance.now()
const stats=breakdown(tree.base)
assert.equal(tree.base.count,count)
assert.equal(stats.list.reduce((s,t)=>s+t.size,0),count*(count+1)/2)
const chosen=tree.nodes.at(-1)
const timings=[]
for(let i=0;i<6;i++){
 const before=performance.now()
 const tiles=mapLayout(tree.base,i%2?chosen:tree.base)
 timings.push(Math.round(performance.now()-before))
 assert.equal(tiles.filter(t=>!t.item.children).reduce((s,t)=>s+t.item.size,0),tree.base.size)
 if(i%2)assert.ok(tiles.some(t=>t.item===chosen))
 assert.ok(tiles.length<5000)
}
const peakMiB=Math.round(process.resourceUsage().maxRSS/1024)
console.log({count,buildMs:Math.round(loaded-start),mapMs:timings,peakMiB})
assert.ok(peakMiB<1024)
