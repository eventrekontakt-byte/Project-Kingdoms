import assert from "node:assert/strict";
import {roster} from "../engine/brzezina-residents.js";
import {villageState,choices} from "../engine/brzezina-life.js";
import {residentWelcome,residentWork,residentWorkDifficulty,residentAbout,residentActivity,residentLocal,residentNeeds,residentTradeIntro,villageQuestBrief,questResponse} from "../engine/resident-dialogue.js";

const clock={day:1,hour:8,minute:0};
const unique=new Set();
for(const [index,row] of roster.entries()){
 const n={...row,index,important:!!row.anchor};
 const welcome=residentWelcome(n,clock,{village:true});
 assert.match(welcome,/witaj|dzień dobry|dobrze cię widzieć/i,n.id);
 assert.ok(welcome.length>40,n.id);
 assert.ok(!unique.has(welcome),n.id);unique.add(welcome);
 for(const fn of [residentWork,residentWorkDifficulty,residentAbout])assert.ok(fn(n,true).length>65,n.id);
 assert.notEqual(residentWelcome(n,clock,{village:true,known:true}),welcome);
 if(row.shop)assert.ok(residentTradeIntro(n,true).length>70);
}
assert.equal(unique.size,25);
let tested=0;
for(let stage=0;stage<=5;stage++)for(let fish=0;fish<=2;fish++)for(let letter=0;letter<=3;letter++){
 const q=villageState({stage,fish,letter,ending:"peace"});
 for(const n of roster.filter(n=>n.anchor)){
  const {line,actions}=choices({...n,important:true},q),brief=villageQuestBrief(n,q,line);
  assert.ok(brief.text.length>50,n.id);assert.ok(brief.question.length&&brief.detail.length>45,n.id);
  if(actions.some(([id])=>id==="peace"))assert.ok(fish===2&&letter===3);
  assert.ok(!/\bundefined\b/.test(brief.text+brief.detail));
  tested++;
 }
}
const lena=roster.find(n=>n.id==="scout"),wera=roster.find(n=>n.id==="inn");
assert.match(villageQuestBrief(lena,villageState()).text,/Kupcy wrócili/);
assert.match(villageQuestBrief(lena,villageState({stage:5,ending:"peace"})).text,/bez dalszego przelewu/);
assert.match(villageQuestBrief(wera,villageState({fish:1})).text,/Wędkę już masz/);
assert.match(villageQuestBrief(wera,villageState({fish:2})).text,/dostała porządny posiłek/);
assert.match(residentLocal(wera,villageState({stage:4,fish:2,letter:3})),/Trakt znów jest przejezdny/);
assert.match(residentLocal(wera,villageState()),/wschodniego traktu/);
for(const [id,self] of [["scout",/Lena zbiera/],["inn",/Wera próbuje|Wera nakarmiła/],["smith",/Jaromir ma wątpliwości/],["elder",/Sołtys wie już/]]){
 const n=roster.find(a=>a.id===id);
 for(const stage of [0,2,4])assert.doesNotMatch(residentLocal(n,villageState({stage,fish:2,letter:0})),self,id);
}
assert.match(questResponse("start","Lena podaje ci nazwisko sołtysa.",lena),/Sołtys nazywa się Dobromir/);
assert.doesNotMatch(questResponse("start","Lena podaje ci nazwisko sołtysa.",lena),/Lena podaje/);
assert.match(residentActivity({phase:"errand",errandKind:"delivery",errandLabel:"Tartak"}),/Tartak/);
assert.match(residentNeeds({vitals:{hydration:20,satiety:90,rest:90}}),/wody/);
assert.match(questResponse("fish","Potrzebujesz surowej ryby.",wera),/surową rybę/);
assert.doesNotMatch(questResponse("fish","Potrzebujesz surowej ryby.",wera),/Wspaniale/);
assert.match(questResponse("fish","Wera odkłada porcję dla warty.",wera),/Wspaniale/);
const generic={id:"merchant",name:"Marta",role:"Kupiec",dialogueProfile:{welcome:"Witaj w przystani.",work:"Prowadzę skład.",about:"Lubię morze.",difficulty:"Pogoda.",local:"Dziś przypłynął statek."}};
assert.match(residentWelcome(generic,clock),/Witaj w przystani/);
assert.equal(residentWork(generic),"Prowadzę skład.");
assert.equal(residentWorkDifficulty(generic),"Pogoda.");
assert.equal(residentLocal(generic,null),"Dziś przypłynął statek.");
console.log("PASS 25 individual profiles, "+tested+" quest-state combinations, memory, local news, trade, need and result branches");
