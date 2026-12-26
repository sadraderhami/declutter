const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
const app={},root={classList:{toggle:(k,v)=>root[k]=v}}
let receive
const calls=[]
const webview={addEventListener:(name,f)=>{receive=f},postMessage:x=>calls.push(x)}
const context=vm.createContext({window:{chrome:{webview}},document:{querySelector:()=>app,activeElement:{},documentElement:root,getElementById:()=>null},matchMedia:()=>({})})
const html=fs.readFileSync(process.argv[2],'utf8').replace(/\r\n/g,'\n')
const script=html.split('<script>')[1].split('</script>')[0]
assert.ok(html.includes("script-src 'sha256-"+require('node:crypto').createHash('sha256').update(script).digest('base64')+"'"))
vm.runInContext(script,context)
assert.equal(calls.pop(),'init')
const state={root:'F:\\',disk:{name:'F:\\',free:1024,total:4096},rows:[],history:[],selected:0,count:0,total:0}
const update=()=>receive({data:state})
const see=x=>assert.ok(app.innerHTML.includes(x),x)
const click=async id=>{see('id="'+id+'"');await app.onclick({target:{closest:()=>({id})}})}
async function run(){
 update()
 assert.equal(calls.pop(),'ready')
 see('Storage overview');see('1 KiB')
 await click('runNative')
 assert.equal(calls.pop(),'run002')
 Object.assign(state,{busy:true,status:'Checking'})
 update();see('Checking')
 Object.assign(state,{busy:false,done:true,summary:'Everything',indexed:true,total:1,rows:[[0,'<img src=x>&.txt',512,0,1,0,0,0,0]]})
 state.entries=3
 update()
 assert.equal(calls.pop(),'tree0')
 receive({data:{first:0,batch:[['<img src=x>&.txt',512,4096,20230101,0,0,1,0,0,0]]}})
 assert.equal(calls.pop(),'tree1')
 receive({data:{first:1,batch:[['Photos\\Album\\a.jpg',9000,12288,20260102,-1],['Music\\a.mp3',1200,4096,20200101,-1]]}})
 see('File types');see('Storage map');see('2026-01-02')
 see('data-map-first');see('class="mosaic"');see('class="storageGrid"');see('id="density"')
 assert.ok(app.innerHTML.indexOf('class="mosaic"')<app.innerHTML.indexOf('class="storageGrid"'))
 await click('st-sort-count')
 await click('st-fold-2')
 see('Album')
 await click('st-tile-4')
 see('a.jpg');see('outlined')
 await click('st-hit-2')
 await click('st-hit-2')
 see('st-go-0')
 await click('st-go-0')
 see('&lt;img src=x&gt;&amp;.txt');see('Index snapshot');see('512 B')
 assert.ok(!app.innerHTML.includes('<img'))
 app.onchange({target:{id:'file0'}})
 assert.equal(calls.pop(),'file0')
 await click('nav-browser');update();see('Sample data');see('Cached images')
 await click('nav-applications');update();see('List installed apps')
 await click('nav-home');update();see('Scan results')
 await click('lang');update();assert.equal(root.dir,'rtl')
 console.log('Desktop bridge checks passed')
}
run().catch(error=>{console.error(error);process.exitCode=1})
