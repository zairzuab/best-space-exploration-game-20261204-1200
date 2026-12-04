// Browser captures and geometry audit. Uses the already installed Chromium and Playwright.
const {chromium}=require('/home/hatch/node_modules/playwright');
const fs=require('node:fs');
const path=require('node:path');
const executablePath='/home/hatch/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell';
(async()=>{
 const browser=await chromium.launch({executablePath,args:['--no-sandbox']});
 const context=await browser.newContext({viewport:{width:1280,height:800},deviceScaleFactor:1});
 const page=await context.newPage(),errors=[],requests=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 page.on('request',r=>requests.push(r.url()));
 const scenes=JSON.parse(fs.readFileSync(path.join(__dirname,'../shots.json'),'utf8')),reports=[];
 for(const shot of scenes){
  await page.goto('http://localhost:8080/'+shot.query);await page.waitForFunction(()=>window.__shotReady);await page.waitForTimeout(150);
  await page.mouse.move(1279,799);
  await page.screenshot({path:path.join(__dirname,'../screenshots',shot.name),type:'jpeg',quality:82});
  const geometry=await page.evaluate(()=>{
   const selectors=['.target-panel','.surface-sites','.bottom-nav','.discovery-log','.mission-peek','.telemetry','.wide-panel','.upgrade-mini','.journal-feature','.map-info','.flight-hint','.scan-status'];
   return selectors.flatMap(selector=>[...document.querySelectorAll(selector)].map(e=>{const r=e.getBoundingClientRect();return {selector,x:r.x,y:r.y,width:r.width,height:r.height,bottom:r.bottom,overflow:e.scrollWidth>e.clientWidth+2};}));
  });
  const gameErrors=await page.evaluate(()=>window.__gameErrors);reports.push({name:shot.name,geometry,gameErrors});
 }
 await page.goto('http://localhost:8080/?shot=title&seed=17');await page.waitForFunction(()=>window.__shotReady);await page.screenshot({path:path.join(__dirname,'title-preview.jpg'),type:'jpeg',quality:82});
 fs.writeFileSync(path.join(__dirname,'capture-report.json'),JSON.stringify({errors,externalRequests:requests.filter(u=>!u.startsWith('http://localhost:8080/')&&!u.startsWith('data:')),reports},null,2));
 console.log(JSON.stringify({errors,externalRequests:requests.filter(u=>!u.startsWith('http://localhost:8080/')&&!u.startsWith('data:')),reports},null,2));
 await browser.close();
})().catch(e=>{console.error(e);process.exitCode=1;});
