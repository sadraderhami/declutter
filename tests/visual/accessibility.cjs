// Offline dashboard with a synthetic WebView bridge. Never read a device or user profile.
const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
async function run(){
 const browser=await chromium.launch({channel:process.platform==='win32'?'msedge':'chrome'})
 const errors=[]
 try{
  for(const rtl of [false,true]){
   const page=await browser.newPage({offline:true,viewport:{width:1120,height:730},reducedMotion:'reduce'})
   page.setDefaultTimeout(5000)
   page.on('pageerror',e=>errors.push(e.message))
   await page.addInitScript({path:require.resolve('axe-core/axe.min.js')})
   await page.addInitScript(fa=>{
    const state={root:'F:\\',history:[],rows:[],count:0,selected:0,total:3,summary:'Windows · 3',done:false,entries:0,preferences:fa?'1121':'0111',portable:true,ms:10,read:2048,files:3,firstVisit:true,measuring:-1,cacheAvailable:true}
    let receive
    window.chrome.webview={addEventListener:(_,f)=>receive=f,postMessage:m=>{
     if(m==='tree0')return receive({data:{first:0,batch:[['A\\a.jpg',3,4096,20240101,0,1,0,0,0,0],['B\\b.jpg',3,4096,20240101,1,1,0,0,0,0],['Notes.tmp',4,4096,20240102,2,0,0,0,0,0,1]]}})
     if(m.startsWith('run'))Object.assign(state,{done:true,entries:3})
     if(['all','init','selected'].includes(m)||m.startsWith('run'))receive({data:{...state}})
    }}
   },rtl)
   await page.goto(pathToFileURL(path.resolve(process.argv[2])).href)
   const audit=async label=>{
    const issues=await page.evaluate(async()=>{
     const result=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}})
     return result.violations.map(v=>[v.id,v.nodes.length,v.nodes.slice(0,3).map(n=>[n.target,n.failureSummary])])
    })
    if(issues.length){console.log(label,rtl,JSON.stringify(issues));errors.push(label)}
    if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth))errors.push(label+' page overflow')
   }
   for(const tab of ['browser','temporary','applications','protected','history','preview','settings','home']){
    await page.locator('#nav-'+tab).press('Enter')
    await audit(tab)
   }
   await page.locator('#runNative').press('Enter')
   await audit('results')
   for(const width of [560,320]){
    // Reflow at half the reference width, then a narrow CSS viewport.
    await page.setViewportSize({width,height:600})
    await audit('results-'+width)
   }
   await page.setViewportSize({width:1120,height:730})
   await page.locator('#st-skip-map').press('Enter')
   const active=()=>page.evaluate(()=>document.activeElement.id)
   assert.equal(await active(),'st-sort-name')
   const tiles=page.locator('.mosaic button[tabindex="0"]')
   assert.equal(await tiles.count(),1)
   await tiles.focus()
   const original=await active()
   await page.keyboard.press('ArrowRight')
   assert.notEqual(await active(),original)
   await page.keyboard.press('Home')
   assert.equal(await active(),original)
   await page.keyboard.press('Tab')
   assert.ok(await page.locator('.horizontal:focus').count())
   for(const [axis,key] of [['horizontal','ArrowUp'],['vertical',rtl?'ArrowLeft':'ArrowRight']]){
    const handle=page.locator('.'+axis)
    const value=async()=>Number(await handle.getAttribute('aria-valuenow'))
    const before=await value()
    await handle.press(key)
    assert.ok(await value()>before)
    await handle.press('Home')
    assert.equal(await value(),Number(await handle.getAttribute('aria-valuemin')))
    await handle.press('End')
    assert.equal(await value(),Number(await handle.getAttribute('aria-valuemax')))
   }
   await page.emulateMedia({forcedColors:'active'})
   await page.locator('#st-sort-size').press('Enter')
   assert.equal(await active(),'st-sort-size')
   assert.ok(await page.locator('#st-sort-size').evaluate(el=>parseFloat(getComputedStyle(el).outlineWidth)>=2))
   await page.emulateMedia({forcedColors:'none'})
   await page.locator('#reviewScan').press('Enter')
   await audit('guided')
   await page.setViewportSize({width:320,height:640})
   await audit('guided-narrow')
   await page.locator('#backAtlas').press('Enter')
   assert.ok(await page.locator('h1:focus').count())
   assert.equal(await page.locator('input:checked').count(),0)
   await page.close()
  }
  assert.deepEqual(errors,[])
  console.log('Desktop accessibility checks passed')
 }finally{await browser.close()}
}
run().catch(e=>{console.error('::error::'+e.stack.replace(/\r?\n/g,' | ').slice(0,1800));process.exitCode=1})
