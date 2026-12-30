import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {loadCityR2,cityPublicNavigation,createCityBackground,exportCityBackground} from "../engine/city-runtime.js";
import {career,role,profession,depots,updateLabor,courier,deliver} from "../engine/city-trade.js?v=1.7.0";
import {serializeGame,loadGame} from "../save/storage.js";
import {greetResident} from "../engine/city-player.js?v=1.1.0";
import {askResident} from "../engine/city-dialogue.js?v=1.9.0";
const city=await loadCityR2("maps/",async p=>({ok:true,json:async()=>JSON.parse(await readFile(p,"utf8"))}));
import {registerMfs} from "../engine/mfs/core.js?v=0.3.29";
registerMfs(city);
const g=cityPublicNavigation(city),points=depots(city,g),crew=createCityBackground(city,24),b=crew[3],a=b.account,m=b.market;
const warehouses=points.filter(p=>p.type==="warehouse");
assert.ok(warehouses.length>=2);
const clock=(day,hour=12)=>({day,hour,minute:0});
const review=(list,day,hour=12)=>updateLabor(list,clock(day,hour),(day-1)*1440+hour*60,points);
const ready=n=>{n.home.nights=1;Object.assign(n.vitals,{rest:100,hydration:100,satiety:100});};
const missed=(n,day)=>Object.assign(n.account.labor,{applied:day-1,closed:day-1,missed:2,permit:false});
const totalPractice=n=>n.account.career.past.reduce((s,x)=>s+x,n.account.practice);
ready(b);missed(b,3);a.jobs=a.practice=6;a.cash=12;
const bakerScore=career(b).score;
const before=m.cash+a.cash;
review([b],3);
assert.equal(role(b),1);assert.equal(b.profession,"Dostawca zboża");assert.equal(a.career.past[3],6);
assert.equal(a.practice,0);assert.equal(career(b).score,10);assert.equal(totalPractice(b),6);
assert.ok(warehouses.some(p=>p.id===a.career.employer));
const source=courier(b,3,12,points);assert.equal(source.id,a.career.employer);
assert.ok(deliver(b,3,12,points,source.cell,m));const parcel=structuredClone(a.parcel);
m.flour=100;
review([b],3,13);assert.deepEqual(a.parcel,parcel);assert.equal(role(b),1);
const target=courier(b,3,13,points);assert.ok(deliver(b,3,13,points,target.cell,m));
assert.equal(m.cash+a.cash,before);assert.equal(a.jobs,7);assert.equal(a.practice,1);assert.equal(totalPractice(b),7);
const neighbor=g.neighbors(b.y*g.scene.width+b.x)[0];
const state={clock:clock(3),player:{map:b.map,floor:0,x:neighbor%g.scene.width,y:Math.floor(neighbor/g.scene.width),vitals:{hp:30}}};
assert.ok(greetResident(state,b).ok);
assert.match(askResident(state,b,crew,"work").message,/Wożę zboże.*Miejsce pracy|Wożę zboże.*miejsce pracy/i);
// Legacy save migrates to the original role; current career retains archived skill.
const snapshot=exportCityBackground(city,crew);
const payload=loadGame(JSON.stringify(serializeGame({player:{...city.spawn,floor:0,vitals:{hp:100}},camera:{zoom:1},clock:clock(3),inventory:[],equipment:{},cityBackgroundState:snapshot})));
const copy=createCityBackground(city,24,payload.cityBackgroundState,null,payload.clock);
assert.deepEqual(exportCityBackground(city,copy),snapshot);
assert.equal(copy[3].employerName,b.employerName);assert.equal(role(copy[3]),1);
const legacy=structuredClone(snapshot);delete legacy.actors[3].account.career;legacy.actors[3].account.practice=6;
const old=createCityBackground(city,24,legacy,null,clock(3))[3];assert.equal(role(old),3);assert.equal(career(old).score,bakerScore);
m.grain=256;missed(b,4);review([b],4);assert.equal(role(b),1,"cooldown");
missed(b,6);review([b],6);assert.equal(role(b),3);assert.equal(a.practice,6);assert.equal(career(b).score,bakerScore);
assert.equal(a.career.past[1],1);assert.equal(totalPractice(b),7);
assert.equal(points.find(p=>p.id===a.career.employer).type,"bakery");
// An untrained courier cannot become a baker even if there is abundant flour.
const n=crew[0];ready(n);missed(n,6);n.account.cash=0;
review([n],6);assert.equal(role(n),0);assert.equal(n.account.practice,0);
// Underfunded market or active job cannot trigger a new occupation.
const poor=crew[9];ready(poor);missed(poor,6);m.cash=0;
review([poor],6);assert.equal(role(poor),3);assert.equal(poor.account.career.reviewed,0);
m.cash=6000;m.grain=0;m.flour=0;
poor.work={phase:"perform"};review([poor],6,13);assert.equal(role(poor),3);delete poor.work;
// A crowded warehouse is replaced by another existing warehouse, not by a fictional employer.
const carriers=[crew[1],crew[7],crew[13]];
for(const c of carriers){ready(c);missed(c,6);c.account.career.employer=warehouses[0].id;}
review(carriers,6);
assert.ok(carriers.some(c=>c.account.career.employer!==warehouses[0].id));
for(const c of carriers){
 assert.equal(role(c),1);
 assert.ok(warehouses.some(p=>p.id===c.account.career.employer));
 assert.equal(profession(c),c.profession);
 assert.equal(courier(c,6,12,points).id,c.account.career.employer);
}
console.log("PASS career decisions, qualification archive, different real employer, cooldown, payroll, migration and dialogue");
