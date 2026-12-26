// Render synthetic batches in a real browser. Includes layout, excludes native transfer.
const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
async function test(){
 const browser=await chromium.launch({channel:process.platform==='win32'?'msedge':'chrome'})
 try{
  const page=await browser.newPage({offline:true,viewport:{width:1120,height:730}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.addInitScript(()=>{
   let receive
   const entries=100000
   const state={root:'F:\\',history:[],rows:[],count:0,selected:0,total:entries,summary:'Windows',done:true,entries,preferences:'0111',portable:true,files:entries}
   window.chrome.webview={addEventListener:(_,f)=>receive=f,postMessage:m=>{
    if(m==='init')receive({data:state})
    if(!m.startsWith('tree'))return
    const first=Number(m.slice(4))
    queueMicrotask(()=>{
     const batch=Array.from({length:Math.min(2048,entries-first)},(_,j)=>{
      const id=first+j
      return [id?'a'+id+'.txt':'z.txt',1024,4096,20240101,id,1,0,0,0,0]
     })
     receive({data:{first,batch}})
    })
   }}
  })
  await page.goto(pathToFileURL(path.resolve(process.argv[2])).href)
  await page.waitForSelector('#st-sort-name',{timeout:15000})
  const timings=await page.evaluate(()=>{
   const ms={load:Math.round(performance.now())}
   for(const id of ['st-sort-name','st-tile-1','reviewScan','nextCopies','backAtlas']){
    const start=performance.now()
    document.getElementById(id).click()
    document.body.getBoundingClientRect()
    ms[id]=Math.round(performance.now()-start)
    if(document.querySelectorAll('input[type=checkbox]').length>60)throw Error('Unbounded list')
    if(id==='nextCopies'&&!document.querySelector('#file60'))throw Error('Missing second page')
   }
   return ms
  })
  console.log('100,000 synthetic files, browser milliseconds',timings)
  assert.equal(await page.locator('.mosaic button[tabindex="0"]').count(),1)
  assert.equal(await page.locator('.focused #st-hit-1').count(),1)
  assert.equal(await page.locator('input:checked').count(),0)
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
