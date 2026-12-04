// Guarded local saves; lack of storage never blocks play or the title screen.
import { SAVE_KEY, VERSION } from './config.js';
import { createExpedition } from './state.js';
export function saveExpedition(s) {
 try {
  const snapshot={...s,screen:s.screen==='pause'?'explore':s.screen,activity:null,transition:null,banner:null,ship:{...s.ship,trail:[]}};
  localStorage.setItem(SAVE_KEY,JSON.stringify(snapshot)); return true;
 } catch { return false; }
}
export function loadExpedition() {
 try {
  const x=JSON.parse(localStorage.getItem(SAVE_KEY)||'null');
  if(!x || x.version!==VERSION || !Number.isInteger(x.location) || x.location<0 || x.location>8) return null;
  const base=createExpedition(x.seed);
  if(!x.resources || !x.upgrades || Object.keys(base.resources).some(k=>!Number.isFinite(x.resources[k]) || x.resources[k]<0)) return null;
  if(Object.keys(base.upgrades).some(k=>!Number.isInteger(x.upgrades[k]) || x.upgrades[k]<1 || x.upgrades[k]>3)) return null;
  if(!Number.isFinite(x.hull) || !Number.isFinite(x.time) || !Array.isArray(x.journal) || !Array.isArray(x.log)) return null;
  return {...base,...x,screen:'explore',activity:null,transition:null,banner:null,ship:{...base.ship,...x.ship,trail:[]},settings:{...base.settings,...x.settings}};
 } catch { return null; }
}
