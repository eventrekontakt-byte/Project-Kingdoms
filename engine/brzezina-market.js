import {BAKERY_ENTERPRISE} from "./npc-enterprise.js?v=1.0.0";
import {marketFor} from "./npc-market.js?v=1.2.0";
import {roster} from "./brzezina-residents.js?v=1.1.0";
export const {marketState,settle,supplyNeeds,quote,openShop,offers,exchange,exchangeBasket,tradeInfo,marketPanel,deliveryProspects,enterpriseStatus}=
 marketFor(roster.filter(r=>r.home||r.innGuest),"inn","brzezina.market",state=>state.brzezina,BAKERY_ENTERPRISE);
