// DNS 3.0 — observational S3 pilot. This projection has no clock, storage,
// random population generator, or simulated wallets. S1/S2 remain authoritative.
import {atlasLocationForMap} from "./world-atlas.js?v=2.0.0";
import {gameMinute} from "./city-npc-needs.js?v=1.0.0";

const stockFields=["food","water","grain","flour","loaves"];
const flowFields=["harvested","imported","sold","drawn"];
const validAmount=n=>Number.isSafeInteger(n)&&n>=0;
const record=o=>o&&typeof o==="object"&&!Array.isArray(o);
const source=rows=>Array.isArray(rows)?rows:null;
const EMPTY=Object.freeze([]);

function observedTime(cursor,now) {
 const minute=validAmount(cursor)&&now!==null&&cursor<=now?cursor:null;
 return {minute,lag:minute===null?null:now-minute};
}

// Walk canonical actors once; projections such as visiting migrants can be
// passed alongside the actual roster without creating extra identities.
function census(cityActors,cityNamed,villageActors) {
 const visited=new WeakSet(),proceduralIds=new Set(),counts={cityProcedural:0,cityNamed:0,villageNamed:0,migratedToVillage:0,important:0};
 let missingId=false;
 const city=[];
 function scan(rows,key,visit=null) {
  const local=new Set();
  for(const a of rows??EMPTY){
   if(!record(a)||typeof a.id!=="string"||!a.id){missingId=true;continue;}
   if(visited.has(a)||local.has(a.id)||key!=="cityProcedural"&&proceduralIds.has(a.id))continue;
   visited.add(a);local.add(a.id);counts[key]++;
   if(a.important||key==="cityNamed")counts.important++;
   if(visit)visit(a);
  }
 }
 scan(cityActors,"cityProcedural",a=>{proceduralIds.add(a.id);city.push(a);if(a.settlement)counts.migratedToVillage++;});
 scan(cityNamed,"cityNamed");
 scan(villageActors,"villageNamed");
 return {counts:{...counts,total:counts.cityProcedural+counts.cityNamed+counts.villageNamed},city,missingId};
}

function economy(city,cityMarket,cityNamedMarket,villageMarket) {
 // Only coins represented by these ledgers; not total regional wealth, not
 // accrued wages or nominal stock values. Migration agreements contain real
 // cash debited from the wallets/tills and therefore need to be counted once.
 let complete=true;
 const pots={cityTreasury:0,cityWallets:0,cityNamedShops:0,cityNamedPeople:0,villageShops:0,villagePeople:0,migrationEscrow:0};
 function add(key,n){if(!validAmount(n)||!validAmount(pots[key]+n)){complete=false;return;}pots[key]+=n;}
 if(record(cityMarket))add("cityTreasury",cityMarket.cash);else complete=false;
 for(const a of city){
  add("cityWallets",a.account?.cash);
  if(a.migrationAgreement){add("migrationEscrow",a.migrationAgreement.deposit);add("migrationEscrow",a.migrationAgreement.wage);}
  if(a.settlement?.cargo)add("migrationEscrow",a.settlement.cargo.price);
 }
 const seen=new Set();
 for(const [ledger,keys] of [[cityNamedMarket,["cityNamedShops","cityNamedPeople"]],[villageMarket,["villageShops","villagePeople"]]]){
  if(!record(ledger)||seen.has(ledger)){complete=false;continue;}
  seen.add(ledger);
  for(const [field,key] of [["shops",keys[0]],["people",keys[1]]]){
   const rows=ledger[field];
   if(!record(rows)){complete=false;continue;}
   for(const row of Object.values(rows))add(key,row?.cash);
  }
 }
 const total=Object.values(pots).reduce((a,b)=>a+b,0);
 return {...pots,total:Number.isSafeInteger(total)?total:null,complete:complete&&Number.isSafeInteger(total)};
}
const fields=(ledger,names)=>record(ledger)?Object.fromEntries(names.map(k=>[k,validAmount(ledger[k])?ledger[k]:null])):null;

// O(number of canonical actors + ledger entries + authored world areas) per
// request; fixed-size region metrics, no per-tick globe scan and no side effects.
// cityActors is the entire procedural canonical roster, not just visible city
// residents. cityNamed and villageActors are optional already-loaded rosters.
export function regionalDnsSnapshot(atlas,worldAreas,{playerMap=null,clock=null,cityActors=null,cityNamed=null,villageActors=null,cityMarket=null,cityNamedMarket=null,villageMarket=null,cityCursor=null,villageCursor=null}={}){
 const now=gameMinute(clock);
 cityActors=source(cityActors);cityNamed=source(cityNamed);villageActors=source(villageActors);
 const {counts,city,missingId}=census(cityActors,cityNamed,villageActors);
 // All procedural actors share the same actual treasury object; never sum one
 // market per actor. Distinct market objects signal unsupported/incomplete data.
 const markets=new Set(city.map(a=>a.market).filter(record));
 const sharedMarket=cityMarket??markets.values().next().value??null;
 const money=economy(city,sharedMarket,cityNamedMarket,villageMarket);
 money.complete=money.complete&&cityActors!==null&&!missingId&&markets.size<=1&&(!cityMarket||markets.size===0||markets.has(cityMarket));
 const coverage={cityActors:cityActors!==null,cityNamed:cityNamed!==null,villageActors:villageActors!==null,cityMarket:!!record(sharedMarket),cityNamedMarket:!!record(cityNamedMarket),villageMarket:record(villageMarket)?true:false};
 const populationKnown=coverage.cityActors||coverage.cityNamed||coverage.villageActors;
 const economyKnown=coverage.cityMarket||coverage.cityNamedMarket||coverage.villageMarket||coverage.cityActors;
 const region={
  // The regional view summarizes S1/S2; it never replaces their actor state.
  mode:atlasLocationForMap(atlas,playerMap)?"S1/S2":"S2",
  coverage,
  population:populationKnown?{...counts,complete:coverage.cityActors&&coverage.cityNamed&&coverage.villageActors&&!missingId}:null,
  money:economyKnown?money:null,
  cityStock:fields(sharedMarket,stockFields),
  cityFlow:fields(sharedMarket,flowFields),
  sources:{city:observedTime(cityCursor,now),village:observedTime(villageCursor,now)}
 };
 const areas={};
 for(const [layer,list] of Object.entries(worldAreas.layers)){
  areas[layer]=Object.fromEntries(list.map(a=>{
   // Political Valden is only partially covered by the Crown Valley pilot.
   const modeled=a.regional&&((layer==="geographic"&&a.id==="crown-valley")||(layer==="political"&&a.id==="valden"));
   return [a.id,modeled?{...region,scope:"crown-valley"}:{mode:"S3",scope:null,coverage:null,population:null,money:null,cityStock:null,cityFlow:null,sources:null}];
  }));
 }
 return {minute:now,areas};
}
