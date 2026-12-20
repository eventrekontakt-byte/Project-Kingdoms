import {marketFor} from "./npc-market.js?v=1.1.0";
import {roster} from "./brzezina-residents.js?v=1.0.0";
export const {marketState,settle,quote,openShop,offers,exchange,marketPanel}=
 marketFor(roster.filter(r=>r.home),"inn","brzezina.market",state=>state.brzezina);
