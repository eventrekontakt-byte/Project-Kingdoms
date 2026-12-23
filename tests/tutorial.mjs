import assert from "node:assert/strict";
import {TOPICS,normalizeTutorial} from "../ui/tutorial.js";
import {chooseActiveTask} from "../systems/quest-feedback.js";
assert.equal(Object.keys(TOPICS).length,15);
assert.deepEqual(normalizeTutorial({enabled:false,seen:["movement","movement","invalid"]}),{enabled:false,seen:["movement"]});
const side={id:"s",category:"personal",status:"accepted"},main={id:"m",category:"main",status:"in_progress"};
assert.equal(chooseActiveTask([side,main],null),main);assert.equal(chooseActiveTask([side,main],"s"),side);assert.equal(chooseActiveTask([{...main,status:"success"}],"m"),null);
console.log("Tutorial and quest tracker policy PASS");

