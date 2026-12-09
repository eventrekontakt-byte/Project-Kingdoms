// GMS 1.0 M02/M03. Scenarios and narrative lifepath are draft inputs, not classes or awarded resources.
export const ATTRIBUTES=Object.freeze({STR:"Siła",DEX:"Zręczność",END:"Wytrzymałość",INT:"Inteligencja",CHA:"Charyzma",PER:"Percepcja",WIL:"Siła woli",LDR:"Przywództwo"});
export const ATTRIBUTE_KEYS=Object.keys(ATTRIBUTES);
export const START_BUDGET=80, START_MIN=6, START_MAX=14;
export const SCENARIOS=Object.freeze({wanderer:"Wędrowiec",farm_worker:"Pracownik chłopski",farmer:"Rolnik",apprentice:"Uczeń rzemieślniczy",master_craftsman:"Mistrz rzemiosła",merchant:"Kupiec",innkeeper:"Karczmarz",mercenary:"Najemnik",soldier:"Żołnierz",scholar:"Uczony",magic_adept:"Adept magii",criminal:"Przestępca",impoverished_noble:"Zubożały szlachcic",landowner:"Właściciel ziemski",heir:"Dziedzic"});
export const LIFE_FIELDS=Object.freeze({origin:"Pochodzenie społeczne",childhood:"Dzieciństwo",youth:"Dorastanie",adulthood:"Dotychczasowe życie",innate:"Cechy wrodzone / predyspozycje",acquired:"Cechy nabyte"});
// Lifepath balance v1: equal +2 per stage; stable IDs; never edit v1 in-place after release.
export const LIFEPATH_VERSION=1;
export const LIFEPATH_STAGES=[
  {
    "id": "origin",
    "title": "Pochodzenie rodzinne",
    "question": "W jakiej rodzinie przyszedłeś na świat?",
    "options": [
      {
        "id": "farm",
        "label": "Rodzina rolników",
        "description": "Od małego znałeś ciężką pracę na polach i rytm pór roku.",
        "modifiers": {
          "STR": 1,
          "END": 1
        }
      },
      {
        "id": "artisan",
        "label": "Rodzina rzemieślników",
        "description": "Dorastałeś w warsztacie, wśród narzędzi i precyzyjnej pracy.",
        "modifiers": {
          "DEX": 1,
          "INT": 1
        }
      },
      {
        "id": "merchant",
        "label": "Rodzina kupców",
        "description": "Przy stole słyszałeś rozmowy o targach, cenach i dalekich podróżach.",
        "modifiers": {
          "CHA": 1,
          "INT": 1
        }
      },
      {
        "id": "soldier",
        "label": "Rodzina żołnierzy",
        "description": "W domu ceniono dyscyplinę, sprawność i służbę.",
        "modifiers": {
          "END": 1,
          "LDR": 1
        }
      },
      {
        "id": "scholar",
        "label": "Rodzina uczonych",
        "description": "Księgi, mapy i pytania były częścią twojej codzienności.",
        "modifiers": {
          "INT": 1,
          "PER": 1
        }
      },
      {
        "id": "noble",
        "label": "Rodzina szlachecka",
        "description": "Od najmłodszych lat poznawałeś etykietę i odpowiedzialność za innych.",
        "modifiers": {
          "CHA": 1,
          "LDR": 1
        }
      }
    ]
  },
  {
    "id": "innate",
    "title": "Predyspozycje wrodzone",
    "question": "Co wyróżniało cię od najmłodszych lat?",
    "options": [
      {
        "id": "strong",
        "label": "Niezwykła siła",
        "description": "Z łatwością podnosiłeś ciężary, które przerastały rówieśników.",
        "modifiers": {
          "STR": 1,
          "END": 1
        }
      },
      {
        "id": "nimble",
        "label": "Zwinność",
        "description": "Miałeś szybki refleks i pewną rękę.",
        "modifiers": {
          "DEX": 1,
          "PER": 1
        }
      },
      {
        "id": "curious",
        "label": "Dociekliwość",
        "description": "Zadawałeś pytania i znajdowałeś związki, których inni nie dostrzegali.",
        "modifiers": {
          "INT": 1,
          "PER": 1
        }
      },
      {
        "id": "resolve",
        "label": "Silny charakter",
        "description": "Trudno było cię zniechęcić, nawet gdy zadanie wydawało się niemożliwe.",
        "modifiers": {
          "WIL": 1,
          "END": 1
        }
      },
      {
        "id": "eloquent",
        "label": "Łatwość nawiązywania kontaktów",
        "description": "Bez trudu zjednywałeś sobie obcych i rozumiałeś ich nastroje.",
        "modifiers": {
          "CHA": 1,
          "PER": 1
        }
      },
      {
        "id": "leader",
        "label": "Naturalne przywództwo",
        "description": "Rówieśnicy zwracali się do ciebie, gdy trzeba było podjąć decyzję.",
        "modifiers": {
          "LDR": 1,
          "WIL": 1
        }
      }
    ]
  },
  {
    "id": "childhood",
    "title": "Dzieciństwo",
    "question": "Na czym spędzałeś większość czasu?",
    "options": [
      {
        "id": "fields",
        "label": "Pomoc przy gospodarstwie",
        "description": "Nosiłeś wodę, opiekowałeś się zwierzętami i pomagałeś przy zbiorach.",
        "modifiers": {
          "STR": 1,
          "END": 1
        }
      },
      {
        "id": "workshop",
        "label": "Zabawa w warsztacie",
        "description": "Rozbierałeś przedmioty i próbowałeś tworzyć własne.",
        "modifiers": {
          "DEX": 1,
          "INT": 1
        }
      },
      {
        "id": "woods",
        "label": "Wędrówki po lasach",
        "description": "Poznawałeś ścieżki, zwierzęta i ślady pozostawione na ziemi.",
        "modifiers": {
          "PER": 1,
          "END": 1
        }
      },
      {
        "id": "books",
        "label": "Nauka czytania",
        "description": "Spędzałeś długie godziny nad księgami, ćwicząc pamięć i cierpliwość.",
        "modifiers": {
          "INT": 1,
          "WIL": 1
        }
      },
      {
        "id": "streets",
        "label": "Życie na ulicach",
        "description": "Uczyłeś się unikać kłopotów i zdobywać zaufanie nieznajomych.",
        "modifiers": {
          "DEX": 1,
          "CHA": 1
        }
      },
      {
        "id": "games",
        "label": "Organizowanie zabaw",
        "description": "Wymyślałeś reguły i rozstrzygałeś spory wśród rówieśników.",
        "modifiers": {
          "LDR": 1,
          "CHA": 1
        }
      }
    ]
  },
  {
    "id": "youth",
    "title": "Dorastanie",
    "question": "Czego uczyłeś się w młodości?",
    "options": [
      {
        "id": "militia",
        "label": "Ćwiczenia w miejscowej milicji",
        "description": "Poznałeś podstawy walki, musztry i wysiłku fizycznego.",
        "modifiers": {
          "STR": 1,
          "LDR": 1
        }
      },
      {
        "id": "apprentice",
        "label": "Nauka u rzemieślnika",
        "description": "Praktykowałeś pod okiem mistrza i poprawiałeś swoje błędy.",
        "modifiers": {
          "DEX": 1,
          "INT": 1
        }
      },
      {
        "id": "caravan",
        "label": "Podróże z karawaną",
        "description": "Poznałeś szlaki handlowe i obyczaje innych społeczności.",
        "modifiers": {
          "CHA": 1,
          "PER": 1
        }
      },
      {
        "id": "school",
        "label": "Nauka u nauczyciela",
        "description": "Opanowywałeś trudne zagadnienia i systematyczną pracę.",
        "modifiers": {
          "INT": 1,
          "WIL": 1
        }
      },
      {
        "id": "hunt",
        "label": "Łowy i tropienie",
        "description": "Wymagające wyprawy nauczyły cię cierpliwości i uważności.",
        "modifiers": {
          "DEX": 1,
          "PER": 1
        }
      },
      {
        "id": "community",
        "label": "Pomoc lokalnej wspólnocie",
        "description": "Organizowałeś zadania i pomagałeś rozwiązywać codzienne problemy.",
        "modifiers": {
          "CHA": 1,
          "LDR": 1
        }
      }
    ]
  },
  {
    "id": "adulthood",
    "title": "Dotychczasowe życie",
    "question": "Czym zajmowałeś się przed rozpoczęciem kampanii?",
    "options": [
      {
        "id": "labor",
        "label": "Praca fizyczna",
        "description": "Utrzymywałeś się dzięki ciężkiej, uczciwej pracy.",
        "modifiers": {
          "STR": 1,
          "END": 1
        }
      },
      {
        "id": "trade",
        "label": "Handel i podróże",
        "description": "Zawierałeś transakcje i uczyłeś się rozpoznawać dobrą okazję.",
        "modifiers": {
          "CHA": 1,
          "INT": 1
        }
      },
      {
        "id": "service",
        "label": "Służba wojskowa",
        "description": "Życie w oddziale nauczyło cię współpracy i dyscypliny.",
        "modifiers": {
          "END": 1,
          "LDR": 1
        }
      },
      {
        "id": "craft",
        "label": "Rzemiosło",
        "description": "Doskonaliłeś precyzję i umiejętność rozwiązywania problemów.",
        "modifiers": {
          "DEX": 1,
          "INT": 1
        }
      },
      {
        "id": "travel",
        "label": "Wędrówki bez stałego domu",
        "description": "Radziłeś sobie na nieznanych drogach i w trudnych warunkach.",
        "modifiers": {
          "PER": 1,
          "WIL": 1
        }
      },
      {
        "id": "care",
        "label": "Opieka nad innymi",
        "description": "Dbałeś o ludzi, którzy polegali na twojej pomocy.",
        "modifiers": {
          "CHA": 1,
          "WIL": 1
        }
      }
    ]
  },
  {
    "id": "acquired",
    "title": "Doświadczenie życiowe",
    "question": "Jakie wydarzenie najbardziej cię ukształtowało?",
    "options": [
      {
        "id": "hardship",
        "label": "Przetrwanie ciężkiej zimy",
        "description": "Niedostatek i trudne warunki nauczyły cię wytrwałości.",
        "modifiers": {
          "END": 1,
          "WIL": 1
        }
      },
      {
        "id": "rescue",
        "label": "Uratowanie człowieka z opresji",
        "description": "Szybka decyzja i wysiłek pozwoliły ci pomóc drugiej osobie.",
        "modifiers": {
          "STR": 1,
          "PER": 1
        }
      },
      {
        "id": "dispute",
        "label": "Rozwiązanie konfliktu",
        "description": "Dzięki rozmowie powstrzymałeś spór przed eskalacją.",
        "modifiers": {
          "CHA": 1,
          "LDR": 1
        }
      },
      {
        "id": "invention",
        "label": "Stworzenie własnego wynalazku",
        "description": "Długie próby doprowadziły cię do praktycznego rozwiązania.",
        "modifiers": {
          "INT": 1,
          "DEX": 1
        }
      },
      {
        "id": "loss",
        "label": "Utrata dotychczasowego domu",
        "description": "Musiałeś od nowa zbudować swoje życie i zaufać sobie.",
        "modifiers": {
          "WIL": 1,
          "PER": 1
        }
      },
      {
        "id": "responsibility",
        "label": "Przejęcie odpowiedzialności za grupę",
        "description": "Inni polegali na twoich decyzjach w trudnej chwili.",
        "modifiers": {
          "LDR": 1,
          "END": 1
        }
      }
    ]
  }
];
// Preset histories are provisional narrative mappings, not starting resource grants.
export const SCENARIO_HISTORIES=Object.freeze({"wanderer":["farm","resolve","woods","caravan","travel","loss"],"farm_worker":["farm","strong","fields","community","labor","hardship"],"farmer":["farm","strong","fields","community","labor","responsibility"],"apprentice":["artisan","nimble","workshop","apprentice","craft","invention"],"master_craftsman":["artisan","curious","workshop","apprentice","craft","invention"],"merchant":["merchant","eloquent","streets","caravan","trade","dispute"],"innkeeper":["merchant","eloquent","streets","community","trade","dispute"],"mercenary":["soldier","strong","woods","militia","service","rescue"],"soldier":["soldier","resolve","games","militia","service","responsibility"],"scholar":["scholar","curious","books","school","craft","invention"],"magic_adept":["scholar","resolve","books","school","travel","invention"],"criminal":["farm","nimble","streets","hunt","travel","loss"],"impoverished_noble":["noble","leader","books","militia","travel","loss"],"landowner":["noble","leader","fields","community","care","responsibility"],"heir":["noble","leader","games","school","care","responsibility"]});
export function scenarioHistory(id){
 const values=SCENARIO_HISTORIES[id];if(!Object.hasOwn(SCENARIO_HISTORIES,id)||!Array.isArray(values))return null;
 const choices=Object.fromEntries(LIFEPATH_STAGES.map((s,i)=>[s.id,values[i]]));
 return lifepathModifiers(choices)?choices:null;
}
export function lifepathModifiers(choices,{partial=false}={}){
 if(!choices||typeof choices!=="object"||Array.isArray(choices)||Object.keys(choices).some(k=>!LIFEPATH_STAGES.some(s=>s.id===k)))return null;
 const result=Object.fromEntries(ATTRIBUTE_KEYS.map(k=>[k,0]));
 for(const stage of LIFEPATH_STAGES){
  if(!Object.hasOwn(choices,stage.id)&&partial)continue;
  const option=stage.options.find(x=>x.id===choices[stage.id]);if(!option)return null;
  for(const [key,value] of Object.entries(option.modifiers))result[key]+=value;
 }
 return result;
}
export function profileEffectiveAttributes(profile){return effectiveAttributes(profile.attributes,profile.version===2?lifepathModifiers(profile.lifepath):{});}
export function balancedAttributes(){return Object.fromEntries(ATTRIBUTE_KEYS.map(k=>[k,10]));}
export function pointsUsed(a){return ATTRIBUTE_KEYS.reduce((s,k)=>s+a[k],0);}
export function validStartingAttributes(a){return !!a&&ATTRIBUTE_KEYS.every(k=>Number.isInteger(a[k])&&a[k]>=START_MIN&&a[k]<=START_MAX)&&pointsUsed(a)===START_BUDGET;}
export function defaultProfile(){return {version:1,scenario:"wanderer",attributes:balancedAttributes(),lifepath:Object.fromEntries(Object.keys(LIFE_FIELDS).map(k=>[k,""]))};}
export function normalizeProfile(p){
 if(!p||![1,2].includes(p.version)||!Object.hasOwn(SCENARIOS,p.scenario)||!validStartingAttributes(p.attributes)||!p.lifepath)return null;
 if(p.version===2){
  if(p.lifepathVersion!==LIFEPATH_VERSION||p.creationMode!==undefined&&!['custom','preset'].includes(p.creationMode))return null;
  if(p.creationMode==='custom'&&p.scenario!=='wanderer')return null;
  if(p.creationMode==='preset'){const expected=scenarioHistory(p.scenario);if(!expected||LIFEPATH_STAGES.some(s=>p.lifepath[s.id]!==expected[s.id]))return null;}
  const modifiers=lifepathModifiers(p.lifepath);if(!modifiers)return null;
  return {version:2,lifepathVersion:LIFEPATH_VERSION,scenario:p.scenario,attributes:Object.fromEntries(ATTRIBUTE_KEYS.map(k=>[k,p.attributes[k]])),lifepath:Object.fromEntries(LIFEPATH_STAGES.map(s=>[s.id,p.lifepath[s.id]])),modifiers,...(p.creationMode===undefined?{}:{creationMode:p.creationMode})};
 }
 const fields=Object.keys(LIFE_FIELDS);
 if(fields.some(k=>typeof p.lifepath[k]!=="string"||p.lifepath[k].length>160))return null;
 return {version:1,scenario:p.scenario,attributes:Object.fromEntries(ATTRIBUTE_KEYS.map(k=>[k,p.attributes[k]])),lifepath:Object.fromEntries(fields.map(k=>[k,p.lifepath[k].trim()]))};
}
export function effectiveAttributes(base,modifiers={}){
 return Object.fromEntries(ATTRIBUTE_KEYS.map(k=>{if(!Number.isFinite(base?.[k]))throw Error("Invalid base attribute "+k);const m=modifiers[k]??0;if(!Number.isFinite(m))throw Error("Invalid modifier "+k);return [k,Math.min(30,Math.max(1,base[k]+m))];}));
}
export function derivedStats(a,{magicPredisposed=false}={}){
 const {STR,DEX,END,INT,WIL}=a;return {hpMax:60+4*END,energyMax:60+4*END,manaBase:magicPredisposed?20+3*WIL+2*INT:null,carryKg:10+3*STR,learningMultiplier:1+.025*(INT-10),movementMultiplier:1+.015*(DEX-10),meleeMultiplier:1+.025*(STR-10)};
}
