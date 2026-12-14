import {getNarrative} from "./narrative.js?v=1.1.0";
import {INTRO_SLIDES,INTRO_SEEN_KEY} from "../story/intro.js?v=1.0.0";
export async function playWorldIntro(){const menu=document.getElementById("mainMenu");const wasInert=menu.inert;menu.inert=true;try{return await getNarrative().play(INTRO_SLIDES,{chapter:"Wielkie Kroniki · The Great Chronicles",skipLabel:"Pomiń intro"});}finally{menu.inert=wasInert;}}
function seen(){try{return localStorage.getItem(INTRO_SEEN_KEY)==="1";}catch{return false;}}
export const startupIntro=seen()?Promise.resolve("already-seen"):playWorldIntro().then(result=>{try{localStorage.setItem(INTRO_SEEN_KEY,"1");}catch{}return result;});
