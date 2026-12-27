import {mfsScene,registerMfs} from "./mfs/core.js?v=0.3.29";
import {drawInteriorFurniture,drawInteriorTile} from "./mfs/interior-renderer.js?v=0.3.39";
import {LAB,KUBA,INN_ADVENTURER,DEV_HOSTILES,labParty,clearArena,spawnDevGroup,normalizeEncounter} from "../systems/party-combat.js?v=1.8.30";
import {RECIPES,normalizeCraftingSkills} from "../systems/brzezina-crafting.js?v=1.0.0";
import {addItems,normalizeInventory,normalizeEquipment,definition} from "../systems/inventory.js?v=1.2.0";
import {normalizeVitals} from "../systems/vitals.js?v=1.3.4";
import {normalizeMagic,SPELLS} from "../systems/magic.js?v=1.0.0";
import {FACILITIES} from "../systems/estate-production.js?v=1.0.0";
import {grant} from "./estate.js?v=1.0.0";
export const WILD="brzezina_001.lowy",LAB_KEY="kingdoms-dev-poligon-v1";
export const catalog=[...new Map(RECIPES.map(r=>[r.facility,r])).values()];
export function labBundle(){
 const scenes=new Map();
 for(const id of [LAB,WILD]){
  const width=36,height=26,tiles=[],objects=new Map(),records=new Map(),key=(x,y)=>y*width+x;
  const scene={id,width,height,name:id===LAB?"Poligon • warsztaty i arena":"Poligon • łowiska",level:0,elevation:new Int16Array(width*height),places:[],portals:new Map(),doors:new Map(),tiles,objects,records,
   tile(x,y){return x>=0&&y>=0&&x<width&&y<height?tiles[key(x,y)]:"void";},blocked(x,y){return ["wall","object","tree","void"].includes(this.tile(x,y));}};
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
   const edge=!x||!y||x===width-1||y===height-1;
   tiles.push(edge?"wall":id===WILD?(y>5&&(x*7+y*13+x*y)%17===1?"tree":"grass"):y<6?"wood":y===6||x===17?"stone":y>9&&x>6&&x<29?"road":"meadow");
  }
  if(id===LAB){
   function station(type,name,x,y,action,kind="furniture"){
    const id=LAB+".o"+objects.size,geometry={type:"rect",x,y,w:1,h:1};
    const o={id,geometry,type,name,kind,owner:"gracz",blocking:true,description:name+" • stanowisko treningowe",stations:[{id:id+".s1",action,capacity:1,approach:{x,y:y+1}}]};
    tiles[key(x,y)]="object";objects.set(key(x,y),o);records.set(id,o);
    scene.places.push({map:LAB,floor:0,x,y:y+1,id,name,kind:"Stanowisko"});
   }
   catalog.forEach((r,i)=>station(r.type,r.stationLabel,5+3*i,3,r.station));
   station("bed_single","Łóżko",3,10,"sleep");
   station("bench","Ławka",3,13,"sit");
   station("well","Studnia",3,16,"draw_water");
   station("chest","Skrzynia",3,19,"storage","container");
   station("fireplace","Palenisko",3,22,"warm");
   station("bed_single","Łóżko Steve’a",12,6,"sleep");
   station("chair","Krzesło Steve’a",21,6,"sit");
  }
  scenes.set(id,scene);
 }
 const bundle={scenes,manifest:{mapId:LAB,mapRevision:1}};
 if(!mfsScene(LAB))registerMfs(bundle);
 return bundle;
}
export function drawLab(c,sc,cx,cy,w,h,size){
 c.save();c.translate(w/2-cx*size,h/2-cy*size);c.scale(size,size);
 for(let y=0;y<sc.height;y++)for(let x=0;x<sc.width;x++){
  const t=sc.tile(x,y);
  if(["wood","wall","stone"].includes(t))drawInteriorTile(c,t,x,y);
  else{
   c.fillStyle=t==="road"?"#906f4a":y<6&&sc.id===LAB?"#8e6e49":"#496341";c.fillRect(x,y,1.02,1.02);
   c.fillStyle=(x*13+y*23)%3?"#0000000c":"#f5d8940e";c.fillRect(x,y,1,1);
   if(t==="tree"){c.fillStyle="#233e29";c.beginPath();c.arc(x+.5,y+.5,.67,0,7);c.fill();}
  }
 }
 c.textAlign="center";c.font="bold .4px Georgia";
 function label(x,y,t,max=3){
  c.fillStyle="#171812de";c.fillRect(x-max/2,y-.42,max,.59);
  c.fillStyle="#ffdea1";c.fillText(t,x,y,max-.12);
 }
 if(sc.id===LAB){
  c.strokeStyle="#ecd39799";c.lineWidth=.07;c.strokeRect(7.2,10.2,21.6,14.6);
  c.beginPath();c.arc(18,17,4.5,0,7);c.stroke();
  label(18,10.6,"ARENA",4);label(17.5,1.6,"HALA RZEMIOSŁA",6);
  for(const [i,o] of [...sc.records.values()].entries()){
   const {x,y}=o.geometry;drawInteriorFurniture(c,o);
   c.fillStyle="#f1ca7f";c.fillRect(x+.27,y+1.42,.46,.085);
   label(x+.5,y-.23,["Tartak","Żarna","Kuchnia","Piekarnia","Stolarnia","Huta","Kowadło","Zielarstwo","Krawiectwo"][i]||o.name);
  }
 }
 c.restore();
}
export const kits={
 "Broń i tarcza":{sword:1,shield:1,axe:1,dagger:1},
 "Łuk i kusza":{longbow:1,crossbow:1,arrow:24,bolt:24},
 "Budowa":{wood:10,plank:10,"iron-bar":3,bowl:1},
 "Uprawy":{grain:4,"nature.herb_mint":4,"nature.herb_chamomile":4,"nature.gather_onion_wild":4},
 "Prowiant":{bread:3,cheese:2,bandage:4,"water-flask":1},
 "Narzędzia":{pickaxe:1,"fishing-rod":1,axe:1,builder_kit:1},
 "Nowe pancerze":{"chainmail":1,"iron-bracers":1,"iron-greaves":1,"leather-cap":1},
 "Nowa odzież":{"linen-hood":1,"travel-cloak":1,"linen-tunic":1,"leather-belt":1},
 "Klejnoty i biżuteria":{"amber-gem":2,"garnet-gem":2,"iron-ring":2,"amber-ring":1,"garnet-medallion":1},
 "Półprodukty":{"linen-cloth":4,"tanned-leather":3,"iron-nails":6,"iron-rivets":8,"leather-straps":4,"wooden-handle":2,salt:4},
 "Nowy prowiant":{"mushroom-stew":1,"roast-venison":1,"herb-bread":1,"cheese-pie":1,"smoked-fish":1,"berry-pastry":1,"blueberry-juice":1,"mint-berry-drink":1},
 "Leki i lektury":{"herbal-poultice":1,"restorative-balm":1,"healing-elixir":1,"field-cookbook":1,"merchant-ledger":1,"gem-notes":1}
};
export function giveLab(state,items){
 if(!state.buildingEdits?.labV1)throw Error("Poza poligonem.");
 const rows=Object.entries(items).map(([itemId,quantity])=>{
  if(!definition(itemId))throw Error("Brak przedmiotu "+itemId);
  return {itemId,quantity,...(itemId==="water-flask"?{waterPortions:3}:{})};
 });
 addItems(state.inventory,rows,{origin:"poligon",owner:"gracz",legal:"legal"});
}
export function prepareLab(state,estates){
 state.buildingEdits={labV1:{version:1,quest:0},estatesV1:{}};
 const records=state.buildingEdits.estatesV1;
 const props={owner:"gracz",wood:0,plank:0,logs:0,boards:0};
 records[grant]={...props,name:"Plac budowy",logs:5,boards:6};
 let count=0;
 for(const p of estates.plots.values()){
  if(p.id===grant||count===2)continue;
  const plan=[2,0,1,3].map(side=>estates.suggest(p,1,side)).find(Boolean);if(!plan)continue;
  const workshops={};
  Object.keys(FACILITIES).slice(count*4,count*4+4).forEach((kind,i)=>workshops[[7,10,25,28][i]]={kind,tool:100,condition:100,lastMinute:600,paused:false,serial:0,wages:0,completed:0,worker:null,stock:[],queue:[]});
  records[p.id]={...props,name:"Manufaktura "+(++count),building:{...plan,stage:3,roof:count,workshops}};
 }
 if(count!==2)throw Error("Nie udało się rozmieścić warsztatów.");
 Object.assign(state.player,{map:LAB,x:17,y:6,floor:0,z:0});
 state.player.vitals=normalizeVitals(null,state.player);
 state.player.craftingSkills=normalizeCraftingSkills(state.player);
 for(const a of Object.values(state.player.craftingSkills))a.level=85;
 state.player.magic=normalizeMagic({version:1,awakened:true,manifestation:"mill-seal",potential:"medium",mp:999,known:Object.keys(SPELLS)},state.player);
 state.camera={x:17.5,y:6.5,zoom:1};state.clock={day:1,hour:10,minute:0};state.paused=false;state.worldMode=false;
 state.inventory=normalizeInventory([]);state.equipment={};state.encounter=normalizeEncounter();
 giveLab(state,{sword:1,coins:500,builder_kit:1,bread:2,bandage:3,"water-flask":1});
 state.equipment=normalizeEquipment({mainHand:state.inventory[0].uid},state.inventory);
 labParty(state,{map:LAB,x:18,y:6});
}
export function warpLab(state,goal,busy=()=>false){
 if(!state.buildingEdits?.labV1)throw Error("Poza poligonem.");
 const sc=mfsScene(goal.map);
 if(!sc)throw Error("Niedostępna lokacja.");
 const free=(x,y)=>!sc.blocked(x,y)&&!sc.portals.has(yFor(x,y))&&!busy(sc.id,x,y);
 const yFor=(x,y)=>y*sc.width+x;
 const cells=[[0,0],[0,1],[1,0],[0,-1],[-1,0],[1,1],[-1,1],[1,-1],[-1,-1]].map(([u,v])=>({x:goal.x+u,y:goal.y+v,map:sc.id,floor:0,z:0})).filter(q=>free(q.x,q.y));
 if(!cells.length)throw Error("Brak wolnego miejsca.");
 const members=state.encounter.members.map(id=>state.encounter.actors[id]).filter(Boolean);
 if(cells.length<members.length+1)throw Error("Brak wolnego miejsca dla całej drużyny.");
 clearArena(state);Object.assign(state.player,cells[0]);
 members.forEach((a,i)=>Object.assign(a,cells[i+1],{cooldown:0}));
 state.camera={x:cells[0].x+.5,y:cells[0].y+.5,zoom:1};state.paused=false;
}
export function addLabPartner(state,busy=()=>false){
 if(!state.buildingEdits?.labV1||state.player.map!==LAB||state.encounter.members.includes(INN_ADVENTURER))return false;
 const sc=mfsScene(LAB),p=state.player;
 for(const [dx,dy] of [[0,1],[1,0],[0,-1],[-1,0],[1,1],[-1,1],[1,-1],[-1,-1]]){
  const x=p.x+dx,y=p.y+dy;if(sc.blocked(x,y)||sc.portals.has(y*sc.width+x)||busy(LAB,x,y)||Object.values(state.encounter.actors).some(a=>a.map===LAB&&a.x===x&&a.y===y))continue;
  const a=labParty(state,{map:LAB,x,y},INN_ADVENTURER);if(a)return true;
 }return false;
}
export function roundLab(state,style){
 if(!state.buildingEdits?.labV1||state.player.map!==LAB)return false;
 clearArena(state);
 if(!spawnDevGroup(state,mfsScene(LAB),style,style==="mixed"?["aggressive","tactical"]:["fanatic","defensive"]))return false;
 if(style==="solo")delete state.encounter.actors[DEV_HOSTILES[1]];
 return true;
}
export function labResident(state,saved){
 const a={id:"inn",labSteve:true,name:"Steve",role:"Kupiec i rzemieślnik",map:LAB,floor:0,x:16,y:7,job:{map:LAB,x:16,y:7},outside:LAB,direction:"down",important:true,color:"#856044",skin:"#d8b287",duration:380,started:-1,route:[],offset:0};
 if(Number.isInteger(saved?.x)&&saved.x>=12&&saved.x<=22)a.x=saved.x;
 let last=0;
 function tick(s,now,focus){
  if(focus===a.id||now-last<500)return false;
  last=now;
  const mode=s.buildingEdits.labV1?.mode||"auto",h=s.clock.hour;
  const phase=mode==="auto"?(h<6||h>=22?"sleep":h===12||h===18?"meal":h<17?"work":"walk"):mode;
  const goal=phase==="sleep"?12:phase==="meal"?21:phase==="walk"?(a.x>=22||a.direction==="left"&&a.x>13?13:22):16;
  const dx=Math.sign(goal-a.x);
  const old=a.activity;
  if(dx&&![s.player,...Object.values(s.encounter?.actors||{})].some(n=>n.map===LAB&&n.x===a.x+dx&&n.y===7)){
   a.fromX=a.x;a.fromY=a.y;a.x+=dx;a.started=now;a.direction=dx>0?"right":"left";
  }
  a.working=phase==="work"&&a.x===16;a.sleeping=phase==="sleep"&&a.x===12;
  a.phase=phase;a.activity=a.sleeping?"sen":a.working?"praca":phase==="meal"&&a.x===21?"obiad":"spacer";
  const seated=a.activity==="obiad",furniture=(seated||a.sleeping)&&mfsScene(LAB).objects.get(6*36+a.x);
  a.furniturePose=furniture?{objectId:furniture.id,map:LAB,x:a.x+.5,y:6.5,w:1,h:1,depth:6.88,rotation:0,direction:"south",clip:seated?"sit":"sleep"}:null;
  return !!dx||old!==a.activity;
 }
 tick(state,1000,null);last=0;
 return {actors:()=>[a],residents:()=>[a],available:()=>true,tick,save:()=>({x:a.x})};
}
