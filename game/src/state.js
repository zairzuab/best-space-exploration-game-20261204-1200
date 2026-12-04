// Expedition state and bounded resource accounting, independent of rendering.
import { VERSION } from './config.js';
export function createExpedition(seed=1) {
 return {version:VERSION,seed,screen:'title',location:0,selected:1,routeMode:'balanced',resources:{fuel:85,energy:100,minerals:18,crystals:2,data:0,artifacts:0},upgrades:{scanner:1,engines:1,storage:1,hull:1},hull:100,visited:{0:true},scanned:{},researched:{},collected:{},claimed:{},journal:[],log:[],time:0,score:0,tutorial:0,moved:false,finished:false,site:0,ship:{x:460,y:440,vx:0,vy:0,angle:-.35,trail:[]},activity:null,transition:null,banner:null,settings:{volume:.35,mute:false,reduced:false}};
}
export function capacity(s,key) {
 if(key==='fuel') return 100+(s.upgrades.storage-1)*40;
 if(key==='energy') return 100;
 if(key==='minerals') return 120+(s.upgrades.storage-1)*60;
 return 9999;
}
export function reward(s,values) {
 for(const [key,value] of Object.entries(values)) s.resources[key]=Math.max(0,Math.min(capacity(s,key),s.resources[key]+value));
}
export function addLog(s,title,body,kind='discovery') {
 const entry={title,body,kind,day:s.time,location:s.location};
 s.log.unshift(entry); s.log=s.log.slice(0,12);
 s.journal.unshift(entry); s.journal=s.journal.slice(0,120);
}
export function advanceTime(s,hours) {
 s.time+=hours;
 return Math.floor(s.time/24);
}
export function announce(s,title,subtitle='') { s.banner={title,subtitle,life:5}; }
