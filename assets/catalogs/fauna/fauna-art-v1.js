export const FAUNA_DIRECTIONS=Object.freeze(["south","west","east","north"]);
export const FAUNA_CLIPS=Object.freeze({idle:{frames:4,ms:260,loop:true},walk:{frames:4,ms:125,loop:true},flee:{frames:4,ms:80,loop:true},hit:{frames:4,ms:125,loop:false},death:{frames:4,ms:250,loop:false}});
export const FAUNA_ART=Object.freeze({
  "rabbit": {
    "id": "ctl.fauna.rabbit.v1",
    "name": "Królik",
    "atlas": "assets/sprites/fauna/rabbit/v1/atlas.svg",
    "directions": {
      "south": "assets/sprites/fauna/rabbit/v1/south.svg",
      "west": "assets/sprites/fauna/rabbit/v1/west.svg",
      "east": "assets/sprites/fauna/rabbit/v1/east.svg",
      "north": "assets/sprites/fauna/rabbit/v1/north.svg"
    },
    "cell": 64,
    "columns": 4,
    "rows": 20,
    "anchor": {
      "x": 32,
      "y": 39
    },
    "status": "review"
  },
  "roe": {
    "id": "ctl.fauna.roe.v1",
    "name": "Sarna",
    "atlas": "assets/sprites/fauna/roe/v1/atlas.svg",
    "directions": {
      "south": "assets/sprites/fauna/roe/v1/south.svg",
      "west": "assets/sprites/fauna/roe/v1/west.svg",
      "east": "assets/sprites/fauna/roe/v1/east.svg",
      "north": "assets/sprites/fauna/roe/v1/north.svg"
    },
    "cell": 64,
    "columns": 4,
    "rows": 20,
    "anchor": {
      "x": 32,
      "y": 39
    },
    "status": "review"
  },
  "raven": {
    "id": "ctl.fauna.raven.v1",
    "name": "Kruk",
    "atlas": "assets/sprites/fauna/raven/v1/atlas.svg",
    "directions": {
      "south": "assets/sprites/fauna/raven/v1/south.svg",
      "west": "assets/sprites/fauna/raven/v1/west.svg",
      "east": "assets/sprites/fauna/raven/v1/east.svg",
      "north": "assets/sprites/fauna/raven/v1/north.svg"
    },
    "cell": 64,
    "columns": 4,
    "rows": 20,
    "anchor": {
      "x": 32,
      "y": 39
    },
    "status": "review"
  }
});
export function faunaFrame(clip,direction,elapsed){const key=Object.hasOwn(FAUNA_CLIPS,clip)?clip:"idle",def=FAUNA_CLIPS[key],di=Math.max(0,FAUNA_DIRECTIONS.indexOf(direction)),f=Math.floor(Math.max(0,Number.isFinite(elapsed)?elapsed:0)/def.ms);const frame=def.loop?f%def.frames:Math.min(def.frames-1,f);return {x:frame*64,y:(Object.keys(FAUNA_CLIPS).indexOf(key)*4+di)*64,w:64,h:64,frame};}
