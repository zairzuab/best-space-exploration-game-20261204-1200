// Original places, environmental stories and a route graph that opens through research.
export const WORLDS = [
 {id:0,name:'Wayfarer Anchorage',kind:'station',type:'INDEPENDENT OUTPOST',color:'#9baec8',dark:'#18243b',x:150,y:440,tier:0,risk:0,resource:'Repair · refuel · regroup',secret:'A signal older than the stars',description:'A patient ring of salvaged hulls at the edge of charted space. The last place with a familiar sky.',finding:'The transmission repeats at intervals of eleven heartbeats. It is not a distress call.',artifact:'The first transmission'},
 {id:1,name:'Veyra',kind:'ocean',type:'PELAGIC WORLD',color:'#71e8e2',dark:'#07375c',x:345,y:340,tier:0,risk:2,resource:'Luminous brine · tide crystals',secret:'The submerged choir',description:'An endless turquoise sea. At low tide, enormous circular structures rise beneath the surface, singing to an absent moon.',finding:'Bioluminescent tides trace a mathematical language. Something below the water is keeping time.',artifact:'Tideglass memory',sites:['Luminous shallows','Submerged choir','Tidal crystal bed']},
 {id:2,name:'Iolith',kind:'frozen',type:'CRYOGENIC WORLD',color:'#a9d9f1',dark:'#34496c',x:290,y:180,tier:0,risk:4,resource:'Prism ice · hydrogen pockets',secret:'A garden under the ice',description:'Blue glaciers cover an abandoned seed vault. The trees inside have no leaves; their branches hold tiny stars.',finding:'The ice preserves a star map from before this galaxy had its present shape.',artifact:'Winter seed',sites:['Prism glacier','Buried seed vault','Hydrogen vent']},
 {id:3,name:'Sereph',kind:'desert',type:'AEOLIAN WORLD',color:'#efbc81',dark:'#75503e',x:490,y:520,tier:0,risk:5,resource:'Silicate blooms · sunstone',secret:'Footprints without a beginning',description:'Amber dunes roll over the roofs of a silent city. Every door faces a star that no longer exists.',finding:'The dunes conceal a migration record. The builders left together, not in flight, but in celebration.',artifact:'Sun-thread compass',sites:['Glass dune','Silent observatory','Sunstone shelf']},
 {id:4,name:'Cindrel',kind:'volcanic',type:'IGNEOUS WORLD',color:'#fa8a64',dark:'#462332',x:560,y:235,tier:1,risk:9,resource:'Ferric ore · ember crystals',secret:'A machine beneath the caldera',description:'Rivers of white-hot stone split a violet crust. Deep in the caldera, an ancient engine still breathes.',finding:'The caldera engine does not make energy. It stores the voices of an entire civilization.',artifact:'Ember cylinder',sites:['Ferric delta','Breathing caldera','Obsidian shelf']},
 {id:5,name:'Morrowveil',kind:'toxic',type:'SPORE WORLD',color:'#afd09b',dark:'#324c4b',x:720,y:465,tier:1,risk:8,resource:'Catalytic spores · violet quartz',secret:'The living library',description:'Silver forests drink a poisonous green mist. Their roots connect into a continent-sized nervous system.',finding:'A forest remembers the hands that planted it. Its spores carry a greeting, not a toxin.',artifact:'Root-script tablet',sites:['Silver grove','Memory mycelium','Quartz fen']},
 {id:6,name:'Orison',kind:'ancient',type:'ARCHIVE WORLD',color:'#b4a4ef',dark:'#39365d',x:800,y:220,tier:3,risk:6,resource:'Archive lattice · ancient artifacts',secret:'The city that listened',description:'A broken ring hangs over an amethyst desert. Millions of empty windows watch the same point in space.',finding:'The builders became a chorus of memories. The signal is an invitation to listen, and to add your own.',artifact:'The listener’s key',sites:['Ringfall basin','Listening spire','Archive lattice']},
 {id:7,name:'The Hushed Fold',kind:'anomaly',type:'GRAVITATIONAL ANOMALY',color:'#d0a4ff',dark:'#4b2a76',x:615,y:100,tier:3,risk:10,resource:'Fold crystals · temporal research',secret:'Eleven seconds that never passed',description:'A bruise in spacetime, folding starlight into a perfect eleven-sided flower. Your instruments hear your future engine wake.',finding:'The Fold is a shortcut, not a wound. Mapping it makes distant routes cheaper.',artifact:'Folded moment',sites:['Event horizon','Temporal echo','Fold crystal cluster']},
 {id:8,name:'The Listening Heart',kind:'heart',type:'SIGNAL ORIGIN',color:'#f6d4a0',dark:'#664371',x:910,y:350,tier:4,risk:5,resource:'The answer to the signal',secret:'You were never alone',description:'Beyond the veil, a small light waits inside an impossible ring. It has been waiting for someone curious enough to come.',finding:'We crossed the dark to leave a light. You crossed it to find us. Now leave a light of your own.',artifact:'A place in the chorus',sites:['Memory ring','Signal chamber','The last light']}
];
export function surveyCount(s) { return Object.keys(s.researched).length; }
export function isUnlocked(s, id) {
 const w=WORLDS[id];
 if(w.tier===0) return true;
 if(w.tier===1) return surveyCount(s)>=1;
 if(w.tier===3) return surveyCount(s)>=3 && s.upgrades.scanner>=2;
 return s.resources.artifacts>=3 && s.upgrades.engines>=2;
}
export function lockReason(s,id) {
 const w=WORLDS[id];
 if(w.tier===1) return 'Research 1 world';
 if(w.tier===3) return 'Research 3 worlds + scanner II';
 return '3 artifacts + drive II';
}
export function routeCost(s,id,mode=s.routeMode) {
 const a=WORLDS[s.location], b=WORLDS[id];
 const distance=Math.hypot(a.x-b.x,a.y-b.y);
 const folded=s.researched[7]?0.75:1;
 const factor=mode==='swift'?1.35:mode==='quiet'?0.82:1;
 return {fuel:Math.ceil((7+distance/23)*Math.pow(.78,s.upgrades.engines-1)*factor*folded),time:Math.ceil((3+distance/85)*(mode==='swift'?.55:mode==='quiet'?1.6:1)),risk:Math.max(0,b.risk-(mode==='quiet'?4:0)-(s.upgrades.hull-1)*2)};
}
