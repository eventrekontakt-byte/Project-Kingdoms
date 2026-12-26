// A distinct Project Kingdoms parchment interface, with native keyboard modal behavior.
const kinds={quest:"Zadanie",contract:"Zlecenie gospodarcze",info:"Wieści"};
const make=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e;};
const css=`
#noticeBoard{width:min(980px,94vw);max-height:90dvh;padding:0;border:1px solid #aa8550;border-radius:5px;background:#1e1b17;color:#ecddc0;box-shadow:0 12px 70px #000b;font-family:Georgia,serif;overflow:auto}
#noticeBoard::backdrop{background:#080604bd}
#noticeBoard header{position:sticky;top:0;z-index:2;display:flex;align-items:center;justify-content:space-between;padding:15px 20px;background:#252017;border-bottom:1px solid #8e7147;gap:12px}
#noticeBoard h2,#noticeBoard h3{margin:0;color:inherit;font-family:Georgia,serif}
#noticeBoard header h2{font-size:clamp(20px,3vw,30px)}
#noticeBoard .nb-layout{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);align-items:start}
#noticeBoard .nb-papers{padding:24px 18px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:22px 15px;align-content:start;min-height:320px;background:repeating-linear-gradient(0deg,#241a14 0px,#422c1e 2px,#4b3425 5px,#3d2b20 67px,#261b15 70px);border-right:4px solid #735336}
#noticeBoard .nb-card{position:relative;display:flex;flex-direction:column;align-items:flex-start;justify-content:center;text-align:left;color:#3c291b;white-space:normal;min-height:118px;padding:17px 13px 15px;border:1px solid #a68a59;background:radial-gradient(ellipse at 42% 34%,#f2dfb6,#e1c695 77%,#b89563);border-radius:1px 5px 2px 6px;box-shadow:2px 5px 9px #080604a0;transform:rotate(-1.5deg);transition:transform .12s,box-shadow .12s;cursor:pointer}
#noticeBoard .nb-card:nth-child(even){transform:rotate(1.7deg)}
#noticeBoard .nb-card::before{content:"";position:absolute;top:5px;left:48%;width:7px;height:7px;border-radius:50%;background:#885339;box-shadow:0 1px 2px #302010}
#noticeBoard .nb-card:hover,#noticeBoard .nb-card:focus-visible,#noticeBoard .nb-card[aria-pressed=true]{outline:2px solid #f9d98e;box-shadow:0 0 17px #eac377a0;transform:rotate(0) translateY(-2px);background:#f5e2bd}
#noticeBoard .nb-kind{font-size:11px;letter-spacing:.07em;text-transform:uppercase;color:#78482e;margin-bottom:7px}
#noticeBoard .nb-card strong{font-size:16px;line-height:1.15}
#noticeBoard .nb-signature{font-size:13px;font-style:italic;margin-top:8px;opacity:.85}
#noticeBoard .nb-details{padding:24px;min-width:0;position:sticky;top:70px}
#noticeBoard .nb-details h3{font-size:25px;line-height:1.15;margin:8px 0 16px}
#noticeBoard .nb-details p{color:#e1cdae;line-height:1.6;margin:12px 0;white-space:normal}
#noticeBoard .nb-details .nb-kind{color:#d5b078}
#noticeBoard .nb-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:20px}
#noticeBoard .nb-status{margin:0;padding:10px 20px;min-height:40px;border-top:1px solid #594735;color:#f0d7a1}
#noticeBoard .nb-close,#noticeBoard .nb-take{background:#493521;border:1px solid #b39460;color:#f3e0bb;border-radius:3px;padding:9px 14px;cursor:pointer;font:inherit}
#noticeBoard .nb-take:hover,#noticeBoard .nb-close:hover{background:#765732}
@media(max-width:620px){#noticeBoard .nb-layout{display:flex;flex-direction:column}#noticeBoard .nb-papers{width:100%;box-sizing:border-box;min-height:0;max-height:38dvh;overflow:auto;border-right:0;border-bottom:3px solid #735336;padding:16px;gap:13px}#noticeBoard .nb-card{min-height:100px}#noticeBoard .nb-details{position:static;padding:16px}#noticeBoard .nb-details h3{font-size:21px}}
`;
export function openNoticeBoard({getNotices,take,onClose,location="Brzezina"}){
 if(document.getElementById("noticeBoard"))return;
 if(!document.getElementById("noticeBoardStyle")){const style=make("style");style.id="noticeBoardStyle";style.textContent=css;document.head.append(style);}
 const dlg=make("dialog");dlg.id="noticeBoard";dlg.setAttribute("aria-labelledby","noticeBoardTitle");
 const header=make("header"),heading=make("h2",null,"Tablica ogłoszeń · "+location);heading.id="noticeBoardTitle";
 const close=make("button","nb-close","Zamknij ×");close.type="button";close.onclick=()=>dlg.close();header.append(heading,close);
 const layout=make("section","nb-layout"),papers=make("div","nb-papers"),details=make("article","nb-details"),status=make("p","nb-status");status.setAttribute("role","status");layout.append(papers,details);dlg.append(header,layout,status);
 let selected=null;
 const render=()=>{const cards=getNotices();if(!cards.some(c=>c.id===selected))selected=cards[0]?.id??null;papers.replaceChildren();details.replaceChildren();
  for(const c of cards){const b=make("button","nb-card");b.type="button";b.dataset.noticeId=c.id;b.setAttribute("aria-pressed",String(c.id===selected));b.append(make("span","nb-kind",kinds[c.kind]),make("strong",null,c.title),make("span","nb-signature",c.issuer));b.onclick=()=>{selected=c.id;render();[...papers.children].find(e=>e.dataset.noticeId===c.id)?.focus({preventScroll:true});};papers.append(b);}
  const c=cards.find(n=>n.id===selected);if(!c){details.append(make("p",null,"Brak aktualnych ogłoszeń."));return;}
  details.append(make("span","nb-kind",kinds[c.kind]),make("h3",null,c.title),make("p",null,c.text),make("p","nb-signature","— "+c.issuer));
  if(c.deadlineText)details.append(make("p",null,c.deadlineText));
  if(c.rewardText)details.append(make("p",null,"Nagroda: "+c.rewardText));
  if(c.requirement)details.append(make("p",null,"Potrzebne: "+c.requirement));
  if(c.kind!=="info"){details.append(make("p",null,"Pierwszy cel: porozmawiaj ze zleceniodawcą."));const actions=make("div","nb-actions"),b=make("button","nb-take","Zabierz ogłoszenie");b.type="button";b.onclick=()=>{const result=take(c.id);status.textContent=result.message;render();if(result.ok)papers.querySelector("[aria-pressed=true]")?.focus({preventScroll:true});};actions.append(b);details.append(actions);}
 };
 dlg.addEventListener("close",()=>{dlg.remove();onClose?.();},{once:true});document.body.append(dlg);render();dlg.showModal();
}
