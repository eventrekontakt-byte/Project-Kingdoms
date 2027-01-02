import {setStationActors,stationAccess} from "../systems/station-access.js?v=1.0.0";
import {PARTY_MISSIONS,isPartyMission,partyMissionView,applyPartyMission,partyMissionTarget,settleDepartedMissions} from "../systems/party-missions.js?v=1.0.0";
import {partyScoutBonus,partyNegotiationBonus,partySupportCandidate,recordScoutDiscovery} from "../systems/party-support.js?v=1.0.0";
import {employmentOffers,completeEmployment} from "../systems/employment.js?v=1.0.0";
import {professionExams,certifyProfession} from "../systems/professions.js?v=1.0.0";
import {studyBook} from "../systems/book-study.js?v=1.0.0";
import {normalizeCityEconomy,dynamicCatalog,dynamicTarget,dynamicTopics,applyDynamicTopic,syncDynamicContracts} from "../systems/dynamic-contracts.js?v=1.0.0";
import {normalizeSocialSkills} from "../systems/social-checks.js?v=1.0.0";
import {NOTICE_BOARD_ID,BOARD_QUEST_IDS,CITY_BOARD_QUEST_IDS,isNoticeBoard,boardName,registerNoticeBoard,boardNear,notices as boardNotices,takeNotice,drawNoticeBoard} from "./notice-board.js?v=1.0.0";
import {openNoticeBoard} from "../ui/notice-board.js?v=1.0.0";
import {LAB,KUBA,DEV_HOSTILES,VILLAGE_HOSTILES,beginVillageEncounter,resolveVillageEncounter} from "../systems/party-combat.js?v=1.8.30";
import {labBundle,labResident,prepareLab,warpLab,addLabPartner,roundLab,drawLab,giveLab,kits,LAB_KEY,WILD} from "./lab.js?v=1.0.0";
import {RECIPES as labRecipes} from "../systems/crafting-catalog.js?v=1.0.0";
import {withJasonHistory} from "../story/chapter-one.js?v=1.0.2";
import {privateNightEntry,darkInterior,followThroughDoor,planPartyPortal,followsPortal,stepRefugees,resetRefugeeMotion} from "./campaign-polish.js?v=1.0.2";
import {interactionProfile,interactionAppearance,interactionTarget,sameInteractionPosition,objectAtPointer,canUseObjects} from "../systems/object-use.js?v=1.0.0";
import {normalizeSpecializations} from "../systems/specializations.js?v=1.0.0";
import {trainingLessons,trainSkill} from "../systems/training.js?v=1.0.0";
import {developedAttributes,awardGeneralXP,normalizeProgression} from "../systems/progression.js?v=1.0.0";
import {excursionRoute,excursionContext} from "./world-atlas.js?v=2.0.0";
import {battleMap,createRoadFight} from "../systems/road-fight.js?v=1.0.0";
import {playJourney,rememberRoadEvent} from "../ui/journey.js?v=1.0.0";
import {openAtlas} from "../ui/world-atlas.js?v=2.0.0";
import {regionalDnsSnapshot} from "./dns-regional.js?v=1.0.0";
import {syncEstateProduction} from "../systems/estate-production.js?v=1.0.0";
import {openTradeWindow,closeTradeWindow} from "../ui/trade.js?v=1.0.0";
import {itemIconPath,itemIcon} from "../ui/item-art.js?v=1.0.0";
import {residentWelcome,residentWork,residentWorkDifficulty,residentAbout,residentActivity,residentNeeds,residentLocal,residentTradeIntro,villageQuestBrief,questResponse} from "./resident-dialogue.js?v=1.0.0";
import {estateManager,canOffer,abandoned,furnished} from "./estate.js?v=1.0.0";
import {drawEstate,drawEstateRoom,openEstate} from "../ui/estate.js?v=1.0.0";
let estates=null;
import {conversation} from "./npc-social.js?v=1.1.0";
import {createNpcWorld,createNamedPopulation,residentOptions,contact} from "./npc-world.js?v=1.3.0";
import {residentAwayPhase} from "./npc-day.js?v=1.2.0";
import {marketPanel,exchange,exchangeBasket,tradeInfo,settle as settleVillage} from "./brzezina-market.js?v=1.3.0";
import {threshold,whereabouts} from "./brzezina-day.js?v=1.4.0";
import {village,villageState,populate,present,placeReturningInnGuest,walk,tasks,choices,act} from "./brzezina-life.js?v=1.5.0";
import {goalView} from "./city-goals.js?v=1.0.0";
import {promiseList,promiseLabel,pledgeOption,promise,reputation,checkDeadline} from "./city-reputation.js?v=1.2.0";
import {familyView} from "./city-family.js?v=1.1.0";
import {canRob,robBread} from "./city-crime.js?v=1.1.0";
import {laborStatus} from "./city-labor.js?v=1.1.0";
import {career} from "./city-trade.js?v=1.7.0";
import {homeView,provisionOptions,giveProvision} from "./city-home.js?v=1.5.0";
import {openCraftWindow,closeCraftWindow} from "../ui/crafting.js?v=1.0.0";
import {craftingNotice,craftActions,normalizeCraftingSkills,craftingRecipes,craftBatch,repairItem,salvageItem,improveItem} from "../systems/brzezina-crafting.js?v=1.0.0";
import {registerFishing,fishingSpot,fishStock,fishAt} from "../systems/brzezina-fishing.js?v=1.0.0";
import {registerBrzezinaMining,depositCells} from "./brzezina-mining.js?v=1.0.0";
import {miningNotice} from "../systems/mining.js?v=1.0.0";
import {enqueueMining} from "./mining-art.js?v=1.0.0";
import {registerFarming,farmNotice} from "../systems/brzezina-farming.js?v=1.0.2";
import {registerForestry,forestryNotice} from "../systems/brzezina-forestry.js?v=1.0.2";
import {loadBrzezinaDev,isBrzezinaDevMap} from "./mfs/brzezina-dev.js?v=1.0.0";
import {prepareBrzezinaArtwork,drawBrzezina} from "./brzezina-artwork.js?v=2.5.0";
import {prepareBrzezinaResources} from "./brzezina-resources.js?v=1.0.0";
import {prepareBrzezinaAges} from "./ages-brzezina.js?v=1.3.0";
import {HIDEOUT_KEYS,CATACOMB_KEYS,catacombAgesOptions,isUndergroundSide} from "./side-catacomb.js?v=1.0.0";
import {CAVE_KEYS,MINE_KEYS,caveAgesOptions,registerCaveMining,caveDepositCells} from "./side-cave.js?v=1.0.0";
import {valleyRoutes,buildValleyLinks,valleyGuide,HIDE_ROUTE_ID,HIDE_ROUTE_KEYS,HIDE_ROUTE_MAPS,MINE_ROUTE_ID,MINE_ROUTE_MAPS,MINE_ROUTE_KEYS,SIDE_ROUTE_ID,SIDE_ROUTE_MAPS,SIDE_ROUTE_KEYS,CAVE_ROUTE_ID,CAVE_ROUTE_MAPS,CAVE_ROUTE_KEYS,isCaveRouteMap,buildCaveRouteLinks,isSideRouteMap,buildWesternRouteLinks,sideRouteGate,sideRouteExit,planSideRouteTravel} from "./side-route.js?v=1.0.0";
import {VALLEY_PROFILES,loadAgesDev,isAgesDevMap,isAgesExterior,AGES_TEST_ID,AGES_WILD_ID,AGES_TEST_IDS,SIDE_FOREST_ID,SIDE_RIVER_ID,SIDE_WATCHTOWER_ID,SIDE_CAVE_ID,SIDE_CAVE_APPROACH_ID,SIDE_CATACOMB_ID,SIDE_MINE_ID,MINE_APPROACH,HIDEOUT_ID,HIDEOUT_APPROACH,isSidePilot} from "./mfs/ages-dev-r050109.js?v=050109";
import {prepareAgesArtwork,drawAges,newAgesSeed,agesOptions} from "./ages-visual.js?v=1.9.0";
import {isBiomeId} from "./ages-biomes.js?v=1.2.0";
import {setupTutorial,enqueueTutorial,pumpTutorial,tutorialActive,resetTutorialQueue} from "../ui/tutorial.js?v=1.0.1";
import {chooseActiveTask} from "../systems/quest-feedback.js?v=1.1.0";
import {reactionIds,reactionGraph,alreadyReacted,currentGoal,questMarkers} from "../systems/quest-feedback.js?v=1.1.0";
import {heroStep,scanNPCs,resetSteps} from "./sfx.js?v=1.0.0";
import {createFogRenderer,isObserved} from "./fog-of-war.js?v=1.0.0";
import {weatherAt,outdoorMap,observationRadius,createExplorer,drawAtmosphere} from "../systems/environment.js?v=1.0.0";
import {getNarrative} from "../ui/narrative.js?v=1.2.3";
import {startStartup,playWorldIntro} from "../ui/startup-intro.js?v=1.2.3";
import {nearbyDialogueActor,dialoguePresentation,selectDialogueChoice,beginDialogue,markDialogueOption,dialogueOptionUsed,rememberDialogueChoice} from "../systems/dialogue.js?v=1.4.0";
import {jasonAwakening} from "../story/jason-awakening.js?v=1.2.1";
import {initializeStartingBaggage,BAGGAGE_ID} from "../systems/starting-baggage.js?v=1.2.1";
import {setupInventory} from "../ui/inventory.js?v=1.8.25";
import {setupCharacterSheet} from "../ui/character-sheet.js?v=1.7.0";
import {setupJournal} from "../ui/journal.js?v=1.2.0";
import {normalizeJournal,recordHeard,trackedQuest} from "../systems/journal.js?v=1.2.0";
import {INN_ADVENTURER,recruitInnAdventurer,innRecruitmentView,syncInnAdventurerPresence,JASON,SCOUT,normalizeEncounter,recruitJason,recruitJasonAtAwakening,partyOrder,companionAutonomyView,reconcileCompanion,labParty,actorMarker,actorBlocks,yieldCompanion,isYieldableActor,canQueueCombatAction,combatActive,combatView,playerCombatAction,stepEncounter,encounterSecond,manageableCompanion,stepCompanionMovement,advanceEncounterClock,setCompanionAutoSupply,setCompanionRoles,changeCompanionDevelopment,trainCompanionAttribute,selectNextEnemy,spawnDevGroup,devHostileMarkers,isHostileId,huntAction,stepRegionalCombat,combatDefense,releaseCombatBlock} from "../systems/party-combat.js?v=1.8.30";
import {createCombatFeedback,drawCombatActor} from "./combat-feedback.js?v=1.2.0";
import {createActorMotion} from "./actor-motion.js?v=1.2.0";
import {consumeItem,vitalLimits,normalizeVitals,regenerateEnergy,nearFreshWater,drinkAtStream,fillFlask,conditionEffects,conditionAttributes,conditionSummary,statusSummary,combatActionBlocked,isBrzezinaWell,wellAccess,lowNeeds} from "../systems/vitals.js?v=1.3.4";
import {itemName as inventoryItemName,inventorySummary,definition as itemDefinition,equippedArtwork,addItems,equipItem,armorMobility} from "../systems/inventory.js?v=1.2.0";
import {groundItems,nearbyWorldItems,resourceAt,resourceIndex,dropItem,pickupItem,gatherResource,initializeBrzezinaRegrowth,normalizeGatheringSkills,campaignMinute} from "../systems/world-items.js?v=1.6.0";
import {graphForActor} from "../story/dialogue-catalog.js?v=1.3.0";
import {newPrologue,needsPrologue,completePrologue,needsAwakening,completeAwakening} from "../story/prologue.js?v=1.3.0";
import {awakeningFrame,AWAKENING_MS,BLACK_OUT_MS,BLACK_IN_MS} from "../story/awakening.js?v=1.0.0";
import {setupInterface} from "../ui/interface.js?v=1.0.0";
import {drawCityArtwork,cityDepthItems,clampCityZoom,stepCityZoom,cityFitZoom} from "./city-artwork.js?v=0.3.53";
import {prepareSideResources} from "./side-resources.js?v=1.0.0";
import {prepareNature} from "./nature-artwork.js?v=0.3.80";
import {createCharacterArtwork,actorAppearance,facingFromStep,depthOrder} from "./character-artwork.js?v=0.3.193";
import {createInteriorArtwork,drawInteriorArtwork} from "./mfs/interior-assets.js?v=0.3.55";
import {validateWorld} from "./mfs/validator.js?v=0.3.35";
import {PROLOGUE_VIEWS,stagingAppearance} from "./prologue-composition.js?v=1.1.0";
import {ensureFauna,faunaActors,FAUNA_SPECIES} from "../systems/fauna.js?v=1.2.0";
import {enqueueFauna,faunaArtReady} from "./fauna-artwork.js?v=1.2.0";
import {drawPrologue,preparePrologueArtwork,preparePrologueOverview} from "./prologue-artwork.js?v=1.9.2";
import {registerMfs,mfsScene} from "./mfs/core.js?v=0.3.29";
import {buildCityTripPlan,cityJourneyResidents,visibleCityVisitors} from "./city-journeys.js?v=1.0.0";
import {expireMigrationAgreements,migrationAgreementReply} from "./migration-agreement.js?v=1.0.0";
import {settleVisitor,villageMigrants,stepVillageMigrants,advanceVillageMigrantsAway} from "./migration-settlement.js?v=1.0.0";
import {assessMigration,considerMigration,migrationReply,negotiateMigration} from "./migration-admission.js?v=1.0.0";
import {loadCityR2,registryFetcher,isNewCity,createCityBackground,stepCityBackground,cityBackgroundSummary,exportCityBackground,createCityBackgroundClock,cityBackgroundRestoreClock,cityPublicNavigation} from "./city-runtime.js?v=0.3.215";
import {workshopPose} from "./city-workshop.js?v=1.2.0";
import {stationLabel,localStation,stationOptions,beginStationTask,checkedStationTask,tickStation,stationPose} from "./city-stations.js?v=1.0.5";
import {relationshipView} from "./city-relations.js?v=1.0.0";
import {socialView} from "./city-social.js?v=1.7.0";
import {cityNpcRoutineView} from "./city-npc-routine.js?v=1.2.0";
import {QUESTIONS,askResident} from "./city-dialogue.js?v=1.9.0";
import {canGreet,greetResident,offerSupply,playerMemoryView} from "./city-player.js?v=1.3.0";
import {gameMinute,cityNpcNeedsView,canSupplyCityNpc,cityNpcSupplies} from "./city-npc-needs.js?v=1.1.0";
import {clampZoom} from "../ui/minimap.js?v=0.3.29";
import {setupMinimap} from "../ui/minimap-controls.js?v=0.3.140";
import {createNPCs,stepNPCs,visibleNPCs,nearestNPC,npcDialogue,npcMoving,exportNPCState,restoreNPCState} from "./npcs.js?v=0.3.29";
import {createAmbientPopulation,resetAmbientPopulation,syncAmbientPopulation,moveAmbientPopulation,observeAmbientPopulation,focusAmbient,currentAmbientFocus,rememberAmbient,exportAmbientState,restoreAmbientState,primeAmbientPopulation} from "./dns-population.js?v=0.3.29";
import {interiorFurniture} from "./city-interiors.js?v=0.3.13";
import {TAVERN_MAP,tavernFurniture,tavernDecor} from "./interiors/templates.js?v=0.3.12";
import {START as LEGACY_START,mapSize,tileAt,blocked,transitionAt,mapName,COLORS,objectAt,doorAt,defaultDoors} from "./world.js?v=0.3.29";
import {defaultObjects,interact,interactionNear,nearbyObjects,isContainer,containerItems,transferObjectItem,objectActions,useObjectResult,isRestObject,interactionActorMarker,captiveDialogueActor} from "../systems/interactions.js?v=0.3.190";
import {nearbyBrzezinaDoors,brzezinaDoorActions,useBrzezinaDoor} from "../systems/brzezina-doors.js?v=1.0.0";
import {mealNotice,mealAccess,isDiningTable,isInnCounter} from "../systems/brzezina-meals.js?v=1.1.0";
import {activeFires,fireNotice} from "../systems/brzezina-fire.js?v=1.0.0";
import {isBrzezinaStorage,equipmentAccess,equipmentNotice} from "../systems/brzezina-equipment.js?v=1.0.1";
import {activeSeat,seatOptions,standUp} from "../systems/seating.js?v=1.0.1";
import {observationFor} from "../systems/observations.js?v=1.0.0";
import {questConditionMet,updateQuests,questPresentation,validateQuestCatalog,questProgress,expireQuestDeadlines} from "../systems/quests.js?v=1.3.0";
import {QUESTS,MAIN_PROLOGUE_ID,FINALE_READY,SHELTER_ID,MILL_ID,GOGOS_ID,OLD_MILL,MILL_ROOM,MILL_CRATE,isOldMillMap,survivorDialogue,jasonFollowup,villageJasonGraph,millJasonGraph,villageTopic,admittedBrzezina,admittedMill,storyActors,canDepart,planArrival,canMillTravel,planMillTravel,closePrologueSideQuests,SIDE_TARGETS,TRAINING_ID,CITY_MAP,CITY_TRAVEL_MINUTES,GOGOS,admittedCity,canCityTravel,planCityTravel,cityTopics,applyCityTopic,questPortalPoint} from "../story/chapter-city.js?v=1.0.9";
import {sideTopics,applySideTopic} from "../systems/chapter-sidequests.js?v=1.0.1";
import {loadOldMill} from "./mfs/old-mill.js?v=1.0.0";
import {CITY_RESIDENTS,CITY_HOME_IDS} from "./city-residents.js?v=1.0.0";
import {createCityCrowd,stepCityCrowd,yieldCityCrowd} from "./city-crowd.js?v=1.0.0";
import {castSpell,spellTargets} from "../systems/spellcasting.js?v=1.0.0";
import {normalizeMagic,maxMana,SPELLS} from "../systems/magic.js?v=1.0.0";
import {roster as brzezinaRoster} from "./brzezina-residents.js?v=1.1.0";
if(!validateQuestCatalog(QUESTS))throw Error("Nieprawidłowy katalog zadań.");
import {saveGame,loadGame,serializeGame,restoreSavedRecord} from "../save/storage.js?v=0.3.219";
import {createCampaignRegistry} from "../save/campaigns.js?v=1.0.0";
import {setupCampaignMenu} from "../ui/campaign-menu.js?v=1.5.14";
import {beginPointerDrag,dragMoved,updatePointerDrag} from "../ui/pointer-gesture.js?v=1.0.0";
import {setupControls} from "../ui/controls.js?v=1.3.1";
import {MOVE_VECTORS,localStepDuration,stepProgress,WALK_STEP_MS,KEY_DIRECTIONS,keyboardMove,MOVEMENT_PACES,resolveMovementPace,paceStepCost} from "./movement.js?v=1.1.0";
import {findRoute,localDiagonalClear} from "./pathfinding.js?v=0.3.31";
import {setupWorldMap} from "../ui/world-map.js?v=1.2.0";
import {WORLD_START,siteAt,siteForMap} from "./world-map.js";
import {CITY_BUILDINGS,CITY_GATES,cityDoorAt,cityBuildingAt,cityStepAllowed,cityGateBarrierAt,cityGateControlNear} from "./city-one.js";
import {CITY_PLOTS,plotStatus} from "./plots.js?v=0.3.14";
import {elevationAt,elevationTransition,buildingRoofLevel,ELEVATION_UNIT_METERS,resolveSurfaceStep} from "./elevation.js?v=0.3.29";
const $=id=>document.getElementById(id),canvas=$("world"),ctx=canvas.getContext("2d");
let prologueBundle=null,mfsTest=null,mfsError=null,mfsReports=[],cityBundle=null,cityError=null,natureArt=null,prologueArt=null,prologueArtPromise=null,prologueArtMode=null;
const PROLOGUE_RENDERER_KEY="kingdoms-prologue-renderer-v1";
try{$("prologueRenderer").value=localStorage.getItem(PROLOGUE_RENDERER_KEY)==="legacy"?"legacy":"ages";}catch{}
let villageRuntime=null;
let brzezinaBundle=null,brzezinaInput=null,brzezinaArt=null,brzezinaResources=null,brzezinaPromise=null,brzezinaWorldPromise=null,brzezinaRenderer=null;
const BRZEZINA_RENDERER_KEY="kingdoms-brzezina-renderer-v1";
try{$("brzezinaRenderer").value=localStorage.getItem(BRZEZINA_RENDERER_KEY)==="legacy"?"legacy":"ages";}catch{}
let millInput=null,millArt=null,millPromise=null;
let agesInput=null,agesArt=null,sideResources=null,agesSeed=null,agesFXTime=0,agesWaterVisible=false,activeAgesSession=false;
const agesInputs=new Map(),sideRouteVisuals=new Map();
let agesSessionId=null,sideRouteLinks=null;
const fishingPilot=id=>[SIDE_RIVER_ID,"crossing_001","river_nyra_west_001"].includes(id);
const agesKeys=id=>valleyRoutes.has(id)?valleyRoutes.get(id).keys:Object.hasOwn(VALLEY_PROFILES,id)?{save:`kingdoms-side-${id}-v1`,seed:`kingdoms-side-${id}-seed-v1`,profile:`kingdoms-side-${id}-profile-v1`}:id===HIDE_ROUTE_ID?HIDE_ROUTE_KEYS:id===HIDEOUT_ID?HIDEOUT_KEYS:id===MINE_ROUTE_ID?MINE_ROUTE_KEYS:id===SIDE_MINE_ID?MINE_KEYS:id===SIDE_CATACOMB_ID?CATACOMB_KEYS:id===CAVE_ROUTE_ID?CAVE_ROUTE_KEYS:id===SIDE_CAVE_ID?CAVE_KEYS:id===SIDE_ROUTE_ID?SIDE_ROUTE_KEYS:id===SIDE_WATCHTOWER_ID?{save:"kingdoms-side-watchtower-v1",seed:"kingdoms-side-watchtower-seed-v1",profile:"kingdoms-side-watchtower-profile-v1"}:id===SIDE_RIVER_ID?{save:"kingdoms-side-nyra-east-v1",seed:"kingdoms-side-nyra-east-seed-v1",profile:"kingdoms-side-nyra-east-profile-v1"}:id===SIDE_FOREST_ID?{save:"kingdoms-side-forest-west-v1",seed:"kingdoms-side-forest-west-seed-v1",profile:"kingdoms-side-forest-west-profile-v1"}:id===AGES_WILD_ID?{save:"kingdoms-ages-test-002-v1",seed:"kingdoms-ages-test-002-seed-v1",profile:"kingdoms-ages-test-002-profile-v1"}:{save:"kingdoms-ages-test-001-v1",seed:"kingdoms-ages-test-seed-v1",profile:"kingdoms-ages-test-profile-v1"};
const currentAgesId=()=>agesSessionId||agesInput?.bundle.manifest.mapId||AGES_TEST_ID;
const sideRouteActive=()=>activeAgesSession&&[...valleyRoutes.keys(),SIDE_ROUTE_ID,CAVE_ROUTE_ID,MINE_ROUTE_ID,HIDE_ROUTE_ID].includes(agesSessionId)&&!activeCampaignId;
const activeRouteMap=id=>valleyRoutes.has(agesSessionId)?valleyRoutes.get(agesSessionId).maps.includes(id):agesSessionId===HIDE_ROUTE_ID?HIDE_ROUTE_MAPS.includes(id):agesSessionId===MINE_ROUTE_ID?MINE_ROUTE_MAPS.includes(id):agesSessionId===CAVE_ROUTE_ID?isCaveRouteMap(id):isSideRouteMap(id);
const npcWorld=createNpcWorld();
const mapsBase=new URL("../maps/",import.meta.url).href;
try{const results=await validateWorld(mapsBase,await registryFetcher(mapsBase,false));for(const {report,bundle} of results){mfsReports.push(report);if(bundle){registerMfs(bundle);npcWorld.register(bundle);if(bundle.manifest.mapId==="mfs_test_001")mfsTest=bundle;if(bundle.manifest.mapId==="prologue_001")prologueBundle=bundle;}else if(report.mapId==="mfs_test_001")mfsError=new Error("Walidacja: "+report.counts.ERROR+" błędów");}}catch(error){mfsError=error;console.error("MFS Validator",error);}
$("bootDetail").textContent="Wczytywanie miasta i map świata…";
try{cityBundle=await loadCityR2(mapsBase);registerNoticeBoard(cityBundle);registerMfs(cityBundle);}catch(error){cityBundle=null;cityError=error;console.error("City r2 runtime",error);}
const START=cityBundle?.spawn||LEGACY_START;
const activePlots=()=>cityBundle?.plots||CITY_PLOTS;
const activePlotAt=(x,y)=>activePlots().find(p=>x>=p.bounds[0]&&x<=p.bounds[2]&&y>=p.bounds[1]&&y<=p.bounds[3])||null;
const activePlotSummary=edits=>activePlots().reduce((a,p)=>{const s=plotStatus(p,edits).status;a[s]=(a[s]||0)+1;return a;},{total:activePlots().length});
if(cityBundle)cityBundle.namedHomeIds=CITY_HOME_IDS;
const marketGraph=cityPublicNavigation(cityBundle),cityBackground=createCityBackground(cityBundle),cityNeedsClock=createCityBackgroundClock(),cityCrowd=createCityCrowd();
let cityTripPlan=null; if(cityBundle)try{cityTripPlan=buildCityTripPlan(await valleyAtlas(),cityBundle,marketGraph);}catch(error){console.warn("NPC atlas trip unavailable",error);}
 const travelPlanFor=s=>s.brzezina?cityTripPlan:null;
let namedCityRuntime=null,cityUrbanTick=-Infinity;
const state={player:{...START,z:elevationAt(START.map,START.x,START.y,START.floor)},camera:{x:START.x,y:START.y,zoom:1},clock:{day:1,hour:8,minute:0},controlMode:"joystick",paused:false,objects:defaultObjects(),doors:defaultDoors(),worldRegion:"pogranicze",worldPosition:{...WORLD_START},worldTravelMinutes:0,inventory:[],equipment:{},dialogueMemory:{},quests:{},journal:normalizeJournal(),encounter:normalizeEncounter(),buildingEdits:{},plotEdits:{},plotMode:false,selectedPlot:null,gateStates:{},crimes:0,reputation:0};
if(cityBundle)npcWorld.register(cityBundle,(s,saved)=>{
 const named=createNamedPopulation(cityBundle,CITY_RESIDENTS,saved,s);namedCityRuntime=named;cityUrbanTick=-Infinity;
 return {urban:true,scheduled:true,actors:()=>[...cityJourneyResidents(cityBackground),...named.actors()],trade:named.trade,interrupt:named.interrupt,save:named.save,reset:named.reset,away:named.away,
  tick(s,now,focus,path){
   const party=runtimeActors().filter(a=>a.vitals.hp>0&&!a.escaped);
   const namedChanged=named.tick(s,now,focus,path,[...cityJourneyResidents(cityBackground),...cityCrowd.actors,...party]);
   let urbanChanged=false;if(!cityNeedsClock.pending()&&now-cityUrbanTick>=200){cityUrbanTick=now;urbanChanged=stepCityBackground(cityBundle,cityBackground,s.player,s.doors,now,s.clock,cityBackground.find(n=>n.id===focus),cityIncident(),[...named.actors(),...party],checkedStationTask(marketGraph,cityBackground,s,s.cityTask),false,travelPlanFor(s));}
   const crowdChanged=stepCityCrowd(cityCrowd,marketGraph,s.player,s.clock,s.player.map===CITY_MAP?localExploration():null,[...cityJourneyResidents(cityBackground),...named.actors(),...party],now);
   return namedChanged||urbanChanged||crowdChanged;
  }};
});
const npcs=createNPCs();state.npcs=npcs;setStationActors(state,()=>[...npcWorld.actors(state),...cityBackground.filter(a=>a.settlement||a.migrationAgreement)]);
state.exploration={};
const explorer=createExplorer(),fogRenderer=createFogRenderer();
const initialPayload=serializeGame(state),DEV_SAVE_KEY="kingdoms-dev-sandbox-v1",registry=createCampaignRegistry();
let activeCampaignId=null,activeSeconds=0,inventoryUI=null,characterUI=null,journalUI=null;
let awakeningScene=null,awakeningDialogue=false,awakeningLocked=false,awakeningArtPromise=null,openingTreatment=null;
const heroDefeated=()=>Number.isFinite(state.player.vitals?.hp)&&state.player.vitals.hp<=0;
const menuActive=(ignoreObjectPanel=false)=>!!$("labPanel")||heroDefeated()||!!$("deathMenu")?.open||!!$("pauseMenu")?.open||!!$("worldAtlas")?.open||!!$("estatePanel")||!!$("noticeBoard")||tutorialActive()||awakeningLocked||(!ignoreObjectPanel&&!!$("objectPanel"))||inventoryUI?.active()||characterUI?.active()||journalUI?.active()||document.body.dataset.mainMenu==="true"||!$("campaignLoading").hidden||!$("narrativeScreen").hidden;
const characterArt=createCharacterArtwork({base:new URL("../",import.meta.url),onReady:()=>{characterRedraw=true;}});
let characterRedraw=false,characterVisible=false,playerFacing="south",prologueFXTime=0,prologueFXVisible=false,lastPrologueFog=null,brzezinaFXTime=0,brzezinaWaterVisible=false;
let playerAppearance={...actorAppearance(null,true),held:{main:null,off:null}};const npcAppearances=new WeakMap();
// Transient CTL animation, independent from campaign time and saved coordinates.
let objectMotion=null,spellFX=null,lastSpellCast=-Infinity;
function cancelObjectMotion(){if(objectMotion){objectMotion=null;characterRedraw=true;}$("objectActionPreview")?.remove();}
function startObjectMotion(action,object={},seat=null){
 if(!canUseObjects(state)||state.cityTask)return;
 const p=state.player,profile=interactionProfile(action,object),anchor={map:p.map,floor:p.floor,x:p.x,y:p.y};
 if(!object.geometry&&action==="door"){for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=p.x+dx,y=p.y+dy;if(doorAt(p.map,p.floor,x,y)?.id===object.id){object={...object,geometry:{x,y}};break;}}}
 const target=interactionTarget(p,object);
 const g=object.geometry,bed=profile.bed&&g?.type==="rect"&&g.w>0&&g.h>0;
 const space=seat?{x:seat.x,y:seat.y}:bed?{x:g.x+g.w/2,y:g.y+g.h/2}:{x:p.x+.5,y:p.y+.5};
 const direction=seat?.direction||target.direction,appearance=interactionAppearance(playerAppearance,profile,action);
 const motion={...profile,anchor,space,direction,appearance,action,started:null,rotation:bed&&g.h>g.w?Math.PI/2:0,objectId:object.id||""};
 if(seat)motion.seatTransition=true;objectMotion=motion;playerFacing=direction;characterRedraw=true;
 characterArt.prepareFrame(appearance,direction,profile.clip).then(ok=>{
  if(objectMotion!==motion)return;if(!ok||!sameInteractionPosition(anchor,state.player)||!canUseObjects(state)){cancelObjectMotion();return;}
  motion.started=performance.now();characterRedraw=true;
 }).catch(()=>{if(objectMotion===motion)cancelObjectMotion();});
}
function objectMotionAt(now){
 const m=objectMotion;if(!m)return null;
 if(!sameInteractionPosition(m.anchor,state.player)||!canUseObjects(state)||state.cityTask||activeNpc||menuActive(true)||document.hidden||strategic?.active()||interiorLoading){cancelObjectMotion();return null;}
 if(m.started===null)return null;
 const elapsed=Math.max(0,now-m.started);if(elapsed>=m.duration){cancelObjectMotion();return null;}
 if(m.seatTransition){const a=Math.max(0,Math.min(1,m.action==="sit"?elapsed/(m.duration*.55):1-(elapsed-m.duration*.45)/(m.duration*.55))),space={x:m.anchor.x+.5+(m.space.x-m.anchor.x-.5)*a,y:m.anchor.y+.5+(m.space.y-m.anchor.y-.5)*a};return {...m,space,elapsed};}
 return {...m,elapsed};
}

function appearance(n){
 const candidate=state.encounter?.actors?.[n.id],runtime=["ally","hostile"].includes(n.storyRole)&&!candidate?.departed?candidate:null,a=runtime||n;
 if(!npcAppearances.has(n))npcAppearances.set(n,n.storyRole==="ally"&&n.id.startsWith("prologue_001.")?stagingAppearance(n):actorAppearance(n));
 const base=npcAppearances.get(n);
 if(runtime||Array.isArray(a.inventory)&&a.equipment){const equipped=equippedArtwork(base,a.inventory,a.equipment,a.vitals);return a.surrendered?{...equipped,held:{main:null,off:null}}:equipped;}
 return base;
}
const interiorArt=createInteriorArtwork({base:new URL("../",import.meta.url),onReady:scene=>{if(state.player.map===scene.id)draw();}});
let interiorLoading=false,lastWarmKey="",lastWarmAt=0,lastDrawMap=null,interiorTransitionUntil=0,interiorTimer=0;
const interiorTypes=new Map();for(const bundle of [cityBundle,mfsTest])if(bundle)for(const building of bundle.buildings.values())for(const id of building.floorIds)interiorTypes.set(id,building.type);
// Only remembered passers-by enter a separate bounded campaign registry.
const ambient=createAmbientPopulation();

let activeNpc=null,activeDialogueMemory=null,dialogueView=null,dialogueMotion=null,heroWarmPromise=null;
function syncPlayerGear(force=false){
 const next=equippedArtwork(actorAppearance(state.player,true),state.inventory,state.equipment,state.player.vitals),changed=JSON.stringify(next)!==JSON.stringify(playerAppearance);
 if(!force&&!changed)return false;if(changed)cancelObjectMotion();playerAppearance=next;heroWarmPromise=characterArt.preparePlayer(next);characterRedraw=true;return true;
}
const DIALOGUE_CAMERA_MS=460;
let path=[],toastTimeout=null,drag=null,keyboardTimer=null,keyboardDirection=null,keyboardQueued=null,nextKeyboardTry=0;const pressedMoveKeys=new Set();let selectedPace="walk",shiftSprint=false,queuedCombatAction=null,lastFastStep=-Infinity;
// VIS 1.0: authoritative tile coordinates stay integer; visual coordinates interpolate.
const visual={x:START.x+.5,y:START.y+.5,map:START.map,floor:START.floor,
 fromX:START.x+.5,fromY:START.y+.5,toX:START.x+.5,toY:START.y+.5,
 started:0,duration:150,active:false,cameraTargetX:START.x+.5,cameraTargetY:START.y+.5,
 manualPan:false,recenter:false,lastFrame:0,lastPaint:0};
const VIS={stepMs:WALK_STEP_MS,cameraResponse:12,deadZoneX:.9,deadZoneY:.65};
const actorMotion=createActorMotion({duration:WALK_STEP_MS});
const combatFeedback=createCombatFeedback();let combatWasVisual=false;let warmedCombatKey="";
function warmCombatClips(){const roster=Object.values(state.encounter?.actors||{});if(!roster.length)return;const key=JSON.stringify([playerAppearance,roster.map(a=>[a.id,a.equipment,a.inventory])]);if(key===warmedCombatKey)return;warmedCombatKey=key;const actors=[playerAppearance,...roster.map(a=>equippedArtwork(stagingAppearance({id:a.id,storyRole:isHostileId(a.id)?"hostile":"ally"}),a.inventory,a.equipment,a.vitals))];for(const a of actors)for(const d of ["north","east","south","west"])characterArt.prepareFrame(a,d,"combat").catch(()=>{});}
function acceptCombatFeedback(events){if(!events?.length)return;combatFeedback.add(events,prologueFXTime);for(const e of events)if(e.kind==="defeat"&&isHostileId(e.target))awardGeneralXP(state,"enemy:"+e.target,25);characterRedraw=true;}
function runtimeActors(){return Object.values(state.encounter?.actors||{}).filter(a=>a.map===state.player.map&&a.floor===state.player.floor&&!a.departed);}
function storyVillageActors(){
 if(labActive())return Object.values(state.encounter.actors).filter(a=>a.map===state.player.map&&!a.escaped&&(state.encounter.members.includes(a.id)||DEV_HOSTILES.includes(a.id))).map(a=>({...a,name:a.id===KUBA?"Kuba":a.id===INN_ADVENTURER?"Marek":a.id===DEV_HOSTILES[0]?"Ork A":"Ork B",role:state.encounter.members.includes(a.id)?"Towarzysz":"Ork",storyRole:state.encounter.members.includes(a.id)?"ally":"hostile",important:true,color:state.encounter.members.includes(a.id)?"#537b96":"#99442e",skin:state.encounter.members.includes(a.id)?"#daa879":"#87a06c"}));
 return activeCampaignId&&admittedBrzezina(state)&&(isBrzezinaDevMap(state.player.map)||isOldMillMap(state.player.map)||isNewCity(state.player.map))?[...storyActors(state),...Object.values(state.encounter?.actors||{}).filter(a=>a.id===INN_ADVENTURER&&state.encounter.members.includes(a.id)&&a.floor===state.player.floor&&a.map===state.player.map&&a.vitals.hp>0)].map(a=>({...a,name:a.id===INN_ADVENTURER?"Marek":a.id===JASON?"Jason Woolf":a.id.endsWith("survivor")?"Ranny podróżny":"Uratowany podróżny",role:a.id===INN_ADVENTURER?"Poszukiwacz przygód":a.id===JASON?"Podróżnik":"Cywil",storyRole:"ally",important:true,color:"#7a6950",skin:"#d2ac87"})):[];}
function visualActorMarker(o,now,fog=null){const marker=actorMarker(state,o);if(!marker||activeCampaignId&&o.storyRole==="hostile"&&!marker.runtimeActor||!isObserved(fog,marker.runtimeActor||marker.geometry))return null;if(!marker.runtimeActor)return marker;const m=actorMotion.update(marker.runtimeActor,now);return {...marker,geometry:{...marker.geometry,x:m.x,y:m.y},visualMoving:m.moving};}
function playerAttributes(){return conditionAttributes(developedAttributes(state.player),state.player);}
function movementBurden(){const c=conditionEffects(state.player),burden=inventorySummary(state.inventory,playerAttributes().STR);return {...burden,speed:burden.speed*c.physical*c.movement*armorMobility(state.inventory,state.equipment).speed,movable:burden.movable&&c.movable,critical:c.health==="critical",stunned:!!state.player.vitals?.statusEffects?.stun,knockedDown:!!state.player.vitals?.statusEffects?.knockdown};}
function canTravel(){const b=movementBurden();if(b.movable)return true;path=[];notify(b.critical?"Stan krytyczny — ruch niedostępny.":b.knockedDown?"Przewrócenie — ruch niedostępny.":b.stunned?"Ogłuszenie — ruch niedostępny.":"Przeciążenie: odłóż część ekwipunku.");return false;}
function currentPace(b=movementBurden()){return resolveMovementPace(shiftSprint?"sprint":selectedPace,b,state.player.vitals?.energy??0,combatActive(state)&&!!(state.encounter.playerCooldown||combatDefense(state).blocking||combatDefense(state).guard));}
function refreshMovementPace(){
 const button=$("movementPace"),actual=currentPace(),requested=shiftSprint?"sprint":selectedPace;
 button.textContent=MOVEMENT_PACES[actual].label;button.dataset.pace=actual;button.hidden=!!strategic?.active();
 button.title="Tempo: "+MOVEMENT_PACES[requested].label+(actual!==requested?" (ograniczone przez kondycję lub walkę)":"")+" · Zmień kliknięciem lub V · Shift: sprint";
 button.setAttribute("aria-label",button.title);canvas.dataset.playerPace=actual;
}
function cycleMovementPace(){const list=Object.keys(MOVEMENT_PACES);selectedPace=list[(list.indexOf(selectedPace)+1)%list.length];refreshMovementPace();}
function repeatDelay(base=125){const b=movementBurden();return Math.ceil(base/Math.max(.1,b.speed*MOVEMENT_PACES[currentPace(b)].speed));}
let lastLocalStep=-Infinity,nextLocalStep=0,nextPathStep=0;
function inputDelay(dir){const d=MOVE_VECTORS[dir]||[1,0],remaining=nextLocalStep-performance.now();return remaining>0?Math.ceil(remaining):localStepDuration(d[0],d[1],movementBurden().speed*MOVEMENT_PACES[currentPace()].speed,VIS.stepMs);}
function advancePlayerVisual(now){if(!visual.active)return false;const t=stepProgress(visual.started,visual.duration,now);visual.x=visual.fromX+(visual.toX-visual.fromX)*t;visual.y=visual.fromY+(visual.toY-visual.fromY)*t;visual.z=visual.fromZ+(visual.toZ-visual.fromZ)*t;if(t>=1)visual.active=false;return true;}
function snapVisual(){
 const p=state.player;actorMotion.reset();resetSteps();nextLocalStep=0;keyboardQueued=null;keyboardDirection=null;pressedMoveKeys.clear();nextKeyboardTry=0;visual.map=p.map;visual.floor=p.floor;
 visual.x=visual.fromX=visual.toX=p.x+.5;visual.y=visual.fromY=visual.toY=p.y+.5;
 visual.z=visual.fromZ=visual.toZ=Number.isInteger(p.z)?p.z:elevationAt(p.map,p.x,p.y,p.floor);
 visual.active=false;visual.cameraTargetX=visual.x;visual.cameraTargetY=visual.y;
 visual.manualPan=false;visual.recenter=false;state.camera.x=visual.x;state.camera.y=visual.y;
}
function startVisualStep(previous,now=performance.now(),duration=VIS.stepMs,pace="walk"){
 const p=state.player;
 if(previous.map!==p.map||previous.floor!==p.floor){snapVisual();return;}
 playerFacing=facingFromStep(p.x-previous.x,p.y-previous.y,playerFacing);if(state.encounter)state.encounter.playerFacing=playerFacing;
 // Finish the previous segment at the same clock before starting the next one.
 advancePlayerVisual(now);visual.fromX=visual.x;visual.fromY=visual.y;
 visual.fromZ=Number.isFinite(visual.z)?visual.z:(previous.z??elevationAt(previous.map,previous.x,previous.y,previous.floor));
 visual.toZ=Number.isInteger(p.z)?p.z:elevationAt(p.map,p.x,p.y,p.floor);
 visual.toX=p.x+.5;visual.toY=p.y+.5;
 visual.started=now;visual.duration=duration;visual.active=true;visual.pace=pace;
 if(previous.x!==p.x||previous.y!==p.y)heroStep(tileAt(p.map,p.floor,p.x,p.y));
 visual.manualPan=false;
}
function quietPrologueOverview(){return !activeCampaignId&&state.player.map==="prologue_001"&&visual.manualPan&&canvas.dataset.prologueOverview==="true"&&!combatActive(state);}
function animateVisual(now){
 const dt=visual.lastFrame?Math.min(.05,(now-visual.lastFrame)/1000):1/60;
 visual.lastFrame=now;
 const p=state.player;showDeathIfNeeded();if(objectMotion&&(menuActive(true)||activeNpc||!sameInteractionPosition(objectMotion.anchor,p)||document.hidden||state.paused||state.encounter?.active||strategic?.active()))cancelObjectMotion();
 if(visual.map!==p.map||visual.floor!==p.floor){snapVisual();}
 const heroWasMoving=advancePlayerVisual(now);
 scanNPCs(now,p,()=>[...npcs,...ambient.actors,...cityBackground,...cityCrowd.actors,...(namedCityRuntime?.actors()||[]),...runtimeActors()],tileAt,!menuActive()&&!activeNpc&&!interiorLoading&&!document.hidden&&!state.paused&&!strategic?.active());
 if(menuActive()||activeNpc||interiorLoading||document.hidden||state.paused){keyboardQueued=null;keyboardDirection=null;pressedMoveKeys.clear();}else if((keyboardQueued||keyboardDirection)&&now>=nextKeyboardTry&&now>=nextLocalStep){const dir=keyboardQueued||keyboardDirection;keyboardQueued=null;const ok=move(dir);nextKeyboardTry=performance.now()+(ok?inputDelay(dir):90);}
 const dialogueMoving=!!dialogueMotion;
 if(dialogueMotion){const m=dialogueMotion,t=Math.max(0,Math.min(1,(now-m.started)/DIALOGUE_CAMERA_MS)),e=t*t*(3-2*t);for(const k of ["x","y","zoom"])state.camera[k]=m.from[k]+(m.to[k]-m.from[k])*e;if(t>=1){dialogueMotion=null;if(m.returning)restoreDialogueView();}}
 else if(!dialogueView&&!visual.manualPan){
  if(visual.recenter){visual.cameraTargetX=visual.x;visual.cameraTargetY=visual.y;}
  const dx=visual.x-visual.cameraTargetX,dy=visual.y-visual.cameraTargetY;
  if(Math.abs(dx)>VIS.deadZoneX)visual.cameraTargetX=visual.x-Math.sign(dx)*VIS.deadZoneX;
  if(Math.abs(dy)>VIS.deadZoneY)visual.cameraTargetY=visual.y-Math.sign(dy)*VIS.deadZoneY;
  const a=1-Math.exp(-VIS.cameraResponse*dt);
  state.camera.x+=(visual.cameraTargetX-state.camera.x)*a;
  state.camera.y+=(visual.cameraTargetY-state.camera.y)*a;
  if(visual.recenter){if(p.map==="prologue_001"&&state.camera.zoom<.999)state.camera.zoom+=(1-state.camera.zoom)*a;else if(p.map==="prologue_001"&&state.camera.zoom<1)state.camera.zoom=1;if(Math.abs(state.camera.x-visual.x)+Math.abs(state.camera.y-visual.y)<.035&&!(p.map==="prologue_001"&&state.camera.zoom<.999))visual.recenter=false;}
 }
 if(["prologue_001","brzezina_001",LAB].includes(p.map)&&!state.paused&&!menuActive()&&!document.hidden&&!strategic?.active())prologueFXTime+=dt*1000;
 if(p.map==="brzezina_001"&&brzezinaWaterVisible&&!state.paused&&!menuActive()&&!document.hidden&&!strategic?.active())brzezinaFXTime+=dt*1000;
 if(isAgesExterior(p.map)&&agesWaterVisible&&!state.paused&&!menuActive()&&!document.hidden&&!strategic?.active())agesFXTime+=dt*1000;
 // Do not redraw an idle map 60 times per second on mobile.
 const cameraMoving=visual.recenter||dialogueMoving||(!dialogueView&&!visual.manualPan&&Math.abs(visual.cameraTargetX-state.camera.x)+Math.abs(visual.cameraTargetY-state.camera.y)>.002);
 if(!menuActive()&&!document.hidden&&!state.paused&&!strategic?.active())warmNearbyInterior(now);
 const companionMoving=actorMotion.moving(runtimeActors().filter(a=>!activeCampaignId||isObserved(lastPrologueFog,a)),now),combatVisual=["prologue_001","brzezina_001",LAB].includes(p.map)&&combatFeedback.active(prologueFXTime),combatChanged=combatVisual||combatWasVisual;combatWasVisual=combatVisual;
 const spellMoving=!!spellFX;if(spellFX&&now-spellFX.at>=600)spellFX=null;
 const moving=spellMoving||heroWasMoving||visual.active||cameraMoving||!quietPrologueOverview()&&(companionMoving||(!state.paused&&combatChanged)||npcMoving(npcs,p,now)||npcMoving(ambient.actors,p,now)||npcMoving(npcWorld.actors(state),p,now)||npcMoving(cityCrowd.actors,p,now));
 if((!menuActive()||awakeningDialogue||objectMotion&&!menuActive(true))&&!document.hidden&&!strategic?.active()&&(objectMotion||interiorLoading||characterRedraw||moving||(!state.paused&&(!quietPrologueOverview()&&characterVisible||p.map==="prologue_001"&&prologueFXVisible||p.map==="brzezina_001"&&brzezinaWaterVisible||isAgesExterior(p.map)&&agesWaterVisible)&&now-visual.lastPaint>=125))&&(!dialogueMotion&&dialogueMoving||heroWasMoving&&!visual.active||now-visual.lastPaint>=(heroWasMoving||visual.active||combatVisual?24:40))){draw(true);}
 requestAnimationFrame(animateVisual);
}
const notices=[];
function clearNotices(){
 clearTimeout(toastTimeout);toastTimeout=null;notices.length=0;
 $("toast").classList.remove("visible");
}
function notify(message){
 if(!message)return;
 const el=$("toast"),text=String(message);
 if((toastTimeout&&el.textContent===text)||notices.includes(text))return;
 if(state.encounter?.active||document.body.dataset.combat==="true")clearNotices();
 if(notices.length>=3)notices.shift();
 notices.push(text);
 if(toastTimeout)return;
 function next(){
  toastTimeout=null;
  const text=notices.shift();
  if(!text){el.classList.remove("visible");return;}
  el.textContent=text;el.classList.add("visible");
  toastTimeout=setTimeout(next,Math.min(6000,Math.max(2300,text.length*48)));
 }
 next();
}
let pendingJasonReactions=[];
const questCatalog=s=>[...QUESTS,...PARTY_MISSIONS,...dynamicCatalog(s)];
function refreshQuests(announce=true){
 const closed=settleDepartedMissions(state);if(closed.length){updateJournalHud();characterRedraw=true;}
 // Prologue pilot is a local personal goal; never activate in legacy/other maps.
 const dynamicEvents=syncDynamicContracts(state,{create:(isBrzezinaDevMap(state.player.map)||isNewCity(state.player.map))&&!labActive()});
 const deadlines=[...expireQuestDeadlines(state,QUESTS),...dynamicEvents];
 const boardDev=!activeCampaignId&&(isBrzezinaDevMap(state.player.map)||isNewCity(state.player.map))&&!labActive();
 if(!boardDev&&((state.player.map!=="prologue_001"&&!(activeCampaignId&&admittedBrzezina(state)&&(isBrzezinaDevMap(state.player.map)||isOldMillMap(state.player.map)||admittedCity(state)&&isNewCity(state.player.map))))||state.player.prologue?.intro==="pending")){if(deadlines.length){if(announce)notify((deadlines[0].type==="npc_resolved"?"NPC zrealizował dostawę: ":deadlines[0].type==="cancelled"?"Potrzeba zniknęła: ":"Nie dotrzymano terminu: ")+deadlines[0].title);updateJournalHud();characterRedraw=true;}return deadlines;}
 const catalog=activeCampaignId?questCatalog(state):boardDev?questCatalog(state).filter(q=>BOARD_QUEST_IDS.has(q.id)||CITY_BOARD_QUEST_IDS.has(q.id)||q.category==="dynamic"):QUESTS.filter(q=>q.category!=="main"&&!q.id.startsWith("side."));
 const events=[...deadlines,...updateQuests(state,catalog)];
 if(announce&&deadlines.length)notify((deadlines[0].type==="npc_resolved"?"NPC zrealizował dostawę: ":deadlines[0].type==="cancelled"?"Potrzeba zniknęła: ":"Nie dotrzymano terminu: ")+deadlines[0].title);
 if(events.some(e=>e.id===MAIN_PROLOGUE_ID&&e.type==="discovered"&&["accepted","in_progress","discovered"].includes(state.quests[e.id]?.status))&&!state.journal?.tracked){state.journal||=normalizeJournal();state.journal.tracked=MAIN_PROLOGUE_ID;}
 const next=events.find(e=>e.type==="discovered"&&[SHELTER_ID,MILL_ID,GOGOS_ID].includes(e.id)&&["accepted","in_progress","discovered"].includes(state.quests[e.id]?.status));if(next){state.journal||=normalizeJournal();state.journal.tracked=next.id;}
 if(events.some(e=>e.id===GOGOS_ID&&e.type==="success")&&state.journal?.tracked===GOGOS_ID)state.journal.tracked=null;
 if(announce){const e=events.find(x=>x.type==="success")||events.find(x=>x.type==="discovered");if(e)notify((e.type==="success"?"Ukończono: ":[MAIN_PROLOGUE_ID,SHELTER_ID,MILL_ID,GOGOS_ID].includes(e.id)?"Zadanie główne: ":(e.id.startsWith("side.")||e.id===TRAINING_ID)?"Zadanie poboczne: ":"Nowy cel osobisty: ")+e.title);}
 if(announce&&activeCampaignId&&state.player.map==="prologue_001"){
  const reactions=reactionIds(events).filter(id=>!alreadyReacted(state,id));
  // A later main objective supersedes a line queued while Jason was out of reach.
  const main=reactions.filter(id=>id!=="explore").at(-1);
  if(main)pendingJasonReactions=[main];
  else if(!pendingJasonReactions.length&&reactions.includes("explore")&&!combatActive(state))pendingJasonReactions=["explore"];
 }
 if(events.length){updateJournalHud();characterRedraw=true;}
 return events;
}
function updateClock(minutes){advanceEncounterClock(state,minutes,"normal",minutes*60);estates?.age();refreshQuests();}
let cachedDay,cachedRegion,cachedWeather;
function environmentWeather(){
 if(!cachedWeather||cachedDay!==state.clock.day||cachedRegion!==state.worldRegion){
  cachedDay=state.clock.day;cachedRegion=state.worldRegion;cachedWeather=weatherAt(state.clock,cachedRegion);
 }
 return cachedWeather;
}
function localExploration(committedMove=false){
 if(strategic?.active()||!activeCampaignId&&!outdoorMap(state.player.map)&&!isUndergroundSide(state.player.map))return null;
 const p=state.player,{w,h}=mapSize(p.map),weather=environmentWeather(),outside=outdoorMap(p.map);
 const opaque=(x,y)=>{const t=tileAt(p.map,p.floor,x,y);if(["wall","rock","rampart","void"].includes(t))return true;if(t==="door"){const d=doorAt(p.map,p.floor,x,y);return !!d&&(state.doors[d.id]||d.initial)!=="open";}return false;};
 const memory=state.exploration??={},base=isUndergroundSide(p.map)?7:observationRadius(state.clock,weather,outside),scout=outside&&!combatActive(state)?partySupportCandidate(state,"scout"):null;
 const prior=memory[p.map+":"+p.floor],observed=explorer.observe({memory,map:p.map,floor:p.floor,w,h,x:p.x,y:p.y,radius:base+(scout?2:0),revision:(mfsScene(p.map)?.geometryRevision||0)+"|"+JSON.stringify(state.doors||{}),opaque});
 if(committedMove&&scout&&memory[p.map+":"+p.floor]!==prior&&memory[p.map+":"+p.floor]===observed?.record)recordScoutDiscovery(state,scout,prior,observed,base);
 return observed;
}
function refreshMinimap(force=false){minimap.refresh(force);}
function regionalBlock(x,y){return state.player.map!=="prologue_001"&&faunaActors(state).some(a=>a.hp>0&&a.x===x&&a.y===y&&FAUNA_SPECIES[a.species]?.damage);}
const privateHomes=new Set(brzezinaRoster.map(n=>n.home).filter(Boolean));
function visibleVillageDoors(){if(state.clock.hour>=6&&state.clock.hour<22)return state.doors;const scene=brzezinaBundle?.scenes.get("brzezina_001");if(!scene)return state.doors;const out={...state.doors};for(const [k,to] of scene.portals){if(privateHomes.has(to.map)){const door=scene.doors.get(k);if(door)out[door.id]="locked";}}return out;}
function nightEntry(x,y){const p=state.player;return privateNightEntry(state.clock,p.map,transitionAt(p.map,p.floor,x,y),privateHomes);}
function routeHostileAt(x,y){const p=state.player;return nightEntry(x,y)|| regionalBlock(x,y)||Boolean(npcWorld.at(state,p,x,y))||Object.values(state.encounter?.actors||{}).some(a=>a.map===p.map&&a.floor===p.floor&&!a.escaped&&a.vitals.hp>0&&a.x===x&&a.y===y&&!isYieldableActor(state,a));}
const retryCounts=new WeakMap();
function cancelWorldInput(){
 path=[];drag=null;keyboardQueued=keyboardDirection=null;pressedMoveKeys.clear();
 clearInterval(keyboardTimer);controls.stop();releaseMouseGuard();setPartyExpanded(false);
}
function planLocalRoute(goal){return findRoute(state.player,goal,state.doors,state.gateStates,{localOnly:true,extraBlocked:routeHostileAt});}
function minimapRoute(goal){
 if(menuActive()||activeNpc||combatActive(state))return;
 if(interiorLoading)return;
 if(goal.map!==state.player.map||goal.floor!==state.player.floor)return;
 const result=planLocalRoute(goal);
 path=result.path;if(result.reason)notify(result.reason);draw();
}
function selectedHudTask(){return chooseActiveTask(questPresentation(state,questCatalog(state)),state.journal?.tracked);}
function updateCityPromises(){
 const list=$("cityPromises");
 if(!list)return;
 const rows=promiseList([...new Set([...cityBackground,...npcWorld.actors(state)])],gameMinute(state.clock));
 list.hidden=!rows.length;
 const body=list.querySelector("div"),value=rows.join("\n");
 if(body.textContent!==value){
  list.querySelector("summary").textContent="Obietnice ("+rows.length+")";
  body.textContent=value;
 }
}
function updateJournalHud(){updateCityPromises();
 const book=$("villageDevBook");book.hidden=!!activeCampaignId||!isBrzezinaDevMap(state.player.map)||state.player.map===LAB;
 $("villageDevBookEstate").hidden=!!activeCampaignId||state.player.map!=="brzezina_001";
 if(!book.hidden&&brzezinaBundle&&!(activeCampaignId&&admittedBrzezina(state))){
  const residents=npcWorld.actors(state),out=residents.filter(a=>a.map===village).length,here=residents.filter(a=>a.map===state.player.map).length;
  const problem=npcWorld.error(state.player.map);
  book.textContent=problem?"Mieszkańcy · błąd":state.player.map===village?"Mieszkańcy · "+out+" na ulicy":"Mieszkańcy · "+here+" tutaj";
  book.title=problem?"Błąd systemu NPC: "+problem.message:(residents.length-out)+" we wnętrzach. Dotknij, aby znaleźć postać.";
  $("villageDevBook").textContent=book.textContent;$("villageDevBook").title=book.title;
  if(!villageRuntime){$("trackedQuestTitle").textContent="Mieszkańcy niedostępni";$("trackedQuestGoal").textContent=problem?.message||"Nie udało się uruchomić mieszkańców.";return;}
  const el=$("trackedQuestHud"),q=state.brzezina,rows=tasks(villageRuntime,q);
  if(!BOARD_QUEST_IDS.has(selectedHudTask()?.id)&&selectedHudTask()?.category!=="dynamic"&&!isPartyMission(selectedHudTask()?.id)){
  const [title,goal]=rows.find(([,g])=>!g.startsWith("✓"))||rows[0];
  el.hidden=false;el.dataset.signature="brzezina";
  $("trackedQuestTitle").textContent=title;$("trackedQuestGoal").textContent=goal;
  $("trackedQuestProgress").textContent=[q.stage===5,q.letter===3,q.fish===2].filter(Boolean).length+"/3";
  return;}
 }
 const task=selectedHudTask(),el=$("trackedQuestHud"),goal=currentGoal(task);el.hidden=!task;const title=task?.title||"Brak aktywnego zadania",label=goal?.label||(task?.continuationPending?"Dalszy ciąg w przygotowaniu":task?"Nowe cele wkrótce":"Odkrywaj świat lub zajrzyj do dziennika."),progress=task?questProgress(task).done+"/"+questProgress(task).total:"";const sig=title+"|"+label+"|"+progress;if(el.dataset.signature!==sig){el.dataset.signature=sig;$("trackedQuestTitle").textContent=title;$("trackedQuestGoal").textContent=label;$("trackedQuestProgress").textContent=progress;}}
function tryJasonReaction(){if(state.player.map!=="prologue_001"||!pendingJasonReactions.length||!activeCampaignId||menuActive()||activeNpc||dialogueMotion||state.paused||document.hidden||interiorLoading||strategic?.active()||combatActive(state)||visual.active)return;const id=pendingJasonReactions[0];if(alreadyReacted(state,id)){pendingJasonReactions.shift();return;}const n=companionDialogue(),graph=reactionGraph(id);if(!n||!graph||!canSpeakTo(n))return;pendingJasonReactions.shift();n.reactionDialogue=true;n.dialogue=graph;showNPCDialogue(n,graph.start);}
let speechTimer;function storySpeech(name,line){const el=$("storySpeech");el.textContent=name+": "+line;el.hidden=false;clearTimeout(speechTimer);speechTimer=setTimeout(()=>el.hidden=true,6500);}

function activeQuestMarkers(fog){const task=selectedHudTask(),p=state.player;
 if(isPartyMission(task?.id)){const a=partyMissionTarget(state,task.id);if(!a||a.map!==p.map||a.floor!==p.floor||fog&&fog.status(a.x,a.y)<2)return [];return [{id:a.id,x:a.x,y:a.y,map:p.map,floor:p.floor,color:"#a8d7f0"}];}
 if(task?.category==="dynamic"&&!(task.location==="city_001"?isNewCity(p.map):isBrzezinaDevMap(p.map)))return [];
 if(task?.location==="city_001"&&task.category!=="main"&&!isNewCity(p.map))return [];
 if(task?.location==="brzezina_001"&&task.category!=="main"&&!isBrzezinaDevMap(p.map))return [];
 if(activeCampaignId&&admittedCity(state)&&isNewCity(p.map)&&task){
  const goal=currentGoal(task),ids=[GOGOS_ID,TRAINING_ID].includes(task.id)?[GOGOS]:dynamicTarget(state,task.id)?[dynamicTarget(state,task.id)]:SIDE_TARGETS[task.id]?.[goal?.id]||[],out=[];
  for(const id of ids){const a=npcWorld.actors(state).find(n=>n.id===id);if(!a)continue;let point=questPortalPoint(p,a,mfsScene,state.doors);if(a.map===p.map&&!isObserved(fog,a))point=null;
   if(point&&(!fog||fog.status(point.x,point.y)>0))out.push({id,map:p.map,floor:p.floor,x:point.x,y:point.y,color:task.category==="main"?"#f4cb65":"#a8d7f0"});
  }if(ids.length)return out;
 }
 if(task?.id.startsWith("side.")){const goal=currentGoal(task),scene=mfsScene(p.map),ids=dynamicTarget(state,task.id)?[dynamicTarget(state,task.id)]:SIDE_TARGETS[task.id]?.[goal?.id]||[],out=[];for(const id of ids){const actor=(state.encounter?.actors?.[id]||npcWorld.actors(state).find(a=>a.id===id)),record=scene?.records?.get(id),g=actor&&(actor.map!==p.map||actor.floor!==p.floor)?questPortalPoint(p,actor,mfsScene,state.doors):actor||record?.geometry;if(actor?.vitals?.hp===0||!Number.isFinite(g?.x)||!Number.isFinite(g?.y)||fog&&fog.status(g.x,g.y)<(actor&&actor.map===p.map?2:1))continue;if(state.objects?.[id]?.observation)continue;out.push({id,x:g.x,y:g.y,map:p.map,floor:p.floor,color:"#a8d7f0"});}return out;}if(activeCampaignId&&admittedMill(state)&&isOldMillMap(p.map)){const g=currentGoal(task),scene=mfsScene(p.map);let a=null;if(p.map===OLD_MILL&&["seal","manifest","ledger"].includes(g?.id))a=scene?.places[0];else if(p.map===MILL_ROOM&&["seal","manifest","ledger"].includes(g?.id))a=scene?.records.get(MILL_CRATE)?.geometry;else if(p.map===MILL_ROOM&&["explain","return"].includes(g?.id))a=questPortalPoint(p,{map:OLD_MILL,floor:0},mfsScene,state.doors);else if(p.map===OLD_MILL&&["explain","return"].includes(g?.id))a=state.encounter.actors[JASON];return a?[{id:"mill-goal",x:a.x,y:a.y,map:p.map,floor:0,color:"#f4cb65"}]:[];}if(activeCampaignId&&admittedBrzezina(state)&&isBrzezinaDevMap(p.map)){const goal=currentGoal(task),id={wera:"inn",nadzieja:"herbal",dobromir:"elder",ida:"local7",jason:JASON,old_mill:JASON,city:JASON}[goal?.id];if(!id)return [];const actor=id===JASON?state.encounter?.actors?.[JASON]:npcWorld.actors(state).find(a=>a.id===id);const point=questPortalPoint(p,actor,mfsScene,state.doors);return point&&(!fog||fog.status(point.x,point.y)>0)?[{id,x:point.x,y:point.y,map:p.map,floor:p.floor,color:"#f4cb65"}]:[];}return questMarkers(task,state,mfsScene(p.map),fog);}
function companionScene(){const scene=mfsScene(state.player.map);return scene?{...scene,blocked:(x,y)=>{const d=doorAt(state.player.map,state.player.floor,x,y);return scene.blocked(x,y)||Boolean(npcWorld.at(state,state.player,x,y))||Boolean(state.player.map===CITY_MAP&&cityCrowd.actors.some(n=>n.x===x&&n.y===y))||Boolean(d&&(state.doors[d.id]||d.initial)!=="open");}}:scene;}
let partyPortraitPending=false,partyPortraitReady=false;
function setPartyExpanded(open){if(open)enqueueTutorial("party");const dock=$("partyDock");dock.dataset.open=String(open);$("partyIcon").setAttribute("aria-expanded",String(open));$("partyFlyout").inert=!open;$("partyFlyout").setAttribute("aria-hidden",String(!open));}
function preparePartyPortrait(){if(partyPortraitReady||partyPortraitPending)return;partyPortraitPending=true;const a=stagingAppearance({id:JASON,storyRole:"ally"});characterArt.drawPortrait($("partyPortrait"),a).then(ok=>{partyPortraitReady=Boolean(ok);$("partyPortrait").hidden=!ok||$("partyDock").dataset.member!==JASON;$("partyPortraitFallback").hidden=!$("partyPortrait").hidden;}).catch(()=>{}).finally(()=>{partyPortraitPending=false;});}
let mouseGuardHeld=false;
function releaseMouseGuard(){if(!mouseGuardHeld)return;mouseGuardHeld=false;releaseCombatBlock(state);}
const autonomyNotices=new Map();
function encounterHud(){
 const v=combatView(state,mfsScene(state.player.map)),host=$("encounterHud"),local=(state.player.map==="prologue_001"||isSidePilot(state.player.map)||labActive())&&!strategic?.active();
 const fighting=!strategic?.active()&&v.active&&!!v.enemy,wasFighting=document.body.dataset.combat==="true";document.body.dataset.combat=String(fighting);
 const musicMap=strategic?.active()?"world":state.player.map;if(document.body.dataset.musicMap!==musicMap)document.body.dataset.musicMap=musicMap;
 if(fighting&&!wasFighting){
  pendingJasonReactions=pendingJasonReactions.filter(id=>["scout","camp"].includes(id));
  clearNotices();cancelWorldInput();closeObjectPanel();warmCombatClips();}if(!fighting||v.paused||menuActive()){releaseMouseGuard();queuedCombatAction=null;}
 host.hidden=!fighting;
 const present=v.party.filter(a=>{const actor=state.encounter.actors[a.id];return actor.map===state.player.map&&actor.floor===state.player.floor;});
 const dock=$("partyDock"),picker=$("partyMember"),ally=present.find(a=>a.id===dock.dataset.member)||present.find(a=>a.hp>0)||present[0];
 const membersKey=present.map(a=>a.id).join("|");if(picker.dataset.members!==membersKey){picker.dataset.members=membersKey;picker.replaceChildren(...present.map(a=>new Option(a.name,a.id)));}if(ally&&picker.value!==ally.id)picker.value=ally.id;
 $("partyMemberPicker").hidden=present.length<2;dock.hidden=(!local&&!fighting&&!(activeCampaignId&&admittedBrzezina(state)&&(isBrzezinaDevMap(state.player.map)||isOldMillMap(state.player.map)||isNewCity(state.player.map))))||!ally;
 dock.dataset.member=ally?.id||"";
 $("partyPortraitFallback").textContent=ally?.name?.[0]||"";
 $("partyIcon").setAttribute("aria-label",(ally?.name||"Drużyna")+" — rozkazy");$("partyPortrait").hidden=!partyPortraitReady||ally?.id!==JASON;$("partyPortraitFallback").hidden=!$("partyPortrait").hidden;
 if(dock.hidden)setPartyExpanded(false);

 $("partyStatus").textContent=ally?ally.name+" · Lojalność "+Math.round(ally.loyalty)+" ("+ally.bond.tier+") · "+v.party.length+"/"+v.limit:"";
 if(ally){$("partyMorale").textContent="Morale "+Math.round(ally.bond.morale)+"/100";$("partyBondHistory").textContent=ally.bond.events.slice(-4).reverse().map(e=>"Dzień "+e.day+": "+e.label+(e.loyalty?" · L "+(e.loyalty>0?"+":"")+e.loyalty:"")+(e.morale?" · M "+(e.morale>0?"+":"")+e.morale:"")).join(" • ")||"Brak zmian."; $("partyHp").setAttribute("aria-label","Zdrowie — "+ally.name);$("partyEnergy").setAttribute("aria-label","Energia — "+ally.name);$("partyHp").max=ally.max;$("partyHp").value=ally.hp;$("partyEnergy").max=ally.max;$("partyEnergy").value=ally.energy;$("partyVitals").textContent="HP "+Math.ceil(ally.hp)+"/"+ally.max+" · E "+Math.ceil(ally.energy);$("partyNeeds").textContent="Sytość "+Math.ceil(ally.needs.satiety)+" · Woda "+Math.ceil(ally.needs.hydration)+" · Wypocz. "+Math.ceil(ally.needs.rest);$("partyCondition").textContent=ally.condition;$("partyCondition").hidden=!ally.condition;$("partySkills").textContent=ally.skills.filter(s=>s.level||s.xp).map(s=>s.label+" "+s.level+" ("+s.xp+"/"+(s.next||"MAX")+" XP)").join(" · ")||"Brak praktyki bojowej";$("partyTactic").textContent=ally.tactic.reason;$("partyTactic").hidden=!ally.tactic.reason;$("partyRoleSummary").textContent="Role: "+ally.roles.labels.join(", ")+(ally.roles.assigned.includes("mage")?(ally.roles.magic?" · MP "+Math.floor(ally.roles.magic.mp)+"/"+ally.roles.magic.max:" · brak zaklęcia"):"")+(ally.roles.assigned.includes("specialist")?" · "+(ally.roles.specialties.map(s=>s.label+" "+s.level).join(", ")||"brak kwalifikacji"):"");$("partyRoles").querySelectorAll("button[data-role]").forEach(b=>{b.setAttribute("aria-pressed",String(ally.roles.assigned.includes(b.dataset.role)));b.disabled=fighting||ally.hp<=0;});$("partySupplies").textContent="Zapasy: jedzenie "+ally.supplies.food+" · woda "+ally.supplies.water+" · leki "+ally.roles.medicine;$("partyAutoSupply").textContent="Autozapasy: "+(ally.supplies.auto?"wł.":"wył.");$("partyAutoSupply").setAttribute("aria-pressed",String(ally.supplies.auto));$("partyAutoSupply").disabled=ally.hp<=0;$("partyIcon").dataset.order=ally.order;$("partyIcon").title=ally.name+" — "+({assist:"Wspieraj",follow:"Podążaj",hold:"Zostań",guard:"Broń bohatera",retreat:"Wycofaj się"}[ally.order]);$("partyIcon").dataset.critical=String(ally.hp<=0);if(ally.id===JASON)preparePartyPortrait();}
 if(ally?.development){const d=ally.development,available=!!manageableCompanion(state,ally.id);
  $("partyDevelopmentSummary").textContent="Rozwój · poziom "+d.level+" · "+d.totalXP+" XP";
  $("partyDevelopmentNote").textContent=d.xp+"/"+(d.next||"MAX")+" XP do awansu · punkty: "+d.attributePoints;
  $("partyDevelopmentMode").textContent=d.mode==="auto"?"Rozwój: automatyczny":"Rozwój: ręczny";
  $("partyDevelopmentMode").setAttribute("aria-pressed",String(d.mode==="auto"));$("partyDevelopmentMode").disabled=!available;
  const panel=$("partyAttributes"),key=JSON.stringify([ally.id,d.attributes,d.attributePoints,d.mode,available]);
  if(panel.dataset.key!==key){panel.dataset.key=key;panel.replaceChildren(...d.attributes.map(a=>{const b=document.createElement("button");b.type="button";b.dataset.attribute=a.id;b.textContent=a.label+" "+a.value+(a.cost?" · + ("+a.cost+")":" · MAX");b.disabled=!available||d.mode!=="manual"||!a.cost||d.attributePoints<a.cost;return b;}));}
 }
 const autonomy=ally?companionAutonomyView(state,ally.id):null;
 $("partyAutonomy").hidden=!autonomy?.reason;$("partyAutonomyText").textContent=autonomy?.reason||"";$("partyReconcile").disabled=!autonomy?.canReconcile;$("partyReconcile").hidden=!autonomy||autonomy.phase==="stable";
 for(const a of Object.values(state.encounter?.actors||{})){if(a.map!==state.player.map||!a.departed&&!state.encounter.members.includes(a.id))continue;const v=companionAutonomyView(state,a.id);if(!v)continue;const before=autonomyNotices.get(a.id);autonomyNotices.set(a.id,v.phase);if(before!==v.phase&&v.phase==="conflict")notify((a.id===JASON?"Jason":a.id===KUBA?"Kuba":"Marek")+": "+v.reason);if(before&&before!==v.phase&&v.phase==="departed"){notify((a.id===KUBA?"Kuba":"Marek")+" opuścił drużynę.");settleDepartedMissions(state);updateJournalHud();saveCurrent(true);}}
 const mission=ally?partyMissionView(state,ally.id):null;
 $("partyMission").hidden=!mission;$("partyMissionTitle").textContent=mission?.title||"";$("partyMissionText").textContent=mission?mission.text+(mission.reason?" "+mission.reason:""):"";$("partyMissionAction").hidden=!mission?.action;$("partyMissionAction").disabled=!mission?.enabled;$("partyMissionAction").textContent=mission?.action==="deliver"?"Przekaż przedmioty":"Przyjmij prośbę";
 $("partyOrders").querySelectorAll("button").forEach(b=>{b.disabled=!ally||ally.hp<=0;b.setAttribute("aria-pressed",String(ally?.order===b.dataset.order));});
 $("partyGear").disabled=!ally||!manageableCompanion(state,ally.id);$("partyTalk").disabled=!ally||ally.hp<=0||fighting||!companionDialogue(ally.id);$("partyTalk").title=fighting?"Rozmowa po zakończeniu starcia.":"Rozmowa wymaga podejścia do towarzysza.";
 $("combatControls").hidden=!fighting;$("combatVitals").hidden=!fighting;$("combatPause").hidden=!fighting;
 $("combatStatus").textContent=fighting?"WALKA · Dystans "+v.enemy.range+(v.ranged?" · "+v.ammoLabel+" "+v.ammo+" · Zasięg "+v.range:" · Zasięg "+v.range):v.enemy?.surrendered&&v.enemy.range<=5?v.enemy.name+(v.enemy.released?" — uwolniony.":v.enemy.escaped?" — zerwał eskortę.":v.enemy.captive?" — jeniec ("+(v.enemy.captiveOrder==="hold"?"pozostań":"podążaj")+").":v.enemy.disarmed?" — poddany i rozbrojony.":" — poddał się."):v.enemy?.hp===0&&v.enemy.range<=5?v.enemy.name+" pokonany.":"";
 if(fighting){const hp=$("combatHeroHealth"),en=$("combatHeroEnergy"),enemy=$("combatEnemyHealth");hp.max=v.playerMax;hp.value=v.player.hp;en.max=v.playerMax;en.value=v.player.energy;enemy.max=v.enemy.max;enemy.value=v.enemy.hp;$("combatHeroHealthLabel").textContent="Bohater · "+Math.ceil(v.player.hp)+"/"+v.playerMax+" HP · "+Math.ceil(v.player.energy)+" E"+(statusSummary(v.player)?" · "+statusSummary(v.player):"");$("combatEnemyHealthLabel").textContent=v.enemy.name+(document.body.dataset.interface==="dev"?" · "+v.enemy.styleLabel:"")+" · "+Math.ceil(v.enemy.hp)+"/"+v.enemy.max+" HP"+(v.enemy.statuses?" · "+v.enemy.statuses:"");}
 $("combatPause").textContent=v.paused?"▶":"Ⅱ";$("combatPause").setAttribute("aria-label",v.paused?"Wznów walkę":"Pauza taktyczna");$("combatBlock").setAttribute("aria-pressed",String(v.blocking));
 $("combatNextTarget").hidden=!v.active||v.enemyCount<2;$("combatNextTarget").textContent="Zmień cel ("+v.enemyCount+")";
 const busy=!v.active||v.paused||v.cooldown>0||v.player.hp<=0,close=v.pendingRange!==null&&v.pendingRange<=1,aimed=v.pending?.target==="player";
 for(const [id,kind,label] of [["combatLight","light","Atak F"],["combatHeavy","heavy","Ciężki G"],["combatBlock","block","Blok B"],["combatParry","parry","Paruj P"],["combatDodge","dodge","Unik Q"],["combatCounter","counter","Kontra R"]]){
  const b=$(id),shoot=v.ranged&&["light","heavy"].includes(kind);if(["light","heavy"].includes(kind)){const name=v.ranged?(kind==="light"?"Strzał":"Celowany"):(kind==="light"?"Atak":"Ciężki");b.querySelector("span").textContent=name;b.setAttribute("aria-label",name+" ("+(kind==="light"?"F":"G")+")");}b.querySelector(".combat-cost").textContent=v.costs[kind]+" E";b.title=(shoot?(kind==="light"?"Strzał":"Strzał celowany"):label)+" · "+v.costs[kind]+" E";b.dataset.queued=String(queuedCombatAction===kind);b.disabled=(busy&&!canQueueCombatAction(state,kind))||!!combatActionBlocked(v.player,kind)||v.player.energy<v.costs[kind]||!!v.guard||(shoot?(v.enemy.range<1||v.enemy.range>v.range||!v.ammo||v.shotAlly):(["light","heavy"].includes(kind)&&!v.meleeInReach||kind==="counter"&&!v.counterInReach||kind==="parry"&&!close))||(kind==="parry"&&(!aimed||!v.canParry||v.pending?.ranged))||(kind==="dodge"&&!aimed)||(kind==="counter"&&(!v.counterTicks||v.ranged));
  if(kind==="block"&&v.blocking&&!busy&&!combatActionBlocked(v.player,kind))b.disabled=false;
 }
 const intent=$("combatIntent");intent.hidden=!v.active;intent.dataset.danger=String(v.threats.some(t=>t.target==="player"));intent.textContent=v.threats.length?v.threats.map(t=>(t.focused&&v.threats.length>1?"› ":"")+(v.threats.length>1?t.name+" · ":"")+(t.ranged?(t.heavy?"STRZAŁ CELOWANY":"Strzał"):t.heavy?"CIĘŻKI CIOS":"Cios")+" → "+(t.target==="player"?"Ty":v.party.find(a=>a.id===t.target)?.name||"Towarzysz")+" · "+(t.ticks*.25).toFixed(2)+" s"+(t.guard?" · "+(t.guard==="parry"?"Parowanie":"Unik"):"")).join(" / "):v.counterTicks?"OKNO KONTRY · "+(v.counterTicks*.25).toFixed(2)+" s":"Brak przygotowanego ciosu";
 $("combatLog").hidden=!fighting;const last=v.log.slice(-3).join(" • ");if($("combatLog").textContent!==last)$("combatLog").textContent=last;
}
$("combatNextTarget").onclick=()=>{if(selectNextEnemy(state)){queuedCombatAction=null;encounterHud();draw();}};
function applyCombatInputResult(r,accept=true){
 if(!r)return;
 if(accept)acceptCombatFeedback(r.feedback);
 if(r.ok){enqueueTutorial("combat");playerFacing=state.encounter.playerFacing;syncPlayerGear();}
 if(r.moved){path=[];drag=null;keyboardDirection=null;keyboardQueued=null;pressedMoveKeys.clear();clearInterval(keyboardTimer);controls.stop();state.player.z=elevationAt(state.player.map,state.player.x,state.player.y,state.player.floor);playerFacing=r.direction;if(r.from){const now=performance.now();startVisualStep(r.from,now,160,"jog");nextLocalStep=Math.max(nextLocalStep,now+160);}else snapVisual();}
 notify(r.message);draw();encounterHud();
}
function combatInput(action){
 if(menuActive()||activeNpc||interiorLoading||strategic?.active())return;
 if(canQueueCombatAction(state,action)){queuedCombatAction=action;encounterHud();return;}
 queuedCombatAction=null;applyCombatInputResult(playerCombatAction(state,action,mfsScene(state.player.map)));
}
// UI/menu stops the clock passively; explicit paid rest or other time-consuming actions still count.
let cityDrill=null;
function cityIncident(){
 const p=state.player;
 if(p.map!=="city_001"||p.floor!==0||activeCampaignId!==null||gameMinute(state.clock)>=cityDrill?.until)cityDrill=null;
 return combatActive(state)?p:cityDrill;
}
function syncCityNeeds(){if(cityBundle){
 const active=isNewCity(state.player.map)&&!strategic?.active(),task=checkedStationTask(marketGraph,cityBackground,state,state.cityTask);
 const {elapsed,pending}=cityNeedsClock.sync(cityBundle,cityBackground,state.clock,{active,player:state.player,doors:state.doors,external:[...(namedCityRuntime?.actors()||[]),...cityCrowd.actors,...Object.values(state.encounter?.actors||{}).filter(a=>!a.escaped&&!a.departed)],travelPlan:travelPlanFor(state),incident:active?cityIncident():null,playerTask:task});
 if(!pending)expireMigrationAgreements(cityBackground.filter(a=>!a.settlement),state.brzezina?.market,gameMinute(state.clock));
 if(state.cityTask&&!pending){const msg=tickStation(marketGraph,cityBackground,state,elapsed);if(msg)notify(msg);}
 return pending;
}return false;}

function refreshCityNpcNeeds(){
 const panel=$("objectPanel"),id=panel?.dataset.npcId,block=$("cityNpcNeeds");if(!id||!block)return;
 const n=cityBackground.find(a=>a.id===id);if(!n||state.player.map!==n.map){closeObjectPanel();return;}
 const professionLabel=panel.querySelector("#cityNpcProfession");if(professionLabel&&professionLabel.textContent!==(n.profession||n.role))professionLabel.textContent=n.profession||n.role;
 const view=cityNpcNeedsView(n);for(const row of view.rows){const el=block.querySelector("[data-need="+row.key+"]");if(el){el.textContent=Math.floor(row.value)+" / "+row.max;el.dataset.value=String(row.value);el.dataset.level=row.level||"";}}
 const priority=block.querySelector("[data-npc-priority]");if(priority)priority.textContent=view.priorityLabel;
 const plan=panel.querySelector("#cityNpcDayPlan"),routine=cityNpcRoutineView(n,state.clock);if(plan){plan.textContent=n.work?(n.work.phase==="exit"?"Wyjście z warsztatu":n.work.phase==="enter"?"Droga do stanowiska · "+n.work.name:n.work.name+" · pozostało "+n.work.remaining+" min"):n.home?.sleep?(n.home.sleep.walk?"Droga do łóżka":n.home.sleep.minutes===480?"Wyjście z domu":"Sen · "+n.home.sleep.minutes+" / 480 min"):n.danger?"Alarm · szuka bezpieczeństwa":n.returning?(n.home?.relocation?.pending?"Droga do nowego domu":"Powrót do domu"):n.delivery?(n.account.parcel?["Dostawa przesyłki","Dostawa zboża","Przemiał zboża","Wypiek chleba","Dostawa chleba","Dostawa wody"][n.account.parcel.kind||0]:"Odbiór ładunku")+" · "+n.delivery:routine.period+" · "+routine.activity+(n.routine&&n.goalName?" · "+n.goalName:"")+(routine.status?" · "+routine.status:"");plan.dataset.phase=routine.phase;plan.dataset.activity=n.work?"work":n.home?.sleep?"home":n.danger?"danger":n.delivery?"delivery":n.routine?.kind||"walk";plan.dataset.station=n.work?.station||n.routine?.stationId||"";plan.dataset.stage=n.work?.phase||n.routine?.phase||"";plan.dataset.remaining=n.work?.phase==="perform"?String(n.work.remaining):n.routine?String(n.routine.remaining):"";}
 const theft=panel.querySelector("#cityRobBread");
 if(theft){
  theft.disabled=Boolean(strategic?.active()||combatActive(state)||!canRob(state,n));
  if(theft.disabled)theft.parentElement.open=false;
 }
 const greet=panel.querySelector("#cityNpcGreet");
 if(greet){
  greet.disabled=Boolean(strategic?.active()||combatActive(state)||!canGreet(state,n));
  const hint=panel.querySelector("#cityNpcHint");
  if(hint){
   hint.hidden=!greet.disabled;
   hint.textContent=n.work?"Zaczekaj, aż postać wyjdzie z warsztatu.":n.home?.sleep?"Zaczekaj, aż mieszkaniec wyjdzie z domu.":n.danger?"Zaczekaj, aż postać poczuje się bezpiecznie.":state.paused?"Wznów grę, żeby porozmawiać.":n.talk||n.routine?.phase==="perform"?"Zaczekaj, aż postać skończy.":combatActive(state)||state.cityTask?"Najpierw zakończ bieżącą czynność.":"Podejdź na sąsiednie pole.";
  }
  greet.textContent=n.playerMemory?"Przywitaj się":"Przedstaw się";
  for(const btn of panel.querySelectorAll("[data-city-topic]")){
   btn.disabled=greet.disabled;
   btn.hidden=!n.playerMemory;
  }
  const now=gameMinute(state.clock),pledge=panel.querySelector("#cityPledge");
  checkDeadline(n,now);
  if(pledge){
   const label=promiseLabel(n,now);
   pledge.hidden=!label;pledge.disabled=greet.disabled||!!n.reputation?.pledge;
   pledge.dataset.bag=pledgeOption(n,now)||"";
   if(label!==pledge.textContent)pledge.textContent=label;
  }
  const memory=panel.querySelector("#cityPlayerMemory");
  const text=playerMemoryView(n,document.body.dataset.interface!=="player")+"\n"+homeView(n,document.body.dataset.interface!=="player")+
   (n.account&&document.body.dataset.interface!=="player"?"\n"+(n.account.labor?laborStatus(n,state.clock)+"\n":"")+goalView(n,career(n).score)+"\n"+(n.employerName?"Miejsce pracy · "+n.employerName+"\n":"")+career(n).title+" · kompetencje "+career(n).score+"/100 · praca w zawodzie "+n.account.practice+"\nPortfel "+n.account.cash+" · zlecenia "+n.account.jobs+" · wydatki "+n.account.spent+"\nMiasto · chleb "+n.market.food+" · woda "+n.market.water+" · kasa "+n.market.cash+"\nZboże "+n.market.grain+" · mąka "+n.market.flour+" · wypiek "+n.market.loaves:"")+familyView(n,cityBackground,document.body.dataset.interface!=="player")+(document.body.dataset.interface!=="player"?"\nOpinia o graczu · "+reputation(n,now):"");
  if(memory.textContent!==text)memory.textContent=text;
 }
 const relations=panel.querySelector("#cityNpcRelations");
 if(relations&&relations.parentElement.open){
  const dev=document.body.dataset.interface!=="player";
  const summary=relationshipView(dev?n:{...n,contacts:[]},cityBackground,dev);
  if(relations.textContent!==summary)relations.textContent=summary;
 }
 const social=panel.querySelector("#cityNpcSocial");
 if(social){
  const summary=n.talk||document.body.dataset.interface!=="player"?socialView(n,cityBackground):"";
  if(social.textContent!==summary)social.textContent=summary;
  social.hidden=!summary;
  if(plan)plan.hidden=Boolean(n.talk);
 }
 const supplies=n.work||n.home?.sleep||n.danger?[]:[...cityNpcSupplies(state,n),...provisionOptions(state,n)];
 const list=block.querySelector("#cityNpcSupplyList");
 if(list&&list.dataset.options!==JSON.stringify(supplies))list.refreshSupplies(supplies);
 const available=new Set(supplies.map(x=>x.uid));for(const btn of block.querySelectorAll("button[data-npc-supply]"))btn.disabled=Boolean(state.cityTask)||!canSupplyCityNpc({...state,worldMode:Boolean(strategic?.active())},n)||combatActive(state)||!available.has(btn.dataset.npcSupply);
}
let quickSig="",quickRows=[],lastQuickUse=-Infinity;
function refreshQuickHud(){
 const p=state.player,v=normalizeVitals(p.vitals,p),limits=vitalLimits(p),magic=normalizeMagic(p.magic,p);
 for(const [id,value,max,label] of [["HP",v.hp,limits.hp,"HP"],["EN",v.energy,limits.energy,"E"],["MP",magic?.mp??0,magic?maxMana(p):1,"MP"]]){const bar=$("quick"+id);bar.max=max;bar.value=value;$("quick"+id+"Label").textContent=label+" "+Math.ceil(value)+"/"+Math.ceil(max);}
 $("quickManaBox").hidden=!magic;
 const eligible=state.inventory.filter(row=>{const def=itemDefinition(row.itemId);return row.condition>0&&(def?.slots?.includes("mainHand")||["food","medicine"].includes(def?.category)||def?.waterCapacity);});
 quickRows=eligible.slice(0,8);const equipped=eligible.find(r=>r.uid===state.equipment.mainHand);if(equipped&&!quickRows.includes(equipped))quickRows[7]=equipped;
 const sig=JSON.stringify([quickRows.map(r=>[r.uid,r.quantity,r.condition,r.waterPortions]),state.equipment.mainHand]);
 if(sig===quickSig)return;quickSig=sig;
 $("quickSlots").replaceChildren(...Array.from({length:8},(_,i)=>{const row=quickRows[i],b=document.createElement("button");b.type="button";b.dataset.slot=i;b.setAttribute("aria-label",row?(i+1)+": "+inventoryItemName(row):"Pusty slot "+(i+1));b.title=row?inventoryItemName(row)+" ("+(i+1)+")":"Pusty slot";b.setAttribute("aria-pressed",String(!!row&&row.uid===state.equipment.mainHand));const k=document.createElement("small");k.textContent=i+1;b.append(k);
 if(row){const src=itemIcon(itemDefinition(row.itemId));if(src){const img=document.createElement("img");img.src=src;img.alt="";b.append(img);}else{const name=document.createElement("span");name.textContent=inventoryItemName(row).slice(0,3);b.append(name);}if(row.quantity>1){const n=document.createElement("em");n.textContent=row.quantity;b.append(n);}}b.onclick=()=>activateQuickSlot(i);return b;}));
}
function activateQuickSlot(i){
 if(menuActive()||activeNpc||state.paused||interiorLoading||strategic?.active()||combatActive(state))return;
 const row=quickRows[i];if(!row)return;const def=itemDefinition(row.itemId);
 if(def?.slots?.includes("mainHand")){const result=equipItem(state.inventory,state.equipment,row.uid,"mainHand",playerAttributes());if(!result.ok)notify(result.reason);else{syncPlayerGear();notify("W ręce: "+inventoryItemName(row));}}
 else{const result=consumeItem(state,row.uid);notify(result.message);if(result.ok)startObjectMotion(def?.waterCapacity||def?.category==="drink"?"drink":def?.category==="food"?"meal_eat":"inspect");}
 refreshQuickHud();draw();
}
function useEquippedAt(goal=null,force=true){
 if(!canUseObjects(state)||menuActive()||activeNpc||interiorLoading||strategic?.active()||visual.active)return false;
 const row=state.inventory.find(r=>r.uid===state.equipment.mainHand&&r.condition>0),def=itemDefinition(row?.itemId);if(!row)return false;
 const p=state.player,deposit=nearbyObjects(p,state).find(o=>o.kind==="mining"&&(!goal||o.geometry.x===goal.x&&o.geometry.y===goal.y)),spot=fishingSpot(state);
 const isFish=row.itemId==="fishing-rod",isMine=row.itemId==="pickaxe";
 if(!force&&!(isMine&&deposit||isFish&&spot&&goal?.x===spot.waterX&&goal?.y===spot.waterY||def?.category==="weapon"&&nearbyObjects(p,state).some(o=>o.kind==="hunt"&&goal?.x===o.geometry.x&&goal?.y===o.geometry.y)))return false;
 if(performance.now()-lastQuickUse<800||objectMotion)return true;
 lastQuickUse=performance.now();
 if(isMine&&deposit){const result=useObjectResult(state,deposit,"mine_ore");if(result.ok){syncPlayerGear();startObjectMotion("mine_ore",deposit);refreshQuests();}notify(result.message);draw();return true;}
 if(isFish&&spot){const result=fishAt(state,spot.id);if(result.ok){syncPlayerGear();startObjectMotion("fish",{geometry:{x:spot.waterX,y:spot.waterY}});}notify(result.message);draw();return true;}
 if(isFish||isMine){notify(isMine?"Podejdź do złoża rudy.":"Podejdź do łowiska przy rzece.");return true;}
 if(def?.category==="weapon"){const animal=nearbyObjects(p,state).find(o=>o.kind==="hunt"&&(!goal||o.geometry.x===goal.x&&o.geometry.y===goal.y));if(animal){const result=huntAction(state,mfsScene(p.map),animal.actorId,"light");if(result.ok){acceptCombatFeedback(result.feedback);playerFacing=result.direction;syncPlayerGear();startObjectMotion("hunt",animal);}notify(result.message);}else startObjectMotion("free_swing",goal?{geometry:goal}:{geometry:{x:p.x+(playerFacing==="east"?1:playerFacing==="west"?-1:0),y:p.y+(playerFacing==="south"?1:playerFacing==="north"?-1:0)}});draw();return true;}
 return false;
}
function togglePauseMenu(){if(heroDefeated())return;const menu=$("pauseMenu");if(menu.open){menu.close();characterRedraw=true;return;}if(document.body.dataset.mainMenu==="true"||activeNpc||awakeningLocked||interiorLoading)return;path=[];controls.stop();pressedMoveKeys.clear();keyboardQueued=keyboardDirection=null;interfaceUI.closeOnOverlay();menu.showModal();}
function refreshNeedWarnings(){
 const host=$("needWarnings"),needs=lowNeeds(state.player),sig=JSON.stringify(needs);if(host.dataset.signature===sig)return;host.dataset.signature=sig;
 host.hidden=!needs.length;host.replaceChildren();
 const icons={hp:"♥",energy:"ϟ",satiety:"🍞",hydration:"💧",rest:"☾",morale:"⚑",comfort:"⌂"};
 for(const n of needs){const el=document.createElement("span");el.className="need-warning";el.dataset.level=n.level;el.textContent=icons[n.id];el.title=n.label+" · "+n.percent+"%";el.setAttribute("aria-label",el.title);host.append(el);}
}
function hud(){refreshQuickHud();refreshNeedWarnings();
 syncEstateProduction(state);
 state.worldMode=Boolean(strategic?.active());
 syncCityNeeds();npcWorld.syncInactive(state);refreshCityNpcNeeds();refreshMarketStation();updateJournalHud();encounterHud();
 refreshMovementPace();const p=state.player,weather=environmentWeather();const mana=normalizeMagic(p.magic,p),manaHud=$("playerMana");manaHud.hidden=!mana;if(mana)manaHud.textContent="✧ Mana "+Math.ceil(mana.mp)+" / "+Math.ceil(maxMana(p));$("location").textContent=activeCampaignId&&isSidePilot(p.map)?agesInput.bundle.manifest.name.split(" — ")[0]:mapName(p.map,p.floor);
 $("coordinates").textContent=strategic?.active()?`Świat: ${state.worldPosition.x}, ${state.worldPosition.y}`:`Pozycja: ${p.x}, ${p.y} • ${(siteForMap(p.map)||p.map==="prologue_001"||p.map==="brzezina_001"||p.map===OLD_MILL||isAgesExterior(p.map))?"Lokacja":"Wnętrze"}`;
 canvas.dataset.sideRoute=String(sideRouteActive());
 const routeGate=sideRouteActive()?sideRouteGate(sideRouteLinks,p):null;
 canvas.dataset.sideRouteGate=routeGate?.dest.map||"";
 if(routeGate)$("coordinates").textContent+=" • E / Zbadaj: "+sideRouteVisuals.get(routeGate.dest.map).input.bundle.manifest.name;
 if(p.map==="prologue_001")$("coordinates").textContent+=` • wysokość ${(p.z*.5).toFixed(1)} m`;
 if(p.map==="city_001")$("coordinates").textContent+=` • wysokość ${(p.z*.5).toFixed(1)} m`;
 if(p.map==="site-city1")$("coordinates").textContent+=` • poziom Z=${(p.z??elevationAt(p.map,p.x,p.y,p.floor))} (${((p.z??elevationAt(p.map,p.x,p.y,p.floor))*ELEVATION_UNIT_METERS).toFixed(1)} m)`;
 $("clock").textContent=`Dzień ${state.clock.day} • ${String(state.clock.hour).padStart(2,"0")}:${String(state.clock.minute).padStart(2,"0")}${state.paused?" • PAUZA":""}`;
 if(state.cityTask)$("clock").textContent+=" · "+stationLabel[state.cityTask.kind]+" · "+state.cityTask.remaining+" min";
 $("clock").title=weather.seasonLabel+" · "+weather.label+" · "+weather.temperature+"°C";if(activeCampaignId||outdoorMap(p.map))$("clock").textContent+=" • "+weather.seasonLabel+" · "+weather.label;
 $("zoomLabel").textContent=Math.round(state.camera.zoom*100)+"%";$("fitCity").disabled=!["city_001","prologue_001","brzezina_001",...AGES_TEST_IDS].includes(p.map);$("fitCity").textContent=isAgesExterior(p.map)?"Cały Test AGES":p.map==="brzezina_001"?"Cała Brzezina":p.map==="prologue_001"?"Cały przesmyk":"Całe miasto";$("fitCity").title=p.map!=="city_001"?"Dopasuj całą lokację do okna":"Roboczy widok całego Miasta 1";$("prologueReviewFocus").disabled=p.map!=="prologue_001";$("prologueReviewAll").disabled=p.map!=="prologue_001";$("prologuePerf").textContent=p.map==="prologue_001"?"Renderer: "+(canvas.dataset.prologueLod||"—")+" · ostatnia klatka CPU "+(canvas.dataset.prologueFrameMs||"—")+" ms · cache "+(canvas.dataset.prologueChunks||"0")+"/12 · podgląd "+(canvas.dataset.prologueOverviewReady==="true"?"gotowy":"przygotowanie"):"Statystyki dostępne na mapie prologu.";
 const npcStats=$("npcStats");
 if(npcStats&&isBrzezinaDevMap(p.map)){npcStats.textContent="Brzezina · "+(canvas.dataset.brzezinaNpcMap||"0")+" postaci na tej mapie · "+(canvas.dataset.brzezinaNpcInFrame||"0")+" w kadrze · "+(canvas.dataset.brzezinaNpcTotal||"0")+" wszystkich"+(canvas.dataset.brzezinaNpcError?" · Błąd NPC: "+canvas.dataset.brzezinaNpcError:"");}else if(npcStats&&p.map==="prologue_001"){npcStats.textContent="Prolog R2: 11 statycznych znaczników postaci; symulacja jeszcze wyłączona.";}else if(npcStats&&cityBundle&&isNewCity(p.map)){const v=cityBackgroundSummary(cityBundle,cityBackground,p);npcStats.textContent="DNS · Koronogród: "+v.total+" mieszkańców · "+cityBackground.filter(n=>!n.settlement&&n.home.sleep&&!n.home.sleep.walk&&n.home.sleep.minutes<480).length+" śpi · "+v.local+" lokalnie · "+v.routing+" w drodze · "+v.planned+" z celem · "+v.performing+" wykonuje czynność (L0) · "+cityBackground.filter(n=>n.danger).length+" w alarmie";
  const hired=cityBackground.filter(n=>n.account.labor.permit).length;
  const waiting=cityBackground.filter(n=>n.account.labor.applied===state.clock.day&&n.account.labor.closed<state.clock.day&&!n.account.labor.permit).length;
  npcStats.textContent+=" · przyjęci "+hired+" · oczekujący "+waiting+" · opłaceni "+cityBackground.filter(n=>n.account.paid===state.clock.day).length;
  for(const n of cityBackground)if(n.work){
   const w=n.work;
   npcStats.textContent+=" · "+n.name+" — "+w.name+" ("+(w.phase==="perform"?w.remaining+" min":w.phase==="enter"?"dojście":"wyjście")+")";
  }
 }else if(npcStats){
  const watched=currentAmbientFocus(ambient),active=ambient.actors.filter(n=>n.simulationLevel>0).length;
  const focusInfo=watched?" · obserwujesz "+watched.name+" (L"+watched.simulationLevel+", "+Math.floor(watched.focusMs/1000)+" s)":"";
  npcStats.textContent="DNS 1.0: 40 stałych · "+ambient.actors.length+" NPC tła (limit 38) · lokalnie "+ambient.nearCount+" / w kadrze "+ambient.visibleCount+" · "+active+" zaawansowanych"+focusInfo+" · zapamiętani "+ambient.remembered.size+" · utworzono "+ambient.generated+" / zwolniono "+ambient.removed+" (priorytet lokalny: "+ambient.reclaimed+")";
 }
 if(p.map==="interior-city1-karczma")$("coordinates").textContent=`Karczma: ${p.x},${p.y} • piętro ${p.floor} • mapa ${mapSize(p.map).w}×${mapSize(p.map).h}`;
 $("pauseBtn").textContent=state.paused?"Wznów":"Pauza";
 const condition=conditionEffects(p),summary=conditionSummary(p),status=$("playerCondition");status.hidden=!summary;if(status.textContent!==summary)status.textContent=summary;status.dataset.level=condition.health==="critical"||condition.level==="critical"?"critical":condition.health==="severe"||condition.health==="moderate"||condition.level==="severe"?"severe":"mild";canvas.dataset.physicalCondition=String(Math.round(condition.physical*100));
 interfaceUI.update({location:$("location").textContent,clock:"Dzień "+state.clock.day+" · "+String(state.clock.hour).padStart(2,"0")+":"+String(state.clock.minute).padStart(2,"0"),scene:p.map,world:strategic?.active(),canvas:canvas.dataset});
 refreshMinimap();
}
let canvasViewport=null;
function resize(){const box=canvas.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,2);
 if(canvasViewport?.w===box.width&&canvasViewport?.h===box.height&&canvasViewport.dpr===dpr)return;
 canvasViewport={w:box.width,h:box.height,dpr};
 drag=null;controls.stop();keyboardQueued=keyboardDirection=null;pressedMoveKeys.clear();releaseMouseGuard();
 const w=Math.max(1,Math.round(box.width*dpr)),h=Math.max(1,Math.round(box.height*dpr));
 if(canvas.width!==w)canvas.width=w;if(canvas.height!==h)canvas.height=h;
 ctx.setTransform(dpr,0,0,dpr,0,0);draw();
}
function geometry(){return {w:canvas.clientWidth,h:canvas.clientHeight,size:32*state.camera.zoom};}
function primePopulation(){if(cityBundle&&isNewCity(state.player.map))return;const now=performance.now();stepNPCs(npcs,state.player,state.clock,now,state.gateStates,ambient.actors);primeAmbientPopulation(ambient,state.player,state.camera,geometry(),state.clock,now,npcs,state.gateStates);}
function ensureValidPosition(){
 const p=state.player,{w,h}=mapSize(p.map);
 if(p.map==="site-city1"&&(!Number.isInteger(p.x)||!Number.isInteger(p.y)||p.x<0||p.y<0||p.x>=w||p.y>=h||blocked(p.map,p.floor,p.x,p.y))){
  Object.assign(p,{x:96,y:132,z:0});path=[];snapVisual();notify("Przeniesiono bohatera na bezpieczną drogę nowego miasta.");
 }
 if(p.map===TAVERN_MAP&&(p.floor<0||p.floor>=3||!Number.isFinite(p.x)||!Number.isFinite(p.y)||p.x<1||p.x>=w-1||p.y<1||p.y>=h-1||blocked(p.map,p.floor,p.x,p.y))){
  Object.assign(p,{floor:0,x:16,y:25});
  snapVisual();path=[];
  notify("Poprawiono pozycję bohatera w karczmie.");
 }
}
let lastHudAt=-Infinity;
function setInteriorLoading(active,entry=null){
 const transition=performance.now()<interiorTransitionUntil;interiorLoading=active||transition;const overlay=$("interiorLoading"),detail=$("interiorLoadingDetail");overlay.hidden=!interiorLoading;canvas.dataset.interiorFrame=active?"waiting":entry?(entry.status==="ready"?"managed":"fallback"):"none";
 if(interiorLoading){$("interiorLoadingTitle").textContent=mapName(state.player.map,state.player.floor);const message=active&&entry?.total?"Wczytano "+entry.completed+" / "+entry.total+" grafik":active?"Przygotowywanie wnętrza…":"Przechodzisz do wnętrza…";if(detail.textContent!==message)detail.textContent=message;}
}
function warmNearbyInterior(now){
 if(interiorLoading||now-lastWarmAt<500)return;
 const p=state.player,sc=mfsScene(p.map);if(!sc?.portals)return;lastWarmAt=now;
 let nearest=null,distance=5;for(const [k,dest] of sc.portals){const d=Math.abs(k%sc.width-p.x)+Math.abs(Math.floor(k/sc.width)-p.y);if(d>=distance||!mfsScene(dest.map)?.floorTile||mfsScene(dest.map).estate)continue;nearest=dest;distance=d;}
 if(!nearest){lastWarmKey="";return;}if(lastWarmKey===nearest.map)return;
 if(interiorArt.warm(mfsScene(nearest.map),interiorTypes.get(nearest.map)))lastWarmKey=nearest.map;
}
function activeNature(){return state.player.map==="prologue_001"?prologueArt?.nature:state.player.map==="city_001"?natureArt:state.player.map==="brzezina_001"?brzezinaResources:isSidePilot(state.player.map)?sideResources:null;}
const groundImages=new Map();
function groundImage(row){const def=itemDefinition(row.itemId),src=def?.sprite||itemIconPath(def);if(!src)return null;if(!groundImages.has(src)){if(groundImages.size>=48)groundImages.delete(groundImages.keys().next().value);const im=new Image();im.onload=()=>{characterRedraw=true;};im.src=new URL("../"+src,import.meta.url).href;groundImages.set(src,im);}const im=groundImages.get(src);return im.complete&&im.naturalWidth?im:null;}
function drawWorldItems(cx,cy,w,h,size,left,right,top,bottom,depth,fog=null){
 canvas.dataset.nearbyResources="0";if(size<12||(right-left+1)*(bottom-top+1)>2400)return;
 let highlights=0;
 const p=state.player,art=activeNature(),index=resourceIndex(art);
 for(let y=top;y<=bottom;y++)for(let x=left;x<=right;x++){
  if(fog&&fog.status(x,y)!==2)continue;
  const pos={map:p.map,floor:p.floor,x,y};const e=index&&resourceAt(state,pos,art);
  const sx=(x+.5-cx)*size+w/2,sy=(y+1-cy)*size+h/2;
  const distance=Math.abs(x-p.x)+Math.abs(y-p.y);
  const mark=()=>{ctx.save();ctx.strokeStyle=distance<=1?"#ffdb85":"#d5bb72a0";ctx.lineWidth=Math.max(1,size*.045);ctx.beginPath();ctx.ellipse(sx,sy-size*.16,size*.35,size*.18,0,0,Math.PI*2);ctx.stroke();ctx.restore();};
  if(e){const im=art.images.get(e.path),dw=e.drawTilesW*size,dh=e.drawTilesH*size;if(im){if(distance<=3)highlights++;depth.push({id:e.id,kind:"resource",depth:y+.94,priority:1,draw:()=>{if(distance<=3)mark();ctx.drawImage(im,sx-dw*e.anchorX,sy-dh*e.anchorY,dw,dh);}});}}
  const rows=groundItems(state,pos);if(rows.length){const im=groundImage(rows[0]);if(distance<=3)highlights++;depth.push({id:"drop:"+x+":"+y,kind:"ground-item",depth:y+.95,priority:1,draw:()=>{if(distance<=3)mark();if(im)ctx.drawImage(im,sx-size*.32,sy-size*.64,size*.64,size*.64);else{ctx.fillStyle="#e9ce8d";ctx.font="bold "+Math.max(10,size*.35)+"px system-ui";ctx.textAlign="center";ctx.fillText("•",sx,sy-size*.2);}if(rows.length>1){ctx.fillStyle="#e9ce8d";ctx.font="bold 10px system-ui";ctx.fillText("+"+(rows.length-1),sx,sy-size*.1);}}});}
 }
 canvas.dataset.nearbyResources=String(highlights);
}
// Small procedural ember/glow overlay, registered fire state shared by both renderers.
function drawBrzezinaFires(scene,cx,cy,w,h,size,left,right,top,bottom,depth){
 const fires=activeFires(state,scene);let count=0;
 for(const o of fires){const g=o.geometry;if(g?.type!=="rect"||g.x>right||g.x+g.w<left||g.y>bottom||g.y+g.h<top)continue;
  const x=g.x+g.w/2,y=g.y+g.h*.67,sx=(x-cx)*size+w/2,sy=(y-cy)*size+h/2;
  depth.push({id:"fire:"+o.id,kind:"fire-effect",depth:g.y+g.h+.02,priority:3,draw:()=>{
   ctx.save();const radius=Math.max(3,size*.7),glow=ctx.createRadialGradient(sx,sy,0,sx,sy,radius);
   glow.addColorStop(0,"rgba(255,168,53,.6)");glow.addColorStop(.4,"rgba(235,95,24,.25)");glow.addColorStop(1,"rgba(235,95,24,0)");
   ctx.fillStyle=glow;ctx.fillRect(sx-radius,sy-radius,radius*2,radius*2);
   ctx.fillStyle="#ffb24c";ctx.beginPath();ctx.ellipse(sx,sy,Math.max(1,size*.12),Math.max(1,size*.045),0,0,Math.PI*2);ctx.fill();ctx.restore();
  }});count++;
 }
 canvas.dataset.brzezinaFires=String(count);
}
const labActive=()=>!activeCampaignId&&!!state.buildingEdits?.labV1;
const labButton=document.createElement("button");
labButton.id="labButton";labButton.textContent="F8 · Poligon";labButton.hidden=true;
labButton.style.cssText="position:fixed;left:12px;top:21%;z-index:12;border:1px solid #caac67;border-radius:6px;padding:8px 12px;color:#ffe4a3;background:#242d29;font:bold 15px Georgia";
document.body.appendChild(labButton);
labButton.onclick=openLab;
let labRegistered=false,labFish=[],labTrees=[];
async function startLab(reset=false){
 await ensureBrzezinaDev();
 if(!labRegistered){npcWorld.register(labBundle(),labResident);labRegistered=true;}
 const raw=reset?null:localStorage.getItem(LAB_KEY);
 const payload=raw?JSON.parse(raw):freshPayload();
 if(!raw){prepareLab(payload.state,estates);payload.state.brzezina=villageState(null);}
 if(!payload.state.buildingEdits?.labV1)throw Error("Nieprawidłowy zapis poligonu.");
 const data=loadWithEstates(payload);if(!data)throw Error("Nie można wczytać poligonu.");
 activeCampaignId=null;activeAgesSession=false;applyCampaign(data);
 $("activeCampaign").textContent="Poligon • DEV";
 if(!raw)saveCurrent(true);
 notify("F8 · Poligon   •   E · interakcja   •   B · działki");
}
function labWarp(goal){
 if(!labActive())return;
 if(!goal)throw Error("Nie znaleziono stanowiska.");
 standUp(state);cancelWorldInput();releaseMouseGuard();cancelObjectMotion();combatFeedback.reset();queuedCombatAction=null;
 warpLab(state,goal,(map,x,y)=>!!npcWorld.at(state,{map,floor:0},x,y));
 snapVisual();refreshMinimap(true);
}
function closeLab(d=$("labPanel")){if(!d)return;d.onclose=null;if(d.open)d.close();d.remove();draw();}
function openLab(){
 if(!labActive()||menuActive()||activeNpc||strategic.active()||heroDefeated()||$("labPanel"))return;
 cancelWorldInput();releaseMouseGuard();
 const d=document.createElement("dialog");d.id="labPanel";d.setAttribute("aria-label","Poligon DEV");
 d.style.cssText="position:fixed;inset:0;margin:auto;width:min(92vw,730px);max-height:88dvh;overflow:auto;background:#182621;color:#efe9d4;border:1px solid #bf9c5e;border-radius:10px;padding:14px;touch-action:pan-y;font:15px/1.45 system-ui";
 document.body.append(d);
 const el=(tag,text,parent=d)=>{const a=document.createElement(tag);a.textContent=text;parent.append(a);return a;};
 el("style","#labPanel::backdrop{background:#050a0ae0}#labPanel button{margin:3px;padding:9px;color:#f5e4bd;background:#284136;border:1px solid #8a7952;border-radius:5px;font:inherit;cursor:pointer}#labPanel button:hover{background:#76532d}#labPanel h3{margin:13px 0 4px;color:#edc580;font:bold 18px Georgia}#labPanel p{margin:5px 0}#labPanel strong{color:#ffd379}");
 const title=el("div","");title.style.cssText="position:sticky;top:-14px;background:#182621;z-index:2;padding:6px 0";
 const close=el("button","Zamknij",title);close.style.float="right";close.onclick=()=>closeLab(d);
 el("strong","POLIGON   /   "+mapName(state.player.map,0),title);
 const message=el("p","Dzień "+state.clock.day+" • "+state.clock.hour+":"+String(state.clock.minute).padStart(2,"0")+" • osobny zapis DEV",title);
 d.onclose=()=>closeLab(d);d.addEventListener("cancel",e=>{e.preventDefault();closeLab(d);});
 let acting=false;
 const btn=(label,fn)=>{const b=el("button",label);b.onclick=async()=>{
  if(!d.open||acting)return;acting=true;
  try{
   if(await fn()===false)return;
   syncPlayerGear(true);encounterHud();closeLab(d);
  }catch(e){message.textContent=e.message;message.style.color="#ffa587";}finally{acting=false;}
 };return b;};
 const jump=(t,goal)=>btn(t,()=>labWarp(typeof goal==="function"?goal():goal));
 const hub={map:LAB,x:17,y:6},arena={map:LAB,x:18,y:17};
 el("h3","Arena");
 el("p","Nowa runda zastępuje poprzednią. Zmiana strefy kończy walkę.");
 for(const [key,name] of [["solo","Pojedynek"],["melee","Dwóch wojowników"],["ranged","Łuk i kusza"],["mixed","Oddział mieszany"]])
  btn(name,()=>{labWarp(arena);if(!roundLab(state,key))throw Error("Nie udało się rozpocząć rundy.");state.buildingEdits.labV1.round=key;});
 btn("Odrodź przeciwników",()=>{labWarp(arena);roundLab(state,state.buildingEdits.labV1.round||"mixed");});
 jump("Zakończ walkę",hub);
 btn("Łowiska • odrodź zwierzęta i wrogów",()=>{delete state.objects["fauna:"+WILD+":v1"];labWarp({map:WILD,x:17,y:3});});
 btn("Wylecz drużynę",()=>{
  state.player.vitals=normalizeVitals(null,state.player);
  if(state.player.magic)state.player.magic.mp=maxMana(state.player,state.player.magic.potential);
  for(const [id,attributes] of [[KUBA,{STR:16,DEX:15,END:16}],[INN_ADVENTURER,{STR:14,DEX:13,END:15}]]){const a=state.encounter.actors[id];if(a)a.vitals=normalizeVitals(null,{attributes});}
 });
 el("h3","Steve i drużyna");
 const steve=()=>npcWorld.actors(state,LAB)[0];
 jump("Podejdź do Steve’a",()=>({map:LAB,x:steve().x,y:8}));
 for(const [key,name] of [["auto","Plan dnia"],["work","Praca"],["walk","Spacer"],["meal","Posiłek"],["sleep","Sen"]])
  btn(name,()=>{state.buildingEdits.labV1.mode=key;labWarp({map:LAB,x:steve().x,y:8});});
 btn("Steve • głód i pragnienie",()=>{const n=steve();n.vitals.satiety=10;n.vitals.hydration=10;labWarp({map:LAB,x:n.x,y:8});});
 btn("Przywołaj Kubę",()=>{labWarp({map:state.player.map,x:state.player.x,y:state.player.y});state.encounter.actors[KUBA].order="assist";});
 btn("Kuba • prośba osobista",()=>{labWarp(hub);giveLab(state,{plank:1});});
 btn("Kuba • zostań",()=>{partyOrder(state,KUBA,"hold");});
 btn("Kuba • niskie morale",()=>{const a=state.encounter.actors[KUBA];if(a)a.vitals.morale=15;});
 btn("Kuba • odmowa walki",()=>{const a=state.encounter.actors[KUBA];if(a){a.loyalty=10;a.vitals.morale=30;}});
 btn("Kuba • test konfliktu",()=>{labWarp(hub);const a=state.encounter.actors[KUBA];if(a?.departed){labParty(state,{map:LAB,x:18,y:6},KUBA);}a.loyalty=10;a.vitals.morale=25;Object.assign(a.vitals,{satiety:100,hydration:100,rest:100});a.bond.conflict=false;a.bond.conflictMinutes=0;});
 btn("Kuba • upływ ostrzeżenia",()=>{advanceEncounterClock(state,1,"normal");advanceEncounterClock(state,120,"normal");refreshQuests();saveCurrent(true);});
 btn("Kuba • powrót DEV",()=>{labWarp(hub);if(state.encounter.members.includes(KUBA))return;const scene=mfsScene(LAB),p=state.player,tile=[[1,0],[0,1],[-1,0],[0,-1]].map(([dx,dy])=>({map:LAB,x:p.x+dx,y:p.y+dy})).find(t=>!scene.blocked(t.x,t.y)&&!actorBlocks(state,t.x,t.y)&&!npcWorld.at(state,p,t.x,t.y));if(!tile||!labParty(state,tile,KUBA))throw Error("Kuba niedostępny.");});
 btn("Kuba • przywróć zaufanie",()=>{const a=state.encounter.actors[KUBA];if(a){a.loyalty=85;a.vitals.morale=100;}});
 btn("Dodaj Marka do drużyny testowej",()=>{labWarp(hub);if(!state.encounter.members.includes(INN_ADVENTURER)&&!addLabPartner(state,(map,x,y)=>!!npcWorld.at(state,{map,floor:0},x,y)))throw Error("Brak miejsca dla Marka.");});
 btn("Drużyna • test logistyka",()=>{labWarp(hub);if(!state.encounter.members.includes(INN_ADVENTURER)&&!addLabPartner(state,(map,x,y)=>!!npcWorld.at(state,{map,floor:0},x,y)))throw Error("Brak miejsca dla Marka.");
  const a=state.encounter.actors[KUBA],m=state.encounter.actors[INN_ADVENTURER];a.loyalty=85;a.vitals.morale=100;a.vitals.satiety=a.vitals.hydration=100;a.order="follow";a.autoSupply=true;m.loyalty=45;m.vitals.satiety=m.vitals.hydration=20;m.autoSupply=true;
  setCompanionRoles(state,KUBA,["logistician"]);addItems(a.inventory,[{itemId:"bread",quantity:2},{itemId:"water-flask",quantity:1,waterPortions:2}]);m.inventory=m.inventory.filter(row=>!["food","drink"].includes(itemDefinition(row.itemId)?.category)&&!itemDefinition(row.itemId)?.waterCapacity);
  const scene=mfsScene(LAB),tile=[[1,0],[0,1],[-1,0],[0,-1]].map(([dx,dy])=>({x:a.x+dx,y:a.y+dy})).find(q=>!scene.blocked(q.x,q.y)&&!scene.portals.has(q.y*scene.width+q.x)&&!(state.player.x===q.x&&state.player.y===q.y)&&!npcWorld.at(state,{map:LAB,floor:0},q.x,q.y));if(!tile)throw Error("Brak sąsiedniego pola.");Object.assign(m,tile);

 });
 btn("Drużyna • test dowódcy",()=>{labWarp(hub);if(!state.encounter.members.includes(INN_ADVENTURER)&&!addLabPartner(state,(map,x,y)=>!!npcWorld.at(state,{map,floor:0},x,y)))throw Error("Brak miejsca dla Marka.");
  const a=state.encounter.actors[KUBA],m=state.encounter.actors[INN_ADVENTURER];a.loyalty=85;a.vitals.morale=100;a.vitals.energy=100;a.order="assist";m.loyalty=45;m.vitals.morale=25;m.order="assist";m.bond.events=m.bond.events.filter(e=>e.kind!=="rally");delete m.bond.counts.rally;setCompanionRoles(state,KUBA,["commander"]);labWarp(arena);if(!roundLab(state,"melee"))throw Error("Brak przeciwników.");
 });
 btn("Drużyna • test zwiadowcy i negocjatora",()=>{labWarp(hub);const a=state.encounter.actors[KUBA];a.loyalty=85;Object.assign(a.vitals,{morale:100,energy:100,satiety:100,hydration:100,rest:100});a.order="follow";setCompanionRoles(state,KUBA,["scout","negotiator"]);notify("Zwiad +"+partyScoutBonus(state)+" pól · negocjacje +"+partyNegotiationBonus(state,"persuasion")+" pkt proc.");});
 el("h3","Hala rzemiosła");
 el("p","Po przeniesieniu użyj E. Zestaw surowców zawiera składniki wybranego przepisu.");
 const scene=mfsScene(LAB);
 for(const o of scene.records.values())jump(o.name,{map:LAB,...o.stations[0].approach});
 el("h3","Gospodarka i budowa");
 jump("Plac budowy • B",{map:"brzezina_001",...estates.plots.get("brzezina_001.p012").fronts[0]});
 for(const [id,r] of Object.entries(estates.get()))if(r.building?.stage===3)jump(r.name,{map:id+".dom",x:3,y:3});
 jump("Rynek i mieszkańcy",brzezinaBundle.spawn);
 if(cityBundle?.spawn)jump("Miasto • targ i życie NPC",cityBundle.spawn);
 jump("Łowienie ryb",()=>labFish[0]&&{...labFish[0],map:"brzezina_001"});
 jump("Kopalnia",{map:"brzezina_001",x:16,y:51});
 jump("Wyrąb",()=>{const sc=mfsScene("brzezina_001");for(const id of labTrees){
  const o=sc.records.get(id);if(!o||state.objects[id]?.felled)continue;
  for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const x=o.geometry.x+u,y=o.geometry.y+v;
   if(!sc.blocked(x,y)&&![...estates.plots.values()].some(p=>p.cells.has(y*sc.width+x)))return {map:sc.id,x,y};
  }
 }});
 el("h3","Ekwipunek i czas");
 for(const [name,items] of Object.entries(kits))btn(name,()=>giveLab(state,items));
 btn("Odłóż plecak",()=>{
  const lab=state.buildingEdits.labV1;
  if(lab.pack)throw Error("Najpierw zamień plecaki.");
  lab.pack={inventory:state.inventory,equipment:state.equipment,layout:state.inventoryLayout};state.inventory=[];state.equipment={};state.inventoryLayout={};
 });
 btn("Zamień plecaki",()=>{
  const lab=state.buildingEdits.labV1,pack=lab.pack;if(!pack)throw Error("Brak odłożonego plecaka.");
  lab.pack={inventory:state.inventory,equipment:state.equipment,layout:state.inventoryLayout};
  state.inventory=pack.inventory;state.equipment=pack.equipment;state.inventoryLayout=pack.layout;
 });
 for(const n of [60,360,1440,2880])btn("+"+n/60+" h",()=>{if(combatActive(state))throw Error("Najpierw zakończ walkę.");updateClock(n);});
 el("h3","Surowce do receptur");
 for(const r of labRecipes)btn(r.label,()=>giveLab(state,{...r.inputs,...(r.fire?{wood:(r.inputs.wood||0)+2}:{})}));
 el("h3","Sesja");
 jump("Wróć do hali",hub);
 btn("Zapisz poligon",()=>{if(!saveCurrent(true))throw Error("Nie udało się zapisać.");});
 btn("Wczytaj poligon",()=>startLab());
 const reset=btn("Resetuj poligon",()=>{if(!reset.dataset.confirm){reset.dataset.confirm="1";reset.textContent="Potwierdź usunięcie postępów poligonu";return false;}return startLab(true);});
 d.showModal();
}

const buildButton=document.createElement("button");
buildButton.style.cssText="position:fixed;left:12px;top:31%;z-index:11;background:#1a3029ee;color:#f7d795;border:1px solid #bc9553;border-radius:7px;padding:8px;font: bold 14px Georgia;max-width:45vw";
buildButton.hidden=true;
buildButton.onclick=()=>showProperty();
document.body.append(buildButton);
function updateBuildButton(){
 labButton.hidden=!labActive()||!$("mainMenu").hidden||menuActive()||!!activeNpc||strategic.active();
 buildButton.hidden=!estates||state.player.map!=="brzezina_001"&&!estates.indoors()||!$("mainMenu").hidden||menuActive()||!!activeNpc||strategic.active()||combatActive(state);
 if(buildButton.hidden)return;
 const r=estates.get()[estates.current()?.id],j=r?.job;
 const t=estates.atDoor(r)?"E · Drzwi  /  B · Plan":r?.yard?.some(estates.onField)?"E · Uprawy":j?"B · "+(["repair","dismantle","demolish"].includes(j.kind)?"Remont":"Budowa")+" "+Math.floor(j.done*100/j.total)+"%"+(estates.nearby(r)?" · F":""):r?"B · Buduj":"B · Działki";
 if(buildButton.textContent!==t)buildButton.textContent=t;
}
function draw(animationOnly=false){
 updateBuildButton();
 ensureValidPosition();
 if(!Number.isInteger(state.player.z))state.player.z=elevationAt(state.player.map,state.player.x,state.player.y,state.player.floor);
 if(!["city_001","prologue_001","brzezina_001",...AGES_TEST_IDS].includes(state.player.map)||document.body.dataset.interface==="player")state.camera.zoom=clampZoom(state.camera.zoom);
 const {w,h,size}=geometry();if(!w||!h)return;visual.lastPaint=performance.now();characterRedraw=false;ctx.clearRect(0,0,w,h);
 const p=state.player;
 if(!isAgesExterior(p.map)){agesWaterVisible=false;for(const k of ["agesArt","agesMap","agesSeed","agesProfile","agesProfileVersion","agesRegions","agesRegionBlend","agesOrganic","agesTracks","agesVegetation","agesTall","agesFlowers","agesHydrology","agesBridges","agesWaterBodies","agesRiverStones","agesHydroAssets","agesTopography","agesSlopes","agesSteep","agesScarps","agesExposed","agesOccupational","agesYards","agesDetails","agesLod","agesCache","agesWater","agesFinishes"])delete canvas.dataset[k];}
 if(p.map!=="brzezina_001"){brzezinaWaterVisible=false;for(const k of ["brzezinaArt","brzezinaBuildings","brzezinaTrees","brzezinaProps","brzezinaCropTiles","brzezinaTerrain","brzezinaTerrainLod","brzezinaTerrainChunks","brzezinaTerrainCache","brzezinaDressing","brzezinaWater","brzezinaFX","brzezinaApproaches","brzezinaShadows","brzezinaThresholds","brzezinaRenderer","brzezinaProfile","brzezinaProfileVersion","brzezinaSeed","brzezinaOccupational","brzezinaHydroAssets","brzezinaResources","brzezinaResourceArt"])delete canvas.dataset[k];}
 if(p.map!=="city_001"&&p.map!=="prologue_001"){for(const k of ["natureArt","natureExisting","natureDetails"])delete canvas.dataset[k];}
 if(p.map!=="prologue_001"){prologueFXVisible=false;for(const k of ["prologueArt","prologueProps","prologueCliffs","prologueTerrain","prologueChunks","prologueFX","prologueFire","prologueWater","prologueView","prologueOverview","prologueJason","prologueLod","prologueDressing","prologueOverviewBlits","prologueOverviewReady","prologueFrameMs","prologueFrameCount","prologueSkippedChunks","prologueCulledStatic","prologueDrawnChunks","prologueRenderer","prologueRendererRequested","prologueAgesProfile","prologueAgesSeed","prologueAgesDetails","prologueAgesHydroAssets","prologueAgesFailure"])delete canvas.dataset[k];}
 const {x:cx,y:cy}=state.camera,{w:mw,h:mh}=mapSize(p.map);
 const left=Math.max(0,Math.floor(cx-w/(2*size))-1),right=Math.min(mw-1,Math.ceil(cx+w/(2*size))+1);
 const top=Math.max(0,Math.floor(cy-h/(2*size))-1),bottom=Math.min(mh-1,Math.ceil(cy+h/(2*size))+1);
 const fog=(outdoorMap(p.map)||isUndergroundSide(p.map))&&p.floor===0&&(activeCampaignId||p.map!=="prologue_001")?localExploration():null;lastPrologueFog=fog;
 const depth=[],now=performance.now(),cityDrawnProfiles=new Set();characterVisible=false;let drawnNPCs=0,prologueOverview=false;
 const mfsInterior=mfsScene(p.map),isInterior=!!mfsInterior?.floorTile;
 if(lastDrawMap!==p.map){lastDrawMap=p.map;clearTimeout(interiorTimer);interiorTransitionUntil=0;if(isInterior||p.map.startsWith("interior-")){interiorTransitionUntil=performance.now()+300;interiorTimer=setTimeout(()=>draw(),320);}}
 if(!isInterior&&canvas.dataset.interiorArt!=="none"){interiorArt.release();canvas.dataset.interiorArt="none";for(const k of ["assetFurniture","assetDecorations","assetTiles","assetVisibleFurniture","assetVisibleDecorations"])delete canvas.dataset[k];}
 if(p.map===LAB||p.map===WILD){setInteriorLoading(false);drawLab(ctx,mfsInterior,cx,cy,w,h,size);}
 else if(mfsInterior?.estate){
  setInteriorLoading(false);canvas.dataset.interiorArt="ready";
  ctx.save();ctx.translate(w/2-cx*size,h/2-cy*size);ctx.scale(size,size);
  drawEstateRoom(ctx,mfsInterior,estates.get()[mfsInterior.estate],state.doors);ctx.restore();
 }
 else if(isInterior){const art=interiorArt.get(mfsInterior,interiorTypes.get(p.map));
  canvas.dataset.interiorArt=art.status;
  if(art.status==="loading"){
   // Never paint a legacy room while managed images are still being decoded.
   setInteriorLoading(true,art);ctx.fillStyle="#101923";ctx.fillRect(0,0,w,h);
   for(const k of ["assetFurniture","assetDecorations","assetTiles","assetVisibleFurniture","assetVisibleDecorations"])canvas.dataset[k]="0";
   if(!animationOnly||now-lastHudAt>=250){hud();lastHudAt=now;}return;
  }
  setInteriorLoading(false,art);ctx.save();ctx.translate(w/2-cx*size,h/2-cy*size);ctx.scale(size,size);
  const counts=drawInteriorArtwork(ctx,mfsInterior,{l:left,r:right,t:top,b:bottom},art.prepared,isBrzezinaDevMap(p.map)?visibleVillageDoors():state.doors,item=>depth.push({...item,kind:"furniture",draw:()=>{ctx.save();ctx.translate(w/2-cx*size,h/2-cy*size);ctx.scale(size,size);item.draw();ctx.restore();}}));ctx.restore();
  canvas.dataset.interiorArt=art.status;canvas.dataset.assetFurniture=String(art.loadedFurniture);canvas.dataset.assetDecorations=String(art.loadedDecorations);canvas.dataset.assetTiles=String(counts.tiles);canvas.dataset.assetVisibleFurniture=String(counts.furniture);canvas.dataset.assetVisibleDecorations=String(counts.decorations);
 }
 else if(isAgesExterior(p.map)&&agesInput&&agesArt){setInteriorLoading(false);const counts=drawAges(ctx,agesArt,mfsInterior,{cx,cy,w,h,size,left,right,top,bottom},depth,state.doors,agesFXTime);agesWaterVisible=counts.water>0;Object.assign(canvas.dataset,{agesArt:agesArt.status,agesMap:p.map,agesSeed:String(agesSeed),agesProfile:agesArt.profileId,agesProfileVersion:String(agesArt.profileVersion),agesRegions:String(agesArt.plan.terrain.regional?.ids.length||0),agesRegionBlend:String(agesArt.plan.terrain.regional?.stats.transitions||0),agesOrganic:String(!!agesArt.terrain?.organic),agesTracks:String(agesArt.plan.terrain.organic?.tracks.length||0),agesVegetation:String(!!agesArt.plan.dressing.ecology),agesTall:String(agesArt.plan.dressing.vegetationStats?.tall||0),agesFlowers:String(agesArt.plan.dressing.vegetationStats?.flowers||0),agesHydrology:String(!!agesArt.plan.terrain.hydrology),agesBridges:String(agesArt.plan.terrain.hydrology?.bridges.length||0),agesWaterBodies:String(agesArt.plan.terrain.hydrology?.bodies.length||0),agesRiverStones:String(agesArt.plan.terrain.hydrology?.stones.length||0),agesHydroAssets:String(agesArt.plan.terrain.hydroAssets?.complete?agesArt.plan.terrain.hydroAssets.paths.length:0),agesTopography:String(!!agesArt.plan.terrain.topography),agesSlopes:String(agesArt.plan.terrain.topography?.stats.slopes||0),agesSteep:String(agesArt.plan.terrain.topography?.stats.steep||0),agesScarps:String(agesArt.plan.terrain.topography?.stats.scarps||0),agesExposed:String(agesArt.plan.terrain.topography?.stats.exposed||0),agesOccupational:String(agesArt.plan.settlement.occupational?.details.length||0),agesYards:String(agesArt.plan.settlement.occupational?.finishes.size||0),agesDetails:String(counts.dressing),agesLod:counts.terrain?.lod||"fallback",agesCache:String(counts.terrain?.cache||0),agesWater:String(counts.water),agesFinishes:String(counts.approaches)});$("agesDiagnostics").textContent="Seed "+agesSeed+" · "+agesArt.profileId+" v"+agesArt.profileVersion+" · "+counts.dressing+" dekoracji · "+(agesArt.plan.dressing.vegetationStats?.tall||0)+" krzewów/paproci/trzcin · "+(counts.terrain?.lod||"fallback");}
 else if(p.map===OLD_MILL&&millInput&&millArt){setInteriorLoading(false);drawAges(ctx,millArt,mfsInterior,{cx,cy,w,h,size,left,right,top,bottom},depth,state.doors,0);canvas.dataset.millArt=millArt.status;}
 else if(p.map==="brzezina_001"&&brzezinaBundle&&brzezinaArt){setInteriorLoading(false);const counts=drawBrzezina(ctx,brzezinaArt,mfsInterior,{cx,cy,w,h,size,left,right,top,bottom},depth,visibleVillageDoors(),brzezinaFXTime,state.objects,campaignMinute(state.clock));drawEstate(ctx,estates,cx,cy,w,h,size,state.doors);drawNoticeBoard(ctx,cx,cy,w,h,size);brzezinaWaterVisible=counts.water>0;canvas.dataset.brzezinaDressing=String(counts.dressing);canvas.dataset.brzezinaApproaches=String(counts.approaches);canvas.dataset.brzezinaShadows=String(counts.shadows);canvas.dataset.brzezinaThresholds=String(counts.thresholds);canvas.dataset.brzezinaWater=String(counts.water);canvas.dataset.brzezinaFX=String(Math.floor(brzezinaFXTime));canvas.dataset.brzezinaArt=brzezinaArt.status;canvas.dataset.brzezinaResources=String(brzezinaResources?.plan.instances.length||0);canvas.dataset.brzezinaResourceArt=brzezinaResources?.status||"fallback";Object.assign(canvas.dataset,{brzezinaRenderer,brzezinaProfile:brzezinaArt.profileId||"legacy",brzezinaProfileVersion:String(brzezinaArt.profileVersion||0),brzezinaSeed:String(brzezinaArt.seed??""),brzezinaOccupational:String(brzezinaArt.plan.settlement.occupational?.details.length||0),brzezinaHydroAssets:String(brzezinaArt.plan.terrain.hydroAssets?.complete?brzezinaArt.plan.terrain.hydroAssets.paths.length:0)});canvas.dataset.brzezinaBuildings=String(counts.buildings);canvas.dataset.brzezinaTrees=String(counts.trees);canvas.dataset.brzezinaProps=String(counts.props);canvas.dataset.brzezinaCropTiles=String(counts.cropTiles);canvas.dataset.brzezinaTerrain=brzezinaArt.terrain?.status||"fallback";canvas.dataset.brzezinaTerrainLod=counts.terrain?.lod||"fallback";canvas.dataset.brzezinaTerrainChunks=String(counts.terrain?.chunks||0);canvas.dataset.brzezinaTerrainCache=String(counts.terrain?.cache||0);}
 else if(p.map==="city_001"&&cityBundle){setInteriorLoading(false);drawCityArtwork(ctx,cityBundle,cx,cy,w,h,size,state.doors,left,right,top,bottom,natureArt);drawNoticeBoard(ctx,cx,cy,w,h,size,p.map);canvas.dataset.natureArt=natureArt?.status||"loading";canvas.dataset.natureExisting=String(natureArt?.existing||0);canvas.dataset.natureDetails=String(natureArt?.details||0);}
 else if(p.map==="prologue_001"&&prologueBundle){setInteriorLoading(false);if(!prologueArtPromise||prologueArtMode!==requestedPrologueRenderer())loadPrologueArt();const liveActors=!!activeCampaignId||size>=24;const landscape=drawPrologue(ctx,mfsInterior,cx,cy,w,h,size,left,right,top,bottom,depth,prologueArt,(o,x,y,tile)=>{const a=o.runtimeActor,base=stagingAppearance(o),appearance=a?equippedArtwork(base,a.inventory,a.equipment,a.vitals):base,walking=!!o.visualMoving&&a?.vitals.hp>0;if(a){appearance.direction=a.direction;appearance.pose=a.vitals.hp<=0?"sit":walking&&MOVEMENT_PACES[a.movePace]?.clip==="run"?"run":null;if(a.surrendered)appearance.held={main:null,off:null};}const fx=a?combatFeedback.sample(a.id,prologueFXTime,a.vitals.hp<=0):null;if(fx&&a.vitals.statusEffects?.knockdown){fx.fall=1;fx.pose=null;fx.offsetX=0;fx.offsetY=0;}const rendered=fx?drawCombatActor(ctx,(sx,sy)=>characterArt.draw(ctx,appearance,fx.direction||appearance.direction,walking,sx,sy,tile,fx.pose?fx.elapsed:now,0,fx.pose||(a.vitals.hp<=0?null:appearance.pose)),x,y,tile,fx):characterArt.draw(ctx,appearance,appearance.direction,walking,x,y,tile,now,0,appearance.pose);if(o.id.endsWith(".jason")&&rendered)canvas.dataset.prologueJason=rendered.clip;if(rendered){characterVisible=true;drawnNPCs++;}if(a&&a.vitals.hp<=0){ctx.fillStyle="#a9a197";ctx.font="bold 11px system-ui";ctx.textAlign="center";ctx.fillText("×",x,y-tile*.9);}else if(a?.surrendered){ctx.fillStyle="#ffffff";ctx.strokeStyle="#222222";ctx.lineWidth=2;ctx.font="bold 10px system-ui";ctx.textAlign="center";const label=a.captive||a.fleeing||a.released||a.escaped?"":a.disarmed?"ROZBROJONY":"PODDANIE";if(label){ctx.strokeText(label,x,y-tile*.9);ctx.fillText(label,x,y-tile*.9);}}return !!rendered;},prologueFXTime,o=>visualActorMarker(o,now,fog),devHostileMarkers(state),fog,{liveActors});prologueOverview=!!landscape.overview&&!liveActors;if(prologueArt&&(!fog||prologueOverview))ensurePrologueOverview(prologueArt);prologueFXVisible=!prologueOverview&&landscape.fires+landscape.water>0;canvas.dataset.prologueSkippedChunks=String(landscape.skippedChunks||0);canvas.dataset.prologueCulledStatic=String(landscape.culledStatic||0);canvas.dataset.prologueDrawnChunks=String(landscape.chunks||0);canvas.dataset.prologueLod=landscape.lod;canvas.dataset.prologueOverviewBlits=String(landscape.overviewBlits);canvas.dataset.prologueOverviewReady=String(!!prologueArt?.overview);canvas.dataset.prologueTerrain=prologueArt?.terrainReady?"ready":"loading";canvas.dataset.prologueChunks=String(landscape.cacheSize);canvas.dataset.prologueFX=String(Math.floor(prologueFXTime));canvas.dataset.prologueFire=String(landscape.fires);canvas.dataset.prologueWater=String(landscape.water);canvas.dataset.prologueView=cx.toFixed(1)+","+cy.toFixed(1);canvas.dataset.prologueOverview=String(!!landscape.overview);canvas.dataset.prologueArt=prologueArt?.status||"loading";Object.assign(canvas.dataset,{prologueRenderer:prologueArt?.renderer||"loading",prologueRendererRequested:prologueArtMode||"legacy",prologueAgesProfile:prologueArt?.ages?.profile.profileId||"",prologueAgesSeed:String(prologueArt?.ages?.profile.seed??""),prologueAgesDetails:String(prologueArt?.ages?.dressing.details.length||0),prologueAgesHydroAssets:String(prologueArt?.ages?.terrain.hydroAssets.paths.length||0),prologueAgesFailure:prologueArt?.agesFailure||""});canvas.dataset.natureArt=prologueArt?.nature.status||"loading";canvas.dataset.natureExisting=String(prologueArt?.nature.existing||0);canvas.dataset.natureDetails=String(prologueArt?.nature.details||0);canvas.dataset.prologueProps=String(prologueArt?.loadedProps||0);canvas.dataset.prologueDressing=String(prologueArt?.loadedDecorations||0);canvas.dataset.prologueCliffs=String(prologueArt?.nature.cliffs||0);}
 else {setInteriorLoading(false);for(let y=top;y<=bottom;y++)for(let x=left;x<=right;x++){
  const t=tileAt(p.map,p.floor,x,y),sx=Math.floor((x-cx)*size+w/2),sy=Math.floor((y-cy)*size+h/2);
  ctx.fillStyle=COLORS[t]||"#333";ctx.fillRect(sx,sy,Math.ceil(size)+1,Math.ceil(size)+1);
  ctx.strokeStyle="#0a182b38";ctx.strokeRect(sx,sy,size,size);
  if(p.map==="site-city1")drawCityTerrain(ctx,t,x,y,sx,sy,size);
  if(p.map==="mfs_test_001"){const sc=mfsScene(p.map);if(sc){for(const r of sc.records.values())if(r.ownershipMode==="standard"&&r.geometry.type==="rect"){const a=r.geometry;if(x>=a.x&&x<a.x+a.w&&y>=a.y&&y<a.y+a.h&&(x===a.x||x===a.x+a.w-1||y===a.y||y===a.y+a.h-1)){ctx.strokeStyle="#c2df85";ctx.lineWidth=1;ctx.strokeRect(sx+1,sy+1,size-2,size-2);break;}}}}
  if(t==="tree"){ctx.fillStyle="#1d4229";ctx.beginPath();ctx.arc(sx+size/2,sy+size/2,size*.29,0,Math.PI*2);ctx.fill();}
  if(t==="object"&&p.map!==TAVERN_MAP){const object=objectAt(p.map,p.floor,x,y);const opened=state.objects[object?.id]?.opened;ctx.fillStyle=opened?"#5b4b38":"#d8a45a";ctx.fillRect(sx+size*.2,sy+size*.2,size*.6,size*.6);}
  if(t==="door"){const door=doorAt(p.map,p.floor,x,y);const status=door?(state.doors[door.id]||door.initial):"open";ctx.fillStyle=status==="locked"?"#a63b3b":status==="closed"?"#bc7c36":"#e4b64c";ctx.fillRect(sx+size*.1,sy+size*.1,size*.8,size*.8);}
  if(t==="door"||t.startsWith("stairs")){ctx.fillStyle="#171b27";ctx.font=`${Math.max(12,size*.5)}px system-ui`;ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(t==="door"?"▣":t.includes("up")?"↑":"↓",sx+size/2,sy+size/2);}
 }}
 if(p.map===TAVERN_MAP){drawTavernDecor(p.floor,cx,cy,w,h,size);drawTavernFurniture(p.floor,cx,cy,w,h,size);}
 if(p.map.startsWith("interior-city1-")&&p.map!==TAVERN_MAP){
  for(const o of interiorFurniture(p.map)){
   const x=(o.x-cx)*size+w/2,y=(o.y-cy)*size+h/2,fw=o.w*size,fh=o.h*size;
   if(x+fw<0||y+fh<0||x>w||y>h)continue;
   ctx.fillStyle=o.type==="bed"?"#5d8192":o.type==="table"?"#9e7045":o.type==="shelf"?"#755138":"#9a6638";
   ctx.fillRect(x+size*.08,y+size*.08,fw-size*.16,fh-size*.16);
   ctx.strokeStyle="#382a22";ctx.lineWidth=Math.max(1,size*.06);ctx.strokeRect(x+size*.08,y+size*.08,fw-size*.16,fh-size*.16);
   if(o.type==="bed"){ctx.fillStyle="#dfd3b5";ctx.fillRect(x+size*.22,y+size*.18,fw-size*.44,size*.5);}
   else if(o.type==="shelf"||o.type==="crate"){ctx.strokeStyle="#c9a06b";for(let i=1;i<o.w;i++){ctx.beginPath();ctx.moveTo(x+i*size,y+size*.15);ctx.lineTo(x+i*size,y+fh-size*.15);ctx.stroke();}}
  }
 }
 if(p.map==="site-city1"){drawCityElevation(cx,cy,w,h,size);drawRampartDetails(cx,cy,w,h,size);drawCityGates(cx,cy,w,h,size);if(state.plotMode)drawPlotOverlay(cx,cy,w,h,size);drawCityLabels(cx,cy,w,h,size);}
 if(p.map==="city_001"&&cityBundle){if(state.plotMode)drawPlotOverlay(cx,cy,w,h,size);depth.push(...cityDepthItems(ctx,cityBundle,natureArt,cx,cy,w,h,size));}
 const wildlife=faunaActors(state);if(p.map==="prologue_001"||wildlife.length){const fauna=enqueueFauna(ctx,wildlife.filter(a=>isObserved(fog,a)),{cx,cy,w,h,size,left,right,top,bottom,overview:prologueOverview},depth,p.map==="prologue_001"?prologueFXTime:now);canvas.dataset.faunaVisible=String(fauna);canvas.dataset.faunaArt=String(faunaArtReady());if(fauna&&!prologueOverview)characterVisible=true;}else{delete canvas.dataset.faunaVisible;delete canvas.dataset.faunaArt;}
 if(!prologueOverview)drawWorldItems(cx,cy,w,h,size,left,right,top,bottom,depth,fog);else canvas.dataset.nearbyResources="0";
 canvas.dataset.miningNodes=String(prologueOverview?0:enqueueMining(ctx,state,mfsInterior,{cx,cy,w,h,size,left,right,top,bottom},depth));
 drawBrzezinaFires(mfsInterior||mfsScene(p.map),cx,cy,w,h,size,left,right,top,bottom,depth);
 if(!prologueOverview){drawNPCs(cx,cy,w,h,size,npcs,depth,()=>drawnNPCs++,fog);
 drawNPCs(cx,cy,w,h,size,ambient.actors,depth,()=>drawnNPCs++,fog);}

 delete canvas.dataset.npcStationClip;
 canvas.dataset.npcFurniturePoses="";
 const localActors=npcWorld.actors(state);if(p.map===CITY_MAP){drawNPCs(cx,cy,w,h,size,cityCrowd.actors,depth,()=>drawnNPCs++,fog);canvas.dataset.cityCrowd=String(cityCrowd.actors.length);canvas.dataset.cityNamed=String(namedCityRuntime?.actors().length||0);}else{delete canvas.dataset.cityCrowd;delete canvas.dataset.cityNamed;}
  if(storyVillageActors().length)drawNPCs(cx,cy,w,h,size,storyVillageActors(),depth,()=>drawnNPCs++,fog);
 if(p.map==="brzezina_001"){const bandits=Object.values(state.encounter?.actors||{}).filter(a=>Object.values(VILLAGE_HOSTILES).includes(a.id)&&a.map===p.map&&!a.escaped).map(a=>({...a,name:a.id===VILLAGE_HOSTILES.thug?"Kruk":"Sęk",role:"Bandyta",storyRole:"hostile",important:true,color:"#755740",skin:"#d2ac87"}));drawNPCs(cx,cy,w,h,size,bandits,depth,()=>drawnNPCs++,fog);}
 const localInFrame=drawNPCs(cx,cy,w,h,size,localActors,depth,n=>{drawnNPCs++;if(n.appearanceId)cityDrawnProfiles.add(n.appearanceId);},fog);
 if(isBrzezinaDevMap(p.map)){
  canvas.dataset.brzezinaNpcMap=String(localActors.filter(a=>a.map===p.map).length);
  canvas.dataset.brzezinaNpcInFrame=String(localInFrame);
  canvas.dataset.brzezinaNpcTotal=String(localActors.length);
  canvas.dataset.brzezinaNpcError=npcWorld.error(p.map)?.message||"";
 }else for(const k of ["brzezinaNpcMap","brzezinaNpcInFrame","brzezinaNpcTotal","brzezinaNpcError"])delete canvas.dataset[k];
 ctx.strokeStyle="#ffe69b";ctx.lineWidth=Math.max(2,size*.075);ctx.beginPath();
 let routeDrawing=false;for(const step of path){if(fog&&!fog.status(step.x,step.y)){routeDrawing=false;continue;}const sx=(step.x-cx)*size+w/2+size/2,sy=(step.y-cy)*size+h/2+size/2;routeDrawing?ctx.lineTo(sx,sy):ctx.moveTo(sx,sy);routeDrawing=true;}ctx.stroke();
 const useMotion=objectMotionAt(now);
 const stationVisual=state.cityTask&&marketGraph?stationPose(marketGraph,p,state.cityTask):null;
 const seated=stationVisual?.clip==="sit"?{stationId:state.cityTask.stationId,x:p.x+.5+stationVisual.dx,y:p.y+.5+stationVisual.dy,direction:stationVisual.direction}:activeSeat(state);if(state.seating&&!seated)standUp(state);
 canvas.dataset.playerSeated=String(!!seated);canvas.dataset.seatStation=seated?.stationId||"";canvas.dataset.seatVisual=seated?seated.x+","+seated.y:"";
 const px=((awakeningScene?.x??useMotion?.space.x??seated?.x??visual.x)-cx)*size+w/2,py=((awakeningScene?.y??useMotion?.space.y??seated?.y??visual.y)-cy)*size+h/2;
 const visualZ=Number.isFinite(visual.z)?visual.z:(p.z??elevationAt(p.map,p.x,p.y,p.floor));
 const elevated=p.map==="site-city1"&&visualZ>0;
 if(elevated){
  // Ground-level shadow displaced from the player: visual height, no halo.
  ctx.fillStyle="#0a162466";ctx.beginPath();
  ctx.ellipse(px+size*.18,py+size*.18,Math.max(5,size*.29),Math.max(3,size*.12),0,0,Math.PI*2);ctx.fill();
 }
 const sy=py-(p.map==="site-city1"?visualZ*size*.07:0);
 // Request the hero before NPCs so a busy street cannot starve the player clip.
 let hero=null;const heroVisible=px>=-size&&sy>=-size&&px<=w+size&&sy<=h+size;
 if(heroVisible&&!prologueOverview&&!awakeningScene&&!seated)characterArt.warm(playerAppearance,playerFacing,visual.active,size);
 if(heroVisible)depth.push({id:"player",depth:awakeningScene?.depth??(useMotion?useMotion.space.y+.51:seated?seated.y+.51:visual.y+.38),priority:2,draw:()=>{
  if(awakeningScene){const a=awakeningScene;ctx.save();ctx.translate(px,sy);ctx.rotate(a.rotation);hero=characterArt.draw(ctx,playerAppearance,a.direction,a.clip==="walk",0,0,size,a.elapsed,0,a.clip);ctx.restore();return;}
  ctx.fillStyle="#071c2a80";ctx.beginPath();ctx.ellipse(px,sy+size*.36,Math.max(4,size*.30),Math.max(2,size*.12),0,0,Math.PI*2);ctx.fill();
  const fx=p.map==="prologue_001"||p.map===LAB||p.map==="brzezina_001"||heroDefeated()?combatFeedback.sample("player",prologueFXTime,heroDefeated()):null;if(fx&&(heroDefeated()||p.vitals?.statusEffects?.knockdown)){fx.fall=1;fx.pose=null;fx.offsetX=0;fx.offsetY=0;}let motionRendered=null;if(useMotion&&!prologueOverview){ctx.save();ctx.translate(px,sy);ctx.rotate(useMotion.rotation||0);motionRendered=characterArt.draw(ctx,useMotion.appearance,useMotion.direction,false,0,0,size,useMotion.elapsed,0,useMotion.clip);ctx.restore();}const rendered=prologueOverview?null:motionRendered|| (seated?characterArt.draw(ctx,playerAppearance,seated.direction,false,px,sy,size,0,0,"sit"):stationVisual?characterArt.draw(ctx,{...playerAppearance,held:{main:null,off:null}},stationVisual.direction,false,px,sy,size,now%1000,0,state.cityTask?.kind==="fill"?"draw_water":"drink"):fx?drawCombatActor(ctx,(sx,sy)=>characterArt.draw(ctx,playerAppearance,fx.direction||playerFacing,visual.active,sx,sy,size,fx.pose?fx.elapsed:now,0,fx.pose||(visual.active&&MOVEMENT_PACES[visual.pace]?.clip==="run"?"run":null)),px,sy,size,fx):characterArt.draw(ctx,playerAppearance,playerFacing,visual.active,px,sy,size,now,0,visual.active&&MOVEMENT_PACES[visual.pace]?.clip==="run"?"run":null));
  if(rendered){hero=rendered;characterVisible=characterVisible||heroVisible;ctx.strokeStyle="#91d9ff";ctx.lineWidth=Math.max(1,size*.035);ctx.beginPath();ctx.ellipse(px,sy+size*.38,size*.32,size*.12,0,0,Math.PI*2);ctx.stroke();}
  else{ctx.fillStyle=elevated?"#9be7ff":"#6dd4fc";ctx.beginPath();ctx.arc(px,sy,prologueOverview?Math.max(2.5,size*.24):Math.max(5,size*.32),0,Math.PI*2);ctx.fill();ctx.strokeStyle="#e9fbff";ctx.lineWidth=prologueOverview?1:2;ctx.stroke();}
 }});
 for(const item of depthOrder(depth))item.draw();
 if(cityBundle&&isNewCity(p.map)){canvas.dataset.cityNpcProfiles=String(cityBackground.length);canvas.dataset.cityNpcRendered=[...cityDrawnProfiles].sort().join(",");}else{delete canvas.dataset.cityNpcProfiles;delete canvas.dataset.cityNpcRendered;}
 const fxShots=(p.map==="prologue_001"||p.map===LAB||p.map==="brzezina_001")?combatFeedback.projectiles(prologueFXTime).filter(s=>isObserved(fog,s.from)&&isObserved(fog,s.to)):[];
 if(!prologueOverview){ctx.save();ctx.strokeStyle="#eadcc0";ctx.lineWidth=Math.max(1,Math.min(2,size*.055));ctx.lineCap="round";for(const s of fxShots){const dx=s.to.x-s.from.x,dy=s.to.y-s.from.y,x=(s.from.x+dx*s.t-cx)*size+w/2,y=(s.from.y+dy*s.t-cy)*size+h/2-size*.3,tail=Math.max(0,s.t-.18);ctx.beginPath();ctx.moveTo((s.from.x+dx*tail-cx)*size+w/2,(s.from.y+dy*tail-cy)*size+h/2-size*.3);ctx.lineTo(x,y);ctx.stroke();}ctx.restore();}canvas.dataset.combatProjectiles=String(fxShots.length);
 const fxLabels=(p.map==="prologue_001"||p.map===LAB||p.map==="brzezina_001")?combatFeedback.floating(prologueFXTime).filter(l=>l.target==="player"||isObserved(fog,state.encounter?.actors?.[l.target])):[];
 if(!prologueOverview&&size>=10){ctx.save();ctx.textAlign="center";ctx.font="bold "+Math.max(10,Math.min(16,size*.42))+"px system-ui";ctx.lineWidth=3;ctx.strokeStyle="#151812";for(const [i,l] of fxLabels.entries()){const a=l.target==="player"?{x:visual.x,y:visual.y}:state.encounter?.actors?.[l.target];if(!a)continue;const pos=l.target==="player"?a:actorMotion.update(a,now),x=(pos.x+(l.target==="player"?0:.5)-cx)*size+w/2,y=(pos.y+(l.target==="player"?0:.5)-cy)*size+h/2-size*(.8+.65*l.t)-i%3*9;ctx.globalAlpha=1-l.t*.85;ctx.fillStyle=l.kind==="critical"?"#ffd35c":l.kind==="hit"?"#ffd2a3":"#d4e5e3";ctx.strokeText(l.text,x,y);ctx.fillText(l.text,x,y);}ctx.restore();}
 if(p.map===MILL_ROOM){const g=mfsInterior?.records.get(MILL_CRATE)?.geometry;if(g&&!(state.objects?.[MILL_CRATE]?.opened)){const x=(g.x+.5-cx)*size+w/2,y=(g.y+.5-cy)*size+h/2;if(isObserved(fog,g)){ctx.save();ctx.strokeStyle="#b7e5ff";ctx.lineWidth=Math.max(1,size*.04);ctx.beginPath();ctx.arc(x,y,size*.24,0,Math.PI*2);ctx.stroke();ctx.restore();}}}
 const weather=environmentWeather();canvas.dataset.season=weather.season;canvas.dataset.weather=weather.kind;
 if(isUndergroundSide(p.map)){ctx.save();const light=ctx.createRadialGradient(px,sy,Math.max(1,size*.8),px,sy,Math.max(2,size*8));light.addColorStop(0,"rgba(4,8,18,.10)");light.addColorStop(.55,"rgba(9,13,22,.30)");light.addColorStop(1,"rgba(3,6,14,.82)");ctx.fillStyle=light;ctx.fillRect(0,0,w,h);ctx.restore();}
 else if(outdoorMap(p.map)&&p.floor===0)drawAtmosphere(ctx,w,h,weather,state.clock.hour*60+state.clock.minute,state.paused?0:now,{x:px,y:sy,size});
 else if(darkInterior(state.clock,p.map,!outdoorMap(p.map)||p.floor!==0)){ctx.save();ctx.fillStyle=p.map==="brzezina_001.b001.f0"?"rgba(8,12,25,.50)":"rgba(8,12,25,.73)";ctx.fillRect(0,0,w,h);ctx.restore();}
 const fogStats=fogRenderer.draw(ctx,fog,{cx,cy,w,h,size});
 if(spellFX&&spellFX.map===p.map&&spellFX.floor===p.floor&&isObserved(fog,spellFX.target)){
  const t=Math.max(0,Math.min(1,(now-spellFX.at)/600)),target=spellFX.target,x=(target.x+.5-cx)*size+w/2,y=(target.y+.5-cy)*size+h/2;
  ctx.save();ctx.globalAlpha=1-t;ctx.strokeStyle=spellFX.color;ctx.fillStyle=spellFX.color;ctx.lineWidth=Math.max(2,size*.065);ctx.shadowBlur=12;ctx.shadowColor=spellFX.color;
  if(spellFX.id==="spark"){const f=spellFX.from;ctx.beginPath();ctx.moveTo((f.x+.5-cx)*size+w/2,(f.y+.5-cy)*size+h/2-size*.3);ctx.lineTo(x,y-size*.25);ctx.stroke();}
  ctx.beginPath();ctx.arc(x,y-size*.2,size*(.2+.65*t),0,Math.PI*2);ctx.stroke();ctx.restore();
 }
 const markers=activeQuestMarkers(fog).filter(m=>!fog||fog.status(m.x,m.y)>0);canvas.dataset.questMarkers=String(markers.length);ctx.save();for(const m of markers){const x=(m.x+.5-cx)*size+w/2,y=(m.y+.5-cy)*size+h/2-Math.max(9,size*.65),r=Math.max(5,Math.min(11,size*.27));if(x<0||y<0||x>w||y>h)continue;ctx.fillStyle=m.color;ctx.strokeStyle="#262017";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,y-r);ctx.lineTo(x+r,y);ctx.lineTo(x,y+r);ctx.lineTo(x-r,y);ctx.closePath();ctx.fill();ctx.stroke();}ctx.restore();canvas.dataset.fog=fogStats?"active":"off";if(fogStats){canvas.dataset.fogVisible=String(fogStats.visible);canvas.dataset.fogExplored=String(fogStats.explored);canvas.dataset.fogBuilds=String(fogStats.builds);}else{delete canvas.dataset.fogVisible;delete canvas.dataset.fogExplored;delete canvas.dataset.fogBuilds;}
 canvas.dataset.combatFeedback=String(fxLabels.length);canvas.dataset.combatPlayerPose=combatFeedback.sample("player",prologueFXTime).pose||"idle";
 const companion=state.encounter?.actors?.[JASON];if(companion?.map===p.map){const m=actorMotion.update(companion,now);canvas.dataset.jasonPosition=companion.x+","+companion.y;canvas.dataset.jasonVisual=m.x.toFixed(3)+","+m.y.toFixed(3);canvas.dataset.jasonMoving=String(m.moving);}else{delete canvas.dataset.jasonPosition;delete canvas.dataset.jasonVisual;delete canvas.dataset.jasonMoving;}
 canvas.dataset.cameraRecenter=String(visual.recenter);canvas.dataset.walkStepMs=String(VIS.stepMs);canvas.dataset.routeLength=String(path.length);canvas.dataset.routeDiagonals=String(path.reduce((n,q,i)=>{const prev=i?path[i-1]:state.player;return n+(q.x!==prev.x&&q.y!==prev.y?1:0);},0));canvas.dataset.playerVisual=visual.x.toFixed(3)+","+visual.y.toFixed(3);canvas.dataset.playerMoving=String(visual.active);canvas.dataset.characterArt=characterArt.status();canvas.dataset.playerSprite=hero?"ctl":"fallback";canvas.dataset.playerDirection=useMotion?.direction||seated?.direction||playerFacing;canvas.dataset.objectActionPending=String(!!objectMotion);canvas.dataset.objectAction=useMotion?.action||"";canvas.dataset.objectActionClip=useMotion?.clip||"";canvas.dataset.objectActionFrame=useMotion&&hero?.clip===useMotion.clip?String(hero.frame):"-1";canvas.dataset.playerClip=hero?.clip||"fallback";canvas.dataset.playerFrame=String(hero?.frame??-1);canvas.dataset.heldMain=hero?.held?.main||"";canvas.dataset.heldOff=hero?.held?.off||"";canvas.dataset.gearArmor=hero?.gear?.armor||"";canvas.dataset.gearHead=hero?.gear?.headgear||"";canvas.dataset.npcSprites=String(drawnNPCs);canvas.dataset.characterCache=String(characterArt.stats().cache);canvas.dataset.depthTrees=String(depth.filter(e=>e.kind==="tree").length);canvas.dataset.depthObjects=String(depth.filter(e=>e.priority===1).length);
 if(!animationOnly||now-lastHudAt>=250){hud();lastHudAt=now;}
 if(p.map==="prologue_001"){canvas.dataset.prologueFrameMs=(performance.now()-now).toFixed(2);canvas.dataset.prologueFrameCount=String(Number(canvas.dataset.prologueFrameCount||0)+1);}
}
// Decorations are rendered behind furniture; rugs and stairs do not block movement.
// Directional, mobile-friendly miniature character sprites (no external image files).
function drawNPCs(cx,cy,w,h,size,actors=npcs,depth=[],onSprite=()=>{},fog=null){
 const now=performance.now();let inFrame=0;
 for(const n of actors){
  if(n.map!==state.player.map||(n.floor||0)!==(state.player.floor||0))continue;
  if(!isObserved(fog,n))continue;
  const runtime=["ally","hostile"].includes(n.storyRole)?state.encounter?.actors?.[n.id]:null,motion=runtime?actorMotion.update(runtime,now):null;
  const walking=motion?motion.moving:n.started>=0&&now<n.started+n.duration;
  const t=motion?1:walking?stepProgress(n.started,n.duration,now):1;
  const x=motion?.x??(walking?n.fromX+(n.x-n.fromX)*t:n.x);
  const y=motion?.y??(walking?n.fromY+(n.y-n.fromY)*t:n.y);
  const furniture=!walking&&n.furniturePose?.map===n.map?n.furniturePose:null;
  const sx=((furniture?.x??x+.5)-cx)*size+w/2,sy=((furniture?.y??y+.5)-cy)*size+h/2;
  if(sx<-size||sy<-size||sx>w+size||sy>h+size)continue;
  inFrame++;
  depth.push({id:n.id,depth:furniture?.depth??y+.88,priority:furniture?2:0,draw:()=>{
  const pose=furniture||(!walking&&n.innActivity==="work"?{clip:"work",direction:n.direction,dx:0,dy:0}:null)||(!walking&&n.phase==="errand"&&n.errandStarted!=null?{clip:"work",direction:n.direction,dx:0,dy:0}:!walking&&n.working&&n.bedFurniture?{clip:"work",direction:n.direction,dx:0,dy:0}:!walking&&n.work?.phase==="perform"?workshopPose(cityBundle,n):!walking&&n.indoor&&!n.work&&!n.home?.sleep?.walk&&n.home?.sleep?.minutes<480?{clip:"sleep",direction:n.direction,dx:0,dy:0}:!walking&&n.routine&&marketGraph?stationPose(marketGraph,n,n.routine):null);
  const sleeping=furniture?.clip==="sleep",sitting=furniture?.clip==="sit";
  let rendered;
  if(sleeping){
   ctx.save();ctx.translate(sx,sy);ctx.rotate(furniture.rotation);
   rendered=characterArt.draw(ctx,appearance(n),furniture.direction,false,0,0,size*1.55,now,(n.index??0)*31,"sleep");ctx.restore();
  }else if(runtime&&["brzezina_001",LAB].includes(state.player.map)&&!pose){const fx=combatFeedback.sample(n.id,prologueFXTime,runtime.vitals.hp<=0);rendered=drawCombatActor(ctx,(x,y)=>characterArt.draw(ctx,appearance(n),fx.direction||n.direction,walking,x,y,size,fx.pose?fx.elapsed:now,0,fx.pose||(walking?"walk":null)),sx,sy,size,fx);}
  else rendered=characterArt.draw(ctx,appearance(n),pose?.direction||n.direction,walking,sx+(pose?.dx||0)*size,sy+(pose?.dy||0)*size,size,now,(n.id?.length||0)*137+(n.index??0)*31,pose?.clip||(walking&&MOVEMENT_PACES[n.movePace]?.clip==="run"?"run":null));
  if(furniture)canvas.dataset.npcFurniturePoses+=(canvas.dataset.npcFurniturePoses?";":"")+[n.id,furniture.clip,furniture.objectId,furniture.x,furniture.y,rendered?.clip===furniture.clip?"ctl":"fallback"].join("|");
  if(rendered){if(pose)canvas.dataset.npcStationClip=rendered.clip;characterVisible=true;onSprite(n,rendered);if(n.important&&!furniture){ctx.strokeStyle="#f5d692";ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(sx,sy+size*.38,size*.32,size*.12,0,0,Math.PI*2);ctx.stroke();}}
  else{
  const bob=walking?Math.abs(Math.sin(t*Math.PI*2))*1.25:0;
  const stride=walking?Math.sin(t*Math.PI*2)*2.6:0;
  const scale=sleeping?size*1.42/24:Math.max(state.player.map==="city_001"?1.5:7,Math.min(size*.88,30))/24;
  const f=n.visualProfile?.fallback,bodyScale=f?({slender:.87,balanced:1,broad:1.13}[f.build]||1):1;
  ctx.save();ctx.translate(sx,sy);if(sleeping)ctx.rotate(furniture.rotation+Math.PI/2);ctx.scale(scale*bodyScale,scale*(sitting?.78:1));if(sitting)ctx.translate(0,3);ctx.lineCap="round";
  // Ground shadow beneath the moving feet.
  if(!furniture){ctx.fillStyle="#07141b80";ctx.beginPath();ctx.ellipse(0,10,8,2.6,0,0,Math.PI*2);ctx.fill();}
  const facing=sleeping?"down":({north:"up",south:"down",east:"right",west:"left"}[furniture?.direction]||n.direction||"down"),faceDown=facing==="down",faceUp=facing==="up";
  const side=facing==="right"?1:facing==="left"?-1:0;
  ctx.strokeStyle="#332b29";ctx.lineWidth=3.6;
  ctx.beginPath();ctx.moveTo(-3,6-bob);ctx.lineTo(-3-stride,sitting?8:10);ctx.moveTo(3,6-bob);ctx.lineTo(3+stride,sitting?8:10);ctx.stroke();
  ctx.fillStyle=n.color;ctx.strokeStyle="#29333b";ctx.lineWidth=1;
  ctx.fillRect(-6,-2-bob,12,10);ctx.strokeRect(-6,-2-bob,12,10);
  // Arms shift opposite to the stepping leg.
  ctx.strokeStyle=n.skin||"#dfb58d";ctx.lineWidth=3.2;
  ctx.beginPath();ctx.moveTo(-6,0-bob);ctx.lineTo(-8+stride*.45,5-bob);
  ctx.moveTo(6,0-bob);ctx.lineTo(8-stride*.45,5-bob);ctx.stroke();
  ctx.fillStyle=n.skin||"#e0b38a";ctx.beginPath();ctx.arc(side*1,-7-bob,5.3,0,Math.PI*2);ctx.fill();
  // During CTL decoding the mini fallback keeps the same visual identity, not a random outfit.
  const helmet=!f&&(n.role==="Strażnik"||n.role==="Dowódca straży"),cap=f?f.headgear==="cap":n.role==="Kupiec"||n.role==="Posłaniec";
  ctx.fillStyle=helmet?"#8e9da6":f?.hair||(cap?"#754a34":"#463b32");
  if(!f||f.hairCut||helmet){ctx.beginPath();ctx.arc(side*1,-9.7-bob,5.3,Math.PI,Math.PI*2);ctx.fill();}
  if(f&&(f.hairCut==="long"||f.hairCut==="braided")){ctx.fillRect(side-5,-9-bob,1.8,7);ctx.fillRect(side+3.3,-9-bob,1.8,7);}
  if(helmet){ctx.fillStyle="#bfcbd0";ctx.fillRect(-5,-11.5-bob,10,2);}
  if(cap){if(f)ctx.fillStyle=f.color;ctx.fillRect(side-6,-12-bob,12,2.2);}
  if(f?.headgear==="hood"){ctx.strokeStyle=f.color;ctx.lineWidth=2.8;ctx.beginPath();ctx.arc(side*1,-7.2-bob,5.7,Math.PI*.85,Math.PI*2.15);ctx.stroke();}
  if(f?.beard&&!faceUp){ctx.fillStyle=f.beardColor;if(f.beard==="moustache")ctx.fillRect(side*1-2,-4.8-bob,4,1.3);else{const length=["long","braided"].includes(f.beard)?4.5:2.4;ctx.beginPath();ctx.ellipse(side*1,-3.6-bob,2.7,length,0,0,Math.PI*2);ctx.fill();}}
  ctx.fillStyle="#1d2429";
  if(!faceUp){
   if(side!==0){ctx.fillRect(side*4-1,-7-bob,1.5,1.5);}
   else{ctx.fillRect(-3,-7-bob,sleeping?2:1.3,sleeping?.7:1.3);ctx.fillRect(2,-7-bob,sleeping?2:1.3,sleeping?.7:1.3);}
  }else{ctx.fillStyle="#322b2b";ctx.fillRect(-3,-9-bob,6,1);}
  if(n.important&&!furniture){ctx.strokeStyle="#f5d692";ctx.lineWidth=.85;ctx.strokeRect(-7,-14-bob,14,24);}
  ctx.restore();
  }
  if(isBrzezinaDevMap(n.map)&&size<12){
   ctx.save();ctx.fillStyle=n.important?"#ffdb85":"#8fe6c8";ctx.strokeStyle="#17221e";ctx.lineWidth=1.5;
   ctx.beginPath();ctx.arc(sx,sy-Math.max(4,size*.6),n.important?3.5:2.8,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.restore();
  }
  if((isBrzezinaDevMap(n.map)||n.bedFurniture)&&(n.important||n.activity)&&size>=12){
   ctx.save();ctx.font="bold 12px system-ui";ctx.textAlign="center";ctx.lineWidth=3;ctx.strokeStyle="#181411";ctx.fillStyle=["thug","chief"].includes(n.id)?"#ff9881":"#ffe6a5";
   const label=n.name+(n.activity&&size>=24?" · "+n.activity:"");const labelY=sy-size*(sleeping?1.12:1);ctx.strokeText(label,sx,labelY);ctx.fillText(label,sx,labelY);ctx.restore();
  }
  if(n.talk&&size>=12){
   const r=Math.min(10,Math.max(6,size*.29)),cy=sy-size*.74-r;
   ctx.save();ctx.fillStyle="#fff1cd";ctx.strokeStyle="#392d21";ctx.lineWidth=1.2;
   ctx.beginPath();ctx.roundRect(sx-r,cy-r*.62,2*r,r*1.24,r*.5);ctx.fill();ctx.stroke();
   ctx.fillStyle="#392d21";
   for(const dx of [-.47,0,.47]){ctx.beginPath();ctx.arc(sx+r*dx,cy,r*.13,0,Math.PI*2);ctx.fill();}
   ctx.restore();
  }
  if(n.simulationClass==="ambient"&&ambient.focusId===n.id){
   ctx.strokeStyle=n.simulationLevel===2?"#ffda72":"#8ce5ed";
   ctx.lineWidth=Math.max(1.5,size*.09);ctx.beginPath();ctx.arc(sx,sy,Math.max(8,size*.43),0,Math.PI*2);ctx.stroke();
 }
 if(!isBrzezinaDevMap(n.map)&&!furniture&&(n.simulationClass!=="ambient"||ambient.focusId===n.id)&&size>=21&&(n.important||ambient.focusId===n.id||Math.abs(n.x-state.player.x)+Math.abs(n.y-state.player.y)<=3)){
   const font=Math.max(9,Math.min(12,size*.34));
   ctx.textAlign="center";ctx.textBaseline="bottom";ctx.font="bold "+font+"px system-ui";
   const label=n.name,width=ctx.measureText(label).width+8;
   ctx.fillStyle="#15202bcc";ctx.fillRect(sx-width/2,sy-size*.68-font-3,width,font+5);
   ctx.fillStyle="#fff2d8";ctx.fillText(label,sx,sy-size*.68);
  }
  }});
 }
 return inFrame;
}
function drawTavernDecor(floor,cx,cy,w,h,size){
 for(const d of tavernDecor(floor)){
  const x=(d.x-cx)*size+w/2,y=(d.y-cy)*size+h/2,dw=d.w*size,dh=d.h*size;
  if(x+dw<0||y+dh<0||x>w||y>h)continue;
  ctx.save();
  if(d.style==="rug"){
   ctx.fillStyle=d.tone==="blue"?"#355a70":"#813e3b";
   ctx.fillRect(x+size*.12,y+size*.12,dw-size*.24,dh-size*.24);
   ctx.strokeStyle="#d2a869";ctx.lineWidth=Math.max(1,size*.09);
   ctx.strokeRect(x+size*.23,y+size*.23,dw-size*.46,dh-size*.46);
   ctx.strokeStyle="#d8c294";ctx.lineWidth=Math.max(1,size*.035);
   for(let i=0;i<d.w;i++){ctx.beginPath();ctx.moveTo(x+(i+.5)*size,y+size*.12);ctx.lineTo(x+(i+.5)*size,y+size*.28);ctx.moveTo(x+(i+.5)*size,y+dh-size*.12);ctx.lineTo(x+(i+.5)*size,y+dh-size*.28);ctx.stroke();}
  }else if(d.style==="staircase"){
   ctx.fillStyle="#5a4434";ctx.fillRect(x+size*.07,y+size*.07,dw-size*.14,dh-size*.14);
   ctx.fillStyle="#2e2726";ctx.fillRect(x+size*.25,y+size*.2,dw-size*.5,dh-size*.4);
   for(let i=0;i<7;i++){
    const yy=y+size*.18+i*(dh-size*.38)/7;
    ctx.fillStyle=i%2?"#94714e":"#b38a5c";
    ctx.fillRect(x+size*.3,yy,dw-size*.6,(dh-size*.38)/7-1);
    ctx.fillStyle="#d0aa75";ctx.fillRect(x+size*.3,yy,dw-size*.6,Math.max(1,size*.045));
   }
   ctx.fillStyle="#d8c29c";ctx.font=`bold ${Math.max(9,size*.35)}px system-ui`;
   ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(floor===0?"↑":"↓",x+dw/2,y+dh-size*.35);
  }else if(d.style==="sconce"){
   ctx.fillStyle="#7a6550";ctx.fillRect(x+size*.35,y+size*.14,size*.3,size*.5);
   ctx.fillStyle="#f3d9a1";ctx.fillRect(x+size*.43,y+size*.25,size*.14,size*.28);
   ctx.fillStyle="#ffd77d";ctx.beginPath();ctx.arc(x+size*.5,y+size*.18,Math.max(2,size*.13),0,Math.PI*2);ctx.fill();
   const glow=ctx.createRadialGradient(x+size*.5,y+size*.2,0,x+size*.5,y+size*.2,size*1.7);
   glow.addColorStop(0,"#ffdb7645");glow.addColorStop(1,"#ffdb7600");
   ctx.fillStyle=glow;ctx.fillRect(x-size,y-size,dw+2*size,dh+2*size);
  }
  ctx.restore();
 }
}
// Vector furniture tiles: crisp at every zoom, no image downloads required.
function drawTavernFurniture(floor,cx,cy,w,h,size){
 for(const o of tavernFurniture(floor)){
  const x=(o.x-cx)*size+w/2,y=(o.y-cy)*size+h/2,fw=o.w*size,fh=o.h*size;
  if(x+fw<0||y+fh<0||x>w||y>h)continue;
  const inset=Math.max(1,size*.07),round=Math.min(5,size*.13);
  const rect=(rx,ry,rw,rh,fill,stroke="#2d211a")=>{
   ctx.fillStyle=fill;ctx.fillRect(rx,ry,rw,rh);
   ctx.strokeStyle=stroke;ctx.lineWidth=Math.max(.8,size*.045);ctx.strokeRect(rx,ry,rw,rh);
  };
  ctx.save();
  const style=o.style||"chest";
  if(style==="table"||style==="counter"||style==="dresser"){
   rect(x+inset,y+inset,fw-2*inset,fh-2*inset,style==="counter"?"#7b4728":"#956139","#4b2c1c");
   ctx.strokeStyle="#c4935c";ctx.lineWidth=Math.max(1,size*.05);
   for(let i=1;i<o.w;i++){let line=x+i*size;ctx.beginPath();ctx.moveTo(line,y+inset*2);ctx.lineTo(line,y+fh-inset*2);ctx.stroke();}
   if(style==="dresser"){for(let i=0;i<o.w;i++)rect(x+i*size+size*.18,y+fh*.35,size*.64,size*.3,"#704528","#c4935c");}
  }else if(style==="bed"){
   rect(x+inset,y+inset,fw-2*inset,fh-2*inset,"#68432e");
   rect(x+fw*.13,y+fh*.12,fw*.74,fh*.22,"#e6d6b3","#b7a888");
   rect(x+fw*.1,y+fh*.4,fw*.8,fh*.48,"#54788a","#a5b5a8");
   rect(x+fw*.16,y+fh*.52,fw*.68,fh*.07,"#7495a0","#54788a");
  }else if(style==="chest"){
   rect(x+inset,y+inset,fw-2*inset,fh-2*inset,"#86532f");
   rect(x+fw*.12,y+fh*.12,fw*.76,fh*.76,"#a56d37","#4c2e1b");
   rect(x+fw*.45,y+fh*.14,fw*.1,fh*.7,"#d1ad63");
   rect(x+fw*.44,y+fh*.42,fw*.12,fh*.15,"#49331f");
  }else if(style==="wardrobe"||style==="shelf"){
   rect(x+inset,y+inset,fw-2*inset,fh-2*inset,"#69432d");
   if(style==="wardrobe"){rect(x+fw*.15,y+fh*.08,fw*.7,fh*.84,"#95663d");rect(x+fw*.69,y+fh*.45,fw*.08,fh*.08,"#ddbc77");}
   else for(let i=1;i<o.h;i++)rect(x+inset,y+i*size-size*.12,fw-2*inset,size*.2,"#b0814c");
  }else if(style==="fireplace"||style==="stove"){
   rect(x+inset,y+inset,fw-2*inset,fh-2*inset,"#696a68");
   rect(x+fw*.22,y+fh*.18,fw*.56,fh*.64,"#342b27");
   ctx.fillStyle=style==="fireplace"?"#ed853a":"#b54c2f";
   ctx.beginPath();ctx.ellipse(x+fw*.5,y+fh*.57,fw*.19,fh*.23,0,0,Math.PI*2);ctx.fill();
  }else if(style==="barrel"){
   rect(x+fw*.14,y+fh*.08,fw*.72,fh*.84,"#82502c");
   rect(x+fw*.12,y+fh*.25,fw*.76,fh*.1,"#9ca09a");
   rect(x+fw*.12,y+fh*.67,fw*.76,fh*.1,"#9ca09a");
  }else if(style==="bench"){
   rect(x+fw*.07,y+fh*.22,fw*.86,fh*.56,"#92613c");rect(x+fw*.08,y+fh*.08,fw*.84,fh*.18,"#b48652");
  }else if(style==="plant"){
   rect(x+fw*.25,y+fh*.56,fw*.5,fh*.35,"#b06d48");ctx.fillStyle="#4b8050";for(const [dx,dy] of [[.34,.4],[.57,.32],[.7,.47],[.45,.17]]){ctx.beginPath();ctx.arc(x+fw*dx,y+fh*dy,size*.18,0,Math.PI*2);ctx.fill();}
  }else if(style==="chair"){
   rect(x+fw*.18,y+fh*.18,fw*.64,fh*.64,"#865934");
   rect(x+fw*.18,y+fh*.14,fw*.64,fh*.18,"#b48652");
  }else if(style==="book"){
   rect(x+fw*.12,y+fh*.15,fw*.76,fh*.7,"#5c4437");
   rect(x+fw*.2,y+fh*.2,fw*.6,fh*.58,"#e4d1a0");
   ctx.strokeStyle="#967c56";ctx.beginPath();ctx.moveTo(x+fw*.5,y+fh*.2);ctx.lineTo(x+fw*.5,y+fh*.78);ctx.stroke();
  }
  ctx.restore();
 }
}
function drawPlotOverlay(cx,cy,w,h,size){
 for(const plot of activePlots()){
  const [x1,y1,x2,y2]=plot.bounds;
  const sx=(x1-cx)*size+w/2,sy=(y1-cy)*size+h/2;
  const pw=(x2-x1+1)*size,ph=(y2-y1+1)*size;
  if(sx>w||sy>h||sx+pw<0||sy+ph<0)continue;
  const status=plotStatus(plot,state.plotEdits).status;
  const selected=state.selectedPlot===plot.id;
  ctx.fillStyle=status==="vacant"?"#28c78424":status==="reserved"?"#ffcc4430":"#4c99f51a";
  ctx.fillRect(sx,sy,pw,ph);
  ctx.strokeStyle=selected?"#fff5a4":status==="vacant"?"#58d7a2":status==="reserved"?"#f6c15b":"#72a9f0";
  ctx.lineWidth=selected?Math.max(2,size*.13):Math.max(1,size*.065);
  ctx.setLineDash(selected?[]:[Math.max(3,size*.3),Math.max(2,size*.2)]);
  ctx.strokeRect(sx+1,sy+1,pw-2,ph-2);ctx.setLineDash([]);
  if(status!=="occupied"&&size>=9){
   ctx.fillStyle="#0b1d2bc9";ctx.fillRect(sx+pw/2-13,sy+ph/2-10,26,20);
   ctx.font="bold 12px system-ui";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillStyle="#ffffff";
   ctx.fillText(String(plot.id.match(/(\d+)$/)?.[1]||"P"),sx+pw/2,sy+ph/2);
  }
 }
}
function refreshPlotPanel(){
 const panel=$("plotInfo");if(!panel)return;
 const summary=activePlotSummary(state.plotEdits);
 $("plotModeBtn").textContent=state.plotMode?"Wyłącz widok działek":"Włącz widok działek";
 $("plotStats").textContent=`Działki: ${summary.total} • zabudowane: ${summary.occupied||0} • wolne: ${summary.vacant||0} • zarezerwowane: ${summary.reserved||0}`;
 const plot=activePlots().find(p=>p.id===state.selectedPlot);
 if(!plot){panel.textContent="Włącz tryb zarządzania i dotknij działki na mapie."; $("plotReserveBtn").hidden=true;return;}
 const info=plotStatus(plot,state.plotEdits);
 const [x1,y1,x2,y2]=plot.bounds;
 panel.textContent=`${info.name} • ${x2-x1+1}×${y2-y1+1} • ${info.status==="occupied"?"zabudowana":info.status==="reserved"?"zarezerwowana":"wolna"} • właściciel: ${info.owner}`;
 $("plotReserveBtn").hidden=plot.status!=="vacant";
 $("plotReserveBtn").textContent=info.status==="reserved"?"Zwolnij rezerwację":"Zarezerwuj działkę";
}
// VIS 1.1: deterministic height illusion; purely visual, never changes collisions.
const CITY_HEIGHTS=Object.fromEntries(CITY_BUILDINGS.map(b=>{
 const id=b.id;
 const floors=/twierdza|koszary|biblioteka|kasyno|straznica|kamienica/.test(id)?3:
 /karczma|zbrojownia|apteka|magazyn|dom|spichlerz|warsztat/.test(id)?2:1;
 return [id,floors];
}));
// VIS 1.2 — top-down pitched roofs and raised wall walkways, no player halo.
function drawCityElevation(cx,cy,w,h,size){
 for(const b of CITY_BUILDINGS){
  const [x1,y1,x2,y2]=b.bounds;
  const sx=(x1-cx)*size+w/2,sy=(y1-cy)*size+h/2;
  const bw=(x2-x1+1)*size,bh=(y2-y1+1)*size;
  if(sx>w+size||sy>h+size||sx+bw<-size||sy+bh<-size)continue;
  const floors=buildingRoofLevel(b)/2;
  const eave=Math.max(1,size*.13);
  const roofX=sx+eave,roofY=sy+eave,roofW=bw-2*eave,roofH=bh-2*eave;
  const vertical=roofW<roofH*.86;
  const base=b.external?"#805d4a":floors>=3?"#74534d":"#986758";
  ctx.save();
  // The roof is contained within the building footprint. Its pitched planes
  // read as a roof from above without fake detached floating strips.
  ctx.fillStyle="#343138";
  ctx.fillRect(sx+size*.08,sy+size*.08,bw-size*.16,bh-size*.16);
  ctx.fillStyle=base;
  ctx.fillRect(roofX,roofY,roofW,roofH);
  if(vertical){
   ctx.fillStyle="#c18b70";ctx.beginPath();ctx.moveTo(roofX,roofY);ctx.lineTo(roofX+roofW*.5,roofY);ctx.lineTo(roofX+roofW*.5,roofY+roofH);ctx.lineTo(roofX,roofY+roofH);ctx.closePath();ctx.fill();
   ctx.fillStyle="#754c42";ctx.fillRect(roofX+roofW*.5,roofY,roofW*.5,roofH);
  }else{
   ctx.fillStyle="#c18b70";ctx.fillRect(roofX,roofY,roofW,roofH*.5);
   ctx.fillStyle="#754c42";ctx.fillRect(roofX,roofY+roofH*.5,roofW,roofH*.5);
  }
  ctx.strokeStyle="#dfad88";ctx.lineWidth=Math.max(1,size*.045);
  ctx.beginPath();
  if(vertical){ctx.moveTo(roofX+roofW*.5,roofY);ctx.lineTo(roofX+roofW*.5,roofY+roofH);}
  else{ctx.moveTo(roofX,roofY+roofH*.5);ctx.lineTo(roofX+roofW,roofY+roofH*.5);}
  ctx.stroke();
  // Rows of roof tiles follow the slope; tile density adapts to zoom.
  if(size>=8){
   ctx.strokeStyle="#432d2b60";ctx.lineWidth=Math.max(.6,size*.017);
   const pitch=Math.max(5,size*.46);
   if(vertical){
    for(let yy=roofY+pitch;yy<roofY+roofH;yy+=pitch){
     ctx.beginPath();ctx.moveTo(roofX,yy);ctx.lineTo(roofX+roofW,yy);ctx.stroke();
    }
   }else{
    for(let xx=roofX+pitch;xx<roofX+roofW;xx+=pitch){
     ctx.beginPath();ctx.moveTo(xx,roofY);ctx.lineTo(xx,roofY+roofH);ctx.stroke();
    }
   }
  }
  // The visible lower facade conveys height; entrances stay visible.
  const facade=Math.min(size*.46,Math.max(size*.16,(floors-1)*size*.18));
  const edgeY=sy+bh-facade;
  ctx.fillStyle="#554d49e8";ctx.fillRect(sx,edgeY,bw,facade);
  ctx.fillStyle="#b5a59a";ctx.fillRect(sx,edgeY,bw,Math.max(1,size*.08));
  if(floors>1&&size>=16){
   ctx.fillStyle="#dfd0ad";ctx.strokeStyle="#3c3c43";ctx.lineWidth=Math.max(1,size*.035);
   for(let xx=sx+size*.9;xx<sx+bw-size*.7;xx+=size*2.5){
    if(b.door&&Math.abs(xx-(b.door.x-cx+.5)*size-w/2)<size)continue;
    ctx.fillRect(xx,edgeY+facade*.34,size*.38,facade*.4);
    ctx.strokeRect(xx,edgeY+facade*.34,size*.38,facade*.4);
   }
  }
  ctx.restore();
 }
}
// VIS 1.3 — elevated rampart: walkable crest, masonry face, depth and stairs.
function drawRampartDetails(cx,cy,w,h,size){
 if(state.player.map!=="site-city1")return;
 const left=Math.max(0,Math.floor(cx-w/(2*size))-2),right=Math.min(191,Math.ceil(cx+w/(2*size))+2);
 const top=Math.max(0,Math.floor(cy-h/(2*size))-2),bottom=Math.min(159,Math.ceil(cy+h/(2*size))+2);
 const t=(x,y)=>tileAt("site-city1",0,x,y);
 ctx.save();
 for(let y=top;y<=bottom;y++)for(let x=left;x<=right;x++){
  const tile=t(x,y);
  if(tile!=="rampart"&&tile!=="stairs-up")continue;
  const sx=(x-cx)*size+w/2,sy=(y-cy)*size+h/2;
  if(tile==="stairs-up"){
   // Stair treads run toward the raised wall; show the change in elevation.
   const rightWall=t(x+1,y)==="rampart",leftWall=t(x-1,y)==="rampart";
   const upper=rightWall?"right":leftWall?"left":"up";
   ctx.fillStyle="#776e63";ctx.fillRect(sx,sy,size,size);
   for(let j=0;j<5;j++){
    const shade=95+j*12;
    ctx.fillStyle=`rgb(${shade+13},${shade+11},${shade+3})`;
    if(upper==="right")ctx.fillRect(sx+j*size/5,sy,size/5+1,size);
    else if(upper==="left")ctx.fillRect(sx+(4-j)*size/5,sy,size/5+1,size);
    else ctx.fillRect(sx,sy+(4-j)*size/5,size,size/5+1);
   }
   ctx.strokeStyle="#342f2a";ctx.lineWidth=Math.max(.7,size*.025);
   for(let j=1;j<5;j++){
    ctx.beginPath();
    if(upper==="right"||upper==="left"){ctx.moveTo(sx+j*size/5,sy);ctx.lineTo(sx+j*size/5,sy+size);}
    else{ctx.moveTo(sx,sy+j*size/5);ctx.lineTo(sx+size,sy+j*size/5);}
    ctx.stroke();
   }
   continue;
  }
  // The masonry drop is drawn along the inner edge of the elevated walkway.
  // A shaded face and a long cast shadow on the street make the height legible.
  const faces=[[1,0],[0,1],[-1,0],[0,-1]];
  for(const [dx,dy] of faces){
   const adjacent=t(x+dx,y+dy);
   if(adjacent==="rampart"||adjacent==="stairs-up"||adjacent==="void")continue;
   const inner=adjacent!=="rampart"&&adjacent!=="stairs-up";
   if(!inner)continue;
   const face=Math.max(3,size*.27),shadow=Math.max(3,size*.35);
   ctx.fillStyle="#1b242b55";
   if(dx===1)ctx.fillRect(sx+size,sy+size*.15,shadow,size*.9);
   if(dx===-1)ctx.fillRect(sx-shadow,sy+size*.15,shadow,size*.9);
   if(dy===1)ctx.fillRect(sx+size*.15,sy+size, size*.9,shadow);
   if(dy===-1)ctx.fillRect(sx+size*.15,sy-shadow,size*.9,shadow);
   ctx.fillStyle="#52595a";
   if(dx===1)ctx.fillRect(sx+size-face,sy,face,size);
   if(dx===-1)ctx.fillRect(sx,sy,face,size);
   if(dy===1)ctx.fillRect(sx,sy+size-face,size,face);
   if(dy===-1)ctx.fillRect(sx,sy,size,face);
   ctx.fillStyle="#8f9690";
   if(dx===1)ctx.fillRect(sx+size-face,sy,Math.max(1,size*.06),size);
   if(dx===-1)ctx.fillRect(sx+face-size*.06,sy,Math.max(1,size*.06),size);
   if(dy===1)ctx.fillRect(sx,sy+size-face,size,Math.max(1,size*.06));
   if(dy===-1)ctx.fillRect(sx,sy+face-size*.06,size,Math.max(1,size*.06));
  }
  // Crenellations run along the exterior rim, never around the character.
  const outer=[[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>t(x+dx,y+dy)!=="rampart"&&t(x+dx,y+dy)!=="stairs-up");
  if(outer&&(x+y)%2===0){
   const lip=Math.max(2,size*.22);
   ctx.fillStyle="#d2d1c6";
   if(t(x-1,y)!=="rampart")ctx.fillRect(sx,sy,lip,size);
   if(t(x+1,y)!=="rampart")ctx.fillRect(sx+size-lip,sy,lip,size);
   if(t(x,y-1)!=="rampart")ctx.fillRect(sx,sy,size,lip);
   if(t(x,y+1)!=="rampart")ctx.fillRect(sx,sy+size-lip,size,lip);
   ctx.strokeStyle="#666a65";ctx.lineWidth=Math.max(.7,size*.025);
   if(t(x-1,y)!=="rampart")ctx.strokeRect(sx,sy,lip,size);
   if(t(x+1,y)!=="rampart")ctx.strokeRect(sx+size-lip,sy,lip,size);
   if(t(x,y-1)!=="rampart")ctx.strokeRect(sx,sy,size,lip);
   if(t(x,y+1)!=="rampart")ctx.strokeRect(sx,sy+size-lip,size,lip);
  }
 }
 ctx.restore();
}
function drawCityGates(cx,cy,w,h,size){
 // Four permanent gatehouses: 5 tiles across the passage, two fortified
 // flanking towers, open 3-tile carriageway and a visible portcullis overhead.
 for(const gate of CITY_GATES){
  const [x1,y1,x2,y2]=gate.bounds??(gate.x===55?[gate.x-2,gate.y-2,gate.x+2,gate.y+2]:[gate.x-2,gate.y-2,gate.x+2,gate.y+2]);
  const sx=(x1-cx)*size+w/2,sy=(y1-cy)*size+h/2;
  const gw=(x2-x1+1)*size,gh=(y2-y1+1)*size;
  if(sx>w+size||sy>h+size||sx+gw<-size||sy+gh<-size)continue;
  const vertical=gate.axis==="vertical";
  ctx.save();
  // Masonry towers on either side of the three-tile roadway.
  for(const side of [-2,2]){
   const tx=vertical?gate.x+side:x1;
   const ty=vertical?y1:gate.y+side;
   const px=(tx-cx)*size+w/2,py=(ty-cy)*size+h/2;
   const tw=vertical?size:gw,th=vertical?gh:size;
   ctx.fillStyle="#454d4e77";ctx.fillRect(px+size*.16,py+size*.22,tw,th);
   ctx.fillStyle="#8f938d";ctx.fillRect(px,py,tw,th);
   ctx.fillStyle="#b8b9ad";ctx.fillRect(px+size*.12,py+size*.12,tw-size*.24,th-size*.24);
   ctx.strokeStyle="#676b68";ctx.lineWidth=Math.max(1,size*.035);
   for(let k=1;k<(vertical?5:5);k++){
    ctx.beginPath();
    if(vertical){ctx.moveTo(px,py+k*size);ctx.lineTo(px+tw,py+k*size);}
    else{ctx.moveTo(px+k*size,py);ctx.lineTo(px+k*size,py+th);}
    ctx.stroke();
   }
   ctx.fillStyle="#e0d9c8";
   for(let k=0;k<5;k+=2){
    if(vertical)ctx.fillRect(px,py+k*size,size*.24,size*.5);
    else ctx.fillRect(px+k*size,py,size*.5,size*.24);
   }
  }
  // Elevated stone lintel marks the gateway without obstructing travel.
  const lx=vertical?(gate.x-1-cx)*size+w/2:sx;
  const ly=vertical?sy:(gate.y-1-cy)*size+h/2;
  const lw=vertical?size*3:gw,lh=vertical?gh:size*3;
  ctx.strokeStyle="#54463a";ctx.lineWidth=Math.max(2,size*.12);
  ctx.strokeRect(lx+size*.07,ly+size*.07,lw-size*.14,lh-size*.14);
  // Open portcullis hangs overhead; closed one blocks the three-tile lane.
  const closed=state.gateStates[gate.id]==="closed";
  ctx.strokeStyle=closed?"#523e2e":"#c9a46b";ctx.lineWidth=Math.max(1,size*(closed?.13:.065));
  if(vertical){
   const yy=(gate.y-cy)*size+h/2;
   for(let k=0;k<4;k++){let xx=(gate.x-1+k-cx)*size+w/2;ctx.beginPath();ctx.moveTo(xx,yy);ctx.lineTo(xx,yy+size*(closed?1:.25));ctx.stroke();}
  }else{
   const xx=(gate.x-cx)*size+w/2;
   for(let k=0;k<4;k++){let yy=(gate.y-1+k-cy)*size+h/2;ctx.beginPath();ctx.moveTo(xx,yy);ctx.lineTo(xx+size*(closed?1:.25),yy);ctx.stroke();}
  }
  ctx.restore();
 }
}
function drawCityLabels(cx,cy,w,h,size){
 const font=Math.max(10,Math.min(16,size*.48));
 ctx.textAlign="center";ctx.textBaseline="middle";ctx.font="bold "+font+"px system-ui";
 for(const b of CITY_BUILDINGS){
  const [x1,y1,x2,y2]=b.bounds;
  const sx=((x1+x2+1)/2-cx)*size+w/2,sy=((y1+y2+1)/2-cy)*size+h/2;
  if(sx<-130||sx>w+130||sy<-50||sy>h+50)continue;
  const tw=ctx.measureText(b.name).width,pad=5,boxHeight=font+8;
  ctx.fillStyle=b.decorative?"#26303bd9":"#101b28eb";
  ctx.fillRect(sx-tw/2-pad,sy-boxHeight/2,tw+pad*2,boxHeight);
  ctx.fillStyle=b.decorative?"#d1d1ce":"#fff3d2";
  ctx.fillText(b.name,sx,sy);
  if(!b.door)continue;
  const dx=(b.door.x-cx+.5)*size+w/2,dy=(b.door.y-cy+.5)*size+h/2;
  ctx.fillStyle="#f9c45a";
  ctx.fillRect(dx-Math.max(2,size*.25),dy-Math.max(2,size*.25),Math.max(4,size*.5),Math.max(4,size*.5));
 }
}
function drawCityTerrain(ctx,t,x,y,sx,sy,size){
 const seed=(x*37+y*19+x*y*7)%13;
 if(t==="road"){
  ctx.fillStyle=seed%3===0?"#b7a18a":"#a9947d";ctx.fillRect(sx,sy,size,size);
  ctx.strokeStyle="#756b61";ctx.lineWidth=Math.max(.5,size*.025);
  ctx.beginPath();ctx.moveTo(sx,sy+size*.5);ctx.lineTo(sx+size,sy+size*.5);
  ctx.moveTo(sx+size*(seed%2?.3:.65),sy);ctx.lineTo(sx+size*(seed%2?.3:.65),sy+size*.5);ctx.stroke();
 }
 if(t==="wood"){
  ctx.fillStyle=seed%3===0?"#72524a":"#8d6353";ctx.fillRect(sx,sy,size,size);
  ctx.strokeStyle="#c79a78";ctx.lineWidth=Math.max(.6,size*.035);
  ctx.beginPath();ctx.moveTo(sx,sy+size*.2);ctx.lineTo(sx+size,sy+size*.2);ctx.moveTo(sx,sy+size*.8);ctx.lineTo(sx+size,sy+size*.8);ctx.stroke();
 }
 if(t==="rampart"){
  // Three-tile-wide walkable curtain wall, with crenellations on the outer rim.
  const outer=(x===20||x===91||y===8||y===78);
  const inner=(x===22||x===89||y===10||y===76);
  const corner=(x>=20&&x<=22||x>=89&&x<=91)&&(y>=8&&y<=10||y>=76&&y<=78);
  ctx.fillStyle=corner?"#747b7c":outer?"#707875":inner?"#9b9e96":"#b5b0a4";
  ctx.fillRect(sx,sy,size,size);
  ctx.strokeStyle="#656965";ctx.lineWidth=Math.max(.6,size*.035);
  ctx.beginPath();ctx.moveTo(sx,sy+size*.5);ctx.lineTo(sx+size,sy+size*.5);
  ctx.moveTo(sx+size*(seed%2?.25:.7),sy);ctx.lineTo(sx+size*(seed%2?.25:.7),sy+size*.5);ctx.stroke();
  if(inner){ctx.fillStyle="#d4d0c2";ctx.fillRect(sx,sy,size*.13,size);}
  if(outer&&((x+y)%2===0)){
   ctx.fillStyle="#d6d1c4";ctx.fillRect(sx+size*.1,sy+size*.1,size*.8,size*.8);
   ctx.strokeStyle="#555c59";ctx.strokeRect(sx+size*.1,sy+size*.1,size*.8,size*.8);
  }
  if(corner){ctx.strokeStyle="#d5d2c7";ctx.lineWidth=Math.max(1,size*.09);ctx.strokeRect(sx+size*.15,sy+size*.15,size*.7,size*.7);}
 }
 if(t==="wall"){
  const building=cityBuildingAt(x,y);
  if(building){
   const [x1,y1,x2,y2]=building.bounds;
   const edge=x===x1||x===x2||y===y1||y===y2;
   ctx.fillStyle=edge?"#77726c":building.external?"#826a52":"#946957";ctx.fillRect(sx,sy,size,size);
   ctx.strokeStyle=edge?"#c1b6a4":"#b99179";ctx.lineWidth=Math.max(.6,size*.035);
   ctx.beginPath();ctx.moveTo(sx,sy+size*.2);ctx.lineTo(sx+size,sy+size*.2);ctx.moveTo(sx,sy+size*.7);ctx.lineTo(sx+size,sy+size*.7);ctx.stroke();
   return;
  }
  ctx.fillStyle="#85837c";ctx.fillRect(sx,sy,size,size);
  ctx.strokeStyle="#575851";ctx.lineWidth=Math.max(.7,size*.04);
  ctx.strokeRect(sx+size*.07,sy+size*.12,size*.86,size*.75);
  ctx.beginPath();ctx.moveTo(sx,sy+size*.5);ctx.lineTo(sx+size,sy+size*.5);ctx.stroke();
 }
 if(t==="grass"||t==="meadow"){
  ctx.fillStyle=seed<5?"#628350":"#577949";ctx.fillRect(sx,sy,size,size);
  if(size>=12){ctx.strokeStyle="#8da368";ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(sx+size*.4,sy+size*.6);ctx.lineTo(sx+size*.5,sy+size*.38);ctx.stroke();}
 }
}
function follow(){visual.manualPan=false;visual.cameraTargetX=state.player.x+.5;visual.cameraTargetY=state.player.y+.5;}
function enterWithParty(previous,dest){
 const p=state.player,scene=mfsScene(dest.map);
 const carry=isBrzezinaDevMap(previous.map)&&isBrzezinaDevMap(dest.map)||isOldMillMap(previous.map)&&isOldMillMap(dest.map)||isNewCity(previous.map)&&isNewCity(dest.map);
 const actors=[...npcWorld.actors(state,dest.map),...(dest.map===CITY_MAP?cityCrowd.actors.map(a=>({...a,map:CITY_MAP,floor:0})):[]),...faunaActors({...state,player:dest}).filter(a=>FAUNA_SPECIES[a.species]?.damage).map(a=>({...a,map:dest.map,floor:dest.floor}))];
 const arrivals=planPartyPortal(state,previous,dest,scene,actors,carry);
 if(!arrivals){path=[];notify("Przejście zablokowane lub brak wolnego miejsca dla drużyny.");return false;}
 return applyPortalArrival(dest,arrivals);
}
function applyPortalArrival(dest,arrivals){
 const p=state.player;
 for(const a of arrivals)Object.assign(state.encounter.actors[a.id],a);
 Object.assign(p,dest);p.z=elevationAt(p.map,p.x,p.y,p.floor);
 state.cityTask=null;standUp(state);cancelObjectMotion();path=[];clearNotices();cancelWorldInput();closeObjectPanel();localExploration();refreshQuests(false);return true;
}
function crossSideRoute(link){
 if(!sideRouteActive()||menuActive()||state.paused||activeNpc||combatActive(state)||interiorLoading||strategic.active()||heroDefeated()||!movementBurden().movable)return false;
 const visual=sideRouteVisuals.get(link.dest.map);
 if(!visual||visual.art.status!=="ready")return false;
 const plan=planSideRouteTravel(state,link,mfsScene(link.dest.map),npcWorld.actors(state,link.dest.map));
 if(!plan){path=[];notify("Przejście zablokowane lub brak wolnego miejsca dla drużyny.");return false;}
 state.objects=plan.objects;selectAgesVisual(visual);minimap.resetTarget();applyPortalArrival(plan.dest,plan.arrivals);
 playerFacing=state.encounter.playerFacing=link.facing||(link.dx>0?"east":"west");snapVisual();lastLocalStep=performance.now();nextLocalStep=lastLocalStep+VIS.stepMs;refreshMinimap(true);draw();notify(visual.input.bundle.manifest.name);return true;
}
function move(dir,fromPath=false){
 if(menuActive()||state.paused||document.body.dataset.panelOpen==="true")return false;
 if(activeNpc||combatActive(state)&&fromPath)return false;
 if(dialogueView)restoreDialogueView();
 if(strategic?.active()){const d=MOVE_VECTORS[dir];return strategic.move(d?.[0]&&d?.[1]?(d[1]<0?"up":"down"):dir);}
 if(interiorLoading)return false;
 cancelObjectMotion();if(standUp(state)){characterRedraw=true;draw();}
 const burden=movementBurden(),now=performance.now();if(!burden.movable){canTravel();return false;}
 if(now<nextLocalStep)return false;
 if(!fromPath)path=[];
 const d=MOVE_VECTORS[dir];if(!d)return false;
 const p=state.player,nx=p.x+d[0],ny=p.y+d[1],diagonal=!!(d[0]&&d[1]);
 if(diagonal&&!localDiagonalClear(p,d[0],d[1],state.doors,state.gateStates,(x,y)=>routeHostileAt(x,y)||((x!==nx||y!==ny)&&actorBlocks(state,x,y)))){if(!fromPath)notify("Przejście po skosie zablokowane.");return false;}
 const door=doorAt(p.map,p.floor,nx,ny);if(door&&(state.doors[door.id]||door.initial)!=="open"){if(!fromPath)notify(door.name+": użyj Zbadaj / Otwórz (E)");path=[];draw();return false;}
 if(p.map==="site-city1"){const gate=cityGateBarrierAt(nx,ny);if(gate&&state.gateStates[gate.id]==="closed"){if(!fromPath)notify(gate.name+": krata zamknięta — podejdź i użyj Zbadaj");path=[];draw();return false;}}
 const bounds=mapSize(p.map);
 if(isSidePilot(p.map)&&(nx<0||ny<0||nx>=bounds.w||ny>=bounds.h)){const link=sideRouteActive()?sideRouteExit(sideRouteLinks,p,d[0],d[1]):null;if(link)return crossSideRoute(link);if(!fromPath)notify("Wyjście — oczekuje na odbiór mapy i połączenia.");return false;}
 if(siteForMap(p.map)&&(nx<0||ny<0||nx>=bounds.w||ny>=bounds.h)){
  if(p.map==="prologue_001"||activeCampaignId&&(isBrzezinaDevMap(p.map)||isOldMillMap(p.map))){if(!fromPath)notify("Dalsza podróż zostanie odblokowana wraz z zadaniem głównym.");return false;}
  if(activeCampaignId&&p.map===CITY_MAP){if(nx<0&&canCityTravel(state,"brzezina_001"))void travelCity("brzezina_001");else if(!fromPath)notify("Do Brzeziny prowadzi zachodnia brama. Pozostałe drogi zostaną odblokowane później.");return false;}
  if(p.map==="city_001"&&!mfsScene(p.map).worldExits.some(e=>e.x===p.x&&e.y===p.y&&((e.direction==="west"&&nx<0)||(e.direction==="east"&&nx>=bounds.w)||(e.direction==="south"&&ny>=bounds.h)||(e.direction==="north"&&ny<0)))){if(!fromPath)notify("Wyjdź przez jedną z bram miasta");return false;}
  path=[];strategic.open();notify("Opuszczono lokację — mapa świata");return true;
 }
 if((p.map==="site-city1"&&!cityStepAllowed(p.x,p.y,nx,ny))||blocked(p.map,p.floor,nx,ny)){if(!fromPath)notify("Droga zablokowana");draw();return false;}
 const local=npcWorld.at(state,p,nx,ny);
 if(local||regionalBlock(nx,ny)){path=[];return false;}
 if(p.map===village&&state.brzezina?.fight){state.brzezina.fight=null;notify("Wycofujesz się ze starcia.");}
 if($("objectPanel")?.dataset.villager)closeObjectPanel();


 if(visual.manualPan){visual.recenter=true;visual.cameraTargetX=visual.x;visual.cameraTargetY=visual.y;}
 const arrival=transitionAt(p.map,p.floor,nx,ny);if(nightEntry(nx,ny)){if(!fromPath)notify("Prywatny dom jest zamknięty na noc (22:00–06:00).");return false;}
 if(arrival&&npcWorld.at(state,arrival,arrival.x,arrival.y)){path=[];notify("Zaczekaj, aż przejście się zwolni.");return false;}
 const previous={map:p.map,floor:p.floor,x:p.x,y:p.y,z:p.z};
 const heightChange=(p.map==="site-city1"||p.map==="city_001")?resolveSurfaceStep(p.map,p,{x:nx,y:ny},p.floor):null;
 if(heightChange&&!heightChange.allowed){if(!fromPath)notify("Potrzebne schody lub przejście na właściwym poziomie");path=[];return false;}
 if(p.map===CITY_MAP&&!yieldCityCrowd(cityCrowd,marketGraph,p,nx,ny,npcWorld.actors(state),now)){if(!fromPath)notify("Przejście chwilowo zajęte.");return false;}
 if(actorBlocks(state,nx,ny)&&!yieldCompanion(state,companionScene(),nx,ny)){if(!fromPath)notify("Droga zablokowana");return false;}
 const pace=currentPace(burden);queuedCombatAction=null;
 if(!arrival){state.cityTask=null;p.x=nx;p.y=ny;p.z=heightChange?heightChange.z:elevationAt(p.map,nx,ny,p.floor);}
 if(p.map==="site-city1"&&heightChange&&heightChange.z===2&&previous.z!==2&&!fromPath)notify("Wejście na chodnik obronny");
 if(p.map==="site-city1"&&heightChange&&heightChange.z===0&&previous.z>0&&!fromPath)notify("Zejście z podwyższenia");
 const dest=arrival;
 if(dest){if(!enterWithParty(previous,dest))return false;if(p.map===TAVERN_MAP){state.camera.zoom=clampZoom(state.camera.zoom);}notify(mapName(p.map,p.floor));}
 const duration=localStepDuration(d[0],d[1],burden.speed*MOVEMENT_PACES[pace].speed,VIS.stepMs),cost=paceStepCost(pace,d[0],d[1],burden.energy,duration);if(cost){lastFastStep=now;p.vitals=normalizeVitals(p.vitals,p);p.vitals.energy=Math.max(0,Math.round((p.vitals.energy-cost)*100)/100);}
 if(!dest)localExploration(true);lastLocalStep=now;startVisualStep(previous,now,duration,pace);nextLocalStep=now+duration;enqueueTutorial("movement");draw();return true;
}
function findPath(goal){
 if(!$("worldMapOverlay").hidden)return [];
 const result=planLocalRoute(goal);
 if(result.reason)notify(result.reason);
 return result.path;
}
function toTile(e){const rect=canvas.getBoundingClientRect(),{size}=geometry();return {
 x:Math.floor(state.camera.x+(e.clientX-rect.left-rect.width/2)/size),
 y:Math.floor(state.camera.y+(e.clientY-rect.top-rect.height/2)/size)
};}
canvas.addEventListener("pointerdown",e=>{if(menuActive()||interiorLoading||activeNpc||document.body.dataset.panelOpen==="true")return;if(combatActive(state)){e.preventDefault();drag=null;if(e.pointerType!=="mouse"||state.paused)return;if(e.button===0)combatInput(e.ctrlKey?"counter":e.shiftKey?"heavy":"light");else if(e.button===1)combatInput("dodge");else if(e.button===2){if(e.shiftKey)combatInput("parry");else{mouseGuardHeld=true;if(!combatDefense(state).blocking)combatInput("block");}}return;}if(e.button!==0||drag)return;if(dialogueView)restoreDialogueView();drag=beginPointerDrag(e.pointerId,e.clientX,e.clientY);canvas.setPointerCapture(e.pointerId);});
canvas.addEventListener("pointermove",e=>{if(!drag||drag.id!==e.pointerId)return;
 const delta=updatePointerDrag(drag,e.clientX,e.clientY);
 if(delta){const {dx,dy}=delta;const {size}=geometry();state.camera.x-=dx/size;state.camera.y-=dy/size;visual.manualPan=true;visual.recenter=false;if(state.player.map==="prologue_001")characterRedraw=true;else draw();}
});
canvas.addEventListener("pointerup",e=>{if(combatActive(state)){drag=null;return;}if(!drag||drag.id!==e.pointerId)return;
 if(!dragMoved(drag,e.clientX,e.clientY)){
  path=[];if(menuActive()||activeNpc||interiorLoading){drag=null;return;}
  const goal=toTile(e);
  // Pause freezes movement and actions, but the existing DEV read-only
  // inspection is intentionally available for an adjacent city resident.
  if(state.paused){drag=null;if(document.body.dataset.interface==="dev"&&isNewCity(state.player.map)){const n=npcWorld.at(state,state.player,goal.x,goal.y);if(n&&cityBackground.includes(n)&&npcWorld.adjacent(state).includes(n))openResident(n);}return;}
  const boardClick=nearbyObjects(state.player,state).find(o=>isNoticeBoard(o.id)&&o.geometry.x===goal.x&&o.geometry.y===goal.y);if(boardClick&&!state.plotMode){drag=null;showObjectPanel(boardClick);return;}
  const story=!labActive()&&storyVillageActors().find(n=>n.x===goal.x&&n.y===goal.y);if(story&&canSpeakTo(story)){drag=null;if(!state.encounter?.members.includes(story.id))talkRefugee(story);return;}
  if(useEquippedAt(goal,false)){drag=null;return;}
   const resident=npcWorld.at(state,state.player,goal.x,goal.y)||npcWorld.actors(state).find(a=>a.map===state.player.map&&a.furniturePose&& (a.furniturePose.clip==="sleep"?Math.abs(goal.x+.5-a.furniturePose.x)<a.furniturePose.w/2+.01&&Math.abs(goal.y+.5-a.furniturePose.y)<a.furniturePose.h/2+.01:goal.x===Math.floor(a.furniturePose.x)&&goal.y===Math.floor(a.furniturePose.y)));
  if(resident&&!state.plotMode){drag=null;openResident(resident);return;}
  const nearbyTargets=nearbyObjects(state.player,state);const animal=nearbyTargets.find(o=>(o.kind==="mining"||o.kind==="hunt"||o.id.startsWith("fauna.")&&o.type==="corpse")&&o.geometry.x===goal.x&&o.geometry.y===goal.y);if(animal&&!state.plotMode){drag=null;showObjectPanel(animal);return;}
  const picked=objectAtPointer(nearbyTargets,goal.x,goal.y);if(picked&&!state.plotMode){drag=null;showObjectPanel(picked);return;}
  const passerby=!state.player.floor&&ambient.actors.find(n=>n.map===state.player.map&&n.x===goal.x&&n.y===goal.y);
  if(passerby&&!state.plotMode){
   const watching=focusAmbient(ambient,passerby.id);
   notify(watching?"Obserwujesz: "+passerby.name+" · poziom L"+passerby.simulationLevel:"Zakończono obserwację");
   drag=null;draw();return;
  }
  const selected=visibleNPCs(npcs,state.player).find(n=>n.x===goal.x&&n.y===goal.y);
  if(selected&&!state.plotMode&&Math.abs(selected.x-state.player.x)+Math.abs(selected.y-state.player.y)<=3){showNPCDialogue(selected);drag=null;return;}
  if(state.plotMode&&state.player.map===START.map){
   const plot=activePlotAt(goal.x,goal.y);state.selectedPlot=plot?.id||null;
   refreshPlotPanel();if(plot)notify(plot.name);draw();
  }else{path=findPath(goal);draw();}
 }
 drag=null;
});
for(const type of ["pointercancel","lostpointercapture"])canvas.addEventListener(type,e=>{if(drag?.id===e.pointerId)drag=null;if(e.pointerType==="mouse")releaseMouseGuard();});
canvas.addEventListener("contextmenu",e=>{if(combatActive(state))e.preventDefault();});
canvas.addEventListener("auxclick",e=>{if(combatActive(state))e.preventDefault();});
window.addEventListener("pointerup",e=>{if(mouseGuardHeld&&e.pointerType==="mouse"&&e.button===2){releaseMouseGuard();encounterHud();}});
function cancelMapGesture(){drag=null;releaseMouseGuard();}
window.addEventListener("blur",cancelMapGesture);document.addEventListener("visibilitychange",()=>{if(document.hidden)cancelMapGesture();});
canvas.addEventListener("wheel",e=>{e.preventDefault();zoom(e.deltaY<0?1:-1);},{passive:false});
function zoom(delta){if(activeNpc)return;if(dialogueView)restoreDialogueView();state.camera.zoom=["city_001","prologue_001","brzezina_001",...AGES_TEST_IDS].includes(state.player.map)&&document.body.dataset.interface!=="player"?stepCityZoom(state.camera.zoom,delta):clampZoom(Math.round((state.camera.zoom+delta*.25)*100)/100);draw();refreshMinimap(true);}
function fitLocalMap(){if(!["city_001","prologue_001","brzezina_001",...AGES_TEST_IDS].includes(state.player.map)||document.body.dataset.interface==="player")return;const {w,h}=geometry(),{w:mw,h:mh}=mapSize(state.player.map);state.camera.zoom=cityFitZoom(w,h,mw,mh);state.camera.x=visual.cameraTargetX=mw/2;state.camera.y=visual.cameraTargetY=mh/2;visual.manualPan=true;visual.recenter=false;path=[];draw();refreshMinimap(true);}
$("fitCity").addEventListener("click",fitLocalMap);
for(const v of PROLOGUE_VIEWS)$("prologueReviewSelect").append(new Option(v.name,v.id));
$("prologueReviewAll").addEventListener("click",()=>{if(state.player.map!=="prologue_001"||document.body.dataset.interface==="player")return;interfaceUI.closeOnOverlay();fitLocalMap();});
$("prologueReviewFocus").addEventListener("click",()=>{if(state.player.map!=="prologue_001"||document.body.dataset.interface==="player")return;const v=PROLOGUE_VIEWS.find(v=>v.id===$("prologueReviewSelect").value);if(!v)return;interfaceUI.closeOnOverlay();state.camera.zoom=1;state.camera.x=visual.cameraTargetX=v.x+.5;state.camera.y=visual.cameraTargetY=v.y+.5;visual.manualPan=true;visual.recenter=false;path=[];draw();refreshMinimap(true);});

$("plotModeBtn").addEventListener("click",()=>{
 if(state.player.map!==START.map){notify("Zarządzanie działkami jest dostępne w Koronogrodzie");return;}
 state.plotMode=!state.plotMode;state.selectedPlot=null;path=[];refreshPlotPanel();draw();
});
$("plotReserveBtn").addEventListener("click",()=>{
 const plot=activePlots().find(p=>p.id===state.selectedPlot);
 if(!plot||plot.status!=="vacant")return;
 const current=plotStatus(plot,state.plotEdits).status;
 if(current==="reserved")delete state.plotEdits[plot.id];
 else state.plotEdits[plot.id]={status:"reserved"};
 refreshPlotPanel();draw();notify(current==="reserved"?"Zwolniono działkę":"Zarezerwowano działkę");
});
$("zoomIn").addEventListener("click",()=>zoom(1));$("zoomOut").addEventListener("click",()=>zoom(-1));$("centerCamera").addEventListener("click",()=>{if(state.player.map==="prologue_001"){state.camera.zoom=1;state.camera.x=state.player.x+.5;state.camera.y=state.player.y+.5;}visual.manualPan=false;visual.recenter=false;visual.cameraTargetX=state.player.x+.5;visual.cameraTargetY=state.player.y+.5;draw();refreshMinimap(true);});
function captureCampaign(){estates?.age();syncEstateProduction(state);syncCityNeeds();localExploration();state.worldMode=strategic.active();refreshQuests(false);state.npcPopulations=npcWorld.save(state);state.ambientState=exportAmbientState(ambient,performance.now());if(cityBundle){state.cityBackgroundState=exportCityBackground(cityBundle,cityBackground);state.cityBackgroundState.simMinute=cityNeedsClock.checkpoint();if(state.cityTask)state.cityBackgroundState.playerTask={...state.cityTask};}return serializeGame({...state,camera:dialogueView?.camera||state.camera});}
function saveCurrent(quiet=false){
 if(openingTreatment){if(!quiet)notify("Najpierw zakończ ćwiczenie z bandażem.");return false;}
 if(heroDefeated()){if(!quiet)notify("Nie można zapisać gry po śmierci bohatera.");return false;}
 try{
  if(activeCampaignId){if(isAgesDevMap(state.player.map)&&!excursionHome(state)||isBrzezinaDevMap(state.player.map)&&!admittedBrzezina(state)||isOldMillMap(state.player.map)&&!admittedMill(state))throw Error("Nie można zapisać mapy roboczej do kampanii.");const payload=captureCampaign();const prior=registry.get(activeCampaignId);if(!cityBundle&&prior?.payload?.state?.player?.map?.startsWith("city_001"))throw Error("Brak zgodnej mapy — istniejący zapis jest chroniony.");registry.save(activeCampaignId,payload);}
  else{if(sideRouteActive()&&(!activeRouteMap(state.player.map)||strategic.active()))throw Error("Zapis poza szlakiem DEV jest niedozwolony.");if(activeAgesSession&&isUndergroundSide(agesSessionId)&&(state.player.map!==agesSessionId||strategic.active()))throw Error("Zapis poza podziemiem DEV jest niedozwolony.");if(isOldMillMap(state.player.map))throw Error("Stary młyn jest dostępny wyłącznie w kampanii.");captureCampaign();if(!saveGame({...state,camera:dialogueView?.camera||state.camera},labActive()?LAB_KEY:activeAgesSession?agesKeys(currentAgesId()).save:DEV_SAVE_KEY))throw Error("Nie udało się zapisać środowiska DEV.");if(activeAgesSession&&agesArt)localStorage.setItem(agesKeys(currentAgesId()).profile,JSON.stringify({profileId:agesArt.profileId,seed:agesSeed}));}
  activeSeconds=0;$("saveStatus").textContent=activeCampaignId?"Zapisano kampanię lokalnie":"Zapisano środowisko DEV";if(!quiet)notify("Gra zapisana");return true;
 }catch(e){$("saveStatus").textContent=e.message||"Nie udało się zapisać";notify("Błąd zapisu");return false;}
}
$("saveBtn").addEventListener("click",()=>saveCurrent());
function loadWithEstates(payload){
 if(!estates)return loadGame(JSON.stringify(payload));
 let data;
 try{
  estates.sync(payload.state.buildingEdits?.estatesV1||{});
  const point=payload.state.player;
  if(point.map==="brzezina_001"&&[abandoned,furnished].some(id=>!payload.state.buildingEdits?.estatesV1?.[id]&&estates.plots.get(id)?.cells.has(estates.key(point.x,point.y)))&&blocked(point.map,point.floor,point.x,point.y)){
   payload=structuredClone(payload);
   const id=[abandoned,furnished].find(id=>!payload.state.buildingEdits?.estatesV1?.[id]&&estates.plots.get(id)?.cells.has(estates.key(point.x,point.y)));
   const f=estates.plots.get(id).fronts[0];Object.assign(payload.state.player,{x:f.x,y:f.y,z:elevationAt(point.map,f.x,f.y,point.floor)});payload.state.camera={...payload.state.camera,x:f.x+.5,y:f.y+.5};
  }
  data=loadGame(JSON.stringify(payload));return data;
 }finally{if(!data)estates.sync();}
}
function applyCampaign(data){
 autonomyNotices.clear();
 estates?.sync(data?.buildingEdits?.estatesV1||{});
 if($("deathMenu")?.open)$("deathMenu").close();if($("pauseMenu")?.open)$("pauseMenu").close();if($("storySpeech"))$("storySpeech").hidden=true;resetTutorialQueue();resetRefugeeMotion();pendingJasonReactions=[];cancelObjectMotion();standUp(state);
 if(!data||blocked(data.player.map,data.player.floor,data.player.x,data.player.y))throw Error("Brak zgodnego zapisu lub nieprawidłowa pozycja.");
 clearNotices();resetAwakening();awakeningArtPromise=null;releaseMouseGuard();combatFeedback.reset();warmedCombatKey="";combatWasVisual=false;inventoryUI?.close();characterUI?.close();journalUI?.close();setPartyExpanded(false);closeNPCDialogue(true);$("objectPanel")?.remove();minimap.resetTarget();resetAmbientPopulation(ambient);
 npcs.splice(0,npcs.length,...createNPCs());restoreNPCState(npcs,data.npcState);
 state.cityEconomy=normalizeCityEconomy(data.cityEconomy);npcWorld.restore(data.npcPopulations);namedCityRuntime=null;cityCrowd.actors=[];cityCrowd.map=null;cityCrowd.last=-Infinity;state.npcPopulations=null;
 villageRuntime=null;state.brzezina=data.brzezina?villageState(data.brzezina):null;
 cityDrill=null;cityBackground.splice(0,cityBackground.length,...createCityBackground(cityBundle,24,data.cityBackgroundState,data.player,cityBackgroundRestoreClock(cityBundle,data.cityBackgroundState,data.clock),data.clock));state.cityBackgroundState=data.cityBackgroundState??null;cityNeedsClock.restore(cityBundle,data.cityBackgroundState,data.clock);playerFacing="south";
 restoreSavedRecord(state.player,data.player);state.player.progression=normalizeProgression(state.player.progression,state.player);state.player.craftingSkills=normalizeCraftingSkills(state.player);state.player.socialSkills=normalizeSocialSkills(state.player);state.player.gatheringSkills=normalizeGatheringSkills(state.player);state.player.specializations=normalizeSpecializations(state.player.specializations,state.player);state.player.vitals=normalizeVitals(state.player.vitals,state.player);state.player.z=elevationAt(state.player.map,state.player.x,state.player.y,state.player.floor);restoreSavedRecord(state.clock,data.clock);state.exploration=data.exploration||{};explorer.reset();state.buildingEdits=data.buildingEdits||{};state.objects=data.objects||defaultObjects();initializeBrzezinaRegrowth(state);state.inventory=data.inventory||[];state.inventoryLayout=data.inventoryLayout||{};state.equipment=data.equipment||{};syncPlayerGear(true);state.dialogueMemory=data.dialogueMemory||{};state.quests=data.quests||{};state.journal=normalizeJournal(data.journal);state.encounter=normalizeEncounter(data.encounter);playerFacing=state.encounter.playerFacing;state.plotEdits=data.plotEdits||{};state.gateStates=data.gateStates||{};state.plotMode=false;state.selectedPlot=null;refreshPlotPanel();state.crimes=data.crimes||0;state.reputation=data.reputation||0;state.doors=data.doors||defaultDoors();state.worldRegion="pogranicze";state.worldPosition=data.worldPosition&&Number.isInteger(data.worldPosition.x)&&Number.isInteger(data.worldPosition.y)?{...data.worldPosition}:{...WORLD_START};state.worldTravelMinutes=data.worldTravelMinutes||0;
 state.camera.zoom=["city_001","brzezina_001",...AGES_TEST_IDS].includes(state.player.map)?clampCityZoom(data.camera?.zoom):clampZoom(data.camera?.zoom);
 restoreAmbientState(ambient,data.ambientState,performance.now(),state.player,npcs,state.gateStates);
 state.controlMode=data.controlMode==="dpad"?"dpad":"joystick";state.paused=Boolean(data.paused);
 const bg=data.cityBackgroundState;state.cityTask=!data.worldMode&&bg?.version===1&&bg.map==='city_001'&&bg.mapRevision===2?checkedStationTask(marketGraph,cityBackground,state,bg.playerTask):null;
 lastLocalStep=-Infinity;nextPathStep=0;snapVisual();controls.setMode(state.controlMode);path=[];drag=null;if(brzezinaBundle&&cityBackground.some(a=>a.settlement))npcWorld.initialize(state,brzezinaBundle.manifest.mapId);primePopulation();if(data.worldMode)strategic.open();else strategic.close();refreshQuests(false);draw();activeSeconds=0;
}
function freshPayload(){const payload=structuredClone(initialPayload);payload.savedAt=new Date().toISOString();payload.state.controlMode=$("mainControlMode").value;return payload;}
async function loadNamed(id){
 const slot=registry.get(id);if(!slot)throw Error("Nie znaleziono kampanii.");if(isAgesDevMap(slot.payload?.state?.player?.map)){
  const s=slot.payload.state,home=excursionHome(s);
  if(!home||!excursionContext(await valleyAtlas(),s.player.map,home))throw Error("Nieprawidłowy zapis wyprawy. Oryginał zachowany.");
  if(home==="brzezina_001")await ensureBrzezinaDev();
  const back=s.objects[TRIP_KEY];
  if(blocked(home,0,back.x,back.y))throw Error("Nieprawidłowy punkt powrotu.");
  selectAgesVisual(await excursionVisual(s.player.map));
 }
 if(isBrzezinaDevMap(slot.payload?.state?.player?.map)&&!admittedBrzezina(slot.payload.state)||isOldMillMap(slot.payload?.state?.player?.map)&&!admittedMill(slot.payload.state))throw Error("Mapa robocza jest dostępna wyłącznie w DEV. Zapis zachowany.");if(isBrzezinaDevMap(slot.payload.state.player.map)||isOldMillMap(slot.payload.state.player.map))await ensureBrzezinaDev();if(isOldMillMap(slot.payload.state.player.map))await ensureMill();if(slot.payload.state.cityBackgroundState?.actors?.some(a=>a?.settlement))await ensureBrzezinaWorld();const data=loadWithEstates(slot.payload);if(!data)throw Error("Zapis kampanii nie jest zgodny z bieżącą mapą. Oryginał zachowany.");
 if(isSidePilot(data.player.map))ensureFauna(data,mfsScene(data.player.map));registry.select(id);activeCampaignId=id;activeAgesSession=false;applyCampaign(data);$("activeCampaign").textContent=slot.name;$("saveStatus").textContent="Wczytano kampanię";notify("Kampania: "+slot.name);
}
function createNamed(name,hero,profile){
 if(!prologueBundle?.spawn)throw Error(prologueError());
 const payload=freshPayload();const spawn=prologueBundle.spawn;
 Object.assign(payload.state.player,spawn,{z:elevationAt(spawn.map,spawn.x,spawn.y,spawn.floor)});payload.state.camera={x:spawn.x+.5,y:spawn.y+.5,zoom:1};payload.state.worldMode=false;payload.state.player.hero=hero;payload.state.player.heroProfile=profile;payload.state.player.vitals=normalizeVitals(undefined,payload.state.player);payload.state.player.prologue=newPrologue();if(!prologueBundle.scenes.get(spawn.map)?.records.has(BAGGAGE_ID)||!initializeStartingBaggage(payload.state))throw Error("Nie można przygotować osobistego bagażu.");const data=loadGame(JSON.stringify(payload));if(!data)throw Error("Nie można rozpocząć kampanii na bieżącej mapie.");
 const id=registry.create(name,payload);return loadNamed(id);
}
// The simulation can be instantiated without decoding the village artwork.
async function ensureBrzezinaWorld(){
 if(brzezinaBundle)return brzezinaBundle;
 if(brzezinaWorldPromise)return brzezinaWorldPromise;
 brzezinaWorldPromise=(async()=>{
  const input=await loadBrzezinaDev(mapsBase),{bundle,data}=input;
  registerNoticeBoard(bundle);registerMfs(bundle);
  estates=estateManager(bundle,state,()=>[...villageActors(),...cityBackground.filter(a=>a.settlement),...Object.values(state.encounter?.actors||{})]);
  estates.sync();
  npcWorld.register(bundle,()=>{
   villageActors();
   const eligible=minute=>cityBackground.filter(a=>a.settlement&&(a.settlement.simMinute??a.settlement.since)<=minute);
   return {scheduled:true,localMeals:true,available:s=>!combatActive(s),actors:()=>{const residents=villageActors();return [...residents,...cityVisitors(bundle,residents)];},residents:()=>villageRuntime.day.residents,
    background:(actors,clock)=>{const q=state.brzezina,minute=gameMinute(clock),rows=actors.map(a=>residentAwayPhase(a,clock,q.market)).filter(Boolean);expireMigrationAgreements(eligible(minute),q.market,minute);settleVillage(q.market,rows,clock);return rows;},
    afterAway:(from,to,rows,s)=>advanceVillageMigrantsAway(bundle,villageRuntime,s.brzezina.market,cityBackground,from,to,s.doors,rows,[...storyVillageActors(),...Object.values(s.encounter?.actors||{}).filter(a=>!a.escaped&&!a.departed)],s.player),
    tick:({brzezina,player,clock,doors},now,focus,path)=>{const visitors=cityVisitors(bundle,villageActors()),minute=gameMinute(clock);expireMigrationAgreements(eligible(minute),brzezina.market,minute);const moved=walk(villageRuntime,brzezina,player,clock,now,focus,path,doors,activeSeat(state),visitors);const extra=[...visitors.filter(n=>!n.settlement),...storyVillageActors(),...runtimeActors()];const migrated=stepVillageMigrants(bundle,villageRuntime,brzezina.market,cityBackground,player,clock,now,focus,path,doors,extra);expireMigrationAgreements(eligible(minute),brzezina.market,minute);return migrated||moved;}};
  });
  registerBrzezinaMining(bundle,data);labTrees=[...registerForestry(bundle,data)];registerFarming(bundle,data);labFish=registerFishing(bundle,data);
  for(const building of bundle.buildings.values())for(const id of building.floorIds)interiorTypes.set(id,building.type);
  brzezinaInput=input;brzezinaBundle=bundle;
  return bundle;
 })();
 try{return await brzezinaWorldPromise;}finally{brzezinaWorldPromise=null;}
}
async function ensureBrzezinaDev(){
 const mode=$("brzezinaRenderer").value==="legacy"?"legacy":"ages";
 if(brzezinaBundle&&brzezinaRenderer===mode)return brzezinaBundle;
 if(brzezinaPromise){await brzezinaPromise;return ensureBrzezinaDev();}
 brzezinaPromise=(async()=>{
  const bundle=await ensureBrzezinaWorld(),input=brzezinaInput,{data}=input,base=new URL("../",import.meta.url);
  $("campaignLoadingDetail").textContent=mode==="ages"?"Brzezina · AGES: generowanie otoczenia":"Brzezina · renderer klasyczny";
  const resources=brzezinaResources||await prepareBrzezinaResources(input,base);
  const resourceCells=new Set([...resources.plan.cells,...depositCells(bundle.scenes.get("brzezina_001"))]);
  const art=mode==="ages"?await prepareBrzezinaAges(input,base,resourceCells):await prepareBrzezinaArtwork(data,bundle.manifest.width,bundle.manifest.height,base,{resourceCells});
  brzezinaArt=art;brzezinaResources=resources;brzezinaRenderer=mode;brzezinaFXTime=0;
  try{localStorage.setItem(BRZEZINA_RENDERER_KEY,mode);}catch{}
  return bundle;
 })();
 try{return await brzezinaPromise;}finally{brzezinaPromise=null;}
}
async function ensureMill(){
 if(millInput)return millInput.bundle;if(millPromise)return millPromise;
 millPromise=(async()=>{const input=await loadOldMill(mapsBase);const art=await prepareAgesArtwork(input.bundle.manifest,input.data,new URL("../",import.meta.url),{profileId:"forest-deciduous",profileVersion:9,seed:42721});registerMfs(input.bundle);interiorTypes.set(MILL_ROOM,"mill");millInput=input;millArt=art;return input.bundle;})();
 try{return await millPromise;}finally{millPromise=null;}
}
let storyTravelBusy=false;
// Commit the choice only on the proposed save, together with the journey.
async function roadBattle(proposed,event){
 const map=battleMap(event),visual=await excursionVisual(map),scene=mfsScene(map);
 const fight=createRoadFight(proposed,scene,event),{battle,party,enemy}=fight;
 function render(c,w,h,time){
  const p=battle.player,size=Math.min(64,w/7,h/4),cx=p.x+.75,cy=p.y+.35,depth=[];
  const view={cx,cy,w,h,size,left:Math.max(0,Math.floor(cx-w/size/2)),right:Math.min(scene.width-1,Math.ceil(cx+w/size/2)),top:Math.max(0,Math.floor(cy-h/size/2)),bottom:Math.min(scene.height-1,Math.ceil(cy+h/size/2))};
  drawAges(c,visual.art,scene,view,depth,battle.doors,time);
  enqueueFauna(c,[enemy],view,depth,time);
  for(const a of [p,...party]){
   const hero=a===p,skin=hero?playerAppearance:appearance(a);
   const x=(a.x+.5-cx)*size+w/2,y=(a.y+.5-cy)*size+h/2;
   depth.push({depth:a.y+.7,priority:2,draw:()=>characterArt.draw(c,skin,hero?battle.encounter.playerFacing:a.direction,false,x,y,size,time)});
  }
  for(const layer of depthOrder(depth))layer.draw();
  c.save();c.font="bold 13px system-ui";c.textAlign="center";
  for(const a of [p,...party,enemy]){
   const x=(a.x+.5-cx)*size+w/2,y=(a.y-.55-cy)*size+h/2;
   c.fillStyle="#130f0ad9";c.fillRect(x-18,y-12,36,18);
   c.fillStyle=a===enemy?"#ffac82":"#cfeeba";c.fillText(Math.ceil(a===enemy?a.hp:a.vitals.hp),x,y+2);
  }
  c.restore();
 }
 return {fight,render};
}
async function walkRoad(proposed,minutes,route=null,atlas=null){
 const hero=playerAppearance;
 const key="valley.roadEvents.v1",history=proposed.objects[key]?.recent;
 const recent=Array.isArray(history)?history.slice(-4):[];
 const choice=await playJourney({
  battle:event=>roadBattle(proposed,event),player:proposed.player,clock:proposed.clock,recent,onEncounter:id=>{proposed.objects[key]={recent:rememberRoadEvent(recent,id)};},
  atlas:atlas||await valleyAtlas(),from:state.player.map,to:proposed.player.map,minutes,route,
  drawHero:(ctx,dir,x,y,size,elapsed)=>characterArt.draw(ctx,hero,dir,true,x,y,size,elapsed,0)
 });
 if(choice?.item)addItems(proposed.inventory,[{itemId:choice.item,quantity:choice.qty}],{owner:"gracz",origin:"journey",legal:"legal"});
 return minutes+(choice?.cost||0);
}
async function travelMill(destination){
 if(storyTravelBusy||!activeCampaignId||!canMillTravel(state,destination)){notify("Podejdź do Jasona; podróż nie jest teraz dostępna.");return;}
 storyTravelBusy=true;const id=activeCampaignId;closeNPCDialogue(true);path=[];controls.stop();pressedMoveKeys.clear();keyboardQueued=keyboardDirection=null;pendingJasonReactions=[];
 const overlay=$("campaignLoading");$("campaignLoadingTitle").textContent=destination===OLD_MILL?"Droga do starego młyna":"Powrót do Brzeziny";$("campaignLoadingDetail").textContent="Podróż z Jasonem · 30 min";overlay.hidden=false;
 try{
  const bundle=destination===OLD_MILL?await ensureMill():await ensureBrzezinaDev();
  if(activeCampaignId!==id||!canMillTravel(state,destination))throw Error("Podróż nie jest już dostępna.");
  const before=captureCampaign(),scene=bundle.scenes.get(destination),reserved=destination==="brzezina_001"?brzezinaRoster.map(n=>n.anchor).filter(Boolean):[];
  const moved=planMillTravel(before.state,bundle.spawn,scene,reserved);
  for(const member of moved.encounter.members){
   const a=moved.encounter.actors[member];
   if(member===JASON||!followsPortal(a,before.state.player))continue;
   if(!followThroughDoor(moved,a,before.state.player,moved.player,scene,reserved.map(n=>({...n,map:destination}))))throw Error("Brak wolnego miejsca dla drużyny.");
  }
  const duration=await walkRoad(moved,30);
  if(!advanceEncounterClock(moved,duration,"normal",duration*60)||moved.player.vitals.hp<=0||moved.encounter.actors[JASON].vitals.hp<=0)throw Error("Nie możecie dokończyć podróży. Odpocznijcie.");
  syncDynamicContracts(moved);updateQuests(moved,questCatalog(moved));const payload={...before,savedAt:new Date().toISOString(),state:moved},data=loadGame(JSON.stringify(payload));if(!data)throw Error("Nie udało się potwierdzić zapisu podróży.");
  registry.save(id,payload);applyCampaign(data);$("saveStatus").textContent="Zapisano podróż";notify(destination===OLD_MILL?"Stary młyn nad Nyrą":"Powrót do Brzeziny");
 }catch(error){console.error("Mill travel",error);notify(error.message||"Podróż nie powiodła się. Zapis zachowany.");}finally{overlay.hidden=true;storyTravelBusy=false;draw();}
}
async function travelCity(destination){
 if(storyTravelBusy||!activeCampaignId||!canCityTravel(state,destination)){notify("Podróż nie jest jeszcze dostępna.");return;}
 storyTravelBusy=true;const id=activeCampaignId;closeNPCDialogue(true);path=[];controls.stop();pressedMoveKeys.clear();keyboardQueued=keyboardDirection=null;pendingJasonReactions=[];
 const overlay=$("campaignLoading");$("campaignLoadingTitle").textContent=destination===CITY_MAP?"Droga do Koronogrodu":"Powrót do Brzeziny";$("campaignLoadingDetail").textContent="Podróż królewskim traktem · 120 min";overlay.hidden=false;
 try{
  const bundle=destination===CITY_MAP?cityBundle:await ensureBrzezinaDev();if(!bundle||activeCampaignId!==id||!canCityTravel(state,destination))throw Error("Nie można teraz wyruszyć.");
  const reserved=destination===CITY_MAP?cityBackground.filter(a=>a.map===CITY_MAP):[...brzezinaRoster.map(n=>n.anchor).filter(Boolean),...cityBackground.filter(a=>a.map===destination)];
  const before=captureCampaign(),moved=planCityTravel(before.state,bundle.spawn,bundle.scenes.get(destination),reserved);
  const duration=await walkRoad(moved,CITY_TRAVEL_MINUTES);
  if(!advanceEncounterClock(moved,duration,"normal",duration*60)||moved.player.vitals.hp<=0)throw Error("Stan bohatera nie pozwala dokończyć podróży.");
  syncDynamicContracts(moved);updateQuests(moved,questCatalog(moved));moved.journal=normalizeJournal(moved.journal);if(destination===CITY_MAP&&["discovered","accepted","in_progress"].includes(moved.quests[GOGOS_ID]?.status))moved.journal.tracked=GOGOS_ID;
  const payload={...before,savedAt:new Date().toISOString(),state:moved},data=loadGame(JSON.stringify(payload));if(!data)throw Error("Nie udało się potwierdzić zapisu podróży.");
  registry.save(id,payload);applyCampaign(data);$("saveStatus").textContent="Zapisano podróż";notify(destination===CITY_MAP?"Koronogród · Rozdział I":"Powrót do Brzeziny");
 }catch(error){console.error("City travel",error);notify(error.message||"Podróż nie powiodła się. Zapis zachowany.");}finally{overlay.hidden=true;storyTravelBusy=false;draw();}
}
async function departToBrzezina(){
 if(storyTravelBusy||!activeCampaignId||!canDepart(state,questConditionMet)){notify("Najpierw potwierdź gotowość całej grupy.");return;}
 storyTravelBusy=true;const id=activeCampaignId;closeNPCDialogue(true);path=[];controls.stop();pressedMoveKeys.clear();keyboardQueued=keyboardDirection=null;pendingJasonReactions=[];
 const overlay=$("campaignLoading");$("campaignLoadingTitle").textContent="Podróż do Brzeziny";$("campaignLoadingDetail").textContent="Prowadzisz ocalałych traktem do osady…";overlay.hidden=false;
 try{
  const bundle=await ensureBrzezinaDev();if(activeCampaignId!==id||!canDepart(state,questConditionMet))throw Error("Grupa nie jest gotowa do podróży.");
  const before=captureCampaign(),scene=bundle.scenes.get("brzezina_001"),reserved=brzezinaRoster.map(n=>n.anchor).filter(Boolean);
  // Approx. 10 km by the current draft atlas; four hours with the injured group.
  const moved=planArrival(before.state,bundle.spawn,scene,reserved,questConditionMet);
  const duration=await walkRoad(moved,240);
  if(!advanceEncounterClock(moved,duration,"normal"))throw Error("Podróż została przerwana.");
  if(!questConditionMet(FINALE_READY,moved))throw Error("Stan grupy nie pozwala dokończyć podróży. Odpocznij i spróbuj ponownie.");
  syncDynamicContracts(moved);updateQuests(moved,questCatalog(moved));if(!admittedBrzezina(moved))throw Error("Nie ukończono wszystkich wymaganych celów prologu.");
  closePrologueSideQuests(moved);moved.journal=normalizeJournal(moved.journal);if(["discovered","accepted","in_progress"].includes(moved.quests[SHELTER_ID]?.status))moved.journal.tracked=SHELTER_ID;
  const payload={...before,savedAt:new Date().toISOString(),state:moved},data=loadGame(JSON.stringify(payload));if(!data)throw Error("Nie udało się potwierdzić zgodności zapisu po podróży.");
  registry.save(id,payload);applyCampaign(data);$("saveStatus").textContent="Zapisano przybycie do Brzeziny";notify("Brzezina · Rozdział I: Iskra pośród popiołów");storySpeech("Uratowany podróżny","Wreszcie Brzezina! Pójdziemy do karczmy. Dziękujemy za ratunek.");
 }catch(error){console.error("Chapter I travel",error);notify(error.message||"Nie udało się dotrzeć do Brzeziny. Zapis pozostał bez zmian.");}finally{overlay.hidden=true;storyTravelBusy=false;draw();}
}
async function startDev(){
 const raw=localStorage.getItem(DEV_SAVE_KEY);
 if(raw&&isOldMillMap(JSON.parse(raw)?.state?.player?.map))throw Error("Stary młyn jest dostępny wyłącznie w kampanii.");
 if(raw&&isBrzezinaDevMap(JSON.parse(raw)?.state?.player?.map)){
  await ensureBrzezinaDev();

 }
 const data=raw?loadWithEstates(JSON.parse(raw)):loadGame(JSON.stringify(freshPayload()));
 if(!data)throw Error("Zapis DEV jest niezgodny. Nie został nadpisany.");
 activeCampaignId=null;activeAgesSession=false;applyCampaign(data);$("activeCampaign").textContent="Środowisko testowe DEV";$("saveStatus").textContent="Oddzielny zapis testowy";notify("Środowisko testowe DEV");
}
function livingCheckpoint(){
 try{const payload=activeCampaignId?registry.get(activeCampaignId)?.payload:JSON.parse(localStorage.getItem(labActive()?LAB_KEY:activeAgesSession?agesKeys(currentAgesId()).save:DEV_SAVE_KEY)||"null");return !!payload?.state?.player&&(payload.state.player.vitals?.hp??1)>0;}catch{return false;}
}
function showDeathIfNeeded(){
 const menu=$("deathMenu");
 if(!heroDefeated()||menu.open||document.body.dataset.mainMenu==="true"||!$("campaignLoading").hidden||!$("narrativeScreen").hidden)return;
 path=[];drag=null;keyboardQueued=keyboardDirection=null;pressedMoveKeys.clear();clearInterval(keyboardTimer);controls.stop();releaseMouseGuard();queuedCombatAction=null;cancelObjectMotion();standUp(state);closeNPCDialogue(true);closeObjectPanel();inventoryUI?.close();journalUI?.close();characterUI?.close();resetTutorialQueue();$("noticeBoard")?.close();interfaceUI.closeOnOverlay();setPartyExpanded(false);if($("pauseMenu").open)$("pauseMenu").close();$("storySpeech").hidden=true;
 // Zero HP can be reached through combat, wildlife, ongoing statuses or an older save.
 if(state.encounter){state.encounter.active=false;state.encounter.pending=null;state.encounter.extraPending={};state.encounter.guard=null;state.encounter.blocking=false;state.encounter.selectedTarget=null;state.encounter.counterTarget=null;state.encounter.counterTicks=0;delete state.encounter.regional;}
 snapVisual();draw();const canReload=livingCheckpoint();$("deathReload").disabled=!canReload;$("deathDetail").textContent=canReload?"Wczytaj ostatni zapis. Postęp od jego wykonania zostanie utracony.":"Brak żywego zapisu tej kampanii. Wybierz inny zapis lub rozpocznij nową grę.";
 menu.showModal();
}
function returnToMenu(pane){
 if(heroDefeated()){mainMenuUI.show(pane,true);$("deathMenu").close();return true;}
 if(!saveCurrent(true)){notify("Nie otwarto menu: zapis nie powiódł się");return false;}
 path=[];drag=null;keyboardDirection=null;keyboardQueued=null;pressedMoveKeys.clear();clearInterval(keyboardTimer);controls.stop();closeNPCDialogue(true);$("objectPanel")?.remove();mainMenuUI.show(pane);return true;
}
$("loadBtn").addEventListener("click",()=>mainMenuUI.loadSession(()=>{return activeCampaignId?loadNamed(activeCampaignId):labActive()?startLab():activeAgesSession?startAgesPreview(true,true,currentAgesId()):startDev();}));
$("pauseBtn").addEventListener("click",()=>{state.paused=!state.paused;draw();});
$("newBtn").addEventListener("click",()=>returnToMenu("New"));
$("mainMenuBtn").addEventListener("click",()=>returnToMenu());
const interfaceUI=setupInterface({onMode:mode=>{
 if(mode==="player"){if(state.plotMode){state.plotMode=false;state.selectedPlot=null;refreshPlotPanel();}
  if(state.camera.zoom<1){state.camera.zoom=1;visual.manualPan=false;visual.recenter=false;visual.cameraTargetX=visual.x;visual.cameraTargetY=visual.y;state.camera.x=visual.x;state.camera.y=visual.y;}
 }
 draw();refreshMinimap(true);
}});
$("mfsTestBtn").disabled=!mfsTest;
 $("prologuePreviewBtn").disabled=false;$("prologueResetBtn").disabled=!prologueBundle;
 const prologueReport=mfsReports.find(r=>r.mapId==="prologue_001");
 const prologueError=()=>prologueReport?"Mapa prologu niedostępna: "+prologueReport.counts.ERROR+" błędów MFS. Sprawdź raport JSON.":"Brak mapy prologu w aktualnym pakiecie. Odśwież grę online; nie usuwaj zapisów.";
 $("prologuePreviewStatus").textContent=prologueBundle?"R3E · 96×96 · NTL/FTL/ATL/OTL/CTL. Z kampanii przejdziesz do osobnego DEV po zapisaniu gry.":prologueError();
const validationSummary=$("mfsValidationSummary"),validationDetail=$("mfsValidationDetail");
const testReport=mfsReports.find(r=>r.mapId==="mfs_test_001");
if(testReport){
 validationSummary.textContent="ERROR: "+testReport.counts.ERROR+" · WARNING: "+testReport.counts.WARNING+" · INFO: "+testReport.counts.INFO+" · pominięte: "+testReport.checks.filter(c=>c.status==="skipped").length;
 validationDetail.textContent=(testReport.playable?"Poligon dopuszczony do testów.":"Mapa zablokowana.")+"\n"+testReport.checks.map(c=>c.code+": "+c.status+(c.reason?" — "+c.reason:"")).join("\n")+"\n"+testReport.entries.map(e=>e.severity+" "+e.code+" | "+e.message+(e.objectId?" | "+e.objectId:"")).join("\n");
}else{validationSummary.textContent="Raport niedostępny";validationDetail.textContent=String(mfsError?.message||"Brak danych");}
$("mfsReportBtn").disabled=!mfsReports.length;
$("mfsReportBtn").addEventListener("click",()=>{const blob=new Blob([JSON.stringify(mfsReports,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="mfs-validation-0.3.30.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
$("mfsTestStatus").textContent=mfsTest?"3 działki · 1 kamienica · 3 kondygnacje · mapa JSON":("MFS niedostępny: "+(mfsError?.message||"brak mapy"));
function ensurePrologueOverview(art){
 if(art.overview||art.overviewPending)return;
 art.overviewPending=preparePrologueOverview(prologueBundle.scenes.get("prologue_001"),art).then(image=>{
  art.overview=image;if(state.player.map==="prologue_001"&&(!activeCampaignId||canvas.dataset.prologueLod==="overview")){characterRedraw=true;if(!menuActive())draw();}
 }).catch(()=>{});
}
function requestedPrologueRenderer(){return !activeCampaignId&&$("prologueRenderer")?.value!=="legacy"?"ages":"legacy";}
function loadPrologueArt(){
 if(!prologueBundle)return Promise.resolve(null);const mode=requestedPrologueRenderer();
 if(prologueArtPromise&&prologueArtMode===mode)return prologueArtPromise;
 prologueArtMode=mode;prologueArt=null;
 if(!activeCampaignId)try{localStorage.setItem(PROLOGUE_RENDERER_KEY,mode);}catch{}
 const pending=preparePrologueArtwork(prologueBundle,{base:new URL("../",import.meta.url),renderer:mode}).then(art=>{if(prologueArtPromise===pending){prologueArt=art;if(state.player.map==="prologue_001")draw();}return art;}).catch(e=>{if(prologueArtPromise===pending){prologueArtPromise=null;prologueArtMode=null;notify("Grafika Przesmyku: "+e.message);}return null;});
 prologueArtPromise=pending;return pending;
}
function travelMfs(point,label){if(sideRouteActive()||activeAgesSession&&isUndergroundSide(agesSessionId)){notify("Wybierz inne środowisko z menu DEV.");return;}if(activeCampaignId&&(isSidePilot(state.player.map)||state.player.map==="prologue_001"||isBrzezinaDevMap(state.player.map)||isOldMillMap(state.player.map)||(isBrzezinaDevMap(point.map)||isAgesDevMap(point.map)||isOldMillMap(point.map)))){notify("Podróże testowe są dostępne w osobnym środowisku DEV.");return;}closeNPCDialogue(true);minimap.resetTarget();
 if($("objectPanel")?.dataset.villager)closeObjectPanel();
 if(state.brzezina)state.brzezina.fight=null;
 state.worldMode=false;Object.assign(state.player,point,{z:elevationAt(point.map,point.x,point.y,point.floor)});path=[];if(strategic.active())strategic.close();interfaceUI.closeOnOverlay();snapVisual();primePopulation();draw();notify(label);}
$("mfsTestBtn").addEventListener("click",()=>{if(mfsTest)travelMfs(mfsTest.spawn,"Poligon MFS");});
function enterProloguePreview(){
 if(!prologueBundle)throw Error(prologueError());
 state.camera.zoom=1;state.paused=false;state.plotMode=false;state.selectedPlot=null;refreshPlotPanel();
 travelMfs(prologueBundle.spawn,"Skalisty Przesmyk — podgląd DEV R4");
}
function resetProloguePreview(){
 if(!prologueBundle?.spawn)throw Error(prologueError());
 const payload=freshPayload(),spawn=prologueBundle.spawn;
 Object.assign(payload.state.player,spawn,{z:elevationAt(spawn.map,spawn.x,spawn.y,spawn.floor)});payload.state.camera={x:spawn.x+.5,y:spawn.y+.5,zoom:1};payload.state.worldMode=false;payload.state.paused=false;
 const data=loadGame(JSON.stringify(payload));if(!data)throw Error("Nie można przygotować czystego zapisu DEV.");
 // Replace only the dedicated sandbox, even if its old JSON is corrupt.
 localStorage.setItem(DEV_SAVE_KEY,JSON.stringify(payload));activeCampaignId=null;activeAgesSession=false;applyCampaign(data);
 $("activeCampaign").textContent="Środowisko testowe DEV";$("saveStatus").textContent="Zresetowano zapis DEV";$("prologuePreviewStatus").textContent="Nowy test · dzień 1, 08:00";notify("Rozpoczęto czysty test Skalistego Przesmyku");
}
async function startProloguePreview(){if(!prologueBundle)throw Error(prologueError());await startDev();enterProloguePreview();}
async function ensureAgesInput(mapId){
 if(!isAgesExterior(mapId))throw Error("Nieznana mapa AGES.");
 let input=agesInputs.get(mapId);
 if(!input){input=await loadAgesDev(mapsBase,fetch,mapId);registerMfs(input.bundle);npcWorld.register(input.bundle);
  for(const building of input.bundle.buildings.values())for(const id of building.floorIds)interiorTypes.set(id,building.type);
  if(fishingPilot(mapId))registerFishing(input.bundle,input.data);
  if([SIDE_CAVE_ID,SIDE_MINE_ID,"cave_grotto_001"].includes(mapId))registerCaveMining(input);
  agesInputs.set(mapId,input);
 }
 return input;
}
async function prepareAgesVisual(input,config,seed){
 $("campaignLoadingDetail").textContent="AGES: generowanie grafiki · seed "+seed;
 const base=new URL("../",import.meta.url),resources=input.resources?await prepareSideResources(input,base):null;
 const options=agesOptions(input.bundle.manifest,config,seed),isMine=input.bundle.manifest.mapId===SIDE_MINE_ID,isCave=[SIDE_CAVE_ID,"cave_grotto_001"].includes(input.bundle.manifest.mapId)||isMine;
 const art=resources?{...await prepareBrzezinaArtwork(input.data,input.bundle.manifest.width,input.bundle.manifest.height,base,{...(isCave?{...caveAgesOptions(options),mine:isMine}:[SIDE_CATACOMB_ID,HIDEOUT_ID].includes(input.bundle.manifest.mapId)?catacombAgesOptions(options):[HIDEOUT_APPROACH,MINE_APPROACH,SIDE_CAVE_APPROACH_ID].includes(input.bundle.manifest.mapId)?{...options,naturalWalls:true}:options),resourceCells:isCave?new Set([...resources.plan.cells,...caveDepositCells(input)]):resources.plan.cells}),seed,profileId:config.profileId,profileVersion:config.profileVersion}:await prepareAgesArtwork(input.bundle.manifest,input.data,base,config,seed);
 return {input,resources,art,seed};
}
function selectAgesVisual(v){agesInput=v.input;agesArt=v.art;sideResources=v.resources;agesSeed=v.seed;agesFXTime=0;agesWaterVisible=false;}
async function startSideRoutePreview(resume,id=SIDE_ROUTE_ID){
 const regional=valleyRoutes.get(id),hideRoute=id===HIDE_ROUTE_ID,mineRoute=id===MINE_ROUTE_ID,caveRoute=mineRoute||id===CAVE_ROUTE_ID,maps=regional?regional.maps:hideRoute?HIDE_ROUTE_MAPS:mineRoute?MINE_ROUTE_MAPS:caveRoute?CAVE_ROUTE_MAPS:SIDE_ROUTE_MAPS,keys=agesKeys(id);
 const inputs=await Promise.all(maps.map(ensureAgesInput)),first=inputs[0];
 const links=regional?buildValleyLinks(id,inputs.map((input,i)=>input.bundle.scenes.get(maps[i])),await fetch(mapsBase+"atlas-region-v1.json").then(r=>r.json())):(hideRoute||caveRoute?buildCaveRouteLinks:buildWesternRouteLinks)(...inputs.map((input,i)=>input.bundle.scenes.get(maps[i])));
 for(const input of inputs){
  const map=input.bundle.manifest.mapId;
  if(!sideRouteVisuals.has(map)){
   const visual=await prepareAgesVisual(input,input.config,input.config.seed);
   if(visual.art.status!=="ready")throw Error("AGES: niekompletna grafika szlaku DEV.");
   sideRouteVisuals.set(map,visual);
  }
 }
 let raw=resume?localStorage.getItem(keys.save):null;
 if(!raw){const payload=freshPayload(),spawn=first.bundle.spawn;Object.assign(payload.state.player,spawn,{z:elevationAt(spawn.map,spawn.x,spawn.y,spawn.floor)});payload.state.camera={x:spawn.x+.5,y:spawn.y+.5,zoom:1};payload.state.worldMode=false;payload.state.paused=false;
  if(regional)addItems(payload.state.inventory,[{itemId:"sword"},{itemId:"bandage",quantity:3},...(id==="nyra_route_dev"?[{itemId:"fishing-rod"},{itemId:"grain",quantity:12}]:[{itemId:"pickaxe"}])],{owner:"gracz",origin:"dev.valley-route",legal:"legal"});
  if(mineRoute||hideRoute)addItems(payload.state.inventory,[{itemId:"sword",quantity:1},{itemId:"bandage",quantity:2}],{owner:"gracz",origin:hideRoute?"dev.hideout-kit":"dev.mine-kit",legal:"legal"});
  if(caveRoute)addItems(payload.state.inventory,[{itemId:"pickaxe",quantity:1}],{owner:"gracz",origin:"dev.cave-route-kit",legal:"legal"});
  raw=JSON.stringify(payload);}
 const data=loadGame(raw);
 if(!data||!maps.includes(data.player.map)||data.player.floor!==0||data.worldMode||blocked(data.player.map,0,data.player.x,data.player.y))throw Error("Niezgodny zapis szlaku DEV. Oryginał zachowany.");
 sideRouteLinks=links;selectAgesVisual(sideRouteVisuals.get(data.player.map));agesSessionId=id;
 $("agesMap").value=id;$("agesBiome").value=caveRoute?"alpine":"forest-deciduous";$("agesBiome").disabled=true;
 activeCampaignId=null;activeAgesSession=true;ensureFauna(data,mfsScene(data.player.map));applyCampaign(data);
 $("activeCampaign").textContent=regional?regional.name+" · DEV":hideRoute?"Trakt ↔ Kryjówka · DEV":mineRoute?"Przedpole ↔ Kopalnia · DEV":caveRoute?"Przedpole ↔ Jaskinia Źródeł · DEV":"Las Zachodni ↔ Stara Strażnica ↔ Katakumby · DEV";$("saveStatus").textContent="Wspólny zapis szlaku DEV";notify(regional?"Atlas wskazuje wyjścia. Na miejscu użyj E lub Zbadaj.":hideRoute||caveRoute?"Szlak DEV · E / Zbadaj przy wejściu":"Szlak DEV · bramy i E / Zbadaj przy wyjściu");
}
async function startAgesPreview(same=false,resume=false,mapId=$("agesMap").value){
 if(valleyRoutes.has(mapId))return startSideRoutePreview(resume,mapId);
 if(mapId===HIDEOUT_APPROACH||mapId===HIDE_ROUTE_ID)return startSideRoutePreview(resume,HIDE_ROUTE_ID);
 if(mapId===MINE_APPROACH||mapId===MINE_ROUTE_ID)return startSideRoutePreview(resume,MINE_ROUTE_ID);
 if([SIDE_ROUTE_ID,CAVE_ROUTE_ID,SIDE_CAVE_APPROACH_ID].includes(mapId))return startSideRoutePreview(resume,mapId===SIDE_CAVE_APPROACH_ID?CAVE_ROUTE_ID:mapId);
 const input=await ensureAgesInput(mapId);
 const keys=agesKeys(mapId),stored=localStorage.getItem(keys.seed),previous=stored!==null?Number(stored):null;
 const valid=Number.isInteger(previous)&&previous>=0&&previous<=0xffffffff;
 let savedVisual=null;if(resume)try{savedVisual=JSON.parse(localStorage.getItem(keys.profile)||"null");}catch{}
 const allowed=id=>isBiomeId(id)||id==="regional"&&!!input.config.regional;
 const selected=$("agesBiome").value,profileId=resume?(allowed(savedVisual?.profileId)?savedVisual.profileId:input.config.profileId):(allowed(selected)?selected:input.config.profileId);
 const seed=isSidePilot(mapId)?input.config.seed:resume&&Number.isInteger(savedVisual?.seed)&&savedVisual.seed>=0&&savedVisual.seed<=0xffffffff?savedVisual.seed:same?(valid?previous:input.config.seed):newAgesSeed(valid?previous:null);
 const config={...input.config,profileId:isSidePilot(mapId)?input.config.profileId:profileId};$("agesBiome").value=config.profileId;
 const visual=await prepareAgesVisual(input,config,seed);
 if(isUndergroundSide(mapId)&&visual.art.status!=="ready")throw Error("AGES: niekompletna grafika podziemia.");
 let raw=resume?localStorage.getItem(keys.save):null;
 if(!raw){const payload=freshPayload(),spawn=input.bundle.spawn;
  Object.assign(payload.state.player,spawn,{z:elevationAt(spawn.map,spawn.x,spawn.y,spawn.floor)});
  payload.state.camera={x:spawn.x+.5,y:spawn.y+.5,zoom:1};payload.state.worldMode=false;payload.state.paused=false;
  if([SIDE_CATACOMB_ID,HIDEOUT_ID].includes(mapId))addItems(payload.state.inventory,[{itemId:"sword",quantity:1},{itemId:"bandage",quantity:2}],{owner:"gracz",origin:mapId===HIDEOUT_ID?"dev.hideout-kit":"dev.catacomb-kit",legal:"legal"});
  if(mapId===SIDE_MINE_ID)addItems(payload.state.inventory,[{itemId:"pickaxe",quantity:1},{itemId:"sword",quantity:1},{itemId:"bandage",quantity:2}],{owner:"gracz",origin:"dev.mine-kit",legal:"legal"});
  if(Object.hasOwn(VALLEY_PROFILES,mapId))addItems(payload.state.inventory,[{itemId:"sword",quantity:1},{itemId:"bandage",quantity:2}],{owner:"gracz",origin:"dev.valley-kit",legal:"legal"});
  if([SIDE_CAVE_ID,"cave_grotto_001"].includes(mapId))addItems(payload.state.inventory,[{itemId:"pickaxe",quantity:1}],{owner:"gracz",origin:"dev.cave-kit",legal:"legal"});
  if(fishingPilot(mapId)){addItems(payload.state.inventory,[{itemId:"fishing-rod",quantity:1},{itemId:"grain",quantity:12}],{owner:"gracz",origin:"dev.fishing-kit",legal:"legal"});}
  raw=JSON.stringify(payload);
 }
 const data=loadGame(raw);if(!data||!(data.player.map===mapId||data.player.map.startsWith(mapId+"."))||isUndergroundSide(mapId)&&(data.worldMode||data.player.floor!==0||data.player.map!==mapId||blocked(mapId,0,data.player.x,data.player.y)))throw Error("Zapis Test AGES niezgodny. Oryginał zachowany.");
 selectAgesVisual(visual);agesSessionId=mapId;localStorage.setItem(keys.seed,String(seed));$("agesMap").value=mapId;activeCampaignId=null;activeAgesSession=true;ensureFauna(data,mfsScene(data.player.map));applyCampaign(data);
 $("activeCampaign").textContent=input.bundle.manifest.name+" · DEV";$("saveStatus").textContent="Osobny zapis AGES";notify(input.bundle.manifest.name+" · seed "+seed);
}
$("agesMap").addEventListener("change",()=>{const wild=$("agesMap").value===AGES_WILD_ID;$("agesRegionalOption").disabled=!wild;$("agesRegionalOption").hidden=!wild;$("agesBiome").value=wild?"regional":VALLEY_PROFILES[$("agesMap").value]??([MINE_ROUTE_ID,MINE_APPROACH,SIDE_CAVE_ID,CAVE_ROUTE_ID,SIDE_CAVE_APPROACH_ID,SIDE_CATACOMB_ID,SIDE_MINE_ID,HIDEOUT_ID].includes($("agesMap").value)?"alpine":[HIDE_ROUTE_ID,SIDE_FOREST_ID,SIDE_WATCHTOWER_ID,SIDE_ROUTE_ID].includes($("agesMap").value)?"forest-deciduous":$("agesMap").value===SIDE_RIVER_ID?"wetland":"rural-temperate");$("agesBiome").disabled=isSidePilot($("agesMap").value)||[...valleyRoutes.keys(),SIDE_ROUTE_ID,CAVE_ROUTE_ID,MINE_ROUTE_ID,HIDE_ROUTE_ID].includes($("agesMap").value);});
for(const [id,same] of [["agesNewSeedBtn",false],["agesSameSeedBtn",true]])$(id).addEventListener("click",()=>{
 if(activeCampaignId!==null||combatActive(state)){notify("Test AGES jest dostępny poza walką w DEV.");return;}
 if(activeAgesSession)$("agesMap").value=currentAgesId();
 if(returnToMenu("Dev"))mainMenuUI.ages(same);
});
async function startBrzezinaPreview(){
 const bundle=await ensureBrzezinaDev();await startDev();
 if(isBrzezinaDevMap(state.player.map)&&!strategic.active()){state.worldMode=false;draw();return;}
 state.camera.zoom=1;state.paused=false;state.plotMode=false;state.selectedPlot=null;refreshPlotPanel();
 travelMfs(bundle.spawn,"Brzezina r7 — "+(brzezinaRenderer==="ages"?"AGES":"klasyczny")+" · DEV");
}
$("villageDevBookEstate").onclick=()=>showProperty();
function showProperty(){
 if(!estates||state.player.map!=="brzezina_001"&&!estates.indoors()||menuActive()||strategic.active()||activeNpc)return;
 if(state.paused||combatActive(state)||state.brzezina?.fight){notify("Wznów grę i zakończ walkę.");return;}
 path=[];drag=null;controls.stop();pressedMoveKeys.clear();keyboardQueued=keyboardDirection=null;
 openEstate(estates,state,()=>saveCurrent(true),()=>{syncPlayerGear(true);draw();},f=>{
  if(state.player.x===f.x&&state.player.y===f.y)return "Jesteś już przy wjeździe.";
  const result=planLocalRoute({...state.player,x:f.x,y:f.y});
  if(!result.path?.length||result.path.at(-1).x!==f.x||result.path.at(-1).y!==f.y)return result.reason||"Brak drogi do wjazdu.";
  path=result.path;return true;
 });
}
$("brzezinaPreviewBtn").addEventListener("click",()=>{
 if(activeCampaignId!==null){notify("Brzezina jest dostępna w osobnym środowisku DEV.");return;}
 if(combatActive(state)){notify("Zakończ walkę przed zmianą mapy.");return;}
 if(returnToMenu("Dev"))mainMenuUI.brzezina();
});
$("prologuePreviewBtn").addEventListener("click",()=>{
 if(!prologueBundle){$("prologuePreviewStatus").textContent=prologueError();notify(prologueError());return;}
 if(activeCampaignId){if(returnToMenu())mainMenuUI.preview();return;}
 try{enterProloguePreview();}catch(e){$("prologuePreviewStatus").textContent=e.message;notify(e.message);}
});
function grantDevWeapons(ids){
 if(activeCampaignId!==null||combatActive(state)){notify("Zestaw dostępny wyłącznie w DEV poza walką.");return;}
 const items=ids.filter(itemId=>!state.inventory.some(row=>row.itemId===itemId)).map(itemId=>({itemId,quantity:1,origin:"dev.weapon-test"}));
 if(items.length)addItems(state.inventory,items);
 notify(items.length?"Dodano uzbrojenie testowe do DEV.":"Uzbrojenie testowe już jest w ekwipunku.");draw();hud();
}
$("devBluntKitBtn").addEventListener("click",()=>grantDevWeapons(["mace","warhammer"]));
$("devBladeKitBtn").addEventListener("click",()=>grantDevWeapons(["dagger","axe","greataxe"]));
$("devPolearmKitBtn").addEventListener("click",()=>grantDevWeapons(["spear","halberd"]));
const devHostileProfiles=()=>[$("devHostileStyleA").value,$("devHostileStyleB").value];
$("devMixedFightBtn").addEventListener("click",()=>{if(activeCampaignId!==null||document.body.dataset.interface!=="dev")return;const ok=spawnDevGroup(state,mfsScene(state.player.map),"mixed",devHostileProfiles());notify(ok?"Dodano wojownika i kusznika.":"Test wymaga wolnego miejsca poza walką; ponowienie po resecie DEV.");if(ok){characterRedraw=true;draw();hud();}});
$("devRangedFightBtn").addEventListener("click",()=>{if(activeCampaignId!==null||document.body.dataset.interface!=="dev")return;const ok=spawnDevGroup(state,mfsScene(state.player.map),"ranged",devHostileProfiles());notify(ok?"Dodano łucznika i kusznika.":"Test wymaga wolnego miejsca poza walką; ponowienie po resecie DEV.");if(ok){characterRedraw=true;draw();hud();}});
$("devGroupFightBtn").addEventListener("click",()=>{if(activeCampaignId!==null||document.body.dataset.interface!=="dev")return;const ok=spawnDevGroup(state,mfsScene(state.player.map),"melee",devHostileProfiles());notify(ok?"Dodano dwóch orków testowych. Zamknij panel, aby rozpocząć starcie.":"Test wymaga wolnego miejsca w przesmyku poza walką; ponowienie po resecie DEV.");if(ok){characterRedraw=true;draw();hud();}});
$("devCityAlarm").addEventListener("click",()=>{
 const p=state.player,minute=gameMinute(state.clock);
 if(activeCampaignId!==null||p.map!=="city_001"||p.floor!==0||minute===null||combatActive(state)||!cityBundle){
  notify("Alarm wymaga ulicy Miasta 1 w DEV.");return;
 }
 syncCityNeeds();
 cityDrill=cityIncident()?null:{map:p.map,floor:0,x:p.x,y:p.y,until:minute+10};
 notify(cityDrill?"Alarm na 10 minut gry w miejscu gracza.":"Alarm odwołany. Mieszkańcy stopniowo wrócą do zajęć.");
});
$("devRangedKitBtn").addEventListener("click",()=>{if(activeCampaignId!==null||combatActive(state))return;grantDevWeapons(["longbow","crossbow"]);const ammo=["arrow","bolt"].filter(itemId=>!state.inventory.some(r=>r.itemId===itemId&&r.condition>0)).map(itemId=>({itemId,quantity:20,origin:"dev.weapon-test"}));if(ammo.length)addItems(state.inventory,ammo);hud();});
$("prologueResetBtn").addEventListener("click",()=>{
 if(!prologueBundle||!confirm("Usunąć cały zapis DEV i rozpocząć Skalisty Przesmyk od początku? Kampanie pozostaną bez zmian."))return;
 if(!returnToMenu())return;mainMenuUI.resetPreview();
});
 $("mfsReturnBtn").addEventListener("click",()=>travelMfs(START,"Koronogród"));
$("fastTravelTavern").addEventListener("click",()=>{if(activeCampaignId&&(isSidePilot(state.player.map)||state.player.map==="prologue_001"||isBrzezinaDevMap(state.player.map)||isOldMillMap(state.player.map))){notify("Użyj osobnego środowiska DEV.");return;}
 if(cityBundle?.tavern){travelMfs(cityBundle.tavern,"Karczma — Koronogród");return;}
 Object.assign(state.player,{map:TAVERN_MAP,floor:0,x:16,y:25,z:0});
 path=[];state.camera.x=16.5;state.camera.y=25.5;state.camera.zoom=clampZoom(state.camera.zoom);
 if(!$("worldMapOverlay").hidden)strategic.close();
 interfaceUI.closeOnOverlay();snapVisual();draw();notify("Szybka podróż: Karczma 01");
});
const visitPoints={keep:{x:24,y:21},house:{x:34,y:12},inn:{x:38,y:23},warehouse:{x:10,y:31}};
document.querySelectorAll("[data-visit]").forEach(button=>button.addEventListener("click",()=>{
 if(activeCampaignId&&(isSidePilot(state.player.map)||state.player.map==="prologue_001"||isBrzezinaDevMap(state.player.map)||isOldMillMap(state.player.map))){notify("Użyj osobnego środowiska DEV.");return;}
 const point=visitPoints[button.dataset.visit];if(!point)return;
 Object.assign(state.player,{map:"overworld",floor:0,...point});path=[];snapVisual();draw();
 interfaceUI.closeOnOverlay();notify("Podejdź do żółtych drzwi, aby wejść.");
}));
// Navigation never opens a conversation: only an explicit click on an
// adjacent NPC, E or the interaction button can start the dialogue.
function approachResident(a){
 if(menuActive(true)||strategic.active()||!npcWorld.actors(state).includes(a))return;
 if(npcWorld.adjacent(state).includes(a)){closeObjectPanel();path=[];notify("Jesteś obok "+a.name+". Kliknij postać lub użyj interakcji (E).");draw();return;}
 if(state.paused){notify("Wznów grę, aby podejść do rozmówcy.");return;}
 if(a.map!==state.player.map){
  const gate=isBrzezinaDevMap(a.map)&&villageRuntime?threshold(villageRuntime,state.player.map,a.map):null;
  const steps=gate?planLocalRoute(gate).path:[];
  if(!steps?.length){notify("Podejdź do właściwego wejścia i otwórz drzwi.");return;}
  closeObjectPanel();path=steps;notify("Po przejściu wybierz "+a.name+" ponownie.");draw();return;
 }
 const routes=[[1,0],[0,1],[-1,0],[0,-1]].map(([dx,dy])=>planLocalRoute({x:a.x+dx,y:a.y+dy}).path).filter(r=>r?.length&&Math.abs(r.at(-1).x-a.x)+Math.abs(r.at(-1).y-a.y)===1);
 if(!routes.length){notify("Nie ma teraz wolnej drogi do rozmówcy.");return;}
 closeObjectPanel();path=routes.sort((a,b)=>a.length-b.length)[0];draw();
}
function openResident(a){
 if(menuActive(true)||strategic.active()||!npcWorld.actors(state).includes(a))return;
 if(npcWorld.adjacent(state).includes(a))return showNPCDialogue(a,"hello");
 approachResident(a);
}
function cityVisitors(bundle,residents){
 const external=[...Object.values(state.encounter?.actors||{}).filter(a=>!a.escaped&&!a.departed),...storyVillageActors()],visitors=visibleCityVisitors(bundle,cityBackground,[...residents,...external],state.player);
 for(const visitor of visitors){
  const others=[state.player,...external];
  if(settleVisitor(bundle,villageRuntime,state.brzezina?.market,visitor,cityBackground,state.clock,state.doors,others))continue;
  if(considerMigration(bundle,villageRuntime,state.brzezina?.market,visitor,state.clock,state.doors,others,cityBackground))
   negotiateMigration(bundle,villageRuntime,state.brzezina?.market,visitor,cityBackground,residents,state.clock,state.doors,others);
 }
 return [...visitors.filter(n=>!n.settlement),...villageMigrants(bundle,villageRuntime,cityBackground,[state.player,...external])];
}
function villageActors(){
 if(!brzezinaBundle)return [];
 if(!villageRuntime){
  state.brzezina=villageState(state.brzezina);
  villageRuntime=populate(brzezinaBundle,state.brzezina,state.player,state.clock);
 }
 syncInnAdventurerPresence(state);const guestReady=placeReturningInnGuest(villageRuntime,state,brzezinaBundle);return villageRuntime.actors.filter(a=>(a.id!==INN_ADVENTURER||guestReady)&&present(a,state.brzezina)&&!state.encounter?.actors?.[VILLAGE_HOSTILES[a.id]]);
}
function villageDistanceFrom(p,a){return Math.abs(p.x-a.x)+Math.abs(p.y-a.y);}
function villageDistance(a){return a.map===state.player.map?villageDistanceFrom(state.player,a):Infinity;}
function villagePanel(){
 if(activeNpc||!isBrzezinaDevMap(state.player.map)||strategic?.active()||menuActive(true)||($("objectPanel")&&!$("objectPanel").dataset.villager))return;
 const actors=npcWorld.actors(state),q=state.brzezina,problem=npcWorld.error(state.player.map);
 if(problem||!q||!villageRuntime){notify("Nie udało się uruchomić mieszkańców"+(problem?" · "+problem.message:"."));return;}
 closeObjectPanel();path=[];drag=null;keyboardDirection=null;keyboardQueued=null;pressedMoveKeys.clear();clearInterval(keyboardTimer);controls.stop();interfaceUI.closeOnOverlay();
 const panel=document.createElement("div");panel.id="objectPanel";panel.dataset.villager="board";
 const title="Brzezina · mieszkańcy i zadania";
 panel.setAttribute("role","dialog");panel.setAttribute("aria-label",title);$("gameShell").append(panel);
 const make=(tag,label)=>{const el=document.createElement(tag);el.textContent=label;return el;};
 const button=(label,fn)=>{const b=make("button",label);b.type="button";b.onclick=()=>{if(panel.isConnected&&$("objectPanel")===panel&&isBrzezinaDevMap(state.player.map)&&!menuActive(true)&&!strategic?.active())fn();};return b;};
 const head=make("div","");head.className="object-heading";head.append(make("h3",title),button("Zamknij ×",closeObjectPanel));panel.append(head);
 for(const [name,goal] of tasks(villageRuntime,q))panel.append(make("h4",name),make("p",goal));
 marketPanel(panel,make,button,state,villageRuntime,null);
 panel.append(make("h4","Droga do mieszkańców"));
 const outside=actors.filter(n=>n.map===village).length;
 panel.append(make("p",outside+" na zewnątrz · "+(actors.length-outside)+" we wnętrzach"+(outside?"":". Ulice są obecnie puste.")));
 for(const n of [...actors].sort((a,b)=>Number(b.map===state.player.map)-Number(a.map===state.player.map)||villageDistance(a)-villageDistance(b)))panel.append(button(n.name+" · "+n.role+" · "+whereabouts(villageRuntime,n),()=>approachResident(n)));
 panel.append(make("p","Wybierz mieszkańca, aby wyznaczyć drogę. Rozmowę rozpoczniesz kliknięciem postaci lub interakcją (E), gdy staniesz obok."));
}
$("villageDevBook").onclick=()=>villagePanel();
function closeObjectPanel(){closeCraftWindow();$("objectPanel")?.remove();characterRedraw=true;}
function showCompanionInventory(id=$("partyDock").dataset.member){if(!manageableCompanion(state,id)){notify("Podejdź do towarzysza poza walką.");return;}setPartyExpanded(false);inventoryUI?.open("companion",id);}
// Preserve existing E priority while allowing a player to switch among nearby targets.
function canSpeakTo(n){
 const p=state.player;
 if(n.map!==p.map||(n.floor??0)!==p.floor)return false;
 const dx=n.x-p.x,dy=n.y-p.y,d=Math.abs(dx)+Math.abs(dy);
 if(d!==2)return d<2;
 const clear=(x,y)=>{
  const door=doorAt(p.map,p.floor,x,y);
  return !blocked(p.map,p.floor,x,y)&&!transitionAt(p.map,p.floor,x,y)&&(!door||(state.doors[door.id]||door.initial)==="open");
 };
 return dx&&dy?clear(p.x,n.y)&&clear(n.x,p.y):clear(p.x+dx/2,p.y+dy/2);
}
function companionDialogue(id){
 if(id===INN_ADVENTURER){const a=storyVillageActors().find(n=>n.id===id&&state.encounter.members.includes(id)&&n.vitals?.hp>0&&canSpeakTo(n));return a?{...a,dialogue:{start:"hello",nodes:{hello:{text:"Jestem gotowy do drogi. Co potrzebujesz?",choices:[{id:"role",label:"Porozmawiajmy o twojej roli.",next:"role"},{id:"leave",label:"Do zobaczenia.",next:null}]},role:{text:"Wybierz moje zadania w panelu drużyny. Mogę wspierać cię w walce albo zostać z tyłu, jeśli taka jest potrzeba.",choices:[{id:"back",label:"Wróć.",next:"hello"}]}}}}:null;}
 if(id&&id!==(labActive()?KUBA:JASON))return null;
 if(labActive()){const a=storyVillageActors().find(n=>n.id===KUBA&&state.encounter.members.includes(n.id)&&canSpeakTo(n));return a?{...a,dialogue:{start:"hello",nodes:{hello:{text:"Jestem gotowy. Jakie masz rozkazy?",variants:[{when:[{type:"visits",min:2}],text:"Znowu się widzimy. Co robimy?"}],choices:[{id:"role",label:"Porozmawiajmy o twojej roli.",next:"role",remember:true},{id:"gear",label:"Co z wyposażeniem?",next:"gear",remember:true},{id:"leave",label:"Do zobaczenia.",next:null}]},role:{text:"Możesz zmieniać moje role i rozkazy w panelu drużyny. Sprawdź, jak reaguję na zmianę broni i taktyki.",choices:[{id:"back",label:"Wróć.",next:"hello"}]},gear:{text:"Otwórz mój ekwipunek w panelu drużyny. Mogę korzystać z uzbrojenia i zapasów, które mi przekażesz.",choices:[{id:"back",label:"Wróć.",next:"hello"}]}}}}:null;}if(activeCampaignId&&admittedBrzezina(state)&&(isBrzezinaDevMap(state.player.map)||state.player.map===OLD_MILL)){const a=storyVillageActors().find(n=>n.id===JASON&&state.encounter.members.includes(n.id)&&canSpeakTo(n));return a?{...a,dialogue:withJasonHistory(state.player.map===OLD_MILL?millJasonGraph(state):villageJasonGraph(state))}:null;}return nearbyDialogueActor(mfsScene(state.player.map),state.player,graphForActor,2,o=>o.id===JASON&&state.encounter?.members?.includes(JASON)?interactionActorMarker(state,o,true):null);}
function nearbyInteractionSelector(panel,selected){
 const p=state.player,near=nearbyObjects(p,state),targets=near.map(o=>({id:o.id,label:o.name,open:()=>showObjectPanel(o)}));
 for(const a of npcWorld.adjacent(state))targets.push({id:"village:"+a.id,label:"Rozmowa · "+a.name,open:()=>openResident(a)});
 for(const d of nearbyBrzezinaDoors(state))targets.push({id:"door:"+d.id,label:d.name,open:()=>showDoorPanel(d.id)});
 if(nearbyWorldItems(state,activeNature(),mapSize(p.map)).length)targets.push({id:"world-items",label:"Przedmioty i zasoby",open:showWorldItems});
 const fishing=fishingSpot(state);if(fishing)targets.push({id:"fishing:"+fishing.id,label:"Łowisko rzeczne",open:()=>showFishingPanel()});
 if(nearFreshWater(p))targets.push({id:"fresh-water",label:state.player.map==="prologue_001"?"Potok":"Rzeka",open:()=>showWaterPanel()});
 const authored=nearbyDialogueActor(mfsScene(p.map),p,graphForActor,2,o=>interactionActorMarker(state,o));

 if(authored)targets.push({id:"dialogue:"+authored.id,label:"Rozmowa: "+authored.name,open:()=>{closeObjectPanel();showNPCDialogue(authored,authored.dialogue.start);}});
 else {const npc=nearestNPC(npcs.concat(ambient.actors),p);if(npc)targets.push({id:"dialogue:"+npc.id,label:"Rozmowa: "+npc.name,open:()=>{closeObjectPanel();showNPCDialogue(npc);}});}
 if(targets.length<2)return;
 const select=document.createElement("select");select.id="nearbyInteractionTarget";select.setAttribute("aria-label","Pobliskie cele interakcji");
 for(const target of targets)select.append(new Option(target.label,target.id));
 select.value=selected;select.onchange=()=>targets.find(t=>t.id===select.value)?.open();panel.append(select);
}
function showWorldItems(){
 const near=nearbyWorldItems(state,activeNature(),mapSize(state.player.map));
 if(!near.length){closeObjectPanel();return;}
 let panel=$("objectPanel");if(!panel){cancelWorldInput();interfaceUI.closeOnOverlay();panel=document.createElement("div");panel.id="objectPanel";panel.setAttribute("role","dialog");$("gameShell").appendChild(panel);}
 const make=(tag,txt,cls)=>{const el=document.createElement(tag);if(txt!==undefined)el.textContent=txt;if(cls)el.className=cls;return el;};
 const button=(label,fn)=>{const el=make("button",label);el.type="button";el.onclick=fn;return el;};
 panel.replaceChildren();panel.setAttribute("aria-label","Przedmioty w otoczeniu");
 const head=make("div",undefined,"object-heading");head.append(make("h3","Przedmioty w otoczeniu"),button("Zamknij ×",closeObjectPanel));panel.append(head);nearbyInteractionSelector(panel,"world-items");
 for(const entry of near){const {pos,items,resource}=entry;const title=make("h4","Pole "+pos.x+", "+pos.y);panel.append(title);
  if(resource){const name=itemDefinition("nature."+resource.assetId).name;panel.append(button("Zbierz: "+name,()=>{const r=gatherResource(state,pos,activeNature());if(r.ok)startObjectMotion("gather",{geometry:pos});notify(r.message);draw();showWorldItems();}));}
  for(const row of items){const line=make("div",undefined,"object-transfer");const src=itemIcon(itemDefinition(row.itemId));if(src){const img=make("img",undefined,"object-item-icon");img.src=src;img.alt="";line.append(img);}line.append(make("span",inventoryItemName(row)+" ×"+row.quantity));const amount=make("input");amount.type="number";amount.min="1";amount.max=String(row.quantity);amount.value=String(row.quantity);amount.setAttribute("aria-label","Ilość: "+inventoryItemName(row));line.append(amount,button("Podnieś",()=>{const r=pickupItem(state,pos,row.uid,Number(amount.value));if(r.ok){startObjectMotion("pickup",{geometry:pos});enqueueTutorial("inventory");}notify(r.message);draw();showWorldItems();}));panel.append(line);}
 }
}
function talkRefugee(n){const inn=n.map==="brzezina_001.b001.f0";const reply=inn?"Wera dała nam schronienie. Dobrze wreszcie odpocząć w bezpiecznym miejscu.":"Wreszcie Brzezina! Po tym, co przeżyliśmy, dobrze zobaczyć domy. Idę do karczmy, żeby złapać oddech.";showNPCDialogue({...n,dialogue:{start:"arrival",nodes:{arrival:{text:reply,choices:[{id:"leave",label:"Trzymaj się.",next:null}]}}}},"arrival");}
function showFishingPanel(message=""){
 const spot=fishingSpot(state);if(!spot){closeObjectPanel();return;}
 let panel=$("objectPanel");if(!panel){cancelWorldInput();interfaceUI.closeOnOverlay();panel=document.createElement("div");panel.id="objectPanel";panel.setAttribute("role","dialog");$("gameShell").appendChild(panel);}
 const make=(tag,txt,cls)=>{const el=document.createElement(tag);if(txt!==undefined)el.textContent=txt;if(cls)el.className=cls;return el;};
 const button=(label,fn)=>{const el=make("button",label);el.type="button";el.onclick=fn;return el;};
 panel.replaceChildren();panel.setAttribute("aria-label","Łowisko rzeczne");
 const heading=make("div",undefined,"object-heading");heading.append(make("h3","Łowisko rzeczne"),button("Zamknij ×",closeObjectPanel));panel.append(heading);nearbyInteractionSelector(panel,"fishing:"+spot.id);
 panel.append(make("p","Ryby w odcinku rzeki: "+fishStock(state,spot.id)+"/3. Odnowa każdej ryby po 24 godz. gry. Wymagana wędka i 1 ziarno."));
 panel.append(make("p","Wyposaż wędkę, zamknij to okno i kliknij wodę albo naciśnij F / Użyj."));
 if(message)panel.append(make("p",message));
}
function showMagicPanel(message=""){
 const p=state.player,m=normalizeMagic(p.magic,p);if(!m||activeNpc||menuActive(true)||interiorLoading||strategic?.active()||state.paused)return;
 let panel=$("objectPanel");if(panel&&!panel.dataset.magic)return;
 if(!panel){cancelWorldInput();interfaceUI.closeOnOverlay();panel=document.createElement("div");panel.id="objectPanel";panel.dataset.magic="true";panel.setAttribute("role","dialog");$("gameShell").appendChild(panel);}
 const make=(tag,txt,cls)=>{const el=document.createElement(tag);if(txt!==undefined)el.textContent=txt;if(cls)el.className=cls;return el;};
 const button=(label,fn)=>{const el=make("button",label);el.type="button";el.onclick=fn;return el;};
 panel.replaceChildren();panel.setAttribute("aria-label","Księga magii");
 const heading=make("div",undefined,"object-heading");heading.append(make("h3","Księga magii"),button("Zamknij ×",closeObjectPanel));panel.append(heading,make("p","Mana: "+Math.ceil(m.mp)+" / "+Math.ceil(maxMana(p))));
 const cast=(id,target=null)=>{if($("objectPanel")!==panel||menuActive(true)||state.paused||activeNpc||performance.now()-lastSpellCast<600)return;
  const r=castSpell(state,id,mfsScene(state.player.map),target?.id);
  if(!r.ok){showMagicPanel(r.message);return;}
  lastSpellCast=performance.now();spellFX={...r,from:{x:p.x,y:p.y},map:p.map,floor:p.floor,at:lastSpellCast};closeObjectPanel();notify(r.message);draw();
 };
 if(!m.known.length)panel.append(make("p","Twój potencjał został przebudzony. Gogos w Koronogrodzie nauczy cię pierwszych zaklęć."));
 for(const id of m.known){const spec=SPELLS[id];panel.append(make("h4",spec.name+" · "+spec.cost+" MP"),make("p",spec.description));
  if(id==="heal"){const b=button("Rzuć na siebie",()=>cast(id));b.disabled=m.mp<spec.cost;panel.append(b);}
  else{const targets=spellTargets(state,mfsScene(p.map)).filter(a=>isObserved(localExploration(),a));if(!targets.length)panel.append(make("p","Brak widocznego wrogiego stworzenia w zasięgu."));
   for(const a of targets){const b=button("Rzuć na: "+(a.name||a.species),()=>cast(id,a));b.disabled=m.mp<spec.cost;panel.append(b);}}
 }
 if(message)panel.append(make("p",message));
}
function showWaterPanel(message="",wellId=null){
 const well=wellId===null?null:nearbyObjects(state.player,state).find(o=>o.id===wellId&&isBrzezinaWell(o));
 if(wellId===null?!nearFreshWater(state.player):!well){closeObjectPanel();return;}
 const access=well?wellAccess(state,wellId,{drinkOnly:true}):{ok:true,message:"Woda słodka."},fillAccess=well?wellAccess(state,wellId):access,name=well?.name||(state.player.map==="prologue_001"?"Potok":"Rzeka");
 let panel=$("objectPanel");if(!panel){cancelWorldInput();interfaceUI.closeOnOverlay();panel=document.createElement("div");panel.id="objectPanel";panel.setAttribute("role","dialog");$("gameShell").appendChild(panel);}
 const make=(tag,txt,cls)=>{const el=document.createElement(tag);if(txt!==undefined)el.textContent=txt;if(cls)el.className=cls;return el;};
 const button=(label,fn)=>{const el=make("button",label);el.type="button";el.onclick=fn;return el;};
 panel.replaceChildren();panel.setAttribute("aria-label",name);
 const heading=make("div",undefined,"object-heading");heading.append(make("h3",name),button("Zamknij ×",closeObjectPanel));panel.append(heading);nearbyInteractionSelector(panel,wellId||"fresh-water");
 panel.append(make("p",access.message));
 if(access.ok){
  panel.append(button(well?"Napij się ze studni":"Napij się z wody",()=>{const r=drinkAtStream(state,wellId);if(r.ok)startObjectMotion("drink",well||{});draw();showWaterPanel(r.message,wellId);}));
  const flasks=state.inventory.filter(r=>itemDefinition(r.itemId)?.waterCapacity);
  if(!fillAccess.ok)panel.append(make("p","Możesz się napić. Napełnianie bukłaka wymaga zgody gospodarza."));
  for(const row of fillAccess.ok?flasks:[])panel.append(button("Napełnij bukłak ("+(row.waterPortions||0)+"/"+itemDefinition(row.itemId).waterCapacity+")",()=>{const r=fillFlask(state,row.uid,wellId);if(r.ok)startObjectMotion("fill",well||{});draw();showWaterPanel(r.message,wellId);}));
  if(well&&!flasks.length)panel.append(make("p","Nie masz bukłaka do napełnienia."));
 }
 if(message)panel.append(make("p",message));
}
function showDoorPanel(id,message=""){
 const d=nearbyBrzezinaDoors(state).find(o=>o.id===id);if(!d){closeObjectPanel();return;}
 let panel=$("objectPanel");if(!panel){cancelWorldInput();interfaceUI.closeOnOverlay();panel=document.createElement("div");panel.id="objectPanel";panel.setAttribute("role","dialog");$("gameShell").appendChild(panel);}
 const make=(tag,txt,cls)=>{const el=document.createElement(tag);if(txt!==undefined)el.textContent=txt;if(cls)el.className=cls;return el;};
 const button=(label,fn)=>{const el=make("button",label);el.type="button";el.onclick=fn;return el;};
 panel.replaceChildren();panel.setAttribute("aria-label",d.name);
 const heading=make("div",undefined,"object-heading");heading.append(make("h3",d.name),button("Zamknij ×",closeObjectPanel));panel.append(heading);nearbyInteractionSelector(panel,"door:"+id);
 const p=state.player,lockedForVisitor=[[0,0],[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>doorAt(p.map,p.floor,p.x+dx,p.y+dy)?.id===id&&nightEntry(p.x+dx,p.y+dy));
 panel.append(make("p",lockedForVisitor?"Zamknięte na noc — dostęp tylko mieszkańców (22:00–06:00).":"Stan: "+{open:"otwarte",closed:"zamknięte",locked:"zamknięte na klucz"}[d.status]));
 if(lockedForVisitor)return;
 const actions=make("div",undefined,"object-actions");
 for(const a of brzezinaDoorActions(state,id))actions.append(button(a.label,()=>{const result=useBrzezinaDoor(state,id,a.id,[...ambient.actors,...villageActors()]);if(result.ok)startObjectMotion("door",d);path=[];draw();showDoorPanel(id,result.message);}));
 if(!actions.children.length)panel.append(make("p",d.status==="locked"?"Brak uprawnienia do zamka.":"Nie można teraz obsłużyć drzwi."));
 panel.append(actions);if(message)panel.append(make("p",message));
}
function showCityNpcInspection(n){
 if(!n?.visualProfile||state.player.map!==n.map)return;
 if(syncCityNeeds()){notify("Mieszkańcy kończą rozliczanie czasu. Spróbuj za chwilę.");return;}
 if(state.player.map!==n.map)return;
 path=[];drag=null;keyboardDirection=null;keyboardQueued=null;pressedMoveKeys.clear();clearInterval(keyboardTimer);controls.stop();interfaceUI.closeOnOverlay();
 let panel=$("objectPanel");if(!panel){panel=document.createElement("div");panel.id="objectPanel";panel.setAttribute("role","dialog");$("gameShell").appendChild(panel);}
 const make=(tag,txt,cls)=>{const el=document.createElement(tag);if(txt!==undefined)el.textContent=txt;if(cls)el.className=cls;return el;};
 panel.replaceChildren();delete panel.dataset.speaker;panel.setAttribute("aria-label",n.name);panel.dataset.npcId=n.id;
 const head=make("div",undefined,"object-heading"),close=make("button","Zamknij ×");close.type="button";close.onclick=closeObjectPanel;head.append(make("h3",n.name),close);panel.append(head);
 const portrait=make("canvas");portrait.id="cityNpcPortrait";portrait.width=112;portrait.height=112;portrait.style.cssText="display:block;width:112px;height:112px;max-width:100%;margin:12px auto;image-rendering:pixelated;border-radius:8px;background:#19232c;";portrait.setAttribute("role","img");portrait.setAttribute("aria-label","Portret: "+n.name);portrait.dataset.appearanceId=n.appearanceId;portrait.dataset.ready="loading";
 const status=make("p","Ładowanie portretu…");const dailyPlan=make("p");dailyPlan.id="cityNpcDayPlan";const professionLabel=make("p",n.profession||n.role);professionLabel.id="cityNpcProfession";panel.append(portrait,status,professionLabel,dailyPlan);
 const social=make("p");social.id="cityNpcSocial";social.style.whiteSpace="pre-line";panel.append(social);
 syncCityNeeds();const block=make("section");block.id="cityNpcNeeds";block.append(make("h4","Potrzeby postaci"));
 const stats=make("div");stats.style.cssText="display:grid;grid-template-columns:1fr auto;gap:4px 12px;font-size:.9rem;";for(const row of cityNpcNeedsView(n).rows){const value=make("span");value.dataset.need=row.key;value.style.textAlign="right";stats.append(make("span",row.label),value);}block.append(stats);
 const priority=make("p");priority.dataset.npcPriority="";priority.style.fontWeight="bold";block.append(priority);
 const actions=make("div");actions.style.cssText="display:flex;flex-wrap:wrap;gap:6px;";block.append(actions);panel.append(block);
 const greet=make("button","Przedstaw się"),reply=make("p");
 greet.id="cityNpcGreet";greet.type="button";reply.id="cityNpcReply";reply.hidden=true;reply.setAttribute("aria-live","polite");
 const topics=make("div");topics.style.cssText="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px";
 const hint=make("p");hint.id="cityNpcHint";block.append(greet,hint,topics,reply);
 const respond=text=>{reply.textContent=n.name+" — "+text;reply.hidden=false;};
 function converse(topic){
  syncCityNeeds();
  if(!greet.isConnected||!cityBackground.includes(n)||strategic?.active()||combatActive(state))return;
  const result=topic?askResident(state,n,cityBackground,topic):greetResident(state,n);
  if(result.ok){
   const minute=gameMinute(state.clock);
   if(!n.listenUntil||minute>=n.listenUntil)n.listenUntil=minute+5;
   panel.dataset.speaker=n.id;
   const debug=result.hearsay&&document.body.dataset.interface!=="player"?" [wiarygodność "+result.confidence+"/100, przekazania: "+result.hops+"]":"";
   respond(result.message+debug);
  }else notify(result.message);
  refreshCityNpcNeeds();
 }
 greet.onclick=()=>{if(canGreet(state,n)){closeObjectPanel();showNPCDialogue(n,"hello");}else converse(null);};
 for(const [key,label] of Object.entries(QUESTIONS)){
  const button=make("button",label);button.type="button";button.dataset.cityTopic=key;
  button.onclick=()=>{if(canGreet(state,n)){closeObjectPanel();showNPCDialogue(n,key);}else converse(key);};topics.append(button);
 }
 const pledge=make("button","");pledge.id="cityPledge";pledge.type="button";pledge.hidden=true;
 pledge.onclick=()=>{
  const choice=pledge.dataset.bag;
  syncCityNeeds();
  if(!pledge.isConnected||!cityBackground.includes(n)||strategic?.active()||combatActive(state)||!canGreet(state,n))return;
  const reply=promise(n,gameMinute(state.clock),choice);
  if(reply){respond(reply);updateCityPromises();}
  refreshCityNpcNeeds();
 };
 topics.append(pledge);
 actions.id="cityNpcSupplyList";
 actions.refreshSupplies=supplies=>{
  actions.replaceChildren();actions.dataset.options=JSON.stringify(supplies);
  for(const supply of supplies){
   const button=make("button",supply.label);button.type="button";button.dataset.npcSupply=supply.uid;
   button.onclick=()=>{
    syncCityNeeds();
    if(!button.isConnected||!cityBackground.includes(n)||strategic?.active()||combatActive(state))return;
    const result=supply.bag?giveProvision(state,n,supply):offerSupply(state,n,supply.uid);notify(result.message);
    if(result.ok){if(result.reply)respond(result.reply);syncPlayerGear();}
    hud();
   };
   actions.append(button);
  }
 };
 const details=make("details"),relations=make("p");
 relations.id="cityNpcRelations";relations.style.whiteSpace="pre-line";
 const memory=make("p");memory.id="cityPlayerMemory";memory.style.whiteSpace="pre-line";
 details.append(make("summary","Osobowość i znajomości"),memory,relations);
 details.ontoggle=()=>{if(details.open)refreshCityNpcNeeds();};panel.append(details);
 if(n.map==="city_001"){
  const crime=make("details"),take=make("button","Zabierz 1 chleb");
  take.type="button";take.id="cityRobBread";
  crime.append(make("summary","Wrogie działanie · kradzież"),make("p","Ofiara cię rozpozna. Świadkowie mogą ostrzec znajomych."),take);
  panel.append(crime);
  take.onclick=()=>{
   if(!take.isConnected||!cityBackground.includes(n)||strategic?.active()||combatActive(state))return;
   syncCityNeeds();
   const result=robBread(state,cityBackground,n,marketGraph.scene);
   crime.open=false;notify(result.message);
   if(result.ok){syncPlayerGear();closeObjectPanel();draw();}
   hud();
  };
 }
 refreshCityNpcNeeds();
 const valid=()=>panel.isConnected&&panel.dataset.npcId===n.id&&portrait.isConnected;
 characterArt.drawPortrait(portrait,appearance(n),valid).then(ok=>{if(valid()){portrait.dataset.ready=String(ok);status.hidden=ok;status.textContent="Portret niedostępny.";}}).catch(()=>{if(valid()){portrait.dataset.ready="false";status.textContent="Portret niedostępny.";}});
 draw();
}
function showObjectPanel(object,message=""){
 if(combatActive(state)||activeNpc||state.paused||interiorLoading)return;
 const fresh=nearbyObjects(state.player,state).find(o=>o.id===object.id);if(!fresh){closeObjectPanel();if(message)notify(message);return;}object=fresh;
 if(isNoticeBoard(object.id)){if(!boardNear(state))return;closeObjectPanel();cancelWorldInput();interfaceUI.closeOnOverlay();openNoticeBoard({location:boardName(state.player.map),getNotices:()=>{syncDynamicContracts(state,{create:true});return boardNotices(state);},take:id=>{const r=takeNotice(state,id,()=>refreshQuests(false));if(r.ok){updateJournalHud();saveCurrent(true);refreshMinimap(true);}return r;},onClose:()=>{characterRedraw=true;}});return;}
 if(!message&&isContainer(object)&&(object.kind==="chest"||object.type==="chest")&&!state.objects[object.id]?.opened){const opened=useObjectResult(state,object,"open");message=opened.message;if(opened.ok){startObjectMotion("open",object);refreshQuests();}}
 const market=localStation(marketGraph,state.player,object.id);if(market&&!state.cityTask){showMarketStation(market);return;}
 if(isBrzezinaWell(object)){showWaterPanel(message,object.id);return;}
 enqueueTutorial("interaction");
 let panel=$("objectPanel");
 if(!panel){cancelWorldInput();interfaceUI.closeOnOverlay();panel=document.createElement("div");panel.id="objectPanel";panel.setAttribute("role","dialog");$("gameShell").appendChild(panel);}
 const make=(tag,txt,cls)=>{const el=document.createElement(tag);if(txt!==undefined)el.textContent=txt;if(cls)el.className=cls;return el;};
 const button=(label,fn)=>{const el=make("button",label);el.type="button";el.onclick=()=>{if(el.isConnected&&panel===$("objectPanel")&&!combatActive(state)&&!activeNpc)fn();};return el;};
 panel.replaceChildren();delete panel.dataset.container;panel.removeAttribute("aria-modal");panel.setAttribute("aria-label",object.name);
 const heading=make("div",undefined,"object-heading");heading.append(make("h3",object.name),button("Zamknij ×",closeObjectPanel));panel.append(heading);
 nearbyInteractionSelector(panel,object.id);
 const seats=seatOptions(mfsScene(state.player.map),object);if(seats.length&&!activeSeat(state)){const access=stationAccess(state,object,["sit","rest"]);if(access.status==="occupied"||access.status==="reserved")panel.append(make("p",access.message,"object-status"));}
 if(isInnCounter(object)){for(const n of npcWorld.adjacent(state))panel.append(button("Porozmawiaj z: "+n.name,()=>{closeObjectPanel();openResident(n);}));}
 if(object.description&&object.description!==object.name)panel.append(make("p",object.description));const equipment=equipmentNotice(state,object);if(equipment)panel.append(make("p",equipment,"object-status"));const fire=fireNotice(state,object);if(fire)panel.append(make("p",fire,"object-status"));const meal=mealNotice(state,object);if(meal)panel.append(make("p",meal,"object-status"));const forestry=forestryNotice(state,object);if(forestry)panel.append(make("p",forestry,"object-status"));const mineral=miningNotice(state,object);if(mineral){panel.append(make("p",mineral,"object-status"));panel.append(make("p","Wyposaż kilof, zamknij okno i uderz w złoże kliknięciem lub klawiszem F."));}const farm=farmNotice(state,object);if(farm)panel.append(make("p",farm,"object-status"));const craft=craftingNotice(state,object);if(craft)panel.append(make("p",craft,"object-status"));
 const observation=observationFor(state,object.id);if(observation){const note=make("div",undefined,"object-observation");note.dataset.source=observation.id;note.append(make("h4","Odkryta obserwacja"),make("p",observation.basic));if(observation.detail)note.append(make("p","Szczegół: "+observation.detail));if(observation.firstSeen)note.append(make("small","Pierwsze badanie: dzień "+observation.firstSeen.day+", "+String(observation.firstSeen.hour).padStart(2,"0")+":"+String(observation.firstSeen.minute).padStart(2,"0")));panel.append(note);}
 const actions=make("div",undefined,"object-actions");
 if(craftingRecipes(object).length)actions.append(button("Otwórz warsztat",()=>openCraftWindow({state,object,commit:(id,n,method)=>{const r=craftBatch(state,object,id,n,method,playerAttributes().STR);if(r.ok){syncPlayerGear();startObjectMotion("craft_"+id,object);refreshQuests();draw();}return r;},repair:uid=>{const r=repairItem(state,object,uid);if(r.ok){syncPlayerGear();startObjectMotion("craft_"+r.recipe,object);refreshQuests();draw();}return r;},salvage:uid=>{const r=salvageItem(state,object,uid);if(r.ok){syncPlayerGear();startObjectMotion("craft_"+r.recipe,object);refreshQuests();draw();}return r;},improve:(uid,kind,name,engraving)=>{const r=improveItem(state,object,uid,kind,name,engraving);if(r.ok){syncPlayerGear();startObjectMotion("craft_"+r.recipe,object);refreshQuests();draw();}return r;},onClose:()=>showObjectPanel(object)})));
 for(const action of objectActions(object,state).filter(a=>!a.id.startsWith("craft_")&&a.id!=="mine_ore"&&!(isContainer(object)&&state.objects[object.id]?.opened&&["take","open"].includes(a.id)))){actions.append(button(action.label,()=>{if(action.id==="hunt_light"||action.id==="hunt_heavy"){const r=huntAction(state,mfsScene(state.player.map),object.actorId,action.id==="hunt_heavy"?"heavy":"light");if(r.ok){acceptCombatFeedback(r.feedback);playerFacing=r.direction;syncPlayerGear();if(state.player.map!=="prologue_001")startObjectMotion("hunt",object);closeObjectPanel();draw();encounterHud();notify(r.message);}else showObjectPanel(object,r.message);return;}if(action.id==="talk_captive"){const n=captiveDialogueActor(state,object.actorId);if(!n){notify("Rozmowa jest teraz niedostępna.");return;}closeObjectPanel();showNPCDialogue(n,n.dialogue.start);return;}const previousSeat=activeSeat(state);

 const result=useObjectResult(state,object,action.id);if(result.ok){syncPlayerGear();const seat=action.id==="sit"?activeSeat(state):action.id==="stand"?previousSeat:null;startObjectMotion(action.id,object,seat);}
 if(action.id==="sit"&&activeSeat(state)){const seat=activeSeat(state);playerFacing=seat.direction;characterArt.prepareFrame(playerAppearance,seat.direction,"sit").then(()=>{characterRedraw=true;});closeObjectPanel();notify(result.message);draw();return;}if(action.id==="stand"&&result.ok){closeObjectPanel();notify(result.message);draw();return;}refreshQuests();draw();showObjectPanel(object,result.message);}));}
 panel.append(actions);
 const storage=isBrzezinaStorage(object)?equipmentAccess(state,object,"storage"):null;
 if(isContainer(object)&&state.objects[object.id]?.opened&&(!storage||storage.ok)){
  const list=make("div",undefined,"object-loot");panel.dataset.container="true";panel.setAttribute("aria-modal","true");
  const left=make("section",undefined,"loot-column loot-source"),right=make("section",undefined,"loot-column loot-player"),leftGrid=make("div",undefined,"loot-grid"),rightGrid=make("div",undefined,"loot-grid");left.append(make("h4","Zawartość"),button("Zabierz wszystko",()=>{const rows=containerItems(state,object).map(r=>({uid:r.uid,quantity:r.quantity}));let count=0,last="";for(const row of rows){const result=transferObjectItem(state,object,"take",row.uid,row.quantity);if(result.ok)count+=row.quantity;else last=result.message;}if(count){startObjectMotion("take",object);enqueueTutorial("inventory");syncPlayerGear();}refreshQuests();showObjectPanel(object,count?"Zabrano: "+count+" szt. "+last:last||"Pojemnik jest pusty.");}),leftGrid);
  right.append(make("h4","Twój ekwipunek"),rightGrid);list.append(left,right);
  const transfer=(row,direction)=>{const line=make("div",undefined,"object-transfer");line.dataset.direction=direction;const src=itemIcon(itemDefinition(row.itemId));if(src){const img=make("img",undefined,"object-item-icon");img.src=src;img.alt="";line.append(img);}line.append(make("span",inventoryItemName(row)+" ×"+row.quantity));const amount=make("input");amount.type="number";amount.min="1";amount.max=String(row.quantity);amount.step="1";amount.value="1";amount.setAttribute("aria-label","Ilość: "+inventoryItemName(row));const take=button(direction==="take"?"Zabierz":"Odłóż",()=>{const result=transferObjectItem(state,object,direction,row.uid,Number(amount.value));if(result.ok){syncPlayerGear();startObjectMotion(direction,object);if(direction==="take"){enqueueTutorial("inventory");}}refreshQuests();showObjectPanel(object,result.message);});line.append(amount,take);return line;};
  const items=containerItems(state,object);left.querySelector("button").disabled=!items.length;if(!items.length)leftGrid.append(make("p",object.type==="corpse"?"Brak dostępnego wyposażenia.":"Pojemnik jest pusty."));
  for(const row of items)leftGrid.append(transfer(row,"take"));
  const canPut=object.type!=="corpse"&&(!storage||storage.put);const rows=state.inventory;if(!rows.length)rightGrid.append(make("p","Ekwipunek jest pusty."));for(const row of rows){if(canPut&&!Object.values(state.equipment||{}).includes(row.uid))rightGrid.append(transfer(row,"put"));else{const card=make("div",undefined,"object-transfer loot-readonly");const src=itemIcon(itemDefinition(row.itemId));if(src){const img=make("img",undefined,"object-item-icon");img.src=src;img.alt="";card.append(img);}card.append(make("span",inventoryItemName(row)+" ×"+row.quantity));rightGrid.append(card);}}
  panel.append(list);
 }
 const tasks=questPresentation(state,questCatalog(state));if(observation&&tasks.length&&!panel.dataset.container){for(const task of tasks){const line=make("p",task.title+" · "+(task.status==="success"?"Ukończono":questProgress(task).done+"/"+questProgress(task).total+" celów"),"object-status");line.dataset.questId=task.id;line.dataset.questStatus=task.status;panel.append(line);}}
 const status=make("p",message,"object-status");status.setAttribute("role","status");panel.append(status);
}
function restoreDialogueView(){
 const v=dialogueView;if(!v)return;Object.assign(state.camera,v.camera);visual.cameraTargetX=v.targetX;visual.cameraTargetY=v.targetY;visual.manualPan=v.manualPan;dialogueView=null;dialogueMotion=null;characterRedraw=true;
}
function dialogueCamera(n){
 setPartyExpanded(false);
 if(!dialogueView)dialogueView={camera:{...state.camera},targetX:visual.cameraTargetX,targetY:visual.cameraTargetY,manualPan:visual.manualPan};
 const zoom=Math.min(3,Math.max(1.65,dialogueView.camera.zoom*1.35));
 const {h}=geometry();dialogueMotion={from:{...state.camera},to:{x:n.x+.5,y:n.y+.5+h*.16/(32*zoom),zoom},started:performance.now(),returning:false};
 document.body.dataset.dialogue="true";interfaceUI.closeOnOverlay();path=[];drag=null;keyboardDirection=null;keyboardQueued=null;pressedMoveKeys.clear();clearInterval(keyboardTimer);controls.setMode(state.controlMode);controls.stop();$("objectPanel")?.remove();
}
function closeNPCDialogue(immediate=false,completed=false){
 if(awakeningDialogue&&!immediate&&!completed)return;
 if(awakeningDialogue&&!immediate){
  if(activeNpc?.id!==JASON||!recruitJasonAtAwakening(state,mfsScene(state.player.map))){notify("Jason nie może teraz dołączyć. Spróbuj ponownie zakończyć rozmowę.");return;}
  const old=state.player.prologue;state.player.prologue=completeAwakening(old);
  try{registry.save(activeCampaignId,captureCampaign());}catch(e){state.player.prologue=old;notify("Nie zapisano przebudzenia. Spróbuj ponownie zakończyć rozmowę.");return;}
  resetAwakening();notify("Jason dołączył do drużyny. Nowe zadanie: Na rozdrożu.");updateJournalHud();encounterHud();
 }
 if(activeNpc){activeNpc.talking=false;delete activeNpc.reactionDialogue;}
 activeNpc=null;activeDialogueMemory=null;document.body.dataset.dialogue="false";
 closeTradeWindow();$("npcDialoguePanel")?.remove();
 if(dialogueView){if(immediate===true)restoreDialogueView();else dialogueMotion={from:{...state.camera},to:{...dialogueView.camera},started:performance.now(),returning:true};}
}
function renderResidentDialogue(n,topic,message,speech,add){
 const trader=n.labSteve?{actors:[n],day:{residents:[n]}}:null;
 const urban=cityBackground.includes(n)||Boolean(n.account&&n.visualProfile),villageNpc=isBrzezinaDevMap(n.map)&&!urban,q=villageNpc?state.brzezina:null;
 const make=(tag,label)=>{const el=document.createElement(tag);if(label!==undefined)el.textContent=label;return el;};
 const valid=()=>activeNpc===n&&npcWorld.adjacent(state).includes(n)&&!strategic.active()&&!menuActive(true);
 const say=text=>{for(const paragraph of String(text||"").split(/\n\s*\n/).filter(Boolean)){const line=make("p",paragraph);line.className="dialogue-line";speech.append(line);}};
 const guarded=fn=>()=>{if(valid())fn();else closeNPCDialogue();};
 const go=(next="hub",reply="")=>showNPCDialogue(n,next,0,reply);
 const choice=(label,fn,id)=>add(label,guarded(fn),id);
 const goodbye=()=>add("Do widzenia",()=>closeNPCDialogue(),"bye");
 const back=()=>choice("Wróć do rozmowy",()=>go(),"back");
 const devInspect=()=>{if(cityBackground.includes(n)&&document.body?.dataset.interface==="dev")choice("Diagnostyka NPC (DEV)",()=>{closeNPCDialogue(true);showCityNpcInspection(n);},"inspect");};
 const section=build=>{
  const fragment=document.createDocumentFragment(),button=(label,fn)=>{const b=make("button",label);b.onclick=fn;return b;};
  build(fragment,make,button);
  for(const el of [...fragment.children]){
   if(el.tagName==="BUTTON")choice(el.textContent,el.onclick);
   else if(el.tagName==="DETAILS"){
    const summary=el.querySelector("summary")?.textContent;if(summary)say(summary);
    for(const text of el.querySelectorAll("p"))say(text.textContent);
    for(const b of el.querySelectorAll("button"))choice(b.textContent,b.onclick);
   }else speech.append(el);
  }
 };
 if(!valid()){say("Rozmowa jest niedostępna. Podejdź do rozmówcy.");goodbye();return;}
 if(villageNpc&&(!q||!n.labSteve&&!villageRuntime||!present(n,q))){goodbye();return;}
 if(n.sleeping||n.home?.sleep){say(n.name+" śpi. Wróć po przebudzeniu.");devInspect();goodbye();return;}
 if(q?.fight&&q.fight.id!==n.id){say("Nie możemy teraz rozmawiać. Najpierw zakończ trwające starcie.");goodbye();return;}
 const questAct=id=>{
  if(id==="fight"&&VILLAGE_HOSTILES[n.id]){
   if(beginVillageEncounter(state,n,mfsScene(state.player.map))){closeNPCDialogue(true);draw();encounterHud();}else say("Nie można teraz rozpocząć walki.");
   return;
  }
  const result=act(state,villageRuntime,n,id);syncPlayerGear();refreshQuests();if(id.startsWith("social-")||id==="peace")saveCurrent(true);draw();
  if(!present(n,q)){closeNPCDialogue();notify(result);return;}
  go(q.fight?"combat":"quest-result",questResponse(id,result,n));
 };
 // An ongoing encounter must be resumable without replaying the greeting.
 if(q?.fight?.id===n.id){say("Wciąż mamy rachunki do wyrównania.");choice("Rozpocznij walkę",()=>questAct("fight"),"quest-fight");choice("Wycofaj się",()=>{q.fight=null;closeNPCDialogue();},"quest-leave");return;}
 if(state.paused){say("Rozmowa jest wstrzymana. Wznów grę, aby porozmawiać.");devInspect();goodbye();return;}
 const questGogos=activeCampaignId&&n.id===GOGOS&&admittedCity(state)&&state.quests?.[GOGOS_ID]?.status!=="success"&&!state.cityTask&&!combatActive(state);
 if(urban&&!canGreet(state,n)&&!questGogos){say("Wybacz, ale teraz nie mogę się zatrzymać. Wróć, kiedy skończę swoje zajęcie.");devInspect();goodbye();return;}
 if(topic==="hello"){
  const known=Boolean(n.playerMemory||n.met>1);
  let memoryReply="";
  if(urban){const minute=gameMinute(state.clock);if(!n.listenUntil||minute>=n.listenUntil)n.listenUntil=minute+5;memoryReply=questGogos&&!canGreet(state,n)?"Witaj. Cóż sprowadza cię do szkoły?":greetResident(state,n).message;}
  else if(n.vitals)memoryReply=contact(npcWorld,state,n);
  say(residentWelcome(n,state.clock,{village:villageNpc,known,memoryReply}));
  choice(villageNpc&&["thug","chief"].includes(n.id)?"Witaj. Chcę z tobą porozmawiać.":"Witaj. Masz chwilę na rozmowę?",()=>go(),"greeting");
  devInspect();goodbye();return;
 }
 if(message)say(message);
 const store=npcWorld.trade?.(state),hasTrade=villageNpc?Boolean(q.market?.shops[n.id]):Boolean(store?.offers(state,n)?.length);
 if(topic==="trade"&&hasTrade){
  if(!message)say(residentTradeIntro(n,villageNpc));
  const info=()=>villageNpc?tradeInfo(state,n):store.info(state,n);
  const commit=lines=>{
   const result=villageNpc?exchangeBasket(state,trader||villageRuntime,n,lines,playerAttributes().STR):store.basket(state,n,lines,playerAttributes().STR);
   syncPlayerGear();draw();return result;
  };
  openTradeWindow({state,merchant:n,valid,info,commit,onClose:()=>{if(valid())go();else closeNPCDialogue();},steal:()=>{
   const reply=villageNpc?exchange(state,trader||villageRuntime,n,{action:"stealBread"},playerAttributes().STR):store.exchange(state,n,{action:"stealBread"},playerAttributes().STR);syncPlayerGear();draw();return reply;
  }});
  back();goodbye();return;
 }
 if((topic==="quest"||topic==="quest-result")&&villageNpc){
  const {line,actions}=choices(n,q,state),brief=villageQuestBrief(n,q,line);
  if(!message)say(brief.text);
  if(topic==="quest-result")choice("Wróćmy do tej sprawy.",()=>go("quest"),"quest-more");
  else {
   if(brief.question&&brief.detail&&message!==brief.detail)choice(brief.question,()=>go("quest",brief.detail),"quest-detail");
   for(const [id,label] of actions)choice(label,()=>questAct(id),"quest-"+id);
  }
  back();goodbye();return;
 }
 if(topic==="village"){
  if(!message)say(residentLocal(n,q));
  if(villageNpc&&!n.labSteve&&["scout","elder","inn","smith","guard","herbal","saw","thug","chief"].includes(n.id))choice("Chcę zapytać o twoją sprawę.",()=>go("quest"),"quest");
  if(n.vitals)choice("Czy masz jeszcze jakieś wieści?",()=>go("village",conversation(npcWorld,state,n,"news")),"news");
  back();goodbye();return;
 }
 if(topic==="crime"){
  if(!message)say("Kupiec może cię rozpoznać, a świadkowie mogą ostrzec znajomych. Czy na pewno chcesz odebrać mu towar?");
  if(urban&&n.map==="city_001"&&canRob(state,n))choice("Potwierdź kradzież",()=>{const result=robBread(state,npcWorld.actors(state),n,marketGraph.scene);syncPlayerGear();draw();go("hub",result.message);},"steal");
  else if(!urban&&npcWorld.crime?.(state,n))choice("Potwierdź kradzież",()=>{const result=npcWorld.crime(state,n,true);syncPlayerGear();draw();go("hub",result?.message||"Nie można teraz zabrać chleba.");},"steal");
  back();goodbye();return;
 }
 if(topic==="help"&&n.vitals){
  if(!message)say(urban?askResident(state,n,npcWorld.actors(state),"needs").message:residentNeeds(n));
  const minute=gameMinute(state.clock);
  if(n.reputation){
   const pledge=pledgeOption(n,minute),label=promiseLabel(n,minute);
   if(pledge&&label)choice(label,()=>{const text=urban?promise(n,gameMinute(state.clock),pledge):conversation(npcWorld,state,n,pledge);if(urban)updateCityPromises();go("help",text||"Ta prośba nie jest już aktualna.");},"pledge");
   else if(label)say(label);
  }
  const options=urban?[...cityNpcSupplies(state,n),...provisionOptions(state,n)]:residentOptions(state,n).filter(o=>o.uid);
  for(const supply of options)choice(supply.label,()=>{
   const result=urban?(supply.bag?giveProvision(state,n,supply):offerSupply(state,n,supply.uid)):null;
   const reply=urban?(result.reply||result.message):contact(npcWorld,state,n,supply.uid);
   syncPlayerGear();draw();go("help",reply);
  },"supply-"+supply.uid);
  back();goodbye();return;
 }
 if(topic==="employment"){
  say(message||"Praca dorywcza: używasz materiałów pracodawcy, a gotowe wyroby trafiają do jego magazynu. Wypłata zależy od umiejętności, zapotrzebowania i warunków pracy. Limit: 3 godziny dziennie.");
  for(const row of employmentOffers(state,n)){
   const title=row.label+" ×"+row.quantity+" · "+row.minutes+" min · "+row.wage+" monet";
   if(row.available)choice("Wykonaj: "+title,()=>{const r=completeEmployment(state,n,row.id,row.token);if(r.ok){syncPlayerGear();refreshQuests();saveCurrent(true);hud();draw();}go("employment",r.message);},"job-"+row.id);
   else say(title+" — "+row.reason);
  }back();goodbye();return;
 }
 if(topic==="career"){
  say(message||"Potwierdzenie kwalifikacji opiera się na twoich rzeczywistych umiejętnościach. Egzamin trwa 30 minut i kosztuje 5 energii; nie daje dodatkowego XP.");
  for(const row of professionExams(state,n)){
   const title=row.label+" · "+row.title;
   if(row.available)choice("Potwierdź: "+title,()=>{const r=certifyProfession(state,n,row.id);if(r.ok){refreshQuests();saveCurrent(true);draw();}go("career",r.message);},"career-"+row.id);
   else say(title+" — "+row.reason);
  }back();goodbye();return;
 }
 if(topic==="training"){
  say(message||"Każda lekcja rozwija jedną umiejętność o poziom. Trwa 30 minut i kosztuje 5 energii. Możesz odbyć trzy lekcje dziennie, każdą umiejętność tylko raz.");
  for(const row of trainingLessons(state,n)){
   const title=row.label+" · poziom "+row.level+" · uczy do "+row.cap+" · "+row.cost+" monet";
   if(row.available)choice(title,()=>{const result=trainSkill(state,n,row.key);if(result.ok){syncPlayerGear();refreshQuests();saveCurrent(true);draw();}go("training",result.message);},"learn-"+row.key);
   else say(title+" — "+row.reason);
  }
  back();goodbye();return;
 }
 if(topic==="social"||topic==="social-work"){
  if(!message)say("Oczywiście. Z przyjemnością zamienię z tobą kilka słów. O czym chciałbyś porozmawiać?");
  if(urban){
   const replyFor=result=>(result.message||result.reply)+(result.hearsay&&document.body?.dataset.interface==="dev"?" [wiarygodność "+result.confidence+"/100, przekazania: "+result.hops+"]":"");
   for(const [key,label] of Object.entries(QUESTIONS))choice(label,()=>go("social",replyFor(askResident(state,n,npcWorld.actors(state),key))),key);
   if(n.settlement)choice("Jak ci się mieszka w Brzezinie?",()=>go("social",n.settlement.complete?"Mam już swój adres i zakończyłem pierwszą dostawę.":"Mieszkam u Jaromira. Pierwszą dostawę muszę jeszcze rozliczyć."),"migration-plans");
   else if(n.migrationAgreement)choice("Co z przeprowadzką do Brzeziny?",()=>go("social",migrationAgreementReply(n)),"migration-plans");
   else if(n.travel?.phase==="visiting"&&n.map===village&&brzezinaBundle&&villageRuntime)choice("Myślisz o osiedleniu się w Brzezinie?",()=>{const result=assessMigration(brzezinaBundle,villageRuntime,state.brzezina?.market,n,state.doors,[state.player,...runtimeActors()],cityBackground);go("social",migrationReply(result));},"migration-plans");
  }else{
   choice("Czym się zajmujesz?",()=>go("social-work",residentWork(n,villageNpc)),"work");
   if(topic==="social-work")choice("Co jest najtrudniejsze w twojej pracy?",()=>go("social-work",residentWorkDifficulty(n,villageNpc)),"difficulty");
   choice("Opowiedz coś o sobie.",()=>go("social",residentAbout(n,villageNpc)),"about");
   choice("Co teraz robisz?",()=>go("social",residentActivity(n)),"activity");
   if(n.vitals){
    choice("Co słychać w okolicy?",()=>go("social",conversation(npcWorld,state,n,"news")),"news");
    choice("Co o mnie myślisz?",()=>go("social",conversation(npcWorld,state,n,"opinion")),"opinion");
   }
  }
  back();goodbye();return;
 }
 // Only after acknowledging the greeting does the actual business appear.
 if(!message)say(villageNpc&&["thug","chief"].includes(n.id)?"Dobrze. Mów, czego ode mnie chcesz.":"Jestem do twojej dyspozycji. Powiedz, co cię sprowadza.");
 if(villageNpc&&activeCampaignId&&n.id==="elder"&&canOffer(state)){
  choice(state.buildingEdits.propertyOfferV1?"Przypomnij mi warunki nabycia domu.":"Czy znajdzie się dla mnie miejsce w Brzezinie?",()=>{
   state.buildingEdits.propertyOfferV1=true;
   const reply="Po tym, co zrobiłeś dla Brzeziny, możesz przejąć opuszczoną chatę bez opłat. Wymaga remontu. Możesz również kupić pustą działkę za 40 monet albo skromny dom z łóżkiem i skrzynią za 110 monet. Otwórz panel działek (B), wybierz nieruchomość i zdecyduj, co ci odpowiada.";
   recordHeard(state,n.id,"property.offer",reply);saveCurrent(true);go("hub",reply);
  },"property-offer");
 }
 if(villageNpc&&activeCampaignId&&admittedBrzezina(state)){const t=villageTopic(state,n.id);if(t)choice(t.label,()=>{const id="ch1.brzezina."+n.id,entry=beginDialogue(state.dialogueMemory,id,state.clock.day);rememberDialogueChoice(entry,"story",{id:t.id,remember:true});recordHeard(state,id,t.id,t.reply);refreshQuests();go("hub",t.reply);},"story-"+t.id);}
 if(!villageNpc&&isNewCity(n.map)&&(activeCampaignId&&admittedCity(state)||!activeCampaignId&&!labActive())){
  for(const t of cityTopics(state,n))choice(t.label,()=>{const result=applyCityTopic(state,n,t.id);if(result.ok){syncPlayerGear();refreshQuests();draw();if(t.id==="training:introduction"&&state.quests[GOGOS_ID]?.status==="success"){saveCurrent(true);notify("Zakończono dostępny wątek główny. Możesz swobodnie poznawać Koronogród.");}else if(t.id.startsWith("training:practice_"))notify("Ćwiczenie magii zakończone.");else if(t.id.startsWith("city:"))saveCurrent(true);}go("hub",result.reply);},"city-"+t.id);
  if(n.id==="city_001.oskar"&&canCityTravel(state,"brzezina_001"))choice("Wyruszam z powrotem do Brzeziny.",()=>void travelCity("brzezina_001"),"city-return");
 }
 if(villageNpc||isNewCity(n.map))for(const t of dynamicTopics(state,n))choice(t.label,()=>{const result=applyDynamicTopic(state,n,t.id);if(result.ok){syncPlayerGear();refreshQuests();if(result.completed)saveCurrent(true);}draw();go("hub",result.reply);},"dynamic-"+t.id);
 if(villageNpc&&(activeCampaignId||state.dialogueMemory?.["notice.brzezina"]?.visits))for(const t of sideTopics(state,n))choice(t.label,()=>{const result=applySideTopic(state,n,t.id);if(result.ok)syncPlayerGear();refreshQuests();draw();go("hub",result.reply);},"side-"+t.id);
 if(n.labSteve){
  const lab=state.buildingEdits.labV1;
  choice(lab.quest===0?"Czy masz dla mnie zlecenie?":lab.quest===1?"Przyniosłem deskę.":"Powtórz zlecenie",()=>{
   if(lab.quest!==1){lab.quest=1;go("hub","Potrzebuję jednej deski. Weź dwa kawałki drewna i użyj piły w hali. Zapłacę 15 monet.");return;}
   const row=state.inventory.find(a=>a.itemId==="plank"&&a.quantity>0&&a.legal==="legal");
   if(!row){go("hub","Potrzebuję jednej legalnie zdobytej deski.");return;}
   row.quantity--;state.inventory=state.inventory.filter(a=>a.quantity>0);giveLab(state,{coins:15});lab.quest=2;go("hub","Dobra robota. Oto 15 monet.");
  },"lab-quest");
  choice("Sprawdź stan Steve’a",()=>go("hub",n.activity+" • sytość "+Math.round(n.vitals.satiety)+" • nawodnienie "+Math.round(n.vitals.hydration)+" • odpoczynek "+Math.round(n.vitals.rest)),"lab-state");
 }
 if(villageNpc&&!n.labSteve&&["scout","elder","inn","smith","guard","herbal","saw","thug","chief"].includes(n.id))choice("Chcę zapytać, czy masz do mnie sprawę.",()=>go("quest"),"quest");
 if(employmentOffers(state,n).length)choice("Szukam pracy dorywczej.",()=>go("employment"),"employment");
 if(professionExams(state,n).length)choice("Chcę potwierdzić kwalifikacje zawodowe.",()=>go("career"),"career");
 if(trainingLessons(state,n).length)choice("Chcę się czegoś nauczyć.",()=>go("training"),"training");
 choice("Porozmawiaj",()=>go("social"),"social");
 if(villageNpc||!urban)choice(villageNpc?"Co dzieje się we wsi?":"Co słychać w okolicy?",()=>go("village"),"village");
 if(n.id===INN_ADVENTURER&&activeCampaignId){const v=innRecruitmentView(state,n);choice(v.returning?"Czy możemy znów wyruszyć razem?":"Dołącz do mojej drużyny.",()=>{const result=innRecruitmentView(state,n);if(result.ok&&recruitInnAdventurer(state,n)){closeNPCDialogue();encounterHud();saveCurrent(true);draw();notify(result.returning?"Marek wrócił do drużyny.":"Marek dołączył do drużyny.");}else go("hub",result.reason||"Nie mogę teraz dołączyć.");},"recruit-adventurer");}
 if(hasTrade)choice("Handluj",()=>go("trade"),"trade");
 if(n.vitals)choice("Czy czegoś ci potrzeba?",()=>go("help"),"help");
 if(urban&&n.map==="city_001"&&canRob(state,n)||!villageNpc&&npcWorld.crime?.(state,n))choice("Kradzież · zabierz 1 chleb",()=>go("crime"),"crime");
 devInspect();goodbye();
}
function showNPCDialogue(n,topic="hello",page=0,message=""){
 if(topic!=="trade")closeTradeWindow();
 standUp(state);
 if(!n||combatActive(state))return;
 if(!awakeningDialogue&&n.map===state.player.map&&n.dialogue&&Number.isInteger(n.x)&&Number.isInteger(n.y)&&!canSpeakTo(n))return;
 const resident=npcWorld.actors(state).includes(n);
 if(resident&&(!npcWorld.canContact(state)||isNewCity(state.player.map)&&syncCityNeeds())){notify("Mieszkańcy kończą rozliczanie upływu czasu. Spróbuj za chwilę.");return;}
 if(resident&&!npcWorld.adjacent(state).includes(n))return;
 if(!awakeningDialogue)enqueueTutorial("dialogue");
 if(n.captiveDialogue&&!captiveDialogueActor(state,n.id)){closeNPCDialogue();return;}
 if(activeNpc!==n){if(activeNpc)closeNPCDialogue(true);if(resident){topic="hello";page=0;message="";}if(activeCampaignId&&n.id==="prologue_001.obj.survivor"&&state.player.map==="prologue_001"&&state.player.prologue?.awakening==="complete"){n.dialogue=survivorDialogue;topic=n.dialogue.start;page=0;}if(!n.reactionDialogue&&!awakeningDialogue&&n.id===JASON&&activeCampaignId&&admittedBrzezina(state)&&(isBrzezinaDevMap(state.player.map)||state.player.map===OLD_MILL)){n.dialogue=withJasonHistory(state.player.map===OLD_MILL?millJasonGraph(state):villageJasonGraph(state));topic=n.dialogue.start;page=0;}else if(!n.reactionDialogue&&!awakeningDialogue&&n.id===JASON&&activeCampaignId&&(state.player.prologue?.awakening==="complete"||state.encounter?.members?.includes(JASON))){n.dialogue=jasonFollowup(!!state.encounter?.members?.includes(JASON),questConditionMet(FINALE_READY,state),canDepart(state,questConditionMet));topic=n.dialogue.start;page=0;}activeNpc=n;activeDialogueMemory=resident?null:beginDialogue(state.dialogueMemory,n.id,state.clock.day);dialogueCamera(n);if(resident)npcWorld.interrupt(state,n);n.talking=true;n.met=Math.min(999,(n.met||0)+1);if(n.simulationClass==="ambient")rememberAmbient(ambient,n,performance.now());}
 const make=(tag,cls,text)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el;};
 let panel=$("npcDialoguePanel");
 if(!panel){
  panel=make("div","kingdoms-dialogue");panel.id="npcDialoguePanel";panel.setAttribute("role","dialog");panel.setAttribute("aria-label","Rozmowa: "+n.name);
  const rail=make("div","dialogue-rail"),portrait=make("div","dialogue-portrait"),canvas=make("canvas");canvas.id="dialoguePortrait";canvas.width=96;canvas.height=112;canvas.setAttribute("aria-label","Podgląd rozmówcy CTL");canvas.dataset.ready="false";portrait.append(canvas);
  const fallback=make("span","dialogue-portrait-fallback",n.name.split(/\s+/).slice(0,2).map(s=>s[0]).join(""));portrait.append(fallback);
  rail.append(portrait,make("span","dialogue-ornament","◇"),make("span","dialogue-ornament","◇"));
  const content=make("div","dialogue-content");content.id="dialogueContent";
  const edge=make("div","dialogue-edge"),close=make("button","dialogue-close","×");close.type="button";close.setAttribute("aria-label","Zamknij rozmowę");close.title="Zamknij rozmowę (Esc)";close.hidden=awakeningDialogue;close.onclick=()=>closeNPCDialogue();edge.append(close,make("span","dialogue-ornament","◇"),make("span","dialogue-ornament","◇"));
  panel.append(rail,content,edge);$("viewport").appendChild(panel);
  const actor=n.dialogue&&n.map==="prologue_001"?stagingAppearance(n):appearance(n);
  characterArt.drawPortrait(canvas,actor,()=>panel.isConnected&&activeNpc===n).then(ok=>{if(panel.isConnected&&activeNpc===n){canvas.dataset.ready=String(ok);fallback.hidden=ok;}}).catch(()=>{});
 }
 const content=$("dialogueContent");content.replaceChildren();
 const title=make("h3","dialogue-speaker",awakeningDialogue&&["wake","wake_pain","wake_alert","wake_wary","wake_ambush"].includes(topic)?"Nieznajomy":n.name+" — "+n.role);content.append(title);
 const profile=state.player.heroProfile,context={memory:activeDialogueMemory,race:state.player.hero?.raceId,attributes:profile?playerAttributes():{},reputation:state.reputation,profile};
 const node=!resident&&n.dialogue?dialoguePresentation(n.dialogue,topic,context,page):null;
 panel.dataset.topic=topic;panel.dataset.page=String(page+1);panel.dataset.pageCount=String(node?.pageCount||1);panel.dataset.opening=String(awakeningDialogue);
 const speech=make("div","dialogue-speech");speech.id="dialogueSpeech";speech.tabIndex=0;speech.setAttribute("role","region");speech.setAttribute("aria-label","Wypowiedź rozmówcy");
 if(!resident){const body=make("p","dialogue-line",node?node.text:topic==="hello"?residentWelcome(n,state.clock,{known:n.met>1}):topic==="hub"?"Oczywiście. O czym chcesz porozmawiać?":topic==="work"?residentWork(n):topic==="about"?residentAbout(n):topic==="activity"?residentActivity(n):npcDialogue(n,topic,state.clock));body.setAttribute("aria-live","polite");speech.append(body);}else speech.setAttribute("aria-live","polite");content.append(speech);if(node?.pageCount>1){const progress=make("p","dialogue-page-status","Część "+(node.page+1)+" / "+node.pageCount);progress.setAttribute("aria-label","Część wypowiedzi "+(node.page+1)+" z "+node.pageCount);content.append(progress);}if(node&&!node.hasNext)recordHeard(state,n.id,!awakeningDialogue&&topic==="wake_identity"?"name":!awakeningDialogue&&topic==="wake_place"?"place":topic,node.fullText);
 const row=make("div","dialogue-choices");row.setAttribute("aria-label","Odpowiedzi");row.setAttribute("role","group");row.tabIndex=0;
 const add=(label,fn,id,discussed=false)=>{const btn=make("button","dialogue-choice");btn.type="button";if(id)btn.dataset.dialogueChoice=id;btn.dataset.discussed=String(discussed);btn.setAttribute("aria-label",label);if(discussed){btn.title="Już wybrano tę odpowiedź";btn.setAttribute("aria-description","Już wybrano tę odpowiedź");}const num=make("span","dialogue-choice-number",String(row.children.length+1)+".");num.setAttribute("aria-hidden","true");btn.append(num,make("span","dialogue-choice-label",label));btn.onclick=()=>{if(btn.isConnected&&activeNpc===n)fn();};row.append(btn);};
 if(resident)renderResidentDialogue(n,topic,message,speech,add);
 else if(node?.hasNext){add("Kontynuuj",()=>{showNPCDialogue(n,topic,page+1);$("dialogueContent")?.querySelector(".dialogue-choice")?.focus({preventScroll:true});},"continue");}
 else if(node){for(const choice of node.choices)add(choice.label,()=>{if(n.captiveDialogue&&!captiveDialogueActor(state,n.id)){closeNPCDialogue();return;}if(n.id===JASON&&choice.id==="recruit"&&!recruitJason(state,mfsScene(state.player.map))){notify("Jason nie może teraz dołączyć.");return;}if(choice.id==="depart_now"){void departToBrzezina();return;}if(choice.id==="travel_city"){void travelCity(CITY_MAP);return;}if(choice.id==="travel_mill"||choice.id==="return_village"){void travelMill(choice.id==="travel_mill"?OLD_MILL:"brzezina_001");return;}if(choice.id==="confirm_departure"&&!questConditionMet(FINALE_READY,state)){notify("Najpierw zbierz całą grupę.");closeNPCDialogue();return;}const result=selectDialogueChoice(n.dialogue,topic,choice.id,context,page);if(!result.ok)return;if(awakeningDialogue&&topic==="wake"&&result.next){beginOpeningTreatment(n,result.next);return;}if(choice.id==="recruit"){if(n.id===JASON&&activeCampaignId&&n.dialogue===jasonFollowup(false))n.dialogue=jasonFollowup(true);notify("Jason dołączył do drużyny.");encounterHud();}refreshQuests();if(result.next===null)closeNPCDialogue(false,true);else{showNPCDialogue(n,result.next);if(awakeningDialogue)$("dialogueContent")?.querySelector(".dialogue-choice")?.focus({preventScroll:true});}},choice.id,dialogueOptionUsed(n.dialogue,topic,choice,activeDialogueMemory));}
 else if(topic==="hello"){add("Witaj. Masz chwilę na rozmowę?",()=>showNPCDialogue(n,"hub"),"greeting");add("Do widzenia",()=>closeNPCDialogue());}
 else{
  for(const [id,label] of [["work","Czym się zajmujesz?"],["about","Opowiedz coś o sobie."],["activity","Co teraz robisz?"],["city","Co słychać w mieście?"],["rumour","Słyszałeś jakieś wieści?"]]){
   const choice={id,next:id};add(label,()=>{markDialogueOption(activeDialogueMemory,"generic",choice);showNPCDialogue(n,id);},id,dialogueOptionUsed(null,"generic",choice,activeDialogueMemory));
  }
  add("Do widzenia",()=>closeNPCDialogue());
 }
 content.append(row);speech.scrollTop=0;row.scrollTop=0;
}
function refreshMarketStation(){
 const box=$("marketStationOptions");
 if(!box)return;
 const st=localStation(marketGraph,state.player,box.dataset.objectId);
 if(!st||state.cityTask||strategic?.active()){closeObjectPanel();return;}
 renderMarketOptions(box,st);
}
function showMarketStation(st){
 if(syncCityNeeds()){notify("Stanowiska kończą rozliczanie czasu. Spróbuj za chwilę.");return;}
 path=[];drag=null;controls.stop();keyboardDirection=null;keyboardQueued=null;pressedMoveKeys.clear();clearInterval(keyboardTimer);interfaceUI.closeOnOverlay();
 const panel=$("objectPanel")||document.createElement("div");panel.id="objectPanel";panel.setAttribute("role","dialog");panel.setAttribute("aria-label",st.name);panel.replaceChildren();
 const el=(tag,label)=>{const e=document.createElement(tag);e.textContent=label;return e;};
 const h=el("div",""),close=el("button","Zamknij ×");h.className="object-heading";close.onclick=closeObjectPanel;h.append(el("h3",st.name),close);panel.append(h);
 const box=el("div","");box.id="marketStationOptions";box.dataset.objectId=st.objectId;panel.append(box);
 renderMarketOptions(box,st);
 if(!panel.isConnected)$("gameShell").append(panel);
}
function renderMarketOptions(panel,st){
 const choices=stationOptions(marketGraph,cityBackground,state,st);
 const signature=JSON.stringify(choices);
 if(panel.dataset.options===signature)return;
 panel.dataset.options=signature;
 const el=(tag,label)=>{const e=document.createElement(tag);e.textContent=label;return e;};
 panel.replaceChildren(el("p",choices.message));
 for(const action of choices.actions){
  const btn=el("button",stationLabel[action.kind]+" · "+action.remaining+" min");btn.dataset.marketAction=action.kind;
  btn.onclick=()=>{
   if(!panel.isConnected||state.paused||state.cityTask||strategic.active())return;
   syncCityNeeds();if(!beginStationTask(marketGraph,cityBackground,state,action)){showMarketStation(st);return;}
   closeObjectPanel();draw();notify("Rozpoczęto czynność. Interakcja przerywa.");
  };panel.append(btn);
 }
}
function performInteraction(){if(menuActive()||activeNpc)return;
 if(!combatActive(state)&&!strategic.active()&&state.player.map==="brzezina_001"&&estates){
  const r=estates.get()[estates.current()?.id];
  if(r?.yard?.some(estates.onField)&&!nearbyBrzezinaDoors(state).length){showProperty();return;}
 }
 if(estates?.indoors()&&!combatActive(state)&&!strategic.active()&&!nearbyBrzezinaDoors(state).length){
  const scene=mfsScene(state.player.map),{x,y}=state.player;
  if([[1,0],[0,1],[-1,0],[0,-1]].some(([u,v])=>scene.tile(x+u,y+v)==="object")){showProperty();return;}
 }
 if(activeCampaignId&&canCityTravel(state,"brzezina_001")&&state.player.x<=7){void travelCity("brzezina_001");return;}
 if(activeSeat(state)){const seat=activeSeat(state);standUp(state);startObjectMotion("stand",{id:seat.objectId},seat);notify("Wstajesz.");draw();return;}if(combatActive(state)){notify("Najpierw zakończ starcie lub wycofaj się.");return;}if(interiorLoading&&!strategic.active())return;if(strategic.active()){if(!strategic.interact())notify("Podejdź do oznaczonej lokacji, aby wejść.");return;}
 const routeGate=sideRouteActive()?sideRouteGate(sideRouteLinks,state.player):null;if(routeGate){crossSideRoute(routeGate);return;}
 if(state.cityTask){state.cityTask=null;notify("Przerwano czynność.");draw();return;}
 const board=nearbyObjects(state.player,state).find(o=>isNoticeBoard(o.id));if(board){showObjectPanel(board);return;}
 const bar=nearbyObjects(state.player,state).find(o=>isInnCounter(o)&&mealAccess(state,o).ok);if(bar){showObjectPanel(bar);return;}
 const nearbyStory=!labActive()&&storyVillageActors().find(n=>!state.encounter?.members.includes(n.id)&&Math.abs(n.x-state.player.x)+Math.abs(n.y-state.player.y)<=1);
 if(nearbyStory){talkRefugee(nearbyStory);return;}
 const villager=npcWorld.adjacent(state)[0];
 if(villager&&!isNewCity(villager.map)){openResident(villager);return;}
 const market=localStation(marketGraph,state.player);if(market){showMarketStation(market);return;}
 if(state.player.map==="site-city1"){
  const p=state.player,gate=cityGateControlNear(p.x,p.y);
  if(gate){
   const wasClosed=state.gateStates[gate.id]==="closed";
   if(!wasClosed){
    // Do not close the portcullis on the player's current tile.
    const standing=cityGateBarrierAt(p.x,p.y);
    if(standing?.id===gate.id){notify("Zejdź z progu bramy przed opuszczeniem kraty");return;}
   }
   state.gateStates[gate.id]=wasClosed?"open":"closed";startObjectMotion("door",gate);
   path=[];draw();notify(gate.name+": "+(wasClosed?"podniesiono kratę":"opuszczono kratę"));return;
  }
  const building=CITY_BUILDINGS.find(b=>b.door&&Math.abs(b.door.x-p.x)+Math.abs(b.door.y-p.y)<=1);
  if(building){const dest=transitionAt(p.map,p.floor,building.door.x,building.door.y);if(dest){const target=dest.map==="interior-city1-karczma"?{...dest,x:16,y:25}:dest;if(!enterWithParty({...p},target))return;if(p.map===TAVERN_MAP)state.camera.zoom=clampZoom(state.camera.zoom);snapVisual();draw();notify("Wejście: "+building.name);return;}}
 }
 if(isNewCity(state.player.map)){const p=state.player;for(const [dx,dy] of [[0,1],[1,0],[0,-1],[-1,0]]){const x=p.x+dx,y=p.y+dy,door=doorAt(p.map,p.floor,x,y),dest=transitionAt(p.map,p.floor,x,y);if(door&&dest&&(state.doors[door.id]||door.initial)==="open"){if(npcWorld.at(state,dest,dest.x,dest.y)){notify("Zaczekaj, aż przejście się zwolni.");return;}if(!enterWithParty({...p},dest))return;snapVisual();draw();notify(mapName(p.map,p.floor));return;}}}
 if(villager){openResident(villager);return;}
 const brzezinaDoor=nearbyBrzezinaDoors(state).find(d=>d.status!=="open")||nearbyBrzezinaDoors(state)[0];if(brzezinaDoor){showDoorPanel(brzezinaDoor.id);return;}
 const rescue=nearbyObjects(state.player,state).find(o=>o.kind==="rescue_survivor"||o.id==="prologue_001.obj.cage"&&objectActions(o,state).some(a=>a.id==="free_hostages"));if(rescue){showObjectPanel(rescue);return;}
 const surrendered=nearbyObjects(state.player,state).find(o=>o.kind==="surrendered");if(surrendered){showObjectPanel(surrendered);return;}
 const deposit=nearbyObjects(state.player,state).find(o=>o.kind==="mining");if(deposit){showObjectPanel(deposit);return;}
 const worldNearby=nearbyWorldItems(state,activeNature(),mapSize(state.player.map));if(worldNearby.some(e=>e.items.length)||(isBrzezinaDevMap(state.player.map)||isSidePilot(state.player.map))&&worldNearby.some(e=>e.resource)){showWorldItems();return;}
 const well=nearbyObjects(state.player,state).find(o=>isBrzezinaWell(o)&&wellAccess(state,o.id,{drinkOnly:true}).ok);if(well){showWaterPanel("",well.id);return;}
 const workshop=nearbyObjects(state.player,state).find(o=>craftActions(state,o).length);if(workshop){showObjectPanel(workshop);return;}
 const dining=nearbyObjects(state.player,state).find(o=>(isDiningTable(o)||isInnCounter(o))&&mealAccess(state,o).ok);if(dining){showObjectPanel(dining);return;}
 const container=nearbyObjects(state.player,state).find(isContainer);if(container){showObjectPanel(container);return;}
 const authored=nearbyDialogueActor(mfsScene(state.player.map),state.player,graphForActor,2,o=>interactionActorMarker(state,o));if(authored){path=[];showNPCDialogue(authored,authored.dialogue.start);return;}
 const npc=nearestNPC(npcs.concat(ambient.actors),state.player);if(npc){showNPCDialogue(npc);return;}
 if(worldNearby.some(e=>e.resource)){showWorldItems();return;}
 if(fishingSpot(state)){showFishingPanel();return;}
 if(nearFreshWater(state.player)){showWaterPanel();return;}
 const obj=interactionNear(state.player,state),p=state.player,legacyDoor=[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>doorAt(p.map,p.floor,p.x+dx,p.y+dy)).find(Boolean);
 if(obj&&(!legacyDoor||state.player.map==="prologue_001"||state.player.map==="interior-city1-karczma"||isNewCity(state.player.map)||isBrzezinaDevMap(state.player.map)||isOldMillMap(state.player.map))){showObjectPanel(obj);path=[];draw();return;}
 const oldDoor=legacyDoor&&(state.doors?.[legacyDoor.id]||legacyDoor.initial),message=interact(state);
 if(legacyDoor&&(state.doors?.[legacyDoor.id]||legacyDoor.initial)!==oldDoor)startObjectMotion("door",legacyDoor);
 notify(message);path=[];draw();}
$("combatLight").onclick=()=>combatInput("light");$("combatHeavy").onclick=()=>combatInput("heavy");$("combatBlock").onclick=()=>combatInput("block");$("combatParry").onclick=()=>combatInput("parry");$("combatDodge").onclick=()=>combatInput("dodge");$("combatCounter").onclick=()=>combatInput("counter");$("combatPause").onclick=()=>{if(combatActive(state)){releaseMouseGuard();state.paused=!state.paused;draw();}};$("partyIcon").onclick=()=>setPartyExpanded($("partyDock").dataset.open!=="true");for(const b of $("partyOrders").querySelectorAll("button"))b.onclick=()=>{if(partyOrder(state,$("partyDock").dataset.member,b.dataset.order)){setPartyExpanded(false);encounterHud();if(!combatActive(state))saveCurrent(true);}else notify("Towarzysz odmawia tego rozkazu.");};
for(const b of $("partyRoles").querySelectorAll("button[data-role]"))b.onclick=()=>{const ally=combatView(state).party.find(a=>a.id===$("partyDock").dataset.member);if(!ally)return;const roles=ally.roles.assigned.includes(b.dataset.role)?ally.roles.assigned.filter(role=>role!==b.dataset.role):[...ally.roles.assigned,b.dataset.role];if(!roles.length){notify("Zachowaj przynajmniej jedną rolę.");return;}if(setCompanionRoles(state,ally.id,roles)){saveCurrent(true);encounterHud();}};
$("partyDevelopmentMode").onclick=()=>{const id=$("partyDock").dataset.member,a=state.encounter.actors[id];if(a&&changeCompanionDevelopment(state,id,a.developmentMode==="auto"?"manual":"auto")){saveCurrent(true);encounterHud();}};
$("partyAttributes").onclick=e=>{const b=e.target.closest("button[data-attribute]");if(b&&!b.disabled&&trainCompanionAttribute(state,$("partyDock").dataset.member,b.dataset.attribute)){saveCurrent(true);encounterHud();}};
$("partyReconcile").onclick=()=>{if(menuActive()||activeNpc||interiorLoading||strategic?.active())return;const r=reconcileCompanion(state,$("partyDock").dataset.member);notify(r.message);if(r.ok){saveCurrent(true);encounterHud();}};
$("partyMissionAction").onclick=()=>{if(menuActive()||activeNpc||combatActive(state)||interiorLoading||strategic?.active())return;const id=$("partyDock").dataset.member,view=partyMissionView(state,id);if(!view?.action)return;const r=applyPartyMission(state,id,view.action);notify(r.message);if(r.ok){syncPlayerGear();updateJournalHud();saveCurrent(true);refreshMinimap(true);draw();}encounterHud();};
$("partyAutoSupply").onclick=()=>{const ally=combatView(state).party.find(a=>a.id===$("partyDock").dataset.member);if(ally&&setCompanionAutoSupply(state,ally.id,!ally.supplies.auto)){if(!combatActive(state))saveCurrent(true);encounterHud();}};
$("partyGear").onclick=()=>{if(menuActive()||activeNpc||combatActive(state)||interiorLoading||strategic?.active())return;setPartyExpanded(false);showCompanionInventory();};
$("partyMember").onchange=()=>{const id=$("partyMember").value;if(combatView(state).party.some(a=>a.id===id)){ $("partyDock").dataset.member=id;encounterHud();}};
 $("partyTalk").onclick=()=>{if(menuActive()||activeNpc||combatActive(state)||interiorLoading||strategic?.active())return;const n=companionDialogue($("partyDock").dataset.member);if(!n){notify("Podejdź do wybranego towarzysza.");return;}setPartyExpanded(false);path=[];showNPCDialogue(n,n.dialogue.start);};
canvas.addEventListener("pointerdown",()=>setPartyExpanded(false));
$("interactBtn").addEventListener("click",performInteraction);
$("interactMobile").addEventListener("click",performInteraction);
const strategic=setupWorldMap({
 getState:()=>state,
 canOpen:()=>{if(labActive()){notify("F8 • wybierz strefę poligonu.");return false;}if(state.player.map!=="prologue_001"&&!(activeCampaignId&&(isBrzezinaDevMap(state.player.map)||isOldMillMap(state.player.map)||isNewCity(state.player.map)))){state.cityTask=null;standUp(state);return true;}notify("Dalsza podróż zostanie odblokowana wraz z zadaniem głównym.");return false;},
 onEnter:site=>{
  standUp(state);const point=site.map==="site-city1"&&cityBundle?START:{map:site.map,floor:0,x:site.map==="site-city1"?55:32,y:site.map==="site-city1"?76:22};
  Object.assign(state.player,point,{z:elevationAt(point.map,point.x,point.y,point.floor)});state.plotMode=false;state.selectedPlot=null;refreshPlotPanel();
  state.worldPosition={x:site.x,y:site.y};path=[];snapVisual();draw();
  notify("Wejście: "+site.name);
 },
 onExit:()=>{standUp(state);snapVisual();draw();},
 canTravel,
 travelCost:minutes=>Math.ceil(minutes/Math.max(.1,movementBurden().speed)),
 onStep:minutes=>{updateClock(minutes);hud();}
});
$("openWorldMap").addEventListener("click",()=>interfaceUI.closeOnOverlay());
const TRIP_KEY="valley.return.v1";
function excursionHome(s){
 const p=s.player,away=isSidePilot(p.map),back=s.objects?.[TRIP_KEY];
 if(p.floor!==0||s.worldMode||away&&(!back||back.floor!==0||!Number.isInteger(back.x)||!Number.isInteger(back.y)))return null;
 const hub=away?back.map:p.map;
 if(hub==="prologue_001"&&p.prologue?.awakening==="complete")return hub;
 if(hub==="brzezina_001"&&admittedBrzezina(s)||hub==="city_001"&&admittedCity(s))return hub;
 return null;
}
async function valleyAtlas(){
 const response=await fetch(mapsBase+"atlas-region-v1.json");
 if(!response.ok)throw Error("Nie udało się odczytać atlasu Doliny.");
 return response.json();
}
async function excursionVisual(map){
 const input=await ensureAgesInput(map);
 const visual=await prepareAgesVisual(input,input.config,input.config.seed);
 if(visual.art.status!=="ready")throw Error("Brak pełnej grafiki lokacji.");
 return visual;
}
async function travelExcursion(to){
 const id=activeCampaignId,home=excursionHome(state),from=state.player.map;
 if(!id||!home||storyTravelBusy||combatActive(state)||heroDefeated()||activeNpc||openingTreatment||state.paused||!canTravel())return;
 const returning=home===to;
 if(!returning&&!isSidePilot(to))return;
 storyTravelBusy=true;
 const overlay=$("campaignLoading");
 $("campaignLoadingTitle").textContent=returning?"Powrót z wyprawy":"Wyprawa po Dolinie Koronnej";
 $("campaignLoadingDetail").textContent="Przygotowanie trasy";overlay.hidden=false;
 cancelWorldInput();path=[];controls.stop();pressedMoveKeys.clear();keyboardQueued=keyboardDirection=null;
 try{
  const atlas=await valleyAtlas(),route=excursionRoute(atlas,from,home,to);
  if(!route)throw Error("Ta droga jest zamknięta.");
  const visual=returning?null:await excursionVisual(to);
  if(id!==activeCampaignId||state.player.map!==from||combatActive(state)||heroDefeated()||state.paused||home!==excursionHome(state))throw Error("Warunki podróży uległy zmianie.");
  const payload=structuredClone(captureCampaign()),s=payload.state,p=s.player;
  if(from===home)s.objects[TRIP_KEY]={map:home,floor:0,x:p.x,y:p.y};
  const point=returning?s.objects[TRIP_KEY]:visual.input.bundle.spawn,scene=mfsScene(to);
  if(!scene||!point||point.map!==to||point.floor!==0)throw Error("Brak dostępnej mapy docelowej.");
  const fauna=returning?[]:ensureFauna({...s,player:{...p,...point}},scene).actors.filter(a=>a.hp>0).map(a=>({...a,map:to,floor:0}));
  const actors=[...fauna,...npcWorld.actors(state,to),...(to===CITY_MAP?cityCrowd.actors.map(a=>({...a,map:to,floor:0})):[])];
  let dest,arrivals;
  for(const [dx,dy] of [[0,0],[1,0],[0,1],[-1,0],[0,-1]]){
   dest={map:to,x:point.x+dx,y:point.y+dy,floor:0};
   if(scene.blocked(dest.x,dest.y))continue;
   arrivals=planPartyPortal(s,p,dest,scene,actors,true);
   if(arrivals)break;
  }
  if(!arrivals)throw Error("Brak miejsca dla drużyny na końcu trasy.");
  for(const actor of arrivals)Object.assign(s.encounter.actors[actor.id],actor);
  Object.assign(p,dest,{z:elevationAt(to,dest.x,dest.y,0)});
  if(returning)delete s.objects[TRIP_KEY];
  s.camera={x:p.x+.5,y:p.y+.5,zoom:1};
  const duration=await walkRoad(s,route.minutes,route,atlas);
  if(!advanceEncounterClock(s,duration,"normal",duration*60)||p.vitals.hp<=0)throw Error("Odpocznij przed podróżą.");
  syncDynamicContracts(s);updateQuests(s,questCatalog(s));
  const loaded=loadGame(JSON.stringify(payload));
  if(!loaded||loaded.player.map!==to)throw Error("Nie udało się potwierdzić zapisu wyprawy.");
  registry.save(id,payload);
  if(visual){selectAgesVisual(visual);ensureFauna(loaded,scene);}
  applyCampaign(loaded);$("saveStatus").textContent="Zapisano podróż";
  notify($("location").textContent+" · "+duration+" min");
 }catch(error){console.error("Valley travel",error);notify(error.message);}
 finally{overlay.hidden=true;storyTravelBusy=false;draw();}
}

function openGameAtlas(){
 const canOpen=()=>!menuActive()&&!activeNpc&&!interiorLoading&&!combatActive(state)&&!strategic.active();
 if(!canOpen()){notify("Atlas jest dostępny poza rozmową, walką i ekranami gry.");return;}
 interfaceUI.closeOnOverlay();
 openAtlas({getDnsSnapshot:({atlas,areas})=>regionalDnsSnapshot(atlas,areas,{playerMap:state.player.map,clock:state.clock,cityActors:cityBundle?cityBackground:null,cityNamed:namedCityRuntime?.actors()??null,villageActors:villageRuntime?.actors??null,villageMarket:state.brzezina?.market??null,cityNamedMarket:state.cityEconomy?.market??null,cityCursor:cityNeedsClock.checkpoint(),villageCursor:npcWorld.readOnlyCursor("brzezina_001")}),getContext:()=>({excursion:activeCampaignId&&!openingTreatment&&excursionHome(state)?{home:excursionHome(state),travel:travelExcursion}:null,guide:sideRouteActive()&&valleyRoutes.has(agesSessionId)?valleyGuide(sideRouteLinks,state.player.map):null,mapId:state.player.map,campaign:!!activeCampaignId,exploration:state.exploration,knownMapIds:activeCampaignId?["prologue_001",...(admittedBrzezina(state)?["brzezina_001"]:[]),...(admittedCity(state)?["city_001"]:[])]:[]}),canOpen,onOpen:()=>{path=[];drag=null;keyboardQueued=null;keyboardDirection=null;pressedMoveKeys.clear();clearInterval(keyboardTimer);controls.stop();},onError:notify});
}
$("openWorldAtlas").addEventListener("click",openGameAtlas);
$("worldMapMobile").addEventListener("click",()=>{if(strategic.active())strategic.close();else openGameAtlas();});
const minimap=setupMinimap({getFrame:()=>({player:state.player,camera:state.camera,view:geometry(),fog:localExploration(),fixed:npcs,ambient:npcWorld.actors(state).length?npcWorld.actors(state):ambient.actors,focusId:ambient.focusId,gateStates:state.gateStates,route:path,questMarkers:activeQuestMarkers(null),hidden:!$("worldMapOverlay").hidden}),onRoute:minimapRoute,onCancel:()=>{path=[];draw();},onCenterMain:()=>{visual.manualPan=false;visual.cameraTargetX=visual.x;visual.cameraTargetY=visual.y;draw();}});
const controls=setupControls((dir,initial)=>{keyboardDirection=null;pressedMoveKeys.clear();
 if(menuActive()||activeNpc||interiorLoading||document.hidden||state.paused){keyboardQueued=null;return false;}
 if(!strategic.active()&&performance.now()<nextLocalStep){if(initial){path=[];keyboardQueued=dir;nextKeyboardTry=nextLocalStep;}return false;}
 keyboardQueued=null;return move(dir);
},mode=>{state.controlMode=mode;},inputDelay,()=>{keyboardQueued=null;});
const drawCharacterPreview=async(c,valid)=>{const a=playerAppearance;if(!await characterArt.prepareFrame(a)||!valid()||a!==playerAppearance)return false;const ctx=c.getContext("2d");ctx.clearRect(0,0,c.width,c.height);ctx.imageSmoothingEnabled=false;const frame=characterArt.draw(ctx,a,"south",false,96,164,150,0);c.dataset.heldMain=frame?.held?.main||"";c.dataset.heldOff=frame?.held?.off||"";c.dataset.gearArmor=frame?.gear?.armor||"";c.dataset.gearHead=frame?.gear?.headgear||"";return Boolean(frame);};
journalUI=setupJournal({getState:()=>state,catalog:()=>questCatalog(state),canOpen:()=>!combatActive(state)&&!menuActive()&&!activeNpc&&!interiorLoading&&!strategic?.active(),onOpen:()=>{path=[];drag=null;keyboardDirection=null;keyboardQueued=null;pressedMoveKeys.clear();clearInterval(keyboardTimer);controls.stop();interfaceUI.closeOnOverlay();},onClose:()=>{characterRedraw=true;},onTrack:()=>{updateJournalHud();characterRedraw=true;refreshMinimap(true);},onAbandon:()=>{syncDynamicContracts(state);updateJournalHud();characterRedraw=true;refreshMinimap(true);saveCurrent(true);}});
characterUI=setupCharacterSheet({getState:()=>state,onCareerChange:()=>saveCurrent(true),drawHero:drawCharacterPreview,canOpen:()=>!combatActive(state)&&!menuActive()&&!activeNpc&&!interiorLoading&&!strategic?.active(),onOpen:()=>{path=[];drag=null;keyboardDirection=null;keyboardQueued=null;pressedMoveKeys.clear();clearInterval(keyboardTimer);controls.stop();interfaceUI.closeOnOverlay();},onClose:()=>{characterRedraw=true;}});
inventoryUI=setupInventory({getState:()=>state,drawHero:drawCharacterPreview,drawCompanion:async(c,valid,id)=>{const j=manageableCompanion(state,id);if(!j)return false;const a=equippedArtwork(stagingAppearance({id,storyRole:"ally"}),j.inventory,j.equipment,j.vitals);if(!await characterArt.prepareFrame(a,"south","idle")||!valid())return false;const ctx=c.getContext("2d");ctx.clearRect(0,0,c.width,c.height);ctx.imageSmoothingEnabled=false;const frame=characterArt.draw(ctx,a,"south",false,96,164,150,0);c.dataset.heldMain=frame?.held?.main||"";c.dataset.heldOff=frame?.held?.off||"";c.dataset.gearArmor=frame?.gear?.armor||"";c.dataset.gearHead=frame?.gear?.headgear||"";return !!frame;},attributes:playerAttributes,canOpen:()=>!!openingTreatment&&!heroDefeated()||!combatActive(state)&&!menuActive()&&!activeNpc&&!interiorLoading&&!strategic?.active(),isDev:()=>!activeCampaignId&&document.body.dataset.interface==="dev",onOpen:()=>{path=[];drag=null;keyboardDirection=null;keyboardQueued=null;pressedMoveKeys.clear();clearInterval(keyboardTimer);controls.setMode(state.controlMode);controls.stop();$("objectPanel")?.remove();interfaceUI.closeOnOverlay();},onClose:()=>{characterRedraw=true;finishOpeningTreatment();},onConsume:(row)=>{if(openingTreatment&&row.itemId==="bandage"){openingTreatment.done=true;$("inventoryTraining").textContent="Opatrunek założony. Zamknij ekwipunek (I lub Esc), aby wrócić do Jasona.";}},onStudy:uid=>{if(openingTreatment)return {ok:false,message:"Najpierw zakończ ćwiczenie z bandażem."};const r=studyBook(state,uid);if(r.ok){refreshQuests();saveCurrent(true);hud();}return r;},onDrop:(uid,amount)=>openingTreatment?{ok:false,message:"Najpierw zakończ ćwiczenie z bandażem."}:dropItem(state,uid,amount),onChange:()=>{characterRedraw=true;$("inventoryMessage").textContent="Zmieniono ekwipunek.";return syncPlayerGear();}});
async function prepareCampaignFrame(){
 const started=performance.now(),deadline=started+5000;
 let heroWarmDone=false;Promise.resolve(heroWarmPromise||characterArt.preparePlayer(playerAppearance)).finally(()=>{heroWarmDone=true;});
 $("campaignLoadingDetail").textContent="Przygotowywanie pierwszej sceny…";
 do{await new Promise(r=>setTimeout(r,60));draw();const p=state.player,needsNature=(p.map==="city_001"&&cityBundle&&!natureArt)||(p.map==="prologue_001"&&prologueBundle&&!prologueArt),needsHero=!strategic.active()&&canvas.dataset.playerSprite!=="ctl"&&canvas.dataset.prologueLod!=="overview"&&characterArt.status()!=="fallback";if(performance.now()-started>=320&&!interiorLoading&&!needsNature&&!needsHero&&heroWarmDone)break;}while(performance.now()<deadline);
}
const narrative=getNarrative();
function pendingAwakening(){return !!activeCampaignId&&state.player.map==="prologue_001"&&needsAwakening(state.player.prologue);}
function setAwakeningMode(mode){awakeningLocked=mode!=="off";document.body.dataset.awakening=mode;for(const el of [$("gameHeader"),$("sidePanel"),$("touchControls"),$("interactMobile"),$("worldMapMobile"),$("minimapPanel"),...($("viewport")?.children||[])]){if(!el||el.id==="world"||el.id==="npcDialoguePanel")continue;if(awakeningLocked){if(!el.hasAttribute("data-awakening-inert")){el.dataset.awakeningInert=String(el.inert);el.inert=true;}}else if(el.hasAttribute("data-awakening-inert")){el.inert=el.dataset.awakeningInert==="true";delete el.dataset.awakeningInert;}}}
function resetAwakening(){openingTreatment=null;if($("awakeningHelp"))$("awakeningHelp").hidden=true;if($("inventoryTraining"))$("inventoryTraining").hidden=true;awakeningScene=null;awakeningDialogue=false;setAwakeningMode("off");$("awakeningShade")?.remove();}
function shade(){let el=$("awakeningShade");if(!el){el=document.createElement("div");el.id="awakeningShade";el.setAttribute("aria-hidden","true");document.body.append(el);}return el;}
function fade(el,from,to,ms){el.style.opacity=String(from);const duration=matchMedia("(prefers-reduced-motion: reduce)").matches?0:ms;if(!duration||typeof el.animate!=="function"){el.style.opacity=String(to);return Promise.resolve();}const a=el.animate([{opacity:from},{opacity:to}],{duration,fill:"forwards",easing:"ease-in-out"});return a.finished.catch(()=>{}).then(()=>{el.style.opacity=String(to);a.cancel();});}
async function blackOut(){const el=shade();el.dataset.phase="out";await fade(el,0,1,BLACK_OUT_MS);el.dataset.phase="black";}
function prepareAwakeningArt(){return awakeningArtPromise??=Promise.all([["south","sleep"],["south","rise"],["south","sit"],["south","idle"],["north","walk"],["north","idle"]].map(async ([d,c])=>[c,await characterArt.prepareFrame(playerAppearance,d,c)])).then(entries=>Object.fromEntries(entries));}
async function runPendingPrologue(){
 if(!activeCampaignId)return;
 const waking=pendingAwakening();if(waking)prepareAwakeningArt();
 if(!needsPrologue(state.player.prologue)){if(waking){const el=shade();el.style.opacity="1";el.dataset.phase="black";}return;}
 await narrative.play(undefined,waking?{handoff:blackOut}:{});
 const old=state.player.prologue;state.player.prologue=completePrologue(old);
 try{registry.save(activeCampaignId,captureCampaign());}catch(e){state.player.prologue=old;resetAwakening();throw Error("Nie zapisano ukończenia prologu. Możesz wznowić kampanię.");}
 if(!waking)notify(state.player.map==="prologue_001"?"Odzyskujesz przytomność przy ognisku.":"Prolog narracyjny ukończony — zachowano miejsce startu wcześniejszej kampanii.");
}
function beginOpeningTreatment(n,next){
 if(openingTreatment)return;
 const p=state.player,limits=vitalLimits(p);p.vitals=normalizeVitals(p.vitals,p);p.vitals.hp=Math.max(1,Math.min(p.vitals.hp,limits.hp-10));
 addItems(state.inventory,[{itemId:"bandage",quantity:1}],{owner:"gracz",origin:"jason.first-aid",legal:"legal"});
 openingTreatment={npc:n,next,done:false,memory:activeDialogueMemory};closeNPCDialogue(true);awakeningDialogue=false;setAwakeningMode("treatment");syncPlayerGear();
 $("awakeningHelp").hidden=false;$("inventoryTraining").hidden=false;$("inventoryTraining").textContent="Kliknij bandaż w plecaku, a następnie wybierz Użyj.";
 draw();
}
function finishOpeningTreatment(){
 const t=openingTreatment;if(!t?.done||inventoryUI?.active())return;
 openingTreatment=null;$("awakeningHelp").hidden=true;$("inventoryTraining").hidden=true;awakeningDialogue=true;setAwakeningMode("dialogue");activeNpc=t.npc;activeDialogueMemory=t.memory;activeNpc.talking=true;dialogueCamera(activeNpc);showNPCDialogue(t.npc,t.next);$("dialogueContent")?.querySelector(".dialogue-choice")?.focus({preventScroll:true});
}
function characterTab(tab){
 if(openingTreatment)return;
 inventoryUI?.close();journalUI?.close();characterUI?.close();
 if(tab==="inventory")inventoryUI?.open();else if(tab==="tasks")journalUI?.open();else if(tab==="skills")characterUI?.open();else if(tab==="map")openGameAtlas();
}
async function runAwakening(){
 if(!pendingAwakening())return;
 setAwakeningMode("animation");path=[];drag=null;controls.stop();keyboardQueued=null;keyboardDirection=null;pressedMoveKeys.clear();
 const el=shade();el.style.opacity="1";el.dataset.phase="black";
 const scene=mfsScene(state.player.map),bedroll=scene&&[...scene.objects.values()].find(o=>o.id==="prologue_001.obj.bedroll");
 const jason=nearbyDialogueActor(scene,state.player,graphForActor,6,o=>o.id===JASON?interactionActorMarker(state,o,true):null);
 if(!bedroll||!jason)throw Error("Brak posłania lub Jasona w scenie przebudzenia.");
 const g=bedroll.geometry,bed={x:g.x+(g.w||1)/2,y:g.y+(g.h||1)/2},spawn={x:state.player.x+.5,y:state.player.y+.5};
 const ready=await prepareAwakeningArt();canvas.dataset.awakeningArt=ready.sleep&&ready.rise?"ready":"fallback";
 const frame=ms=>{const a=awakeningFrame(ms,bed,spawn);if(!ready[a.clip]){a.clip=ready.sit&&a.clip!=="walk"?"sit":"idle";a.rotation=0;}return a;};
 awakeningScene=frame(0);draw();
 el.dataset.phase="in";const reveal=fade(el,1,0,BLACK_IN_MS);
 const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches,duration=reduced?1200:AWAKENING_MS;
 await new Promise(resolve=>{let start=null,last=-Infinity;function tick(now){if(start===null)start=now;const elapsed=Math.min(duration,now-start);if(now-last>=40||elapsed>=duration){prologueFXTime+=Math.max(0,Math.min(100,now-last));awakeningScene=frame(elapsed/duration*AWAKENING_MS);draw(true);last=now;}if(elapsed<duration)requestAnimationFrame(tick);else resolve();}requestAnimationFrame(tick);});
 await reveal;el.remove();awakeningScene=null;awakeningDialogue=true;setAwakeningMode("dialogue");draw();
 // Separate authored opening; ordinary/recruitment dialogue remains proximity-gated.
 jason.dialogue=jasonAwakening;
 showNPCDialogue(jason,jason.dialogue.start);$("npcDialoguePanel")?.querySelector(".dialogue-choice")?.focus({preventScroll:true});
}
const mainMenuUI=setupCampaignMenu({registry,onIntro:playWorldIntro,onNarrative:runPendingPrologue,onPrepare:prepareCampaignFrame,onEnter:runAwakening,onAbort:resetAwakening,onCreate:createNamed,onLoad:loadNamed,onDev:startDev,onLab:startLab,onBrzezina:startBrzezinaPreview,onAges:()=>startAgesPreview(false),onAgesSame:()=>startAgesPreview(true),onAgesResume:()=>startAgesPreview(true,true),onPreview:startProloguePreview,onResetPreview:resetProloguePreview,onResume:()=>draw(),onSettings:mode=>controls.setMode(mode)});
$("movementPace").onclick=cycleMovementPace;
$("quickInventory").onclick=()=>inventoryUI?.open();$("awakeningInventory").onclick=()=>inventoryUI?.open();
for(const b of document.querySelectorAll("[data-character-tab]"))b.onclick=()=>characterTab(b.dataset.characterTab);
 $("quickMenu").onclick=()=>togglePauseMenu();
 $("quickUse").onclick=()=>combatActive(state)?combatInput("light"):useEquippedAt();
 $("deathMenu").addEventListener("cancel",e=>e.preventDefault());
 $("deathReload").onclick=()=>{if(!livingCheckpoint())return;$("deathMenu").close();mainMenuUI.loadSession(()=>activeCampaignId?loadNamed(activeCampaignId):labActive()?startLab():activeAgesSession?startAgesPreview(true,true,currentAgesId()):startDev());};
 $("deathMain").onclick=()=>returnToMenu("Load");
 $("deathNew").onclick=()=>returnToMenu("New");
 $("pauseMenu").addEventListener("cancel",e=>{e.preventDefault();togglePauseMenu();});
 $("pauseMenu").addEventListener("click",e=>{const action=e.target.closest("[data-pause]")?.dataset.pause;if(!action)return;if(action==="save"){if(saveCurrent())togglePauseMenu();return;}togglePauseMenu();if(action==="main")returnToMenu();else if(action==="load")returnToMenu("Load");else if(action==="new")returnToMenu("New");else if(action==="settings")returnToMenu("Settings");else if(action==="tools"){$("menuBtn").click();}else if(action==="mode"){$("interfaceMode").click();}else if(action==="pace"){cycleMovementPace();}});
 $("playerMana").onclick=()=>{$("objectPanel")?.dataset.magic?closeObjectPanel():showMagicPanel();};
window.addEventListener("keydown",e=>{
 if(e.code==="F8"&&labActive()&&!e.repeat){e.preventDefault();if($("labPanel")?.open)closeLab();else{if($("labPanel"))closeLab();openLab();}return;}
 if($("labPanel"))return;
 if($("tradePanel")||$("craftPanel"))return;
 if($("estatePanel"))return;
 if(tutorialActive())return;
 if(openingTreatment){if(!e.repeat&&e.code==="KeyI"){e.preventDefault();inventoryUI.active()?inventoryUI.close():inventoryUI.open();}else if(!inventoryUI.active()){e.preventDefault();}return;}
 if(awakeningLocked){if(awakeningDialogue){if(e.code==="Escape"&&!e.repeat){e.preventDefault();closeNPCDialogue();return;}if(!e.repeat&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&/^[1-9]$/.test(e.key)){e.preventDefault();$("npcDialoguePanel")?.querySelectorAll(".dialogue-choice")[Number(e.key)-1]?.click();return;}if(["Tab","Enter","Space"].includes(e.code))return;if(e.target?.closest?.(".dialogue-speech,.dialogue-choices")&&["ArrowUp","ArrowDown","PageUp","PageDown","Home","End"].includes(e.code))return;}e.preventDefault();return;}
 if($("objectPanel")){if((e.code==="Escape"||e.code==="KeyK"&&$("objectPanel").dataset.magic)&&!e.repeat){e.preventDefault();closeObjectPanel();}return;}
 if(journalUI?.active()){if(e.code==="KeyJ"&&!e.repeat&&!e.target?.matches?.("input,select,textarea")){e.preventDefault();journalUI.close();}return;}
 if(characterUI?.active()){if(e.code==="KeyC"&&!e.repeat&&!e.target?.matches?.("input,select,textarea")){e.preventDefault();characterUI.close();}return;}
 if(inventoryUI?.active()){if(e.code==="KeyI"&&!e.repeat&&!e.target?.matches?.("input,select,textarea")){e.preventDefault();inventoryUI.close();}return;}
 if(e.code==="Escape"&&!e.repeat&&$("pauseMenu").open){e.preventDefault();togglePauseMenu();return;}
 if(document.body.dataset.panelOpen==="true"&&e.code==="Escape"&&!e.repeat){e.preventDefault();interfaceUI.closeOnOverlay();return;}
 if(menuActive())return;
 if(!activeNpc&&!strategic?.active()&&!e.target?.matches?.("input,select,textarea")){if(e.code==="KeyV"&&!e.repeat){e.preventDefault();cycleMovementPace();return;}if(e.code==="ShiftLeft"||e.code==="ShiftRight"){shiftSprint=true;refreshMovementPace();}}
 if(e.code==="Escape"&&$("partyDock").dataset.open==="true"){e.preventDefault();setPartyExpanded(false);return;}
 if(e.code==="KeyI"&&!e.repeat&&!e.target?.matches?.("input,select,textarea")){e.preventDefault();inventoryUI?.open();return;}
 if(e.code==="KeyC"&&!e.repeat&&!e.target?.matches?.("input,select,textarea")){e.preventDefault();characterUI?.open();return;}
 if(e.code==="KeyJ"&&!e.repeat&&!e.target?.matches?.("input,select,textarea")){e.preventDefault();journalUI?.open();return;}
 if(activeNpc){if(e.code==="Escape"&&!e.repeat){e.preventDefault();closeNPCDialogue();}else if(!e.repeat&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&/^[1-9]$/.test(e.key)){const option=$("npcDialoguePanel")?.querySelectorAll(".dialogue-choice")[Number(e.key)-1];if(option){e.preventDefault();option.click();}}else if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","KeyW","KeyA","KeyS","KeyD","KeyM","KeyE"].includes(e.code)&&!(e.target?.closest?.(".dialogue-speech,.dialogue-choices")&&["ArrowUp","ArrowDown"].includes(e.code)))e.preventDefault();return;}
 if(e.code==="Escape"&&!e.repeat&&strategic.active()){e.preventDefault();strategic.close();return;}
 if(e.code==="Escape"&&!e.repeat){e.preventDefault();togglePauseMenu();return;}
 if(!combatActive(state)&&!strategic.active()&&!e.repeat&&!e.target?.matches?.("input,select,textarea")){if(/^Digit[1-8]$/.test(e.code)){e.preventDefault();activateQuickSlot(Number(e.key)-1);return;}if(e.code==="KeyB"&&(state.player.map==="brzezina_001"||estates?.indoors())){e.preventDefault();showProperty();return;}
 if(e.code==="KeyF"){
  e.preventDefault();
  const id=estates?.current()?.id;
  if(id&&estates.get()[id]?.job&&estates.nearby(estates.get()[id])){
   try{
    path=[];estates.change(id,"work");syncPlayerGear(true);
    const j=estates.get()[id].job;
    notify(saveCurrent(true)?j?"Budowa · "+Math.floor(100*j.done/j.total)+"%":"Prace ukończone.":"Nie zapisano prac. Ponów zapis.");draw();
   }catch(error){notify(error.message);}
   return;
  }
  useEquippedAt();return;}}
 if(combatActive(state)&&["KeyF","KeyG","KeyB","KeyP","KeyQ","KeyR","Space"].includes(e.code)&&!e.repeat&&!e.target?.matches?.("input,select,textarea")){e.preventDefault();if(e.code==="Space"){releaseMouseGuard();state.paused=!state.paused;draw();}else combatInput({KeyF:"light",KeyG:"heavy",KeyB:"block",KeyP:"parry",KeyQ:"dodge",KeyR:"counter"}[e.code]);return;}
 if(e.code==="KeyK"&&!e.repeat&&!e.target?.matches?.("input,select,textarea")){e.preventDefault();showMagicPanel();return;}
 if(e.code==="KeyM"&&!e.repeat&&!e.target?.matches?.("input,select,textarea")){e.preventDefault();if(strategic.active())strategic.close();else openGameAtlas();return;}
 if(e.code==="KeyE"&&!e.repeat&&!e.target?.matches?.("input,select,textarea")){e.preventDefault();performInteraction();return;}
 if(!KEY_DIRECTIONS[e.code]||e.target?.matches?.("input,select,textarea"))return;e.preventDefault();
 if(pressedMoveKeys.has(e.code))return;
 pressedMoveKeys.add(e.code);const dir=keyboardMove(pressedMoveKeys);keyboardDirection=dir;keyboardQueued=dir;
 if(!dir)return;
 if(strategic.active()){move(dir);keyboardQueued=null;nextKeyboardTry=performance.now()+inputDelay(dir);return;}
 nextKeyboardTry=Math.max(performance.now()+32,nextLocalStep);
});
window.addEventListener("keyup",e=>{if(e.code==="ShiftLeft"||e.code==="ShiftRight"){shiftSprint=e.shiftKey;refreshMovementPace();}if(!KEY_DIRECTIONS[e.code])return;pressedMoveKeys.delete(e.code);keyboardDirection=keyboardMove(pressedMoveKeys);if(pressedMoveKeys.size&& !keyboardDirection)keyboardQueued=null;});
function cancelKeyboardInput(){shiftSprint=false;queuedCombatAction=null;refreshMovementPace();keyboardDirection=null;keyboardQueued=null;pressedMoveKeys.clear();clearInterval(keyboardTimer);controls.stop();}
window.addEventListener("blur",cancelKeyboardInput);document.addEventListener("visibilitychange",()=>{if(document.hidden)cancelKeyboardInput();});
let companionTick=performance.now();setInterval(()=>{const now=performance.now(),dt=Math.min(100,now-companionTick);companionTick=now;if(!menuActive()&&!activeNpc&&!state.paused&&!document.hidden&&!strategic.active()&&!interiorLoading&&stepCompanionMovement(state,companionScene(),dt)&&!quietPrologueOverview()){characterRedraw=true;}},25);
setInterval(()=>{if(!menuActive()&&!activeNpc&&!state.paused&&!document.hidden&&path.length&&!strategic.active()&&!interiorLoading&&performance.now()>=Math.max(nextPathStep,nextLocalStep)){nextPathStep=performance.now()+8;const route=path,goal=route.at(-1),step=route.shift(),p=state.player,dx=step.x-p.x,dy=step.y-p.y;
  const dir=Object.keys(MOVE_VECTORS).find(k=>MOVE_VECTORS[k][0]===dx&&MOVE_VECTORS[k][1]===dy);
  if(!dir||!move(dir,true)){
   const retries=retryCounts.get(route)||0;
   path=[];
   if(dir&&retries<3&&!menuActive()&&!activeNpc&&!combatActive(state)&&movementBurden().movable&&document.body.dataset.panelOpen!=="true"){
    const replacement=planLocalRoute(goal).path;
    if(replacement.length&&replacement.at(-1).x===goal.x&&replacement.at(-1).y===goal.y){
     path=replacement;retryCounts.set(path,retries+1);nextPathStep=performance.now()+150;
    }
   }
   if(!path.length&&!combatActive(state))notify("Droga do celu jest zablokowana.");
   draw();
  }
 }},25);
setInterval(()=>{if(!menuActive()&&!interiorLoading&&!state.paused&&!document.hidden){const minutes=encounterSecond(state,{playerExerting:performance.now()-lastFastStep<1050});if(minutes)advanceEncounterClock(state,minutes,combatActive(state)?"high":"normal");syncPlayerGear();characterRedraw=true;refreshQuests();tryJasonReaction();hud();if(!interiorLoading&&++activeSeconds>=300){if(!saveCurrent(true))activeSeconds=240;}}},1000);
setInterval(()=>{if(menuActive()||activeNpc||interiorLoading||state.paused||strategic.active()||document.hidden){queuedCombatAction=null;return;}const guardChanged=mouseGuardHeld&&combatActive(state)&&!combatDefense(state).blocking&&!combatDefense(state).guard&&!state.encounter.playerCooldown&&playerCombatAction(state,"block",mfsScene(state.player.map)).ok;const r=stepEncounter(state,mfsScene(state.player.map),{moveCompanion:false,storyCamp:!!activeCampaignId,queuedAction:queuedCombatAction});if(resolveVillageEncounter(state)){refreshQuests();r.changed=true;}if(r.queuedResult||!combatActive(state))queuedCombatAction=null;acceptCombatFeedback(r.feedback);if(r.queuedResult)applyCombatInputResult(r.queuedResult,false);const regional=stepRegionalCombat(state,mfsScene(state.player.map));acceptCombatFeedback(regional.feedback);if(r.changed||guardChanged||regional.changed){syncPlayerGear();const messages=[...r.events,...regional.events];if(messages.length)notify(messages.at(-1));if(!quietPrologueOverview()||messages.length||guardChanged)draw();encounterHud();}},250);
let lastNpcTick=-Infinity,lastNpcMap=null,lastCityCatchUp=-Infinity;
setInterval(()=>{
 // A saved backlog is campaign time already elapsed; finish it in bounded
 // batches even when the player is paused, without advancing the clock.
 if(cityNeedsClock.pending()&&!document.hidden&&performance.now()-lastCityCatchUp>=200){lastCityCatchUp=performance.now();syncCityNeeds();if(isNewCity(state.player.map))characterRedraw=true;}
 if(menuActive()||interiorLoading||state.paused||strategic.active()||document.hidden)return;
 if(activeNpc&&!npcWorld.actors(state).includes(activeNpc))return;
 const now=performance.now(),cadence=npcWorld.cadence(state);
 if(cadence>40&&lastNpcMap===state.player.map&&now-lastNpcTick<cadence)return;
 lastNpcMap=state.player.map;lastNpcTick=now;
 const panel=$("objectPanel"),focus=activeNpc?.id||panel?.dataset.villager||(panel?.querySelector("#cityNpcGreet")?panel.dataset.speaker:null);
 const refugees=activeCampaignId&&admittedBrzezina(state)&&isBrzezinaDevMap(state.player.map)&&stepRefugees(state,brzezinaBundle,npcWorld.actors(state),now);
 const changed=npcWorld.tick(state,now,focus,path);
 if(changed!==null){if((changed||refugees)&&!quietPrologueOverview())characterRedraw=true;return;}
  const changedFixed=stepNPCs(npcs,state.player,state.clock,now,state.gateStates,ambient.actors);
 let changedAmbient=false;
 if(state.player.map==="site-city1"||state.player.map.startsWith("interior-city1-")){
  const view=geometry();
  const created=syncAmbientPopulation(ambient,state.player,state.camera,view,state.clock,now,npcs,state.gateStates);
  const observed=observeAmbientPopulation(ambient,state.player,state.camera,view,now);
  const walked=moveAmbientPopulation(ambient,state.player,state.camera,view,state.clock,now,npcs,state.gateStates);
  changedAmbient=created||observed||walked;
 }
 if((changedFixed||changedAmbient)&&!quietPrologueOverview())characterRedraw=true;
},40);
new ResizeObserver(resize).observe(canvas);
setupTutorial({canAuto:()=>!!activeCampaignId&&!heroDefeated()&&!awakeningLocked&&!document.hidden&&document.body.dataset.mainMenu!=="true"&&$("campaignLoading").hidden&&$("narrativeScreen").hidden});
 document.addEventListener("click",e=>{if(e.target.closest?.("#minimapToggle,#minimapExpand,#minimapFind"))enqueueTutorial("map");});
 setInterval(()=>{if(!visual.active&&!objectMotion&&!menuActive()&&!interiorLoading&&!activeNpc&&!dialogueMotion&&!combatActive(state))pumpTutorial();},300);
 snapVisual();refreshPlotPanel();primePopulation();resize();interiorArt.prime();requestAnimationFrame(animateVisual);startStartup().then(()=>mainMenuUI.initialize(),error=>{console.error("Startup",error);$("bootLoading").hidden=true;$("bootContinue").hidden=true;document.body.dataset.startup="menu";$("mainMenu").inert=false;mainMenuUI.initialize();});
if(cityBundle){$("status").textContent=document.title.split(" — ").at(-1);notify("Koronogród r2 — mapa MFS");}else if(cityError){notify("Koronogród r2 niedostępne — wczytano wersję awaryjną");$("mfsTestStatus").textContent+=" · City r2: "+cityError.message;}

// Optional NTL graphics load after the first playable frame; legacy artwork remains available.
if(cityBundle)prepareNature(cityBundle,{base:new URL("../",import.meta.url)}).then(art=>{natureArt=art;if(state.player.map==="city_001")draw();});
