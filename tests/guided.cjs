const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const app={},messages=[]
let receive
const webview={addEventListener:(_,fn)=>receive=fn,postMessage:m=>messages.push(m)}
const context=vm.createContext({window:{chrome:{webview}},document:{querySelector:()=>app,activeElement:{},documentElement:{classList:{toggle(){}}},getElementById:()=>null},matchMedia:()=>({})})
vm.runInContext(fs.readFileSync(process.argv[2],'utf8').split('<script>')[1].split('</script>')[0],context)
const state={root:'F:\\',history:[],rows:[],count:0,selected:0,total:3,summary:'Windows',done:true,entries:3}
const push=data=>receive({data})
const see=s=>assert.ok(app.innerHTML.includes(s),s)
const click=id=>{see('id="'+id+'"');app.onclick({target:{closest:()=>({id})}})}
push(state)
push({first:0,batch:[['A\\a.jpg',3,4096,20240101,0,1,0,0,0,0],['B\\<b>.jpg',3,4096,20240101,1,1,0,0,0,0],['Notes.tmp',4,4096,20240102,2,0,0,0,0,0,1]]})
click('reviewScan')
see('Exact duplicates');see('F:\\A\\a.jpg');see('F:\\B\\&lt;b&gt;.jpg')
assert.equal((app.innerHTML.match(/type="checkbox"/g)||[]).length,2)
assert.ok(!app.innerHTML.includes(' checked'))
app.onchange({target:{id:'file0'}})
assert.equal(messages.pop(),'file0')
push({...state,count:1,selected:3,changed:[0,0,1]})
see('id="file1" disabled');see('id="file0" checked')
click('skipScan')
see('Temporary file');see('Notes.tmp')
click('prevScan')
see('id="file0" checked')
click('backAtlas')
see('class="mosaic"')
push({...state,done:false,entries:0})
assert.ok(!app.innerHTML.includes('Notes.tmp'))
console.log('Guided review and last-copy checks passed')
