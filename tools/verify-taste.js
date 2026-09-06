'use strict';
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),base=process.env.TEST_BASE_URL||'http://127.0.0.1:4173';
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});const failures=[],checks=[];fs.mkdirSync(path.join(root,'reports/taste'),{recursive:true});
 const assert=(ok,label)=>{checks.push(label);if(!ok)failures.push(label)};
 for(const [width,height]of [[1440,900],[1024,768],[768,1024],[390,844],[320,568]]){
  const p=await browser.newPage({viewport:{width,height}});p.on('pageerror',e=>failures.push(`${width}: ${e.message}`));
  await p.goto(base+'/index.html');await p.waitForTimeout(700);
  assert(!(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1)),'home overflow '+width);
  assert(await p.locator('h1').count()===1,'home h1 '+width);
  const cta=await p.locator('.hero-actions .button').last().boundingBox();assert(cta.y+cta.height<=height+1,'hero CTA in viewport '+width);
  if(width<1024){await p.locator('.menu-toggle').click();assert(await p.locator('#site-navigation').isVisible(),'menu opens '+width);assert(await p.evaluate(()=>getComputedStyle(document.body).overflow==='hidden'),'menu scroll lock '+width);await p.keyboard.press('Escape');assert(!await p.locator('#site-navigation').isVisible(),'Escape menu '+width);}
  if(width>=1024){await p.locator('.nav-dropdown summary').first().click();assert(await p.locator('#services-menu a').count()===8,'8 service routes '+width);await p.keyboard.press('Escape');assert(!await p.locator('.nav-dropdown').first().getAttribute('open'),'Escape dropdown '+width);}
  await p.locator('#especialidades [data-next]').click();await p.waitForTimeout(500);assert(await p.locator('#services-track').evaluate(x=>x.scrollLeft)>0,'service carousel '+width);
  await p.locator('#services-track').focus();await p.keyboard.press('Home');await p.keyboard.press('ArrowRight');await p.waitForTimeout(500);assert(await p.locator('#services-track').evaluate(x=>x.scrollLeft)>0,'carousel keyboard '+width);
  await p.locator('.catalog-disclosure>summary').click();await p.locator('#solution-search').fill('acustica');assert(await p.locator('.solution:visible').count()>0,'accent search '+width);await p.locator('#solution-search').fill('zzxxqq');assert(await p.locator('.catalog-empty').isVisible(),'empty search '+width);await p.locator('[data-reset]').click();await p.locator('#solution-category').selectOption('producto');assert(await p.locator('.solution:visible').count()===5,'product filter '+width);await p.locator('.catalog-disclosure>summary').click();
  await p.evaluate(async()=>{document.querySelectorAll('img').forEach(i=>i.loading='eager');await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})));scrollTo({top:0,behavior:"instant"})});
  assert((await p.locator('img').evaluateAll(imgs=>imgs.filter(i=>!i.naturalWidth).length))===0,'home images '+width);
  await p.screenshot({path:path.join(root,`reports/taste/home-${width}.png`)});
  if(width===1440||width===390)await p.screenshot({path:path.join(root,`reports/taste/home-full-${width}.png`),fullPage:true});
  await p.goto(base+'/contact.html');await p.waitForTimeout(800);assert(!(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1)),'contact overflow '+width);
  const frame=p.frameLocator('.contact-form-frame');assert(await frame.locator('input[name=csrf_token]').count()===1,'real PHP CSRF '+width);await frame.locator('button[type=submit]').click();assert(await frame.locator('.field-error').filter({hasText:'Complete'}).count()>0,'form validation '+width);assert(!await frame.locator('#privacy').isChecked(),'privacy unchecked '+width);
  await p.evaluate(()=>{document.activeElement?.blur();scrollTo({top:0,behavior:'instant'});});
  await p.screenshot({path:path.join(root,`reports/taste/contact-${width}.png`),fullPage:true});await p.close();
 }
 const pages=Object.keys(JSON.parse(fs.readFileSync(path.join(root,'site-src/data/pages.json'),'utf8')));
 for(const width of [1440,320]){const p=await browser.newPage({viewport:{width,height:900}});p.on('pageerror',e=>failures.push(e.message));for(const route of pages){await p.goto(base+'/'+route,{waitUntil:'domcontentloaded'});assert(!(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1)),route+' overflow '+width);assert(await p.locator('h1').count()===1,route+' h1 '+width);}await p.close();}
 const g=await browser.newPage();await g.goto(base+'/cabinas.html');await g.locator('a[data-fancybox]').first().click({force:true});assert(await g.locator('.photo-dialog').isVisible(),'gallery modal opens');await g.keyboard.press('Escape');assert(!await g.locator('.photo-dialog').isVisible(),'gallery Escape');await g.goto(base+'/historia.html');await g.locator('.native-carousel').first().locator('[data-slide=next]').click();assert(await g.locator('.native-carousel').first().locator('.item').nth(1).getAttribute('aria-hidden')==='false','history carousel');await g.close();
 const nojs=await browser.newPage({javaScriptEnabled:false,viewport:{width:390,height:844}});await nojs.goto(base+'/');assert(await nojs.locator('.site-navigation').isVisible(),'no JS navigation');assert(await nojs.locator('.service-card').count()===8,'no JS services');await nojs.close();
 const dark=await browser.newPage({colorScheme:'dark',reducedMotion:'reduce',viewport:{width:390,height:844}});await dark.goto(base+'/');assert(!await dark.locator('.brand-intro').isVisible(),'reduced motion intro');await dark.screenshot({path:path.join(root,'reports/taste/dark.png'),fullPage:true});await dark.close();
 await browser.close();fs.writeFileSync(path.join(root,'reports/taste/verification.json'),JSON.stringify({checks:checks.length,failures},null,2));console.log(JSON.stringify({checks:checks.length,failures},null,2));if(failures.length)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});
