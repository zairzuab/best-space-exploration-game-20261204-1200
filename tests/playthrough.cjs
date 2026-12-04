// End-to-end QA: only real DOM clicks, mouse targets and keyboard controls advance the game.
const {chromium}=require('/home/hatch/node_modules/playwright');
const fs=require('node:fs');const path=require('node:path');const assert=require('node:assert/strict');
const executablePath='/home/hatch/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell';
(async()=>{
 const browser=await chromium.launch({executablePath,args:['--no-sandbox']});
 const context=await browser.newContext({viewport:{width:1280,height:800}}),page=await context.newPage();
 const errors=[],external=[],checkpoints=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 page.on('request',r=>{if(!r.url().startsWith('http://localhost:8080/')&&!r.url().startsWith('data:'))external.push(r.url());});
 const state=()=>page.evaluate(()=>window.__voidwalker.state);
 const click=async action=>{await page.locator(`[data-action="${action}"]`).first().click();};
 const ready=async()=>page.waitForFunction(()=>window.__shotReady);
 const idle=async()=>page.waitForFunction(()=>!window.__voidwalker.state.activity&&!window.__voidwalker.state.transition,{},{timeout:12000});
 async function record(name){const s=await state();const x={name,location:s.location,resources:s.resources,upgrades:s.upgrades,researched:Object.keys(s.researched),time:s.time};checkpoints.push(x);console.log(name,JSON.stringify(x));}
 async function claimReady(){await click('screen:missions');for(const id of ['first','samples','voices','range','relics','answer']){const b=page.locator(`[data-action="claim:${id}"]`);if(await b.isEnabled())await b.click();}await click('screen:explore');}
 async function service(){await click('screen:ship');let s=await state();while(s.resources.energy<80){await click('service:recharge');s=await state();}while(s.resources.fuel<65&&s.resources.minerals>=5){await click('service:fuel');s=await state();}if(s.hull<45&&s.resources.minerals>=8)await click('service:repair');await click('screen:explore');}
 const positions={0:[150,540],1:[345,440],2:[290,280],3:[490,620],4:[560,335],5:[720,565],6:[800,320],7:[615,200],8:[910,450]};
 async function travel(id){await service();await click('screen:map');const [x,y]=positions[id];await page.mouse.click(x,y);assert.equal((await state()).selected,id);await click('jump');await idle();assert.equal((await state()).location,id);}
 async function activity(kind){await page.keyboard.press(({scan:'e',collect:'f',research:'r'})[kind]);assert.equal((await state()).activity?.kind,kind,await page.locator('#toast').textContent());await idle();}
 async function reach(x){let s=await state();const key=s.ship.x<x?'d':'a';await page.keyboard.down(key);await page.waitForFunction(target=>Math.abs(window.__voidwalker.state.ship.x-target)<50,x,{timeout:12000});await page.keyboard.up(key);await page.keyboard.down('Space');await page.waitForTimeout(550);await page.keyboard.up('Space');s=await state();assert.ok(Math.abs(s.ship.x-x)<105,'Skimmer reaches sample beacon');}
 await page.goto('http://localhost:8080/?seed=17');await ready();assert.equal((await state()).screen,'title');await click('new');assert.equal((await state()).tutorial,1);await click('tutorial:begin');
 await page.keyboard.down('d');await page.waitForTimeout(450);await page.keyboard.up('d');const moving=await state();assert.ok(moving.ship.vx>20);const x=moving.ship.x;await page.waitForTimeout(300);assert.ok((await state()).ship.x>x,'Ship keeps drifting after thrust release');assert.equal((await state()).tutorial,3);await record('new game, tutorial and drift');
 for(const id of [1,2,3,4,5,6,7,8]){
  await travel(id);await activity('scan');assert.ok((await state()).scanned[id]);
  if(id===1){assert.equal((await state()).tutorial,5);await claimReady();}
  await click('land');assert.equal((await state()).screen,'planet');
  for(let i=0;i<3;i++){if((await state()).resources.energy<15){await click('screen:ship');await click('service:recharge');await click('screen:explore');await click('land');}await click('site:'+i);await reach([380,620,850][i]);await activity('collect');assert.ok((await state()).collected[id+':'+i]);}
  if((await state()).resources.energy<15){await click('screen:ship');await click('service:recharge');await click('screen:explore');}
  await activity('research');assert.ok((await state()).researched[id]);
  if(id===8){assert.equal((await state()).finished,true);await click('orbit');await click('ending:close');}
  else await click('orbit');
  await claimReady();
  if(id===1){
   await click('screen:ship');for(const key of ['scanner','engines','storage'])await click('upgrade:'+key);const s=await state();for(const key of ['scanner','engines','storage'])assert.equal(s.upgrades[key],2);
   await click('save');const before=await state();await page.reload();await ready();assert.equal((await state()).screen,'title');await click('continue');const after=await state();assert.deepEqual(after.resources,before.resources);assert.deepEqual(after.upgrades,before.upgrades);assert.deepEqual(after.collected,before.collected);assert.equal(after.location,1);await record('first mission, scanner/drive/storage upgrades, save/reload/continue');
   await click('screen:pause');const at=await state();await page.waitForTimeout(300);assert.equal((await state()).time,at.time);await click('mute');assert.ok((await state()).settings.mute);await page.locator('#volume').fill('0.6');await click('motion');await click('resume');
  }
  if(id===2){await click('screen:ship');await click('upgrade:hull');assert.equal((await state()).upgrades.hull,2);await click('screen:explore');}
  await record('surveyed '+id);
 }
 const end=await state();assert.equal(Object.keys(end.visited).length,9);assert.equal(Object.keys(end.researched).length,8);assert.equal(Object.keys(end.claimed).length,6);assert.equal(end.finished,true);assert.equal(end.tutorial,7);
 await page.keyboard.press('j');assert.equal((await state()).screen,'journal');assert.ok(await page.locator('.journal-card').count()>20);await click('save');
 await page.screenshot({path:path.join(__dirname,'completed-expedition.jpg'),type:'jpeg',quality:82});
 // The same input path must work when the storage API throws SecurityError.
 const privateContext=await browser.newContext({viewport:{width:1280,height:800}});await privateContext.addInitScript(()=>{Object.defineProperty(window,'localStorage',{get(){throw new DOMException('Storage blocked','SecurityError');}});});
 const privatePage=await privateContext.newPage();privatePage.on('pageerror',e=>errors.push('storage-disabled: '+e.message));await privatePage.goto('http://localhost:8080/');await privatePage.waitForFunction(()=>window.__shotReady);await privatePage.locator('[data-action="new"]').click();await privatePage.locator('[data-action="tutorial:skip"]').click();await privatePage.locator('[data-action="save"]').click();assert.equal(await privatePage.evaluate(()=>window.__voidwalker.state.screen),'explore');assert.match(await privatePage.locator('#toast').textContent(),/unavailable/);
 const pageErrors=await page.evaluate(()=>window.__gameErrors);assert.deepEqual(errors,[]);assert.deepEqual(pageErrors,[]);assert.deepEqual(external,[]);
 const report={passed:true,errors,pageErrors,externalRequests:external,storageUnavailablePlayable:true,finished:true,allNineVisited:true,allEightResearchableDestinationsDecoded:true,allSixMissionsClaimed:true,allFourUpgradeTypesInstalled:true,saveReloadContinue:true,checkpoints};
 fs.writeFileSync(path.join(__dirname,'playthrough-report.json'),JSON.stringify(report,null,2));console.log('PASS',JSON.stringify(report,null,2));await browser.close();
})().catch(e=>{console.error(e);process.exit(1);});
