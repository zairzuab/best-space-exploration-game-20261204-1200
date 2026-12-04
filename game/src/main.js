// Boot, input dispatch and simulation clock. All visible controls enter the same action path.
import { createExpedition, addLog } from './state.js';
import { WORLDS } from './galaxy.js';
import { beginActivity, completeActivity, beginJump, finishJump, upgradeShip, serviceShip } from './activities.js';
import { claimMission } from './missions.js';
import { saveExpedition, loadExpedition } from './save.js';
import { moveShip } from './ship.js';
import { createAudio } from './audio.js';
import { createRenderer } from './render.js';
import { createInterface } from './ui.js';
import { stageScene } from './shots.js';
window.__gameErrors=[];
window.addEventListener('error',e=>window.__gameErrors.push(String(e.message)));
window.addEventListener('unhandledrejection',e=>window.__gameErrors.push(String(e.reason)));
const params=new URLSearchParams(location.search),seed=Number(params.get('seed'))||17,shot=params.get('shot');
let state=shot?stageScene(shot,seed):createExpedition(seed),frozen=!!shot,previousScreen='explore',toastTimer=0,last=0,autoSave=0;
const keys=new Set(),pointer={x:0,y:0,down:false},audio=createAudio();
const canvas=document.getElementById('universe'),root=document.getElementById('interface');
const renderer=createRenderer(canvas,seed),ui=createInterface(root,dispatch,()=>!!loadExpedition());
function notify(message) {
 const el=document.getElementById('toast');el.textContent=message;el.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('visible'),4200);
}
function persist(silent=true) {const ok=saveExpedition(state);if(!silent)notify(ok?'Expedition saved on this browser.':'Storage is unavailable. Your expedition still works for this session.');}
function newGame() {
 const settings=state.settings;state=createExpedition(seed);state.settings=settings;state.screen='explore';state.tutorial=1;
 addLog(state,'The signal found us','An ancient transmission repeats every eleven heartbeats. Its origin lies beyond the charted reach.','story');
 addLog(state,'Wayfarer Anchorage','Kestrel cleared for departure. Choose your first destination in the galaxy map.','navigation');
}
function setScreen(name) {
 if(state.screen==='title'&&name!=='title')return;
 if(state.activity||state.transition){if(name==='pause'){previousScreen=state.screen;state.screen='pause';}else notify('Wait for the current operation to finish.');return;}
 if(name==='pause'){previousScreen=state.screen;state.screen='pause';}
 else {state.screen=name;if(name!=='planet')pointer.down=false;}
}
function dispatch(action) {
 frozen=false;audio.start();let error=null;
 const [type,value]=action.split(':');
 if(type==='new')newGame();
 else if(type==='continue'){const saved=loadExpedition();if(saved){state=saved;state.screen='explore';notify('Welcome back, explorer.');}}
 else if(type==='screen')setScreen(value);
 else if(type==='title'){persist();state.screen='title';}
 else if(type==='resume')state.screen=previousScreen;
 else if(type==='save')persist(false);
 else if(type==='tutorial')state.tutorial=value==='begin'?2:7;
 else if(type==='volume')state.settings.volume=Number(value);
 else if(type==='mute')state.settings.mute=!state.settings.mute;
 else if(type==='motion')state.settings.reduced=!state.settings.reduced;
 else if(type==='scan'||type==='collect'||type==='research') {
  if(!['explore','planet'].includes(state.screen))return;
  error=beginActivity(state,type);if(!error)audio.play('scan');
 } else if(type==='land') {
  if(state.activity||state.transition)error='Wait for the current operation to finish.';
  else if(!state.scanned[state.location])error='Scan this world before landing.';
  else if(state.location===0)error='Dock services are in Ship & systems [U].';
  else {state.screen='planet';state.ship.x=380;state.ship.y=535;state.ship.vx=0;state.ship.vy=0;state.site=0;}
 } else if(type==='orbit'){if(!state.activity){state.screen='explore';state.ship.y=444;state.ship.trail=[];}else error='Complete the surface operation first.';}
 else if(type==='site')state.site=Number(value);
 else if(type==='select')state.selected=Number(value);
 else if(type==='route')state.routeMode=value;
 else if(type==='jump'){error=beginJump(state);if(!error)audio.play('jump');}
 else if(type==='upgrade'){error=upgradeShip(state,value);if(!error)audio.play('reward');}
 else if(type==='service')notify(serviceShip(state,value));
 else if(type==='claim'){if(claimMission(state,value))audio.play('reward');}
 else if(type==='ending'){state.endingSeen=true;state.screen=value==='journal'?'journal':'explore';}
 audio.apply(state.settings);
 if(error){notify(error);audio.play('error');}else audio.play('ui');
 ui.render(state);if(type!=='new'&&type!=='title'&&state.screen!=='title')persist();
}
function resize(){const scale=Math.min(innerWidth/1280,innerHeight/800),el=document.getElementById('stage');el.style.transform=`scale(${scale})`;el.style.left=(innerWidth-1280*scale)/2+'px';el.style.top=(innerHeight-800*scale)/2+'px';}
function canvasPoint(e){const r=canvas.getBoundingClientRect();return {x:(e.clientX-r.left)/r.width*1280,y:(e.clientY-r.top)/r.height*800};}
canvas.addEventListener('pointerdown',e=>{
 const p=canvasPoint(e);frozen=false;audio.start();
 if(state.screen==='map'){
  const world=WORLDS.find(w=>Math.hypot(w.x-p.x,w.y+100-p.y)<45);if(world)dispatch('select:'+world.id);
 }else if(state.screen==='planet'){
  const site=[380,620,850].findIndex((x,i)=>Math.abs(x-p.x)<60&&p.y>330&&p.y<560);if(site>=0)dispatch('site:'+site);
 }else if(state.screen==='explore'){Object.assign(pointer,p,{down:true});}
});
canvas.addEventListener('pointermove',e=>Object.assign(pointer,canvasPoint(e)));
window.addEventListener('pointerup',()=>pointer.down=false);
const shortcuts={KeyG:'screen:map',KeyJ:'screen:journal',KeyU:'screen:ship',KeyM:'screen:missions',Digit1:'screen:explore',KeyE:'scan',KeyF:'collect',KeyR:'research'};
let spaceAt=0;
window.addEventListener('keydown',e=>{
 if(e.target instanceof HTMLInputElement)return;
 const recognized=shortcuts[e.code]||['Space','Escape','Enter','KeyP','KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft'].includes(e.code);
 if(!recognized)return;e.preventDefault();keys.add(e.code);frozen=false;
 if(e.repeat)return;
 if(e.code==='Space')spaceAt=performance.now();
 if(e.code==='Escape'||e.code==='KeyP'){if(state.screen==='pause')dispatch('resume');else if(state.screen!=='title')dispatch('screen:pause');}
 else if(e.code==='Enter'){if(state.screen==='title')dispatch('new');else if(state.screen==='map')dispatch('jump');}
 else if(shortcuts[e.code]&&state.screen!=='title'&&state.screen!=='pause')dispatch(shortcuts[e.code]);
});
window.addEventListener('keyup',e=>{
 keys.delete(e.code);
 if(e.code==='Space'&&performance.now()-spaceAt<250&&state.screen==='explore'&&Math.hypot(state.ship.vx,state.ship.vy)<40)dispatch('land');
});
window.addEventListener('blur',()=>{keys.clear();pointer.down=false;if(!frozen&&!['title','pause'].includes(state.screen)){previousScreen=state.screen;state.screen='pause';persist();ui.render(state);}});
window.addEventListener('resize',resize);
function tutorialProgress() {
 const n=state.tutorial;
 if((n===2&&state.moved)||(n===3&&state.location!==0)||(n===4&&state.scanned[state.location])||(n===5&&Object.keys(state.collected).length)||(n===6&&Object.keys(state.researched).length)){
  state.tutorial++;ui.render(state);if(state.tutorial===7)notify('Flight school complete. Claim your mission rewards, then follow the signal further.');
 }
}
function frame(now) {
 const dt=Math.min(.05,(now-last)/1000||0);last=now;
 if(!frozen&&!['title','pause'].includes(state.screen)) {
  if(state.transition){state.transition.progress+=dt;if(state.transition.progress>=state.transition.duration){finishJump(state);audio.play('discovery');ui.render(state);persist();}}
  else if(state.activity){state.activity.progress+=dt;if(state.activity.progress>=state.activity.duration){completeActivity(state);audio.play('discovery');ui.render(state);persist();}}
  else if(['explore','planet'].includes(state.screen)&&state.tutorial!==1)moveShip(state,keys,dt,pointer);
  if(state.banner){state.banner.life-=dt;if(state.banner.life<=0)state.banner=null;}
  tutorialProgress();autoSave+=dt;if(autoSave>10){autoSave=0;persist();}
 }
 renderer.draw(state,frozen?0:now/1000);ui.update(state);window.__shotReady=true;requestAnimationFrame(frame);
}
resize();ui.render(state);audio.apply(state.settings);requestAnimationFrame(frame);
// Read-only diagnostics for browser QA. Progression is driven by controls, never this snapshot.
window.__voidwalker={get state(){return JSON.parse(JSON.stringify(state));},get frozen(){return frozen;}};
