// Layout baselines independent of platform-specific font rasterization.
const assert=require('node:assert/strict')
const {chromium}=require('playwright-core')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
async function test(){
 const browser=await chromium.launch({channel:process.platform==='win32'?'msedge':'chrome'})
 try{
  const errors=[]
  const page=await browser.newPage({reducedMotion:'reduce',colorScheme:'dark',offline:true})
  page.on('pageerror',err=>errors.push(err.message))
  const url=pathToFileURL(path.resolve('prototype/index.html')).href
  await page.goto(url)
  await page.locator('.compareLink').click()
  for(const [width,height,scale] of [[1440,900,1],[880,650,1.5],[390,844,2]]){
   const view=await browser.newPage({viewport:{width,height},deviceScaleFactor:scale,offline:true,reducedMotion:'reduce',colorScheme:'dark'})
   view.on('pageerror',err=>errors.push(err.message))
   for(const layout of ['graphite','ledger','atlas']){
    await view.goto(url+'#'+layout)
    await view.locator('[data-design='+layout+']').waitFor({timeout:4000})
    for(const rtl of [false,true]){
     if(rtl){await view.click('#lang');await view.click('#appearance');await view.click('#density')}
     const metrics=await view.evaluate(()=>{
      const rect=s=>document.querySelector(s).getBoundingClientRect()
      return {overflow:document.documentElement.scrollWidth-innerWidth,
       modifiedWidth:rect('.branches th:last-child').width,
       crowded:[...document.querySelectorAll('.typeLine .typePct,.typeLine bdi:last-of-type')].some(el=>el.scrollWidth>el.clientWidth+1),
       mapFirst:rect('.mosaic').top<rect('.branches').top,
       stacked:rect('.types').top>=rect('.branches').bottom-1,
       row:rect('.branches tbody tr').height,dir:document.documentElement.dir,
       colors:new Set(Array.from(document.querySelectorAll('.spot'),e=>e.style.background)).size,
       files:document.querySelector('.explorerTop').innerText,
       side:!!document.querySelector('.ranking'),dark:document.documentElement.classList.contains('dark')}
     })
     console.log(layout,width,rtl,metrics)
     await view.screenshot({path:'visual-results/'+layout+'-'+width+'-'+metrics.dir+'.png',fullPage:true})
     assert.equal(metrics.overflow,0)
     assert.ok(metrics.modifiedWidth>0,'Modified must remain reachable in the folder table')
     assert.equal(metrics.crowded,false,'File sizes and shares must fit separate columns')
     assert.equal(metrics.mapFirst,layout==='atlas')
     assert.equal(metrics.stacked,width<=690)
     assert.equal(metrics.dir,rtl?'rtl':'ltr')
     assert.equal(metrics.dark,!rtl)
     assert.equal(metrics.side,layout==='ledger')
     assert.ok(metrics.colors>=20)
     assert.match(metrics.files.replace(/\D/g,''),/9238$/)
     assert.ok(Math.abs(metrics.row-(rtl?38:layout==='ledger'?31:26))<=1)
     if(rtl){await view.click('#lang');await view.click('#appearance');await view.click('#density')}
    }
   }
   await view.close()
  }
  await page.locator('.typeLine').first().hover()
  assert.ok(await page.locator('.leaf.match').count())
  await page.locator('.twist').first().click()
  await page.locator('a[href="#ledger"]').click()
  await page.waitForSelector('.ranking')
  assert.equal(await page.locator('[aria-expanded=true]').count(),1)
  await page.locator('.rank').first().click()
  assert.equal(await page.locator('.focused').count(),1)
  await page.locator('.split .link').click()
  assert.equal(await page.locator('.crumb').count(),2)
  await page.locator('.return').click()
  await page.click('#start')
  await page.waitForSelector('.explorer[data-map-first] .mosaic')
  const top=async selector=>(await page.locator(selector).boundingBox()).y
  assert.ok(await top('.mosaic')<await top('.storageGrid'))
  const skip=page.locator('#st-skip-map')
  assert.equal(await skip.count(),1,'Atlas needs a keyboard shortcut past the tiles')
  await skip.focus()
  await skip.press('Enter')
  assert.equal(await page.evaluate(()=>document.activeElement.id),'st-sort-name')
  await page.click('#density')
  assert.equal(await page.locator('.branches tbody tr').first().evaluate(el=>el.offsetHeight),38)
  await page.locator('.horizontal').press('ArrowDown')
  assert.ok(await page.evaluate(()=>document.querySelector('#app').style.getPropertyValue('--tablesHeight').endsWith('px')))
  assert.equal(await page.locator('.explorer input:checked').count(),0)
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
}
test().catch(e=>{console.error('::error::'+e.stack.replace(/\r?\n/g,' | ').slice(0,1800));process.exitCode=1})
