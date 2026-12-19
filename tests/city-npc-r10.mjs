import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {loadCityR2,cityPublicNavigation,createCityBackground,advanceCityBackgroundRoutines,stepCityBackground,exportCityBackground} from "../engine/city-runtime.js";
import {registerMfs} from "../engine/mfs/core.js?v=0.3.29";
import {cityRoutineIndex} from "../engine/city-npc-routine.js?v=1.2.0";
import {meetNeighbors,socialView} from "../engine/city-social.js?v=1.4.0";
import {exchangeRumors,restoreRumors,heardNews,RUMOR_RULES} from "../engine/city-rumors.js?v=1.0.0";
import {askResident} from "../engine/city-dialogue.js?v=1.3.0";
import {greetResident} from "../engine/city-player.js?v=1.0.0";
import {serializeGame,loadGame} from "../save/storage.js";
const city=await loadCityR2("maps/",async p=>({ok:true,json:async()=>JSON.parse(await readFile(new URL("../"+p,import.meta.url),"utf8"))}));
registerMfs(city);
const g=cityPublicNavigation(city),stations=cityRoutineIndex(g).stations;
const at=a=>a.y*g.scene.width+a.x,point=k=>({x:k%g.scene.width,y:Math.floor(k/g.scene.width)});
const open=k=>g.neighbors(k).length>=3&&!stations.some(st=>st.cell===k);
const cell=g.pool.find(k=>open(k)&&g.neighbors(k).some(open)),next=g.neighbors(cell).find(open);
const group=createCityBackground(city,5),[a,b,c,d,e]=group;
for(const [i,n] of [a,b].entries()){Object.assign(n,point([cell,next][i]));Object.assign(n.vitals,{satiety:100,hydration:100,rest:100});}
const well=stations.find(s=>s.kind==="drink"),clock={day:1,hour:11,minute:0};
a.lastStop={stationId:well.id,kind:"drink",minute:650};
assert.ok(meetNeighbors(g,group,clock,0,n=>n===a||n===b));
advanceCityBackgroundRoutines(city,group,2,{...clock,minute:2});assert.equal(b.rumors.length,0);
advanceCityBackgroundRoutines(city,group,1,{...clock,minute:3});
assert.deepEqual(b.rumors,[{kind:"drink",minute:650,heard:663,route:[a.id],confidence:80}]);
assert.equal(b.lastStop,null);assert.equal(b.playerMemory,null);
exchangeRumors(b,c,670);exchangeRumors(c,d,680);exchangeRumors(d,e,690);
assert.deepEqual(d.rumors[0].route,[a.id,b.id,c.id]);assert.equal(d.rumors[0].confidence,40);assert.equal(e.rumors.length,0);
exchangeRumors(d,a,691);assert.equal(a.rumors.length,0);
exchangeRumors(a,b,692);assert.equal(b.rumors.length,1);assert.equal(b.rumors[0].heard,663);
const ids=new Set(group.map(n=>n.id));
for(const bad of [{route:[a.id,a.id]},{route:[b.id]},{heard:649},{confidence:99},{kind:"invented"}]){
 assert.deepEqual(restoreRumors([{...b.rumors[0],...bad}],b.id,ids,700),[]);
}
assert.deepEqual(restoreRumors(b.rumors,b.id,ids,650+RUMOR_RULES.lifetime+1),[]);
assert.match(heardNews(d,group,700,false).message,/Podobno/);
assert.ok(!heardNews(d,group,700,false).message.includes(a.name));
assert.equal(heardNews(d,group,700,true).originId,a.id);
const snap=exportCityBackground(city,group),payload=serializeGame({player:{...city.spawn},clock:{...clock,minute:40},camera:{...city.spawn,zoom:1},inventory:[],objects:{},cityBackgroundState:snap});
const restored=createCityBackground(city,5,loadGame(JSON.stringify(payload)).cityBackgroundState,null,payload.state.clock);
assert.deepEqual(exportCityBackground(city,restored),snap);
const listener=restored[1],p={map:listener.map,floor:0,vitals:{hp:30},...point(g.neighbors(at(listener))[0])};
const state={player:p,clock:{...clock,minute:40}};
assert.ok(greetResident(state,listener).ok);
assert.match(askResident(state,listener,restored,"rumors").message,/studni/);
assert.ok(!askResident(state,listener,restored,"news").message.includes("studni"));
listener.playerMemory.trust=10;assert.equal(askResident(state,listener,restored,"rumors").sourceId,a.id);
// Hungry residents can still ask for help if no actual source can meet that need.
const pair=createCityBackground(city,2);
for(const [i,n] of pair.entries()){Object.assign(n,point([cell,next][i]));Object.assign(n.vitals,{satiety:0,hydration:100,rest:100});}
assert.ok(meetNeighbors(g,pair,clock,0,()=>true));
assert.equal(pair[0].talk.request,"satiety");assert.match(socialView(pair[0],pair),/Prośba o pomoc/);
const before=structuredClone(pair.map(n=>n.vitals));
advanceCityBackgroundRoutines(city,pair,1,{...clock,minute:1});
assert.deepEqual(pair.map(n=>n.vitals),before);
assert.equal(pair[0].contacts[0].liking,0);
assert.equal(pair[0].contacts[0].trust,0);
console.log("R10 PASS: completed meetings, bounded propagation, decreasing confidence, validation, privacy, save, requests");
