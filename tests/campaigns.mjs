import assert from "node:assert/strict";
import {CAMPAIGN_KEY,createCampaignRegistry} from "../save/campaigns.js";
const db=new Map(),storage={getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)},legacyKey="project-kingdoms-alpha-01";
const payload={schema:10,savedAt:"2026-01-01T00:00:00Z",state:{player:{map:"city_001",floor:0,x:6,y:75},clock:{day:1,hour:8,minute:0},inventory:[],plotEdits:{}}};
db.set(legacyKey,JSON.stringify(payload));let n=0;const reg=createCampaignRegistry({storage,id:()=>String(++n),now:()=>"2026-12-08T00:00:00Z"});reg.migrate();reg.migrate();assert.equal(reg.list().length,1);assert.equal(db.get(legacyKey),JSON.stringify(payload));
const one=reg.create("Pierwsza",payload),two=reg.create("Druga",payload);const changed=structuredClone(payload);changed.state.player.x=7;changed.state.inventory.push("test");changed.state.plotEdits.a={status:"reserved"};reg.save(one,changed);
assert.equal(reg.get(two).payload.state.player.x,6);assert.deepEqual(reg.get(two).payload.state.inventory,[]);assert.deepEqual(reg.get(two).payload.state.plotEdits,{});assert.equal(reg.last(),one);reg.select(two);assert.equal(reg.last(),two);
const before=db.get(CAMPAIGN_KEY);const broken=createCampaignRegistry({storage:{...storage,setItem(){throw Error("quota");}}});assert.throws(()=>broken.save(one,payload),/quota/);assert.equal(db.get(CAMPAIGN_KEY),before);assert.throws(()=>reg.create("",payload));assert.throws(()=>reg.save(one,{schema:99}));assert.equal(db.get(CAMPAIGN_KEY),before);
console.log("Campaign registry: legacy preservation, unique slots, isolated deltas, last selection and failed write verified");
