// R15. A pair remembers its most recent gift. Only a completed talk can move stock.
const contact=(n,p)=>n.contacts.find(c=>c.id===p.id);
export function bond(a,b){
 const ab=contact(a,b),ba=contact(b,a);
 if(!ab||!ba||Math.min(ab.count,ba.count)<3)return "ordinary";
 if(Math.min(ab.liking,ba.liking)>=15&&Math.min(ab.trust,ba.trust)>=8)return "friend";
 if(Math.max(ab.liking,ba.liking)<=-10)return "conflict";
 return "ordinary";
}
export function validGift(raw,a,b,minute){
 if(!raw||![a.id,b.id].includes(raw.from)||!["food","water"].includes(raw.item)||
   !Number.isSafeInteger(raw.minute)||raw.minute<0||raw.minute>minute)return null;
 return {from:raw.from,item:raw.item,minute:raw.minute};
}
const types={hydration:"water",satiety:"food"};
export function offer(a,b,minute,request){
 if(request&&!Object.hasOwn(types,request))return null;
 if([a,b].some(n=>!n.home||n.home.sleep||n.vitals.hp<=0||
  n.contacts.some(c=>c.gift&&minute-c.gift.minute<1440)))return null;
 const friends=bond(a,b)==="friend";
 const options=[];
 for(const [giver,receiver] of [[b,a],[a,b]]){
  if(request&&receiver!==a)continue;
  const rel=contact(giver,receiver);
  if((rel?.liking??0)<0||Math.min(giver.vitals.satiety,giver.vitals.hydration)<=50)continue;
  const willing=giver.personality.altruism+giver.personality.generosity+(friends?75:0);
  for(const [need,item] of Object.entries(types)){
   if(request&&need!==request)continue;
   const spare=giver.home[item],left=receiver.home[item];
   if(!Number.isInteger(spare)||spare<3||spare>5||!Number.isInteger(left)||left<0)continue;
   if(request){
    if(left!==0||receiver.vitals[need]>50||willing<90)continue;
   }else if(!friends||willing<115||left>2||spare-left<2)continue;
   options.push({from:giver.id,item,minute,priority:receiver.vitals[need]+left*25});
  }
 }
 const best=options.sort((x,y)=>x.priority-y.priority||x.from.localeCompare(y.from))[0];
 return best?{from:best.from,item:best.item,minute}:null;
}
export function settle(a,b,minute,request,ab,ba){
 const previous=contact(a,b)?.gift;
 const gift=offer(a,b,minute,request);
 if(gift){
  const [giver,receiver,feeling]=gift.from===a.id?[a,b,ba]:[b,a,ab];
  giver.home[gift.item]--;receiver.home[gift.item]++;
  feeling.trust=Math.min(100,feeling.trust+4);
  feeling.liking=Math.min(100,feeling.liking+3);
 }else if(!request&&bond(a,b)==="conflict"){
  // A patient participant can make amends. The other side decides independently.
  for(const [speaker,listener,feeling] of [[a,b,ba],[b,a,ab]]){
   if(speaker.personality.patience+speaker.personality.honesty>=120&&listener.personality.opennessToTrust>=35){
    feeling.liking=Math.min(0,contact(listener,speaker).liking+5);
    feeling.trust=Math.min(100,feeling.trust+1);
   }
  }
 }
 return gift||previous;
}
