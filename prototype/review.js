const cleanup=cleanupSession()
let browserIndex=0, pendingItem=null, pendingRule=null
const groupNames=()=>({
 cache:t('Browser cache','حافظه پنهان مرورگر'),
 private:t('Cookies, history & site storage','کوکی‌ها، تاریخچه و داده‌های سایت'),
 temp:t('System cache and logs','حافظه پنهان و گزارش‌های سیستم'),
 developer:t('Developer caches','حافظه پنهان توسعه')
})
const policyNames=()=>[t('Exclude','مستثنا کن'),t('Lock selection','قفل انتخاب'),t('Allow review','اجازه بررسی')]
const descriptions=()=>({
 web:[t('Cached images & files','تصاویر و فایل‌های ذخیره‌شده'),t('Pages may load more slowly on the next visit.','بارگذاری دوباره صفحه‌ها ممکن است کندتر شود.')],
 session:[t('Temporary browser files','فایل‌های موقت مرورگر'),t('Only inactive temporary files are shown.','فقط فایل‌های موقت غیرفعال نمایش داده می‌شوند.')],
 cookies:[t('Cookies','کوکی‌ها'),t('You may be signed out of websites.','ممکن است از حساب‌هایتان خارج شوید.')],
 history:[t('Browsing history','تاریخچه مرور'),t('Visited pages may disappear from history on synced devices.','تاریخچه ممکن است از دستگاه‌های همگام‌شده نیز حذف شود.')],
 downloads:[t('Download history','تاریخچه دانلود'),t('Clears the list of downloads. Downloaded files stay in place.','فهرست دانلودها پاک می‌شود. خود فایل‌ها باقی می‌مانند.')],
 sites:[t('Site storage','داده‌های سایت‌ها'),t('Offline work, drafts and site preferences could be lost.','ممکن است پیش‌نویس‌ها، کار آفلاین و تنظیمات سایت از دست بروند.')],
 temp:[t('Inactive temporary files','فایل‌های موقت غیرفعال'),t('Sample leftovers from finished app sessions. Active files stay excluded.','نمونه فایل‌های باقی‌مانده از برنامه‌های بسته‌شده. فایل‌های فعال مستثنا هستند.')],
 thumb:[t('Thumbnail cache','حافظه پنهان تصاویر بندانگشتی'),t('Windows may rebuild previews the next time you open a folder.','ممکن است ویندوز هنگام باز کردن پوشه، پیش‌نمایش‌ها را دوباره بسازد.')],
 logs:[t('Old setup logs','گزارش‌های قدیمی نصب'),t('You could lose details needed to troubleshoot an installation.','ممکن است اطلاعات لازم برای عیب‌یابی نصب را از دست بدهید.')],
 npm:['npm',t('Cached packages may need to be downloaded again.','ممکن است دانلود دوباره بسته‌ها لازم باشد.')],
 pip:['pip',t('Offline installations may stop working until packages are downloaded again.','ممکن است نصب آفلاین تا دانلود دوباره بسته‌ها ممکن نباشد.')],
 python:['__pycache__',t('Python may need to recompile modules.','ممکن است پایتون نیاز به کامپایل دوباره داشته باشد.')],
 build:[t('Build cache','حافظه پنهان ساخت'),t('The next build may take longer. Project sources are excluded.','ساخت بعدی ممکن است بیشتر طول بکشد. فایل‌های منبع مستثنا هستند.')]
})
const combinedTotal=()=>s.total()+cleanup.total()
const combinedCount=()=>s.picked.size+cleanup.plan().length
const previewAction=()=>button('preview',t('Preview','پیش‌نمایش')+' · '+combinedCount()+' · '+size(combinedTotal()),'primary')
function categoryPolicy(){
 const names=groupNames()
 return box(title(t('Category rules','قوانین دسته‌ها'))+
 note(t('Choose what appears in the cleanup lists. Locking or excluding a category clears its selections. Rules reset on reload.','مشخص کنید چه دسته‌هایی نمایش داده شوند. قفل یا مستثنا کردن هر دسته، انتخاب‌هایش را پاک می‌کند. قوانین با بارگذاری دوباره بازنشانی می‌شوند.'))+
 Object.keys(names).map(key=>{
 const proposal=pendingRule?.key===key?pendingRule:null
 return '<hr>'+split('<b>'+names[key]+'</b>'+select('policy-'+key,names[key],policyNames(),proposal?.level??cleanup.policies[key]))+
 (proposal?box(note(t('This lowers protection for this category across the session. No items will be selected automatically.','این تغییر سطح حفاظت این دسته را در کل نشست کاهش می‌دهد. هیچ موردی خودکار انتخاب نمی‌شود.'))+
 row(button('confirmPolicy',t('Apply change','اعمال تغییر'),'primary')+button('cancelPolicy',t('Cancel','لغو'))),'tour'):'')
 }).join(''))
}
function cleanupBlock(key,owner=''){
 const level=cleanup.policies[key]
 const list=cleanup.entries.filter(x=>x.group===key&&x.owner===owner)
 const labels=descriptions()
 const state=[t('Excluded','مستثنا'),t('Locked','قفل'),t('Review allowed','قابل بررسی')][level]
 const head=split('<h2 id="group-'+key+'">'+groupNames()[key]+'</h2>'+
   row('<span class="ruleState">'+symbol(level===1?'lock':'shield')+state+'</span>'+
   '<button id="manage-'+key+'" class="link" aria-labelledby="manage-'+key+' group-'+key+'">'+t('Edit rule','ویرایش قانون')+'</button>'))
 if(!level)return box(head+note(t('Excluded by your category rules.','طبق قوانین شما مستثنا شده است.')))
 return box(head+(level===1?note(t('Locked by default or by your rule. Choose “Allow review” in Protection rules to enable selection.','انتخاب قفل است. برای فعال کردن آن در قوانین حفاظت «اجازه بررسی» را انتخاب کنید.')):'')+
 list.map(x=>{
 const [name,why]=labels[x.kind]
 const checked=cleanup.has(x.id)
 const pending=pendingItem===x.id
 return '<div class="candidate"><label><input type="checkbox" id="extra'+x.id+'" '+(checked?'checked ':'')+(level===1?'disabled':'')+'><span><b>'+name+'</b><span class="hint">'+why+'</span></span><span class="amount">'+size(x.mb)+'</span></label>'+
 (pending?'<div class="confirm" role="alert">'+note(t('Include this category in the simulation?','این مورد به شبیه‌سازی اضافه شود؟')+' '+why)+row(button('confirmItem',t('Include in preview','افزودن به پیش‌نمایش'),'primary')+button('cancelItem',t('Cancel','لغو')))+'</div>':'')+'</div>'
 }).join(''))
}
const cleanupFooter=()=>'<footer>'+note(t('Across all sample lists · No files will change','مجموع فهرست‌های نمونه · هیچ فایلی تغییر نمی‌کند'))+previewAction()+'</footer>'
function browserCleanup(){
 const owner=cleanup.browsers[browserIndex]
 return split(select('browser',t('Browser','مرورگر'),cleanup.browsers,browserIndex)+button('categories',symbol('shield')+t('Protection rules','قوانین حفاظت'),'link'))+
 cleanupBlock('cache',owner)+cleanupBlock('private',owner)+
 box(row(symbol('lock')+t('Passwords, bookmarks, extensions and profile files stay protected.','گذرواژه‌ها، نشانک‌ها، افزونه‌ها و فایل‌های پروفایل همیشه محافظت می‌شوند.')),'tour')+cleanupFooter()
}
function temporaryCleanup(){
 return cleanupBlock('temp')+(advanced?cleanupBlock('developer'):box(split(heading(t('Developer caches','حافظه پنهان توسعه'),t('Review package and build caches in Advanced mode.','کش بسته‌ها و ساخت را در حالت پیشرفته بررسی کنید.'))+button('advanced',t('Switch to Advanced','حالت پیشرفته'),'link')),'tour'))+cleanupFooter()
}
function extraPreview(){
 const labels=descriptions()
 return cleanup.plan().map(x=>'<div class="candidate">'+split('<b>'+path(x.owner||groupNames()[x.group])+' · '+labels[x.kind][0]+'</b>'+row(size(x.mb)+button('drop'+x.id,t('Remove from preview','برداشتن از پیش‌نمایش'),'link')))+note(labels[x.kind][1])+'</div>').join('')
}
