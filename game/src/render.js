// Drawing only: flight, planetary expeditions and the navigable galaxy atlas share real state.
import { WORLDS, isUnlocked, routeCost } from './galaxy.js';
import { makeStarfield, drawPlanet, drawShip, seededRandom } from './procedural-art.js';
export function createRenderer(canvas,seed) {
 const c=canvas.getContext('2d'),stars=makeStarfield(seed);
 function text(value,x,y,size=11,color='#9bb0c7',align='left',font='Consolas, monospace') {
  c.font=`${size}px ${font}`;c.fillStyle=color;c.textAlign=align;c.fillText(value,x,y);
 }
 function line(x1,y1,x2,y2,color='#8fc5da30',dash=[]) {
  c.strokeStyle=color;c.lineWidth=1;c.setLineDash(dash);c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();c.setLineDash([]);
 }
 function circle(x,y,r,color,width=1) {c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.stroke();}
 function flight(s,t) {
  const world=WORLDS[s.location];
  c.save();c.translate(728,365);c.rotate(-.23);c.strokeStyle='#86acc126';c.lineWidth=1;c.beginPath();c.ellipse(0,0,255,132,0,0,Math.PI*2);c.stroke();
  c.strokeStyle='#b2d2df11';c.beginPath();c.ellipse(0,0,290,165,0,0,Math.PI*2);c.stroke();c.restore();
  drawPlanet(c,world,735,357,world.kind==='station'?115:153,seed);
  const distant=world.id===2?WORLDS[3]:WORLDS[2];
  drawPlanet(c,distant,407,226,36,seed);
  text(distant.name.toUpperCase(),407,283,10,'#a1b8d2','center');text('PLOT IN GALAXY MAP',407,298,7,'#546b8b','center');
  drawPlanet(c,WORLDS[3],891,536,27,seed);text('SEREPH',934,533,9,'#a1b8d2');text('AMBER EXPANSE',934,547,7,'#637a94');
  line(780,505,811,526);line(811,526,855,526);text('0'+world.id+' / '+world.name.toUpperCase(),725,552,12,'#b1dfdf','center');
  const p=s.ship;
  line(p.x+40,p.y-4,600,380,'#7de5df55',[3,7]);
  circle(600,380,5,'#7de5df88');
  for(let i=p.trail.length-1;i>0;i--){const a=p.trail[i],b=p.trail[i-1];c.strokeStyle=`rgba(106,220,240,${(1-i/45)*.28})`;c.lineWidth=(1-i/45)*3;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke();}
  drawShip(c,p.x,p.y,p.angle,1.1,p.thrust??.5);
  text('KESTREL / EXPLORER CLASS',p.x-10,p.y+56,8,'#9cb5ca','center');
  if(s.activity) {
   const progress=s.activity.progress/s.activity.duration,r=164+progress*95;
   circle(735,357,r,'#7be5e960',1.2);circle(735,357,164,'#7be5e940');
   c.save();c.translate(735,357);c.rotate(progress*Math.PI*2);
   const g=c.createLinearGradient(0,0,220,0);g.addColorStop(0,'#90f7f500');g.addColorStop(1,'#90f7f540');c.fillStyle=g;c.beginPath();c.moveTo(0,0);c.arc(0,0,210,-.3,0);c.closePath();c.fill();c.restore();
  }
  // Small debris drifts through an actual flight corridor.
  for(let i=0;i<18;i++){const x=325+(i*71.7)%630,y=340+(i*93)%225;c.fillStyle=i%3?'#47556a':'#7d8190';c.beginPath();c.ellipse(x+Math.sin(t*.1+i)*3,y,2+i%3,1+i%2,i,0,7);c.fill();}
 }
 function surface(s,t) {
  const w=WORLDS[s.location],r=seededRandom(seed+s.location*91);
  const sky=c.createLinearGradient(0,120,0,610);sky.addColorStop(0,w.dark+'00');sky.addColorStop(.7,w.dark+'99');sky.addColorStop(1,w.color+'44');c.fillStyle=sky;c.fillRect(270,100,715,520);
  drawPlanet(c,WORLDS[s.location===2?1:2],793,228,53,seed);
  // Layered silhouettes remain visibly different on each of the six environments.
  for(let layer=0;layer<4;layer++) {
   c.fillStyle=['#1a28494a',w.dark+'ad','#101e31','#0b1323'][layer];
   c.beginPath();c.moveTo(265,620);
   for(let x=265;x<=990;x+=14) {
    let y=408+layer*42+Math.sin(x*.013+layer)*20+Math.sin(x*.043+layer)*8;
    if(w.kind==='volcanic')y-=Math.max(0,1-Math.abs(x-650)/145)*(95-layer*10);
    if(w.kind==='frozen')y-=r()*43;
    if(w.kind==='desert')y+=Math.sin(x*.008+layer*2)*30;
    c.lineTo(x,y);
   }c.lineTo(990,620);c.closePath();c.fill();
  }
  if(w.kind==='ocean') {
   c.fillStyle='#124254';c.fillRect(272,480,706,84);
   for(let i=0;i<36;i++){c.strokeStyle=`rgba(121,219,216,${.08+r()*.2})`;const x=290+r()*670,y=485+r()*72;line(x,y,x+15+r()*70,y,c.strokeStyle);}
   c.fillStyle='#0c1e30';c.beginPath();c.moveTo(270,545);c.quadraticCurveTo(600,509,980,547);c.lineTo(980,580);c.lineTo(270,580);c.fill();
  }
  for(let i=0;i<34;i++) {
   const x=285+r()*680,y=510+r()*45,h=5+r()*18;
   c.fillStyle=i%4===0?w.color+'99':'#26384d';
   c.beginPath();c.moveTo(x,y);c.lineTo(x+4,y-h);c.lineTo(x+9,y-3);c.closePath();c.fill();
   if(w.kind==='toxic'){c.fillStyle='#aaca9b22';c.beginPath();c.ellipse(x,y-h,16,5,0,0,7);c.fill();}
  }
  // The submerged choir / seed vault / ancient spire is a place, not an abstract card.
  c.save();c.translate(620,513);c.fillStyle='#111b2c';c.strokeStyle=w.color+'66';
  for(let i=0;i<5;i++){const h=60+Math.sin(i*2)*24;c.fillRect(-46+i*21,-h,10,h);c.strokeRect(-46+i*21,-h,10,h);c.fillStyle=w.color+'55';c.fillRect(-43+i*21,-h+12,3,h-20);c.fillStyle='#111b2c';}
  c.strokeStyle=w.color+'aa';c.beginPath();c.ellipse(0,-88,55,13,-.15,0,7);c.stroke();c.restore();
  for(let i=0;i<3;i++){
   const x=[380,620,850][i],selected=s.site===i,got=s.collected[s.location+':'+i];
   c.strokeStyle=got?'#8a9daf44':w.color+'aa';c.setLineDash([3,5]);c.beginPath();c.moveTo(x,525);c.lineTo(x,371+i*17);c.stroke();c.setLineDash([]);
   circle(x,371+i*17,selected?12:7,w.color+(selected?'cc':'66'));text(got?'✓':'0'+(i+1),x,375+i*17,8,w.color,'center');
   if(selected){circle(x,530,32,w.color+'44');text('SAMPLE BEACON',x,349+i*17,8,w.color,'center');}
  }
  const p=s.ship;drawShip(c,p.x,535,0,.76,p.thrust??.4);
  line(p.x-23,549,p.x-29,558,'#8facbe');line(p.x+12,549,p.x+18,558,'#8facbe');
  text('KESTREL / SURFACE SKIMMER',p.x,574,8,'#a7c6cb','center');
  if(s.activity)circle([380,620,850][s.site],510,35+s.activity.progress*17,w.color+'88');
  for(let i=0;i<32;i++){const x=285+(i*87+t*5)%680,y=340+(i*41)%200;c.fillStyle=w.color+'66';c.fillRect(x,y,1,1);}
 }
 function map(s,t) {
  c.fillStyle='#060c18aa';c.fillRect(0,93,1280,624);
  // Sector outlines and concentric distance rings hint at the reach beyond the familiar.
  c.strokeStyle='#9bb8dd10';c.lineWidth=1;
  for(let x=100;x<990;x+=80){line(x,170,x,656,'#9bb8dd0b');}for(let y=176;y<670;y+=80)line(90,y,980,y,'#9bb8dd0b');
  for(let radius=200;radius<900;radius+=180){c.beginPath();c.arc(150,540,radius,-1.5,.2);c.stroke();}
  text('THE FAMILIAR REACH',176,651,9,'#526d87');text('THE ANCIENT VEIL',795,151,9,'#a18eaf');
  const links=[[0,1],[0,2],[1,2],[1,3],[1,4],[2,4],[4,7],[4,6],[3,5],[5,6],[5,8],[6,8],[7,6]];
  for(const [a,b]of links){const p=WORLDS[a],q=WORLDS[b];line(p.x,p.y+100,q.x,q.y+100,isUnlocked(s,a)&&isUnlocked(s,b)?'#7bafc83a':'#9576b322',[3,6]);}
  const from=WORLDS[s.location],dest=WORLDS[s.selected];line(from.x,from.y+100,dest.x,dest.y+100,'#e6c49288',[5,5]);
  for(const w of WORLDS) {
   const open=isUnlocked(s,w.id),x=w.x,y=w.y+100,selected=s.selected===w.id;
   if(selected){circle(x,y,37,'#85ecec88');circle(x,y,43,'#85ecec22');}
   c.globalAlpha=open?1:.38;drawPlanet(c,w,x,y,w.id===8?22:w.id===0?25:21,seed);c.globalAlpha=1;
   text(w.name.toUpperCase(),x,y+47,w.id===8?10:11,open?'#d6e3f0':'#7f7899','center');
   text(w.id===s.location?'YOUR POSITION':!open?'LOCKED / '+(w.tier===4?'3 ARTIFACTS':'RESEARCH GATE'):s.scanned[w.id]?'SURVEYED ✓':routeCost(s,w.id).fuel+' FUEL',x,y+63,8,w.id===s.location?'#8bedde':!open?'#9b84b3':'#8c9eb3','center');
   if(s.visited[w.id]){c.fillStyle='#a5f2d8';c.beginPath();c.arc(x+25,y-21,2,0,7);c.fill();}
  }
  drawShip(c,from.x-44,from.y+90,-.5,.5,.5);
 }
 function title(s,t) {
  drawPlanet(c,WORLDS[1],975,377,234,seed);
  c.save();c.translate(975,377);c.rotate(-.4);c.strokeStyle='#87dce825';c.beginPath();c.ellipse(0,0,315,140,0,0,7);c.stroke();c.restore();
  drawShip(c,804,549,-.5,.9,.6);
  for(let i=0;i<3;i++)circle(975,377,260+i*20,'#83d4e010');
 }
 function jump(s,t) {
  const p=s.transition.progress/s.transition.duration;c.fillStyle=`rgba(8,15,35,${p*.5})`;c.fillRect(0,95,1280,625);
  c.save();c.translate(610,370);
  for(let i=0;i<100;i++){const a=i*2.399,dist=60+(i*37+p*600)%620;c.strokeStyle=i%3?'#83e5ef70':'#a68be76a';c.lineWidth=i%3===0?2:1;c.beginPath();c.moveTo(Math.cos(a)*dist,Math.sin(a)*dist*.7);c.lineTo(Math.cos(a)*(dist+35+p*110),Math.sin(a)*(dist+35+p*110)*.7);c.stroke();}c.restore();
  drawShip(c,610,370,0,1.2,1);text('FOLDING THE DISTANCE',640,520,13,'#c0f4ef','center');
 }
 function draw(s,t=0) {
  c.clearRect(0,0,1280,800);c.drawImage(stars,0,0);
  if(!s.settings.reduced){c.globalAlpha=.035+.025*Math.sin(t*.12);c.fillStyle='#8f6ac9';c.fillRect(300,100,700,550);c.globalAlpha=1;}
  if(s.screen==='title'){title(s,t);return;}
  if(s.screen==='map')map(s,t);else if(s.screen==='planet')surface(s,t);else if(['journal','ship','missions'].includes(s.screen)){drawPlanet(c,WORLDS[s.location],965,354,185,seed);c.fillStyle='#050b19aa';c.fillRect(0,93,1280,624);}else flight(s,t);
  if(s.transition)jump(s,t);
 }
 return {draw};
}
