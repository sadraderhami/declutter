// Check accessible names independently of the visible option text.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
for(const file of ['prototype/index.html',process.argv[2]]){
 const app={},webview={addEventListener(){},postMessage(){}}
 const context=vm.createContext({setInterval(){},window:{chrome:{webview}},document:{querySelector:()=>app,activeElement:{},documentElement:{classList:{toggle(){}}},getElementById:()=>null},matchMedia:()=>({})})
 const run=code=>vm.runInContext(code,context)
 run(fs.readFileSync(file,'utf8').split('<script>')[1].split('</script>')[0])
 if(run('desktop'))run('live={root:"",history:[],rows:[],total:0,count:0,selected:0}')
 for(const fa of [true,false]){
  for(const page of ['home','settings','protected','browser','temporary','applications']){
   run('fa='+fa+';advanced=true;page="'+page+'";render()')
   const labels=Array.from(app.innerHTML.matchAll(/<select [^>]*aria-label="([^"]+)"/g),m=>m[1])
   assert.ok(labels.length>0,page)
   for(const label of labels)assert.equal(/[\u0600-\u06ff]/.test(label),fa,page+' / '+label)
  }
 }
}
console.log('Localized select names passed')
