// All navigation, timed scientific activities, survival systems and upgrade transactions.
import { WORLDS, isUnlocked, lockReason, routeCost } from './galaxy.js';
import { UPGRADES } from './config.js';
import { reward, addLog, advanceTime, announce, capacity } from './state.js';
export function beginActivity(s,kind) {
 if(s.activity || s.transition) return 'Systems are busy.';
 const w=WORLDS[s.location], site=s.site, key=w.id+':'+site;
 if(kind==='scan') {
  if(s.scanned[w.id]) return 'Survey complete. Land to collect samples, or research the signal.';
  if(s.resources.energy<12) return 'Need 12 energy. Recharge in Ship & systems.';
  s.resources.energy-=12; s.activity={kind,progress:0,duration:3.4/s.upgrades.scanner,site};
 } else if(kind==='collect') {
  if(!s.scanned[w.id]) return 'Scan this destination first.';
  if(w.id===0) return 'The anchorage offers free refuel and repairs in Ship & systems.';
  if(s.screen!=='planet') return 'Enter the surface first [Space].';
  if(s.collected[key]) return 'Sample recovered. Select another site on the surface.';
  const sx=[380,620,850][site];
  if(Math.abs(s.ship.x-sx)>105) return 'Move closer to the selected beacon with A / D.';
  if(s.resources.energy<6) return 'Need 6 energy. Recharge in Ship & systems.';
  s.resources.energy-=6; s.activity={kind,progress:0,duration:1.8,site};
 } else if(kind==='research') {
  if(!s.scanned[w.id]) return 'Scan the world before interpreting its echoes.';
  if(s.researched[w.id]) return 'This memory has already been decoded.';
  if(w.id===0) return 'The signal points outward. Open the galaxy map [G].';
  if(s.resources.data<6 || s.resources.energy<10) return 'Research needs 6 data + 10 energy. Scan or collect first.';
  s.resources.data-=6; s.resources.energy-=10; s.activity={kind,progress:0,duration:2.8,site};
 } else return 'Unknown system.';
 return null;
}
export function completeActivity(s) {
 const a=s.activity, w=WORLDS[s.location]; if(!a) return;
 advanceTime(s,a.kind==='research'?4:2);
 if(a.kind==='scan') {
  s.scanned[w.id]=true; reward(s,{data:12,minerals:8}); s.score+=100;
  addLog(s,w.name+' / survey complete',w.finding,'science');
  announce(s,'NEW DISCOVERY',w.secret+' · +12 research');
 } else if(a.kind==='collect') {
  s.collected[w.id+':'+a.site]=true;
  const values=a.site===0?{minerals:26,fuel:12}:a.site===1?{data:8,crystals:3}:{crystals:5,fuel:18,minerals:10};
  reward(s,values); s.score+=60;
  addLog(s,w.sites[a.site],Object.entries(values).map(([k,v])=>'+'+v+' '+k).join(' · '),'resource');
  announce(s,'SAMPLE SECURED',w.sites[a.site]);
 } else {
  s.researched[w.id]=true; reward(s,{artifacts:1,minerals:16,crystals:2}); s.score+=300;
  addLog(s,w.artifact,w.finding,'artifact');
  announce(s,'ANCIENT MEMORY RECOVERED',w.artifact+' · routes recalibrated');
  if(w.id===8) {s.finished=true; addLog(s,'Leave a light',w.finding,'ending'); announce(s,'YOU WERE NEVER ALONE','The signal is a welcome. Your own story joins the chorus.');}
 }
 s.activity=null;
}
export function beginJump(s) {
 if(s.transition || s.activity) return 'Finish the current operation first.';
 if(s.selected===s.location) {s.screen='explore'; return 'Already in orbit. Enter the surface [Space].';}
 if(!isUnlocked(s,s.selected)) return lockReason(s,s.selected)+'.';
 const cost=routeCost(s,s.selected);
 if(s.resources.fuel<cost.fuel) return 'Insufficient fuel. Synthesize fuel or return by rescue in Ship & systems.';
 const storm=Math.floor(s.time/12)%3===2?3:0;
 if(s.hull<=cost.risk+storm) return 'Hull cannot survive this route. Repair the lattice or choose a quiet profile.';
 s.resources.fuel-=cost.fuel;
 s.transition={progress:0,duration:2.2,to:s.selected,cost}; s.screen='explore'; return null;
}
export function finishJump(s) {
 const j=s.transition;if(!j)return;
 const storm=Math.floor(s.time/12)%3===2?3:0;
 s.location=j.to; s.visited[j.to]=true; s.site=0; advanceTime(s,j.cost.time);
 s.hull=Math.max(1,s.hull-j.cost.risk-storm);
 s.ship={x:445,y:450,vx:18,vy:-4,angle:-.3,trail:[]}; s.transition=null;
 addLog(s,'Arrived at '+WORLDS[s.location].name,'Jump used '+j.cost.fuel+' fuel / '+j.cost.time+' hours. Hull exposure: '+(j.cost.risk+storm)+'.','navigation');
 announce(s,'UNEXPLORED HORIZON',WORLDS[s.location].type+' / '+WORLDS[s.location].name);
}
export function upgradeShip(s,key) {
 const u=UPGRADES[key]; if(!u) return 'Unknown upgrade.';
 const level=s.upgrades[key]; if(level>=3) return 'Maximum tier installed.';
 const [m,c,d]=u.costs.map(n=>n*level);
 if(s.resources.minerals<m || s.resources.crystals<c || s.resources.data<d) return 'Need '+m+' minerals, '+c+' crystals and '+d+' research.';
 reward(s,{minerals:-m,crystals:-c,data:-d}); s.upgrades[key]++;
 if(key==='hull')s.hull=100+(s.upgrades.hull-1)*35;
 advanceTime(s,3); addLog(s,u.title+' / tier '+s.upgrades[key],u.detail,'upgrade');
 announce(s,'SHIP UPGRADED',u.title+' · tier '+s.upgrades[key]); return null;
}
export function serviceShip(s,kind) {
 if(s.activity || s.transition) return 'Finish the current operation first.';
 if(kind==='recharge') {reward(s,{energy:35});advanceTime(s,4);return 'Solar recharge: +35 energy / 4 hours.';}
 if(kind==='fuel') {
  if(s.resources.minerals<5) return 'Need 5 minerals. Free refuel at the anchorage, or request rescue.';
  reward(s,{minerals:-5,fuel:25});advanceTime(s,2);return 'Fuel synthesized: +25 fuel / 2 hours.';
 }
 if(kind==='repair') {
  if(s.resources.minerals<8)return 'Need 8 minerals to repair.';
  reward(s,{minerals:-8});s.hull=Math.min(100+(s.upgrades.hull-1)*35,s.hull+40);advanceTime(s,3);return 'Hull repaired: +40 integrity / 3 hours.';
 }
 if(kind==='dock') {
  if(s.location!==0) return 'Dock services are available at Wayfarer Anchorage.';
  s.resources.fuel=capacity(s,'fuel');s.resources.energy=100;s.hull=100+(s.upgrades.hull-1)*35;advanceTime(s,6);return 'Docked: fuel, energy and hull restored / 6 hours.';
 }
 if(kind==='rescue') {
  s.location=0;s.selected=1;reward(s,{data:-5,fuel:40,energy:50});s.hull=Math.max(60,s.hull);advanceTime(s,20);s.screen='explore';
  addLog(s,'A familiar light','Anchorage rescue tug. Lost 20 hours and 5 research; no discoveries lost.','navigation');return 'Rescue complete. You can always continue exploring.';
 }
}
