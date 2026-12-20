import {startSchedule} from "./npc-day.js?v=1.0.0";
export {stepDay,whereabouts,threshold,onDuty} from "./npc-day.js?v=1.0.0";
import {roster} from "./brzezina-residents.js?v=1.0.0";
export function startDay(v,bundle,q,p,clock){
 const profiles=new Map(roster.filter(r=>r.home).map(r=>[r.id,r]));
 for(const a of v.actors)if(a.important&&profiles.has(a.id))
  profiles.set(a.id,{...profiles.get(a.id),job:{x:a.x,y:a.y}});
 startSchedule(v,bundle,q,p,clock,profiles);
}
