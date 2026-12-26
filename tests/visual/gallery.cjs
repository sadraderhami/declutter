// Render the Windows bundle against fictional bridge messages for offline design review.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const html=fs.readFileSync(process.argv[2],'utf8')
const css=html.split('<style>')[1].split('</style>')[0]
const app={},root={classList:{toggle(){}}}
let receive
const webview={addEventListener:(_,f)=>receive=f,postMessage(){}}
const ctx=vm.createContext({window:{chrome:{webview}},document:{querySelector:()=>app,activeElement:{},documentElement:root,getElementById:()=>null},matchMedia:()=>({})})
vm.runInContext(html.split('<script>')[1].split('</script>')[0],ctx)
const base={root:'C:\\',disk:{name:'C:\\',free:6*2**30,total:120*2**30},rows:[],history:[],selected:0,count:0,total:0}
const shots=[]
function capture(tab,extra={},setup=''){
 vm.runInContext('page='+JSON.stringify(tab)+';'+setup,ctx)
 receive({data:{...base,...extra}})
 assert.ok(app.innerHTML.includes('id="nav-'+tab+'" class="active"'))
 shots.push(app.innerHTML)
}
for(const rtl of [false,true]){
 shots.length=0
 vm.runInContext('fa=advanced='+rtl,ctx)
 for(const tab of ['home','browser','temporary','applications','protected','history','preview','settings'])capture(tab)
 capture('home',{busy:true,status:'Scanning · 23,401 files · 31 s'})
 capture('applications',{apps:[['Atlas Studio',432100],['Field Notes',0]],appErrors:1})
 capture('history',{history:['Windows (fallback) · 379124 files / 2528 skipped / 7 errors / 99301 ms · Partial results']})
 capture('preview',{count:1,total:1,selected:2048,rows:[[0,'Downloads\\Archive.zip',2048,0,1,0,0,0,1]]})
 const escape=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;')
 const cards=shots.map(body=>'<iframe sandbox srcdoc="'+escape('<!doctype html><html dir="'+root.dir+'" class="'+(rtl?'dark':'')+'"><meta charset="utf-8"><style>'+css+'*{animation:none!important}</style><div id="app">'+body+'</div>')+'"></iframe>')
 fs.mkdirSync('visual-results/local',{recursive:true})
 fs.writeFileSync('visual-results/local/'+root.dir+'.html','<!doctype html><meta charset="utf-8"><title>Fictional Windows dashboard states</title><style>body{background:#555;display:grid;grid-template-columns:repeat(2, 520px);gap:8px}iframe{width:1040px;height:910px;zoom:.5;border:0}</style>'+cards.join(''))
}
