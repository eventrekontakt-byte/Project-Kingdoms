// DNS-CITY R2: versioned, visual-only identities for the 24 existing pedestrians.
// References existing managed CTL body, overlay and palette IDs. No equipment or
// mechanical race/profession/age is created by an appearance profile.
export const CITY_NPC_APPEARANCE_VERSION=1;
const colors={
 forest:"#65774d",burgundy:"#883f50",blue:"#4f718e",earth:"#92714c"
};
const skin=["#efd5ba","#d0ab8e","#bd906d","#a17553","#795139","#503529"];
const hair=["#211b18","#49372f","#765038","#9c784e","#c6a367","#a45430","#817b75","#dedbd2"];
// The row index is the existing stable city-bg ID, never movement RNG.
const rows=[
 // build, palette, garment, haircut, beard, skin index, hair index, beard index, headgear, accessory
 ["balanced","earth","tunic","short","stubble",2,1,1,"","belt_pouch"], // Aldan
 ["slender","forest","tunic","braided","",1,2,2,"","brooch"], // Mira
 ["broad","blue","traveler","short","full",3,0,1,"cap","satchel"], // Edric
 ["balanced","burgundy","tunic","long","",0,4,4,"","belt_pouch"], // Nela
 ["slender","earth","traveler","","goatee",4,0,0,"hood","satchel"], // Oren
 ["balanced","blue","tunic","long","",2,0,0,"cap","brooch"], // Livia
 ["broad","forest","tunic","short","short",1,5,5,"","belt_pouch"], // Rovan
 ["slender","burgundy","traveler","braided","",3,1,1,"hood","satchel"], // Tessa
 ["balanced","forest","traveler","","moustache",5,0,0,"","satchel"], // Bran
 ["broad","earth","tunic","long","",3,6,6,"","brooch"], // Ilva
 ["slender","blue","tunic","short","long",0,7,6,"cap","belt_pouch"], // Soren
 ["balanced","burgundy","traveler","braided","",4,0,0,"hood",""], // Alina
 ["broad","earth","traveler","short","braided",2,2,6,"","satchel"], // Kilian
 ["slender","forest","tunic","long","",0,5,5,"","brooch"], // Freda
 ["balanced","blue","tunic","","full",5,0,0,"","belt_pouch"], // Radan
 ["broad","burgundy","tunic","braided","",1,3,3,"cap","satchel"], // Edda
 ["slender","earth","tunic","short","",2,4,4,"",""], // Milo
 ["balanced","forest","traveler","long","",4,1,1,"hood","satchel"], // Sela
 ["broad","blue","tunic","short","goatee",3,6,7,"","brooch"], // Arven
 ["slender","burgundy","tunic","braided","",5,0,0,"","belt_pouch"], // Nina
 ["balanced","earth","traveler","","short",0,6,6,"cap","satchel"], // Toran
 ["broad","forest","tunic","long","",2,4,4,"","brooch"], // Vela
 ["slender","blue","traveler","short","moustache",1,2,2,"hood","belt_pouch"], // Borin
 ["balanced","burgundy","tunic","short","",4,7,7,"cap",""] // Jora
];
export const CITY_NPC_PROFILES=Object.freeze(rows.map((row,i)=>{
 const [build,palette,clothing,cut,beard,s,h,b,headgear,accessories]=row;
 const selection=Object.freeze({clothing,hair:cut,beard,skinColor:skin[s],hairColor:hair[h],beardColor:hair[b],headgear,accessories});
 const appearance=Object.freeze({bodyId:"ctl.body.human."+build,preset:"villager",palette,selection,held:Object.freeze({main:null,off:null}),player:false});
 const fallback=Object.freeze({build,color:colors[palette],skin:skin[s],hair:hair[h],hairCut:cut,beard,beardColor:hair[b],headgear});
 return Object.freeze({id:"city-bg-"+i+".appearance.v1",actorId:"city-bg-"+i,version:CITY_NPC_APPEARANCE_VERSION,appearance,fallback});
}));
const profiles=new Map(CITY_NPC_PROFILES.map(p=>[p.actorId,p]));
export const cityNpcProfile=id=>profiles.get(id)||null;
