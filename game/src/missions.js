// Original missions are measured from actual discoveries, never staged completion flags.
import { reward, addLog, announce } from './state.js';
export const MISSIONS = [
 {id:'first',name:'A light in the dark',text:'Scan an uncharted world.',goal:1,count:s=>Object.keys(s.scanned).filter(n=>n!=='0').length,reward:{fuel:20,minerals:12},label:'+20 fuel · +12 minerals'},
 {id:'samples',name:'Something worth keeping',text:'Collect three surface samples.',goal:3,count:s=>Object.keys(s.collected).length,reward:{crystals:6,data:12},label:'+6 crystals · +12 research'},
 {id:'voices',name:'A language of tides',text:'Research three alien environments.',goal:3,count:s=>Object.keys(s.researched).length,reward:{minerals:35,fuel:30},label:'+35 minerals · +30 fuel'},
 {id:'range',name:'Beyond the familiar',text:'Install scanner II and drive II.',goal:2,count:s=>(s.upgrades.scanner>=2?1:0)+(s.upgrades.engines>=2?1:0),reward:{data:20,crystals:5},label:'+20 research · +5 crystals'},
 {id:'relics',name:'Echoes of the unknown',text:'Recover three ancient memory artifacts.',goal:3,count:s=>s.resources.artifacts,reward:{fuel:40,energy:40},label:'+40 fuel · +40 energy'},
 {id:'answer',name:'Leave a light',text:'Find the Listening Heart. Answer the signal.',goal:1,count:s=>s.finished?1:0,reward:{minerals:60,crystals:20},label:'A place in the chorus · expedition complete'}
];
export function claimMission(s,id) {
 const m=MISSIONS.find(m=>m.id===id);
 if(!m || s.claimed[id] || m.count(s)<m.goal) return false;
 s.claimed[id]=true; reward(s,m.reward); s.score+=250;
 addLog(s,m.name,'Expedition objective complete. '+m.label,'mission');
 announce(s,'OBJECTIVE COMPLETE',m.name+' / '+m.label); return true;
}
export function nextMission(s) { return MISSIONS.find(m=>!s.claimed[m.id]) || MISSIONS[MISSIONS.length-1]; }
export function achievements(s) {
 return [ ['First contact',Object.keys(s.scanned).length>=1], ['Field scientist',Object.keys(s.researched).length>=3], ['Memory keeper',s.resources.artifacts>=3], ['Far horizon',!!s.visited[6]], ['The answer',s.finished] ];
}
