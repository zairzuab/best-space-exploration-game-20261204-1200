// Original WebAudio synthesis. Sound starts only after a gesture and is never required.
export function createAudio() {
 let context=null,master=null,ambient=null,settings={volume:.35,mute:false};
 function start() {
  if(!context) {
   try {
    context=new (window.AudioContext||window.webkitAudioContext)();master=context.createGain();master.connect(context.destination);
    ambient=context.createGain();ambient.gain.value=.025;ambient.connect(master);
    for(const frequency of [55,82.41,110.06]){const o=context.createOscillator();o.type='sine';o.frequency.value=frequency;o.connect(ambient);o.start();}
   } catch {return;}
  }
  context.resume().catch(()=>{});apply(settings);
 }
 function apply(value){settings=value;if(master)master.gain.setTargetAtTime(value.mute?0:value.volume,context.currentTime,.1);}
 function tone(frequency,time,length=.12,volume=.12,type='sine') {
  if(!context||!master||settings.mute)return;
  const o=context.createOscillator(),g=context.createGain();o.type=type;o.frequency.setValueAtTime(frequency,time);o.frequency.exponentialRampToValueAtTime(frequency*.8,time+length);
  g.gain.setValueAtTime(.001,time);g.gain.exponentialRampToValueAtTime(volume,time+.015);g.gain.exponentialRampToValueAtTime(.001,time+length);o.connect(g);g.connect(master);o.start(time);o.stop(time+length+.03);
 }
 function play(kind) {
  if(!context)return;const t=context.currentTime;
  if(kind==='discovery'||kind==='reward'){[261.63,392,523.25,784].forEach((f,i)=>tone(f,t+i*.12,.7,.12));}
  else if(kind==='scan'){[180,240,320,420].forEach((f,i)=>tone(f,t+i*.19,.22,.055,'triangle'));}
  else if(kind==='jump'){[75,110,165,220].forEach((f,i)=>tone(f,t+i*.15,.65,.12,'triangle'));}
  else if(kind==='error')tone(120,t,.18,.1,'triangle');else tone(660,t,.08,.06);
 }
 return {start,apply,play};
}
