import {awardCompanionXP} from "../systems/party-progression.js?v=1.0.0";
import {partyNegotiationSupport} from "../systems/party-support.js?v=1.0.0";
import {normalizeContracts} from "../systems/dynamic-contracts.js?v=1.0.0";
import {socialChance,resolveSocialCheck} from "../systems/social-checks.js?v=1.0.0";
import {normalizeToll,finishTollOpponent,tollChoices,attemptToll} from "../systems/toll-resolution.js?v=1.0.0";
import {awardGeneralXP} from "../systems/progression.js?v=1.0.0";
import {marketState,settle} from "./brzezina-market.js?v=1.3.0";
import {startDay,stepDay,whereabouts} from "./brzezina-day.js?v=1.4.0";
import {addItems} from "../systems/inventory.js?v=1.2.0";
import {vitalLimits} from "../systems/vitals.js?v=1.3.4";
export const village="brzezina_001";
import {roster} from "./brzezina-residents.js?v=1.1.0";
const cast=roster.filter(r=>r.anchor).map(r=>[r.id,r.name,r.role,r.anchor.x,r.anchor.y]);
const locals=roster.filter(r=>!r.anchor&&!r.innGuest);
const dirs=[[1,0,"right"],[-1,0,"left"],[0,1,"down"],[0,-1,"up"]];
const dist=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
const valid=(x,max)=>Number.isInteger(x)&&x>=0&&x<=max?x:0;
export function villageState(raw){
 const stage=valid(raw?.stage,5),ending=stage>=4&&raw?.ending==="peace"?"peace":stage>=4?"fight":"";
 const q={market:marketState(raw?.market),stage,ending,fish:valid(raw?.fish,2),letter:valid(raw?.letter,3),fight:null,positions:[],adventurerRecruited:raw?.adventurerRecruited===true};
 Object.assign(q,normalizeToll(q,raw));
 q.contracts=normalizeContracts(raw?.contracts,q.market);
 q.fishRoute=q.fish===2?(raw?.fishRoute==="bread"?"bread":"fish"):"";
 const check=raw?.fishCheck;if(typeof check?.success==="boolean"&&Number.isFinite(check.chance)&&check.chance>=5&&check.chance<=95)q.fishCheck={success:check.success,chance:check.chance};
 const f=raw?.fight;
 if(f&&[2,3].includes(stage)&&f.id===(stage===2?"thug":"chief")&&valid(f.hp,stage===2?18:30)>0)
  q.fight={id:f.id,hp:f.hp,turn:valid(f.turn,999),guard:f.guard===true};
 if(raw?.routines&&typeof raw.routines==="object"){
  q.routines={};
  for(const {id} of roster){
   const t=raw.routines[id];
   if(typeof t?.map==="string"&&t.map.length<40&&Number.isInteger(t.x)&&Number.isInteger(t.y))q.routines[id]={map:t.map,x:t.x,y:t.y};
  }
 }
 if(Array.isArray(raw?.positions))q.positions=raw.positions.slice(0,locals.length).map(k=>valid(k,14399));
 return q;
}
export function populate(bundle,q,p,clock){
 const s=bundle.scenes.get(village),w=s.width,key=a=>a.y*w+a.x,point=k=>({x:k%w,y:Math.floor(k/w)});
 const spawn=key(bundle.spawn),seen=new Set([spawn]),queue=[spawn];
 for(let i=0;i<queue.length;i++){
  const {x,y}=point(queue[i]);
  for(const [dx,dy] of dirs){
   const u=x+dx,v=y+dy,k=v*w+u;
   if(!seen.has(k)&&!s.blocked(u,v)&&!s.portals.has(k)&&!s.doors.has(k)){seen.add(k);queue.push(k);}
  }
 }
 const reserved=new Set([spawn]);
 for(const room of bundle.scenes.values())for(const portal of room.portals.values())if(portal.map===village)reserved.add(key(portal));
 const roads=queue.filter(k=>!reserved.has(k)&&!s.objects.has(k)&&["road","stone"].includes(s.tiles[k]));
 const occupied=new Set();
 if(!clock&&p?.map===village)occupied.add(key(p));
 const actors=[];
 for(const [id,name,role,x,y] of cast){
  const k=roads.filter(t=>!occupied.has(t)&&(!["thug","chief"].includes(id)||p?.map!==village||t!==key(p))).sort((a,b)=>dist(point(a),{x,y})-dist(point(b),{x,y}))[0];
  occupied.add(k);actors.push({id,name,role,...point(k),important:true});
 }
 const publicRoad=new Set(roads.filter(k=>!occupied.has(k)));
 const next=k=>dirs.map(([dx,dy])=>k+dx+dy*w).filter(t=>publicRoad.has(t)&&dist(point(k),point(t))===1);
 const pool=roads.filter(k=>next(k).length>=2&&publicRoad.has(k));
 locals.forEach(({id,name,role},i)=>{
  const saved=q.positions[i],k=publicRoad.has(saved)&&!occupied.has(saved)?saved:pool.slice(Math.floor(pool.length*(i+0.5)/locals.length)).concat(pool).find(v=>!occupied.has(v));
  q.positions[i]=k;occupied.add(k);
  actors.push({id,index:i,name,role,...point(k)});
 });
 for(const a of actors)Object.assign(a,{map:village,direction:"down",started:-1,duration:420,color:"#826342",skin:"#e1b486"});
 const v={actors,key,point,next};
 if(clock)startDay(v,bundle,q,p,clock);
 const inn=bundle.scenes.get(village+".b001.f0"),guestProfiles=roster.filter(r=>r.innGuest);
 if(inn&&clock)for(const [i,r] of guestProfiles.entries()){
  const a={id:r.id,name:r.name,role:r.role,direction:"down",started:-1,duration:650,color:"#826342",skin:"#e1b486"},targets=[{x:14,y:8},{x:13,y:14},{x:11,y:5},{x:7,y:15}];
  const target=targets[i],free=[];for(let y=1;y<inn.height-1;y++)for(let x=1;x<inn.width-1;x++){if(!inn.blocked(x,y)&&!inn.portals.has(y*inn.width+x)&&!inn.doors.has(y*inn.width+x)&&!actors.some(n=>n.map===inn.id&&n.x===x&&n.y===y)&&!(p?.map===inn.id&&p.x===x&&p.y===y))free.push({x,y});}
  const pos=free.sort((a,b)=>dist(a,target)-dist(b,target))[0];if(pos){Object.assign(a,pos,{map:inn.id,floor:0,innGuest:true,important:true});actors.push(a);}
 }
 return v;
}
// Restore only the existing guest representation, on a legal unoccupied cell.
export function placeReturningInnGuest(v,state,bundle){
 const guest=v?.actors.find(a=>a.id==="inn_adventurer"),a=state.encounter?.actors?.inn_adventurer;
 if(!guest)return true;
 if(!a?.departed||a.vitals.hp<=0){delete guest.returningPlacement;return true;}
 if(guest.returningPlacement)return true;
 const room=bundle?.scenes.get("brzezina_001.b001.f0");if(!room)return false;
 const occupied=[state.player,...v.actors.filter(n=>n!==guest&&present(n,state.brzezina)),...Object.values(state.encounter.actors).filter(n=>!n.escaped&&n.vitals.hp>0)];
 const legal=(x,y)=>x>=0&&y>=0&&x<room.width&&y<room.height&&!room.blocked(x,y)&&!room.portals.has(y*room.width+x)&&!room.doors.has(y*room.width+x)&&!occupied.some(n=>n.map===room.id&&(n.floor??0)===0&&n.x===x&&n.y===y);
 const cells=[];for(let y=1;y<room.height-1;y++)for(let x=1;x<room.width-1;x++)if(legal(x,y))cells.push({x,y});
 const target=a.map===room.id?a:guest,point=cells.sort((x,y)=>dist(x,target)-dist(y,target)||x.y-y.y||x.x-y.x)[0];
 if(!point)return false;Object.assign(guest,point,{map:room.id,floor:0,returningPlacement:true});return true;
}
export function present(a,q){
 if(a.id==="inn_adventurer"&&q.adventurerRecruited)return false;
 if(a.id==="thug")return q.stage===2;
 if(a.id==="chief")return q.stage===3;
 return true;
}
export function walk(v,q,p,clock,now,focus,path=[],doors={},playerSeat=null,external=[]){
 if(v?.day){
  const moved=stepDay(v,q,p,clock,now,focus,path,doors,playerSeat,external);
  settle(q.market,v.day.residents,clock,focus,[...v.actors,...external,p]);
  return moved;
 }
 if(!v||p.map!==village)return false;
 const used=new Set([...v.actors,...external].filter(a=>a.map===village).map(v.key));used.add(v.key(p));
 // Leave room for the hero, including both sides of a diagonal step.
 let prev=p;
 for(const step of path.slice(0,6)){
  used.add(v.key(step));used.add(v.key({x:prev.x,y:step.y}));used.add(v.key({x:step.x,y:prev.y}));prev=step;
 }
 let moved=false;
 for(const a of v.actors){
  if(a.important||a.id===focus||now<a.wait)continue;
  const k=v.key(a),choices=v.next(k).filter(t=>!used.has(t));
  const night=clock.hour>=21||clock.hour<6;
  a.wait=now+(night?4500:930)+(a.index*193)%810;
  if(!choices.length)continue;
  const forward=choices.filter(t=>t!==a.last),list=forward.length?forward:choices;
  const target=list[(a.index+clock.minute+clock.hour)%list.length],pos=v.point(target);
  used.delete(k);used.add(target);q.positions[a.index]=target;
  Object.assign(a,{last:k,fromX:a.x,fromY:a.y,started:now,direction:dirs.find(([x,y])=>a.x+x===pos.x&&a.y+y===pos.y)[2]},pos);moved=true;
 }
 return moved;
}
const main=["scout","elder","thug","chief","elder"];
const labels=["Podejdź do Leny","Ostrzeż sołtysa","Zatrzymaj Kruka","Odszukaj Sęka","Wróć do sołtysa"];
export function tasks(v,q){
 const link=id=>{const a=v.actors.find(x=>x.id===id);return a.name+" · "+whereabouts(v,a);};
 return [
  ["Myto na trakcie",q.stage===5?"✓ Trakt wolny":labels[q.stage]+" · "+link(main[q.stage])],
  ["Kolacja dla warty",["Zapytaj o pracę · "+link("inn"),"Oddaj surową rybę · "+link("inn")+" · łowisko (15, 53)","✓ Warta nakarmiona"][q.fish]],
  ["Pieczęć straży",["Porozmawiaj z kowalem · "+link("smith"),"Zanieś list · "+link("guard"),"Zwróć pieczęć · "+link("smith"),"✓ Fałszywy rozkaz ujawniony"][q.letter]],
  ["Pomoc","Leczenie · "+link("herbal")+" · Wieści z tartaku · "+link("saw")]
 ];
}
const lines={
 scout:"Zatrzymali wóz na wschodnim trakcie. Pobierają myto, a nasza straż nic o tym nie wie.",
 elder:"Przy sklepie stoi Kruk. Rozpoznasz go po tym, że żąda myta. Dowiedz się, kto go posłał.",
 inn:"Warta od świtu żyje o chlebie. Złowisz dla nich rybę? Dam ci wędkę i ziarno.",
 smith:"Podkuwam konie straży. Dziś dostałem rozkaz, którego pieczęć wygląda jak odcisk guzika. Pokaż go Radkowi.",
 guard:"Prawdziwy znak naszej straży to trzy liście brzozy. Na tym liście są dwa. Zanieś kowalowi mój odcisk.",
 herbal:"Chodź bliżej. Opatrzę rany, ale na drogę musisz zabrać własne zapasy.",
 saw:"Sęk od lat zna boczne drogi. Jeśli pokażesz mu dowód fałszerstwa i nakarmisz wartę, może ustąpić bez walki.",
 thug:"Trzy monety od koła. Piesi płacą podwójnie. Masz z tym jakiś problem?",
 chief:"Kruk uciekł? Został mi jeszcze ten rozkaz. Kto mi udowodni, że jest fałszywy?"
};
const breadSpec=(q,state)=>{const helper=partyNegotiationSupport(state,"persuasion"),support=helper?.bonus||0;return {helper,attribute:"CHA",skill:"persuasion",difficulty:14,modifier:Math.max(-10,Math.min(10,q.localReputation||0))+support,support};};
const usableBread=s=>(s.inventory||[]).filter(r=>r.itemId==="bread"&&r.legal==="legal"&&r.condition>0&&Number.isSafeInteger(r.quantity)&&r.quantity>0&&!Object.values(s.equipment||{}).includes(r.uid));
const enoughBread=s=>usableBread(s).reduce((n,r)=>n+r.quantity,0)>=3;
export function choices(a,q,state){
 if(a.sleeping)return {line:a.name+" śpi. Wróć po przebudzeniu.",actions:[]};
 const f=q.fight;
 if(f&&a.id===f.id)return {line:"Zdrowie wroga "+f.hp+" · "+(f.turn%3===1?"Szykuje ciężki cios!":"Szybkie cięcie.")+(f.guard?" Masz przewagę.":""),actions:[["strike","Atak"],["block","Blok i przygotowanie kontry"],["leave","Wycofaj się"]]};
 let line=lines[a.id]||"";
 const actions=[],offer=(id,label)=>actions.push([id,label]);
 if(a.id==="scout"&&!q.stage)offer("start","Przekażę ostrzeżenie");
 if(a.id==="elder"&&q.stage===1)offer("accept","Zajmę się poborcami");
 if(a.id==="elder"&&q.stage===4){line="Wozy znów przejeżdżają. Przyjmij zapasy na drogę.";offer("finish","Odbierz 3 chleby i 2 bandaże");}
 if(a.id==="inn"&&!q.fish)offer("rod","Przyjmij wędkę i 3 ziarna");
 if(a.id==="inn"&&q.fish===1){line="Na zachodzie, przy brzegu (15, 53), użyj interakcji i wybierz łowienie.";offer("fish","Oddaj rybę za 2 pieczone ryby");}
 if(a.id==="inn"&&q.fish===1&&state&&!q.fishCheck&&enoughBread(state)){const spec=breadSpec(q,state),p=socialChance(state.player,spec);if(p)offer("social-bread","[Perswazja · CHA "+Number(p.value.toFixed(1))+" · "+p.chance+"%"+(spec.support?" · negocjator +"+spec.support+" pkt proc.":"")+"] Zaproponuj 3 chleby zamiast ryby (+4 reputacji, bez nagrody rzeczowej).");}
 if(a.id==="smith"&&!q.letter)offer("letter","Zabierz list do strażnicy");
 if(a.id==="guard"&&q.letter===1)offer("seal","Weź odcisk pieczęci");
 if(a.id==="smith"&&q.letter===2)offer("verify","Porównaj pieczęcie · 2 bandaże");
 if(a.id==="herbal")offer("heal","Poproś o opatrzenie ran");
 if(a.id==="chief"&&q.letter===3&&q.fish===2&&!state?.encounter?.actors?.["brzezina.bandit.sek"])offer("peace","Pokaż dowód i wezwij wartę");
 if(state&&["thug","chief"].includes(a.id))for(const [id,label] of tollChoices(state,a.id))offer(id,label);
 if(["thug","chief"].includes(a.id))offer("fight","Rozpocznij walkę");
 if(a.id==="elder"&&!q.stage)line="Znajdź Lenę na zachodnim trakcie. Czekam na jej meldunek.";
 if(a.id==="guard"&&!q.letter)line="Pilnuję północnej drogi. Kowal zna mój znak.";
 if(a.id==="inn"&&q.fish===2)line="Strażnicy zjedli wszystko do ostatniej ości.";
 if(["smith","guard"].includes(a.id)&&q.letter===3)line="Trzy liście, zapamiętaj. Nikt nas drugi raz nie oszuka.";
 if(q.stage===5&&["elder","scout","saw"].includes(a.id))line=q.ending==="peace"?"Sęk ustąpił. Nikt więcej nie pobiera myta.":"Sęk pokonany, droga znów jest nasza.";
 if(a.id==="elder"&&q.stage===3)line="Sęk ukrywa się za tartakiem. Olek zna jego zwyczaje.";
 if(a.id==="scout"&&q.stage>=1&&q.stage<4)line="Powiedz Dobromirowi, że kupcy czekają na bezpieczny przejazd.";
 if(a.id==="smith"&&q.letter===1)line="Radek pełni wartę na północy. Zanieś mu list.";
 if(a.id==="smith"&&q.letter===2)line="Przyłóż tu odcisk Radka. Widzisz? Na rozkazie brakuje jednego liścia.";
 if(!a.important)line=[q.stage>=4?"Kupcy znowu wracają na trakt.":"Na wschodzie zatrzymują wozy. Zapytaj Lenę.",q.fish===2?"Warta chwali kolację Wery.":"Wera w karczmie szuka kogoś do połowu.",q.letter===3?"Fałszywa pieczęć! A myśmy prawie zapłacili myto.":"Kowal ma kłopot z rozkazem straży."][a.index%3];
 return {line,actions};
}
export function act(state,v,a,id,roll){
 const q=state.brzezina,p=state.player;
 if(!q||!v.actors.includes(a)||!present(a,q)||(q.fight&&q.fight.id!==a.id)||p.map!==a.map||p.floor!==0||dist(a,p)!==1||state.paused||state.worldMode||state.encounter?.active||!p.vitals?.hp||!choices(a,q,state).actions.some(([key])=>key===id))return "Podejdź na sąsiednie pole i wznów grę.";
 if(id==="social-bread"){
  if(q.fish!==1||q.fishCheck||!enoughBread(state))return "Potrzebujesz trzech legalnie zdobytych chlebów.";
  const spec=breadSpec(q,state),r=resolveSocialCheck(p,spec,roll);if(!r)return "Nie udało się rozstrzygnąć próby.";
  q.fishCheck={success:r.success,chance:r.chance};
  if(spec.helper)awardCompanionXP(state,state.encounter?.actors?.[spec.helper.actorId],"negotiation",12);
  if(!r.success)return "Perswazja — niepowodzenie ("+r.chance+"%). Wera nadal prosi o rybę. Chleb pozostaje w ekwipunku.";
  let left=3;for(const row of usableBread(state)){const n=Math.min(left,row.quantity);row.quantity-=n;left-=n;if(!row.quantity)state.inventory.splice(state.inventory.indexOf(row),1);if(!left)break;}
  q.fish=2;q.fishRoute="bread";q.localReputation=Math.min(100,(q.localReputation||0)+4);
  awardGeneralXP(state,"quest:brzezina-fish",25,{repeatable:false});
  return "Perswazja — sukces ("+r.chance+"%). Wera przyjmuje trzy chleby dla warty. Rozliczono zlecenie; reputacja w Brzezinie +4.";
 }
 if(id.startsWith("social-"))return attemptToll(state,a.id,id.slice(7),roll).message;
 const give=(itemId,quantity=1)=>addItems(state.inventory,[{itemId,quantity}],{origin:"brzezina.quest",owner:"gracz",legal:"legal"});
 switch(id){
 case "start":q.stage=1;return "Lena podaje ci nazwisko sołtysa.";
 case "accept":q.stage=2;return "Kruk czeka na trakcie.";
 case "finish":q.stage=5;give("bread",3);give("bandage",2);awardGeneralXP(state,"quest:brzezina-toll",75,{repeatable:false});return "Myto na trakcie · ukończono.";
 case "rod":q.fish=1;give("fishing-rod");give("grain",3);return "Wędka i ziarno są w ekwipunku.";
 case "fish":{
  const row=state.inventory.find(r=>r.itemId==="river-fish"&&Number.isSafeInteger(r.quantity)&&r.quantity>0&&r.legal==="legal"&&r.condition>0&&!Object.values(state.equipment||{}).includes(r.uid));
  if(!row)return "Potrzebujesz surowej ryby.";
  if(!--row.quantity)state.inventory.splice(state.inventory.indexOf(row),1);
  give("cooked-fish",2);q.fish=2;q.fishRoute="fish";awardGeneralXP(state,"quest:brzezina-fish",25,{repeatable:false});return "Wera odkłada porcję dla warty.";
 }
 case "letter":q.letter=1;return "List od kowala zapisano w dzienniku wsi.";
 case "seal":q.letter=2;return "Masz odcisk prawdziwej pieczęci.";
 case "verify":q.letter=3;give("bandage",2);awardGeneralXP(state,"quest:brzezina-seal",40,{repeatable:false});return "Masz dowód fałszerstwa.";
 case "heal":p.vitals.hp=vitalLimits(p).hp;return "Rany opatrzone.";
 case "peace":if(!finishTollOpponent(q,a.id,"evidence"))return "Sprawa jest już rozstrzygnięta.";return "Sęk rzuca rozkaz w błoto i odchodzi.";
 case "fight":q.fight={id:a.id,hp:a.id==="thug"?18:30,turn:0,guard:false};return "Starcie rozpoczęte.";
 case "leave":q.fight=null;return "Wycofujesz się. Przeciwnik odzyska siły.";
 }
 const f=q.fight,block=id==="block",heavy=f.turn%3===1;
 const weapon=state.inventory.some(r=>r.uid===state.equipment?.mainHand&&r.condition>0);
 const hit=block?0:6+(weapon?3:0)+(f.guard?6:0);
 f.hp-=hit;
 if(f.hp<=0){finishTollOpponent(q,a.id,"combat");return q.stage===3?"Kruk zdradza kryjówkę Sęka.":"Sęk ucieka z traktu.";}
 const loss=block?0:heavy?15:5;
 p.vitals.hp=Math.max(1,p.vitals.hp-loss);f.guard=block;f.turn++;
 if(p.vitals.hp===1){q.fight=null;return "Porażka. Odwiedź zielarkę przy kaplicy.";}
 return block?"Cios odbity. Następny atak będzie silniejszy.":"Zadajesz "+hit+" obrażeń i tracisz "+loss+" PŻ.";
}
