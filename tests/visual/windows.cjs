// CI only. Connect to a fresh copy of the packaged program on an isolated runner.
const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const checkTopNav=require('./top-nav.cjs')
const {spawn}=require('node:child_process')
const fs=require('node:fs'),path=require('node:path')
const wait=ms=>new Promise(r=>setTimeout(r,ms))
async function run(){
 assert.equal(process.env.GITHUB_ACTIONS,'true')
 assert.equal(process.platform,'win32')
 const work=fs.mkdtempSync(path.join(process.env.RUNNER_TEMP,'ui-'))
 const exe=path.join(work,'Declutter.exe')
 fs.copyFileSync('review/Declutter.exe',exe)
 const out='windows-screens'
 fs.mkdirSync(out,{recursive:true})
 const proc=spawn(exe,[],{cwd:work,env:{...process.env,WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS:'--remote-debugging-port=9222 --remote-debugging-address=127.0.0.1'}})
 let browser
 try{
  const endpoint='http://127.0.0.1:9222'
  for(let i=0;i<100;i++){
   const targets=await fetch(endpoint+'/json/list').then(r=>r.json()).catch(()=>[])
   if(targets.some(t=>t.title==='Declutter'))break
   await wait(200)
  }
  browser=await chromium.connectOverCDP(endpoint,{timeout:10000})
  const page=browser.contexts()[0].pages()[0]
  page.setDefaultTimeout(6000)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.waitForSelector('#runNative')
  assert.equal(await page.title(),'Declutter')
  const tabs={home:'#runNative',browser:'#browser',temporary:'#extra24',applications:'#inventory',protected:'#policy-cache',history:'#home',preview:'#home',settings:'#theme'}
  assert.deepEqual(await page.locator('nav button').evaluateAll(nodes=>nodes.map(n=>n.id.slice(4))),Object.keys(tabs))
  const click=id=>page.locator('#'+id).click()
  async function visit(tab){
   await click('nav-'+tab)
   await page.waitForSelector('#nav-'+tab+'.active')
   await page.waitForSelector(tabs[tab])
   await checkTopNav(page,tab)
  }
  const shot=async name=>{
   await page.screenshot({path:out+'/'+name+'.png',animations:'disabled',fullPage:true})
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name+' overflows')
   assert.ok(await page.locator('main h1').innerText(),name)
   assert.equal(await page.locator('button:not([aria-label])').evaluateAll(nodes=>nodes.filter(n=>!n.textContent.trim()).length),0,name)
  }
  for(const [lang,width,height,mode,prefix] of [
   ['en',880,650,0,'en'],['fa',880,650,0,'fa-light'],
   ['en',1120,730,1,'en-dark'],['fa',1120,730,1,'fa']
  ]){
   await page.setViewportSize({width,height})
   await visit('settings')
   await page.selectOption('#theme',{index:mode+1})
   await page.selectOption('#mode',{index:mode})
   if(await page.locator('html').getAttribute('lang')!==lang)await click('lang')
   await page.waitForSelector('html[lang='+lang+']')
   assert.equal(await page.evaluate(()=>document.documentElement.classList.contains('dark')),!!mode)
   for(const tab of Object.keys(tabs)){
    await visit(tab)
    assert.equal(await page.locator('html').getAttribute('dir'),lang==='fa'?'rtl':'ltr')
    await shot(prefix+'-'+tab)
    assert.equal(await page.locator('input:checked').count(),0)
    if(tab==='home')assert.ok(await page.locator('#runNative').isDisabled())
    if(tab==='browser')assert.ok(await page.locator('#extra2').isDisabled())
    if(tab==='temporary')assert.equal(await page.locator('#extra27').count(),mode)
    if(tab==='browser'||tab==='temporary')assert.match(await page.innerText('header small'),/Sample data|نمونه/)
   }
  }
  await click('lang')
  await page.waitForSelector('html[lang=en]')
  await visit('browser')
  await click('manage-private')
  assert.ok(await page.locator('#policy-private:focus').count())
  await page.selectOption('#policy-private',{index:2})
  await shot('confirm-policy')
  await click('cancelPolicy')
  await visit('browser')
  assert.ok(await page.locator('#extra2').isDisabled())
  await click('extra0')
  await click('preview')
  await page.waitForSelector('#drop0')
  await shot('sample-preview')
  assert.match(await page.innerText('header small'),/Sample data/)
  assert.match(await page.innerText('main'),/Sample selections/)
  assert.doesNotMatch(await page.innerText('main'),/Scan a drive/)
  await click('drop0')
  assert.equal(await page.locator('#drop0').count(),0)
  await visit('applications')
  // Check only the numeric settings file of this isolated runner instance.
  await visit('settings')
  await page.selectOption('#preset',{index:0})
  const settingsPath=path.join(work,'DeclutterData','preferences-v1.txt')
  for(let i=0;i<50;i++){
   if(fs.existsSync(settingsPath)&&fs.readFileSync(settingsPath,'utf8')==='D1 0120 0\n')break
   await wait(50)
  }
  assert.equal(fs.readFileSync(settingsPath,'utf8'),'D1 0120 0\n')
  await visit('applications')
  // Exercise registry read and sort only after screenshots, never capture the inventory.
  await click('inventory')
  await page.waitForSelector('#sortApps')
  await click('sortApps')
  await page.getByText('Sort by name',{exact:true}).waitFor()
  assert.deepEqual(errors,[])
  console.log('All eight WebView2 tabs and review interactions passed')
 }finally{
  if(browser)await browser.close()
  proc.kill()
 }
}
run().catch(e=>{console.error('::error::'+e.stack.replace(/\r?\n/g,' | ').slice(0,1500));process.exitCode=1})
