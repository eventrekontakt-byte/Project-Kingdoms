// M21 personality is personal. M14 reactions are directed and specific to a peer.
const axes={
 courage:["ostrożność","odwaga"],ambition:["skromność","ambicja"],
 altruism:["egoizm","altruizm"],generosity:["oszczędność","rozrzutność"],
 opennessToTrust:["nieufność","ufność"],patience:["impulsywność","cierpliwość"],
 dominance:["uległość","dominacja"],openness:["tradycjonalizm","otwartość"],
 loyalty:["oportunizm","lojalność"],honesty:["nieuczciwość","uczciwość"]
};
const clamp=(v,min=0)=>Math.max(min,Math.min(100,v));
const valid=(v,min=0)=>Number.isInteger(v)&&v>=min&&v<=100;
export function personalityFor(id,raw){
 // Stable defaults for pre-R7 saves. Never consume the walking RNG.
 let seed=Number(id.split("-").at(-1))+1;
 const result={};
 for(const key of Object.keys(axes)){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  result[key]=valid(raw?.[key])?raw[key]:seed%101;
 }
 return result;
}
export function normalizeFeeling(raw){
 return {liking:valid(raw?.liking,-100)?raw.liking:0,trust:valid(raw?.trust)?raw.trust:0};
}
const contact=(a,b)=>a.contacts.find(c=>c.id===b.id);
export function preference(a,b){
 const c=contact(a,b);
 return c?c.liking+c.trust/2:(a.personality.openness-50)/10;
}
export function reaction(a,b){
 const p=a.personality,q=b.personality,old=normalizeFeeling(contact(a,b));
 const difference=Math.abs(p.openness-q.openness);
 const pressure=Math.max(0,q.dominance-p.patience);
 const warmth=Math.round((q.altruism+q.patience-80)/20);
 const change=3+warmth-Math.round(difference/17)-Math.round(pressure/12);
 const confidence=change<0?-2:Math.round((p.opennessToTrust+q.honesty-60)/40);
 return {liking:clamp(old.liking+change,-100),trust:clamp(old.trust+confidence)};
}
export function relationshipView(a,actors,dev=false){
 const traits=Object.keys(axes).sort((x,y)=>Math.abs(a.personality[y]-50)-Math.abs(a.personality[x]-50));
 const labels=traits.slice(0,2).map(k=>axes[k][Number(a.personality[k]>=50)]);
 const lines=["Cechy dominujące · "+labels.join(", ")];
 const known=[...a.contacts].sort((x,y)=>y.minute-x.minute||x.id.localeCompare(y.id));
 for(const c of known){
  const peer=actors.find(n=>n.id===c.id);if(!peer)continue;
  const attitude=c.liking<=-10?"niechęć":c.liking<0?"dystans":c.liking>=10?"sympatia":c.liking>0?"życzliwość":"neutralność";
  const trust=c.trust>=50?"duże zaufanie":c.trust>=15?"rosnące zaufanie":"brak pewności";
  lines.push(peer.name+" · "+attitude+" · "+trust+(dev?" (sympatia "+c.liking+", zaufanie "+c.trust+")":""));
 }
 if(dev)lines.push(...Object.entries(axes).map(([k,poles])=>poles.join(" – ")+" · "+a.personality[k]));
 return lines.join("\n");
}
