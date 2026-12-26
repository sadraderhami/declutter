// Exercise the generated desktop script. Timings here exclude browser layout and native IPC.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const app={},messages=[]
let receive
const webview={addEventListener:(_,fn)=>receive=fn,postMessage:m=>messages.push(m)}
const context=vm.createContext({window:{chrome:{webview}},document:{querySelector:()=>app,activeElement:{},documentElement:{classList:{toggle(){}}},getElementById:()=>null},matchMedia:()=>({})})
vm.runInContext(fs.readFileSync(process.argv[2],'utf8').split('<script>')[1].split('</script>')[0],context)
const push=data=>receive({data})
const click=id=>{
 assert.ok(app.innerHTML.includes('id="'+id+'"'),id)
 return app.onclick({target:{closest:()=>({id})}})
}
async function test(){
 const count=10000
 const state={root:'F:\\',history:[],rows:[],count:0,selected:0,total:count,summary:'Windows',done:true,entries:count}
 push(state)
 for(let first=0;first<count;first+=2048){
  assert.equal(messages.pop(),'tree'+first)
  push({first,batch:Array.from({length:Math.min(2048,count-first)},(_,i)=>{
   const id=first+i
   return [id?'a'+id+'.txt':'z.txt',1024,4096,20240101,id,1,0,0,0,0]
  })})
 }
 await click('st-sort-name')
 const start=performance.now()
 await click('st-tile-1')
 const tableTime=performance.now()-start
 const rows=(app.innerHTML.match(/id="st-hit-/g)||[]).length
 assert.ok(app.innerHTML.includes('id="st-hit-1"'))
 const review=performance.now()
 await click('reviewScan')
 const reviewTime=performance.now()-review
 const checks=(app.innerHTML.match(/type="checkbox"/g)||[]).length
 console.log({rows,checks,tableMs:Math.round(tableTime),reviewMs:Math.round(reviewTime)})
 assert.ok(rows<=60 && checks<=60,'Opening a distant tile or a large duplicate set must keep page sizes bounded')
 assert.ok(!app.innerHTML.includes(' checked'))
 await click('nextCopies')
 assert.ok(app.innerHTML.includes('id="file60"'))
 await click('prevCopies')
 assert.ok(app.innerHTML.includes('id="file0"'))
 await click('backAtlas')
 await click('st-prev-0')
 assert.ok(!app.innerHTML.includes('id="st-hit-1"'))
 await click('st-more-0')
 assert.ok(app.innerHTML.includes('id="st-hit-1"'))
 await click('st-sort-size')
 assert.ok(app.innerHTML.includes('id="st-hit-2"'))
}
test().catch(e=>{console.error(e);process.exitCode=1})
