// Deterministic procedural artwork: nebulae, illuminated spherical worlds and original ships.
export function seededRandom(seed) {
 let n=(seed>>>0)||1;
 return ()=>{n^=n<<13;n^=n>>>17;n^=n<<5;return (n>>>0)/4294967296;};
}
export function makeStarfield(seed) {
 const canvas=document.createElement('canvas');canvas.width=1280;canvas.height=800;
 const c=canvas.getContext('2d'),r=seededRandom(seed);
 c.fillStyle='#050a16';c.fillRect(0,0,1280,800);
 // Wide translucent clouds are built locally, not loaded images.
 c.globalCompositeOperation='screen';
 for(let i=0;i<75;i++) {
  const x=280+r()*900,y=140+r()*470+Math.sin(x*.008)*100,rad=55+r()*220;
  const g=c.createRadialGradient(x,y,0,x,y,rad);
  const color=i%3===0?'48,102,126':i%3===1?'81,38,123':'36,46,99';
  g.addColorStop(0,`rgba(${color},${.03+r()*.075})`);g.addColorStop(.5,`rgba(${color},.025)`);g.addColorStop(1,`rgba(${color},0)`);
  c.fillStyle=g;c.fillRect(x-rad,y-rad,rad*2,rad*2);
 }
 c.globalCompositeOperation='source-over';
 for(let i=0;i<2200;i++) {
  const x=r()*1280,y=r()*800,bright=r(),size=bright>.985?1.5:bright>.9?.9:.45;
  c.fillStyle=`rgba(${bright>.8?'178,217,244':'147,167,213'},${.13+r()*.67})`;
  c.fillRect(x,y,size,size);
  if(bright>.992) {
   const g=c.createRadialGradient(x,y,0,x,y,14);g.addColorStop(0,'#ceeaff70');g.addColorStop(1,'#6bcaff00');
   c.fillStyle=g;c.fillRect(x-14,y-14,28,28);c.fillStyle='#d8f5ff';c.fillRect(x-5,y,11,.5);c.fillRect(x,y-5,.5,11);
  }
 }
 // Drifting dust lanes, in long narrow wisps rather than a flat gradient.
 c.globalCompositeOperation='screen';
 for(let i=0;i<280;i++) {
  const x=400+r()*620,y=250+Math.sin(x*.006)*100+r()*140;
  c.strokeStyle=`rgba(112,98,177,${r()*.035})`;c.lineWidth=1+r()*12;
  c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+60,y-70,x+120,y-50,x+230,y-170);c.stroke();
 }
 c.globalCompositeOperation='source-over';
 const vignette=c.createRadialGradient(690,390,170,640,400,800);vignette.addColorStop(0,'#050a1600');vignette.addColorStop(1,'#020611e0');
 c.fillStyle=vignette;c.fillRect(0,0,1280,800);return canvas;
}
function field(x,y,z,seed) {
 return Math.sin(x*6.7+Math.sin(z*5.8+seed)*1.4+y*4.6)*.42+Math.sin(y*13.2-z*9.1+Math.sin(x*11.4)*1.8+seed)*.23+Math.sin(x*28+y*22+z*19+seed)*.1+Math.sin(x*63-z*47+y*58)*.045;
}
function rgb(hex) { return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)); }
const textureCache=new Map();
export function planetTexture(world,seed=1) {
 const key=world.id+':'+seed;if(textureCache.has(key))return textureCache.get(key);
 const size=420,canvas=document.createElement('canvas');canvas.width=size;canvas.height=size;
 const c=canvas.getContext('2d'),image=c.createImageData(size,size),base=rgb(world.color),dark=rgb(world.dark);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++) {
  const nx=(x-size/2)/(size/2-3),ny=(y-size/2)/(size/2-3),d=nx*nx+ny*ny;if(d>1)continue;
  const nz=Math.sqrt(1-d),terrain=field(nx,ny,nz,world.id*7+seed*.1),finer=field(nx*3,ny*3,nz*3,seed)*.1;
  let blend=.4+terrain*.6;
  if(world.kind==='ocean')blend=terrain>.18?.24+(terrain-.18)*1.5:.58+terrain*.26;
  if(world.kind==='frozen')blend=.65+terrain*.4+Math.sin(ny*65+nx*12)*.035;
  if(world.kind==='desert')blend=.55+Math.sin(ny*28+terrain*8)*.13+terrain*.18;
  if(world.kind==='volcanic')blend=terrain>.26?.9:.15+terrain*.12;
  if(world.kind==='toxic')blend=.48+Math.sin(terrain*8)*.28;
  if(world.kind==='ancient')blend=.45+terrain*.22+(Math.sin(nx*65)*Math.sin(ny*70)>.8?.3:0);
  const cloud=field(nx*1.5+1,ny*1.5,nz*1.5,seed+19);
  const light=Math.max(.055,-nx*.6-ny*.35+nz*.73);
  const rim=Math.pow(1-nz,3)*.34;
  const i=(y*size+x)*4;
  for(let k=0;k<3;k++) {
   let value=(dark[k]*(1-blend)+base[k]*blend)*(light*.94+.12);
   if(world.kind==='ocean' && cloud>.32)value+=(cloud-.32)*130*light;
   if(world.kind==='volcanic' && terrain>.32)value+=([160,55,5][k])*(terrain-.32)*4;
   value+=base[k]*rim+finer*30*light;
   image.data[i+k]=Math.max(0,Math.min(255,value));
  }
  image.data[i+3]=Math.min(255,(1-Math.sqrt(d))*size*100);
 }
 c.putImageData(image,0,0);textureCache.set(key,canvas);return canvas;
}
export function drawPlanet(c,world,x,y,r,seed=1,ring=false) {
 if(world.kind==='station') {drawStation(c,x,y,r);return;}
 if(world.kind==='anomaly' || world.kind==='heart') {drawAnomaly(c,x,y,r,world.color);return;}
 const glow=c.createRadialGradient(x,y,r*.8,x,y,r*1.33);glow.addColorStop(0,world.color+'00');glow.addColorStop(.74,world.color+'18');glow.addColorStop(.85,world.color+'08');glow.addColorStop(1,world.color+'00');
 c.fillStyle=glow;c.fillRect(x-r*1.4,y-r*1.4,r*2.8,r*2.8);
 if(ring || world.kind==='ancient') {
  c.save();c.translate(x,y);c.rotate(-.4);c.scale(1,.28);
  c.strokeStyle=world.color+'25';c.lineWidth=13;c.beginPath();c.arc(0,0,r*1.55,0,Math.PI*2);c.stroke();
  c.strokeStyle=world.color+'70';c.lineWidth=2;c.beginPath();c.arc(0,0,r*1.7,0,Math.PI*2);c.stroke();c.restore();
 }
 c.drawImage(planetTexture(world,seed),x-r,y-r,r*2,r*2);
 c.strokeStyle=world.color+'66';c.lineWidth=1.2;c.beginPath();c.arc(x,y,r*.985,0,Math.PI*2);c.stroke();
 c.strokeStyle=world.color+'16';c.lineWidth=4;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.stroke();
}
export function drawShip(c,x,y,angle=0,scale=1,thrust=.5) {
 c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);
 if(thrust>0) {
  const g=c.createLinearGradient(-100,0,-10,0);g.addColorStop(0,'#62d9ff00');g.addColorStop(.65,'#42c8ff50');g.addColorStop(1,'#e0ffff');
  c.fillStyle=g;c.beginPath();c.moveTo(-22,-7);c.lineTo(-38-65*thrust,0);c.lineTo(-22,7);c.fill();
  c.fillStyle='#adfbff';c.fillRect(-31,-11,16,3);c.fillRect(-31,8,16,3);
 }
 c.shadowColor='#45daff';c.shadowBlur=12;c.fillStyle='#b4c8d9';c.strokeStyle='#effbff';c.lineWidth=1;
 c.beginPath();c.moveTo(38,0);c.lineTo(-2,-12);c.lineTo(-22,-29);c.lineTo(-15,-6);c.lineTo(-30,-3);c.lineTo(-30,3);c.lineTo(-15,6);c.lineTo(-22,29);c.lineTo(-2,12);c.closePath();c.fill();c.stroke();c.shadowBlur=0;
 c.fillStyle='#304766';c.beginPath();c.moveTo(20,0);c.lineTo(-9,-6);c.lineTo(-3,0);c.lineTo(-9,6);c.closePath();c.fill();
 c.fillStyle='#76f2ff';c.beginPath();c.moveTo(21,0);c.lineTo(4,-3);c.lineTo(4,3);c.closePath();c.fill();
 c.strokeStyle='#5fe6e4';c.beginPath();c.moveTo(-17,-23);c.lineTo(-9,-9);c.moveTo(-17,23);c.lineTo(-9,9);c.stroke();
 c.fillStyle='#ffbd79';c.fillRect(-18,-24,3,3);c.fillRect(-18,21,3,3);c.restore();
}
export function drawStation(c,x,y,r) {
 c.save();c.translate(x,y);c.rotate(-.4);c.strokeStyle='#8fa5c8';c.lineWidth=r*.075;
 c.beginPath();c.ellipse(0,0,r,r*.4,0,0,Math.PI*2);c.stroke();
 c.strokeStyle='#64d9df';c.lineWidth=1;c.beginPath();c.ellipse(0,0,r*1.08,r*.44,0,0,Math.PI*2);c.stroke();
 c.fillStyle='#18253e';c.strokeStyle='#9faec5';c.fillRect(-r*.19,-r*.55,r*.38,r*1.1);c.strokeRect(-r*.19,-r*.55,r*.38,r*1.1);
 for(let i=-3;i<=3;i++){c.fillStyle=i%2?'#6ed8e9':'#cda86e';c.fillRect(-r*.13,i*r*.13,r*.26,2);}
 c.restore();
}
export function drawAnomaly(c,x,y,r,color) {
 c.save();c.translate(x,y);c.shadowColor=color;c.shadowBlur=15;
 for(let i=0;i<8;i++) {
  c.strokeStyle=color+(i%2?'44':'88');c.lineWidth=i===0?3:1;c.beginPath();
  for(let j=0;j<=120;j++) {
   const a=j/120*Math.PI*2,rr=r*(.65+.18*Math.sin(a*11+i*.7));
   const px=Math.cos(a+i*.2)*rr,py=Math.sin(a+i*.2)*rr*.65;
   if(j===0)c.moveTo(px,py);else c.lineTo(px,py);
  }c.stroke();
 }
 const g=c.createRadialGradient(0,0,0,0,0,r*.7);g.addColorStop(0,'#fff5e8');g.addColorStop(.08,color);g.addColorStop(.3,color+'44');g.addColorStop(1,color+'00');c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2);c.restore();
}
