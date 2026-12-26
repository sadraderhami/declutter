// Shared by the packaged Windows walkthrough and an offline synthetic dashboard.
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const path=require('node:path')

async function checkTopNav(page,tab){
 const result=await page.evaluate(()=>{
  const nav=document.querySelector('nav'), main=document.querySelector('main')
  const bar=nav.getBoundingClientRect()
  const buttons=Array.from(nav.querySelectorAll('button'),b=>b.getBoundingClientRect())
  const selected=nav.querySelector('[aria-current="page"]')
  const active=selected.getBoundingClientRect()
  const rtl=document.documentElement.dir==='rtl'
  return {
   active:selected.id,
   above:bar.bottom<=main.getBoundingClientRect().top+1,
   across:buttons.every((b,i)=>b.width>0 && b.height>0 && Math.abs(b.top-buttons[0].top)<1 &&
     (!i||(rtl?b.right<=buttons[i-1].left+1:b.left>=buttons[i-1].right-1))),
   visible:active.left>=bar.left-1 && active.right<=bar.right+1,
   contained:bar.left>=-1 && bar.right<=innerWidth+1 && document.documentElement.scrollWidth<=innerWidth
  }
 })
 assert.deepEqual(result,{active:'nav-'+tab,above:true,across:true,visible:true,contained:true},tab+' at '+page.viewportSize().width+'px')
}
module.exports=checkTopNav

async function test(){
 const {chromium}=require('playwright-core')
 const browser=await chromium.launch({channel:process.platform==='win32'?'msedge':'chrome'})
 try{
  for(const rtl of [false,true]){
   const page=await browser.newPage({offline:true})
   page.setDefaultTimeout(4000)
   await page.addInitScript(fa=>{
    let receive
    const state={root:'F:\\',history:[],rows:[],count:0,selected:0,total:0,preferences:fa?'1121':'0011',measuring:-1}
    window.chrome.webview={addEventListener:(_,f)=>receive=f,postMessage:m=>{
     if(m==='tree0')return receive({data:{first:0,batch:[['Notes.txt',24,4096,20260202,-1]]}})
     if(m.startsWith('run'))Object.assign(state,{done:true,entries:1,summary:'Windows · 1'})
     if(['all','init','selected'].includes(m)||m.startsWith('run'))receive({data:{...state}})
    }}
   },rtl)
   for(const width of [1440,1120,880,560,320]){
    await page.setViewportSize({width,height:730})
    await page.goto(pathToFileURL(path.resolve(process.argv[2])).href)
    await page.waitForSelector('#nav-home')
    assert.equal(await page.locator('html').getAttribute('dir'),rtl?'rtl':'ltr')
    for(const tab of ['browser','temporary','applications','protected','history','preview','settings','home']){
     await page.locator('#nav-'+tab).press('Enter')
     await checkTopNav(page,tab)
    }
    const shot=name=>page.screenshot({path:'visual-results/nav-'+width+'-'+(rtl?'fa':'en')+'-'+name+'.png'})
    await shot('home')
    await page.locator('#runNative').press('Enter')
    await page.waitForSelector('.mosaic')
    await checkTopNav(page,'home')
    await shot('results')
   }
   await page.close()
  }
  console.log('Top navigation passed across all eight tabs and results at five widths in both directions')
 }finally{await browser.close()}
}
if(require.main===module)test().catch(e=>{console.error(e);process.exitCode=1})
