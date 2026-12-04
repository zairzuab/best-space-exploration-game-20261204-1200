// Keyboard thrust, visible drift and a small trail history. Solar sailing spends no jump fuel.
import { clamp } from './config.js';
export function moveShip(s,keys,dt,pointer) {
 const p=s.ship,surface=s.screen==='planet';
 let dx=(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0);
 let dy=(keys.has('KeyS')||keys.has('ArrowDown')?1:0)-(keys.has('KeyW')||keys.has('ArrowUp')?1:0);
 if(pointer?.down && !surface) {const d=Math.hypot(pointer.x-p.x,pointer.y-p.y);if(d>15){dx=(pointer.x-p.x)/d;dy=(pointer.y-p.y)/d;}}
 if(surface)dy=0;
 const boost=keys.has('ShiftLeft')?1.6:1;
 p.vx+=dx*170*dt*boost;p.vy+=dy*170*dt*boost;
 const drag=keys.has('Space')?.025:surface?.1:.55;
 p.vx*=Math.pow(drag,dt);p.vy*=Math.pow(drag,dt);
 const limit=210*boost,v=Math.hypot(p.vx,p.vy);if(v>limit){p.vx*=limit/v;p.vy*=limit/v;}
 p.x=clamp(p.x+p.vx*dt,300,950);p.y=surface?535:clamp(p.y+p.vy*dt,200,575);
 if((p.x===300&&p.vx<0)||(p.x===950&&p.vx>0))p.vx=0;
 if((p.y===200&&p.vy<0)||(p.y===575&&p.vy>0))p.vy=0;
 if(dx||dy){s.moved=true;const target=surface?0:Math.atan2(dy,dx);let d=(target-p.angle+Math.PI*3)%(Math.PI*2)-Math.PI;p.angle+=d*Math.min(1,dt*6);}
 if(v>10){p.trail.unshift({x:p.x,y:p.y});p.trail=p.trail.slice(0,45);}else p.trail.pop();
 p.thrust=dx||dy?1:Math.min(.3,v/150);
}
