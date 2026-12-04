// Screenshot starts are deterministic replays of the same public game rules; input resumes play.
import { createExpedition, addLog } from './state.js';
import { beginJump, finishJump, beginActivity, completeActivity, serviceShip, upgradeShip } from './activities.js';
import { MISSIONS, claimMission } from './missions.js';
function claimReady(s){for(const m of MISSIONS)claimMission(s,m.id);}
function operate(s,kind) {const error=beginActivity(s,kind);if(error)throw Error('Scene replay: '+error);completeActivity(s);}
function travel(s,id) {
 s.selected=id;
 while(s.resources.fuel<60&&s.resources.minerals>=5)serviceShip(s,'fuel');
 const error=beginJump(s);if(error)throw Error('Scene route: '+error);finishJump(s);
}
export function stageScene(name,seed) {
 const s=createExpedition(seed);if(name==='title')return s;
 s.screen='explore';s.tutorial=7;
 addLog(s,'An impossible transmission','Eleven heartbeats. A pause. Then eleven again. We follow the signal.','story');
 for(const id of (name==='map'?[2,3]:[2,3,4])) {
  travel(s,id);serviceShip(s,'recharge');operate(s,'scan');s.screen='planet';
  for(let i=0;i<3;i++){if(s.resources.energy<20)serviceShip(s,'recharge');s.site=i;s.ship.x=[380,620,850][i];operate(s,'collect');}
  if(s.resources.energy<20)serviceShip(s,'recharge');operate(s,'research');s.screen='explore';claimReady(s);
  if(id===2){upgradeShip(s,'scanner');upgradeShip(s,'engines');}
 }
 claimReady(s);travel(s,1);serviceShip(s,'recharge');
 s.ship={x:466,y:444,vx:45,vy:-12,angle:-.32,thrust:.7,trail:Array.from({length:42},(_,i)=>({x:466-i*3.3,y:444+i*.86}))};
 s.banner=null;
 if(name==='explore'){beginActivity(s,'scan');s.activity.progress=s.activity.duration*.62;}
 else {
  operate(s,'scan');s.banner=null;
  if(name==='planet'){s.screen='planet';s.site=1;s.ship={...s.ship,x:493,y:535,vx:30,vy:0,angle:0};}
  else if(name==='map'){s.screen='map';s.selected=4;}
  else if(name==='journal'){s.screen='planet';s.site=1;s.ship.x=620;operate(s,'collect');operate(s,'research');s.screen='journal';s.banner=null;}
 }
 return s;
}
