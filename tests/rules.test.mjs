// Unit tests for costly decisions, progression gates and recovery. No browser dependencies.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createExpedition, capacity } from '../game/src/state.js';
import { isUnlocked, routeCost } from '../game/src/galaxy.js';
import { beginActivity, completeActivity, beginJump, finishJump, upgradeShip, serviceShip } from '../game/src/activities.js';
import { claimMission } from '../game/src/missions.js';
import { stageScene } from '../game/src/shots.js';

test('Quiet and swift routes trade fuel for time',()=>{
 const s=createExpedition();s.selected=3;
 const quiet=routeCost(s,3,'quiet'),swift=routeCost(s,3,'swift');
 assert.ok(quiet.fuel<swift.fuel);assert.ok(quiet.time>swift.time);assert.ok(quiet.risk<swift.risk);
});
test('Research and scanner tier gate the ancient veil',()=>{
 const s=createExpedition();assert.equal(isUnlocked(s,4),false);s.researched[1]=true;assert.equal(isUnlocked(s,4),true);
 s.researched[2]=true;s.researched[3]=true;assert.equal(isUnlocked(s,6),false);s.upgrades.scanner=2;assert.equal(isUnlocked(s,6),true);
 assert.equal(isUnlocked(s,8),false);s.resources.artifacts=3;s.upgrades.engines=2;assert.equal(isUnlocked(s,8),true);
});
test('Locked, unfueled and unsafe jumps never spend resources',()=>{
 const s=createExpedition();s.selected=6;const before={...s.resources};assert.ok(beginJump(s));assert.deepEqual(s.resources,before);
 s.selected=1;s.resources.fuel=0;assert.ok(beginJump(s));assert.equal(s.transition,null);
 s.resources.fuel=100;s.hull=1;assert.match(beginJump(s),/Hull/);assert.equal(s.resources.fuel,100);
});
test('A completed jump charges fuel, time and hazard exactly once',()=>{
 const s=createExpedition();s.selected=2;const cost=routeCost(s,2),fuel=s.resources.fuel;
 assert.equal(beginJump(s),null);assert.equal(s.resources.fuel,fuel-cost.fuel);finishJump(s);finishJump(s);
 assert.equal(s.location,2);assert.equal(s.time,cost.time);assert.ok(s.visited[2]);
});
test('Scanning answers once and cannot farm discoveries',()=>{
 const s=createExpedition();s.location=1;s.screen='explore';assert.equal(beginActivity(s,'scan'),null);assert.equal(s.resources.energy,88);
 completeActivity(s);assert.ok(s.scanned[1]);assert.equal(s.resources.data,12);assert.equal(s.journal.length,1);
 assert.match(beginActivity(s,'scan'),/complete/);assert.equal(s.resources.data,12);
});
test('Surface collection requires a scanned world and physical proximity',()=>{
 const s=createExpedition();s.location=1;s.screen='planet';assert.ok(beginActivity(s,'collect'));s.scanned[1]=true;s.ship.x=900;
 assert.match(beginActivity(s,'collect'),/closer/);s.ship.x=380;assert.equal(beginActivity(s,'collect'),null);completeActivity(s);
 assert.ok(s.collected['1:0']);const minerals=s.resources.minerals;assert.ok(beginActivity(s,'collect'));assert.equal(s.resources.minerals,minerals);
});
test('Research consumes data, recovers an artifact and unlocks new worlds',()=>{
 const s=createExpedition();s.location=1;s.scanned[1]=true;assert.match(beginActivity(s,'research'),/needs/);s.resources.data=12;
 assert.equal(beginActivity(s,'research'),null);completeActivity(s);assert.equal(s.resources.data,6);assert.equal(s.resources.artifacts,1);assert.ok(isUnlocked(s,4));
});
test('Upgrades charge all three materials and expand the actual hold',()=>{
 const s=createExpedition();assert.ok(upgradeShip(s,'storage'));assert.equal(s.upgrades.storage,1);
 s.resources={...s.resources,minerals:100,crystals:30,data:100};assert.equal(upgradeShip(s,'storage'),null);
 assert.equal(s.upgrades.storage,2);assert.equal(capacity(s,'fuel'),140);assert.equal(capacity(s,'minerals'),180);
});
test('Mission rewards are explicit and cannot be claimed twice',()=>{
 const s=createExpedition();assert.equal(claimMission(s,'first'),false);s.scanned[1]=true;assert.equal(claimMission(s,'first'),true);
 const before={...s.resources};assert.equal(claimMission(s,'first'),false);assert.deepEqual(s.resources,before);
});
test('Rescue and free dock prevent a permanent resource softlock',()=>{
 const s=createExpedition();s.location=6;s.resources={fuel:0,energy:0,minerals:0,crystals:0,data:0,artifacts:3};s.hull=1;
 serviceShip(s,'rescue');assert.equal(s.location,0);assert.ok(s.resources.fuel>0);assert.equal(s.resources.artifacts,3);
 serviceShip(s,'dock');assert.equal(s.resources.fuel,100);assert.equal(s.resources.energy,100);assert.equal(s.hull,100);
});
test('The anomaly changes subsequent routes',()=>{
 const s=createExpedition();const before=routeCost(s,6).fuel;s.researched[7]=true;assert.ok(routeCost(s,6).fuel<before);
});
test('Shot scenes replay deterministically and the map retains locked frontiers',()=>{
 for(const name of ['title','explore','planet','map','journal'])assert.deepEqual(stageScene(name,17),stageScene(name,17));
 const map=stageScene('map',17);assert.equal(isUnlocked(map,6),false);assert.equal(isUnlocked(map,4),true);
});
