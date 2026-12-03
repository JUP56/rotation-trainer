import { iconWith, auraWith } from '../core/icons';
import { gameIcon } from '../core/gameIcons';
import { $, store, rnd, ch, pick, R, rr, sec, RM } from '../core/util';
import { floatText, burst, bolt, nova } from '../render/domFx';
import { sound } from '../render/sound';
import { mountCallouts } from '../render/callout';
import { mountTooltips } from '../render/tooltip';
import { targetFrameHTML } from '../render/unitFrames';
import { createKeybinds, actionForKey, keyOfEvent, keyShort, keyLabel } from '../input/keybinds';
import { mountKeybindMode, listenPointerBinds } from '../input/keybindMode';
import { bus } from '../core/events';
import { compactSteps, markFocus, tutorHTML } from './tutor';
import { loadGcd, nextGcd, gcdLabel } from './gcdTimer';
import type { Fight, DefineSpec, DebOpts, Session } from './types';
import { mountRetailTabs } from './tabs-retail';
import { mountForeverTabs } from './tabs-forever';

/**
 * The practice engine every trainer runs on, retail and WoW Forever alike: fight
 * simulation, HUD, practice and tutor modes, hints, the spell map and results. A spec
 * module (src/specs/<spec>/spec.js) supplies the data and rules; this file supplies
 * everything else. G marks the retail-only parts (shared fight framework, proc overlays,
 * combat text, DPS meter, sound, target picking); the reference tabs live in
 * tabs-retail.js and tabs-forever.js.
 */
export function trainer(V: string, defineSpec: DefineSpec, game: 'forever' | 'retail') {
const G = game === 'retail';
// Helpers with no set-up work, declared first so spec set-up can use them.
const legendHTML=()=>Object.entries(SP).map(([k,s])=>`<span><i style="background:${s.c}"></i>${k} · ${s.n}</span>`).join('');
const sStreak=()=>{let n=0;for(let i=sess.log.length-1;i>=0&&sess.log[i].ok;i--)n++;return n};
const shade=(h,p)=>{const n=parseInt(h.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const f=p<0?0:255,t=Math.abs(p);r=Math.round(r+(f-r)*t);g=Math.round(g+(f-g)*t);b=Math.round(b+(f-b)*t);return'#'+((1<<24)|(r<<16)|(g<<8)|b).toString(16).slice(1)};
// The engine API a spec's set-up may use (getters for state that changes or is declared later).
const E = { baseFight, ttdOf, coreStep, bolt, burst, nova, renderSAO, aura, get slot() { return slot; }, get SIT() { return SIT; }, get cur() { return cur; }, get lastHud() { return lastHud; }, get nudge() { return nudge; }, get wsel() { return T?.wsel; } };
let T = null; // the reference tabs, mounted once the page is set up
const S = defineSpec(V, E);
const { ICONS, CAST, RULE, NUDGE, VARS, decide, SP, NS, DEF_ST, MX, MY, onTargetDeath, onNewPack, simStep, newFight, view, CAT, AGL, GLY, BAR1, BAR2, DEB, morph, CDMAX, CDK, chargeOf, blockOf, glowOf, spellFx, cdTimes, renderRes, hudExtra, tutorSteps, mapAct, descState, hintsFor, BOOL, genState, CLS, BAR_COLS } = S;

// Spell keys: the spec's defaults plus any the player has rebound (input/keybinds.ts).
// The bars show the game's short form ("s1" for Shift+1); lists and labels use keyLabel.
const KB = createKeybinds(NS, Object.fromEntries(Object.entries(SP).map(([k, s]) => [k, s.k])), [...BAR1, ...BAR2]);
const syncKeys = () => { for (const k in SP) SP[k].k = keyShort(KB.keyOf(k)); };
syncKeys();

const NOGCD=S.NOGCD||[],ERR=S.ERR||{},errOf=S.errOf||(why=>ERR[why]),OKTXT=S.OKTXT||{},COST=S.BARCOST||{},costTip=S.costTip||(k=>COST[k]?' · '+COST[k]+' energy':'');
const NORES=S.NORES||[],NOUSE=S.NOUSE||[],SWEEP_BLOCKED=S.SWEEP_BLOCKED||[],GCD_MS=S.GCD_MS||(G?1100:1000),SWEEP_SKIP=S.SWEEP_SKIP||NOGCD;
const onCd=S.onCd||((k,s)=>!!CDK[k]&&!s[CDK[k]]);
// Words that differ by spec: "spell" for casters, "ability" otherwise.
const SPELL=S.SPELL||(G?'spell':'ability'),SPELLW=SPELL==='ability'?'abilities':SPELL+'s',ANSPELL=(/^[aeiou]/.test(SPELL)?'an ':'a ')+SPELL;
const RESTXT=S.RESTXT||{sharp:'switch fight type',harder:'another fight type with the GCD timer on'};
const ruleTx=S.ruleTx||(r=>RULE[r]);
// Spell map slider steps (1 unless a spec says otherwise).
const MAPSTEP=S.MAPSTEP||{energy:5,hp:5};
const nudge=r=>NUDGE[r];
const GLOWTXT=S.GLOWTXT||(G?'Proc glows':'Ability glows');
/* ---------- map ---------- */
function mapHTML(st,xv,yv,small,mask?){
 const X=VARS[xv],Y=VARS[yv]; const cols=X.v.length;
 let h=`<div class="axt">${Y.l} ↓ · ${X.l} →</div><div class="map" style="grid-template-columns:${small?'34px':'48px'} repeat(${cols},minmax(0,1fr))">`;
 h+='<div></div>'+X.v.map(x=>`<div class="ax">${x}</div>`).join('');
 const near=(arr,val)=>arr.reduce((b,x)=>Math.abs(x-val)<Math.abs(b-val)?x:b,arr[0]);
 const mx=near(X.v,st[xv]),my=near(Y.v,st[yv]);
 Y.v.forEach(y=>{h+=`<div class="ax">${y}</div>`;X.v.forEach(x=>{const s={...st,[xv]:x,[yv]:y};const me=x===mx&&y===my;const[a]=decide(me?st:s);
  if(me&&mask){h+=`<div class="cell me q" data-x="${x}" data-y="${y}" data-me="1" title="Your state: answer to reveal">?</div>`;return}
  h+=`<div class="cell${me?' me':''}" data-x="${x}" data-y="${y}"${me?' data-me="1"':''} style="background:${SP[a].c};color:${SP[a].t}" title="${SP[a].n}">${small&&a.length>2?a.slice(0,2):a}</div>`})});
 return h+'</div>';
}
let mapSt=store.get(NS+'map',{...DEF_ST}); let ax=store.get(NS+'ax',{x:MX,y:MY});
if(!VARS[ax.x]||!VARS[ax.y])ax={x:MX,y:MY};
for(const k in DEF_ST)if(!(k in mapSt))mapSt[k]=DEF_ST[k];
/* ---------- fight framework (retail): fight types, enemies, events, deaths ---------- */
// Fight types: retail's come from the engine's fight framework, Forever's from each spec's own fight model.
const FOC=!G?null:V==='m'?{pack:'Trash packs (5 enemies)',big:'Big pull (5 tougher enemies)',mboss:'Dungeon boss'}:{boss:'Raid boss',cleave:'Cleave (2–3 bosses)',adds:'Boss with add waves'};
const FTN=G?FOC:{raid:'Raid boss',dungeon:'Dungeon',world:'Open world'},FOCUSN=G?FOC:{raid:'Raid',dungeon:'Dungeon',world:'Open world'},FDEF=Object.keys(FTN)[0];
if(G)$('focus').innerHTML=Object.entries(FOC).map(([k,n])=>`<option value="${k}">${n}</option>`).join('');
const EVR={boss:{mv:.05,hit:.05,cast:.02},cleave:{mv:.06,hit:.06,cast:.03},adds:{mv:.06,hit:.06,cast:.05},pack:{mv:.05,hit:.08,cast:.10},big:{mv:.06,hit:.11,cast:.10},mboss:{mv:.07,hit:.07,cast:.05}};
let FIGHT=null;
function mkMob(f,n,k,boss?){return{id:++f.mid,n,hp:boss?100:rr(92,100),k,boss:boss?1:0}}
function packOf(f,lo,hi,k){const h=rr(92,100);return Array.from({length:5},()=>({...mkMob(f,'Pack mob',k),hp:h}))}
function baseFight(focus){
 if(!FOC[focus])focus=FDEF;
 const f: Fight={focus,t:0,n:0,adv:0,over:0,id:Math.random(),mid:0,kills:0,rate:0,rid:null,wave:0};
 let mobs;
 if(focus==='boss')mobs=[mkMob(f,'Boss',1,1)];
 else if(focus==='cleave')mobs=Array.from({length:Math.floor(rr(2,4))},(_,i)=>({...mkMob(f,'Council '+'ABC'[i],.5,1)}));
 else if(focus==='adds'){mobs=[mkMob(f,'Boss',1,1)];f.nextWave=rr(10,16)}
 else if(focus==='pack'){f.packs=Math.floor(rr(1,3));f.packN=1;f.packT=f.packs+1;mobs=packOf(f,3,5,.22)}
 else if(focus==='big'){f.packs=R()<.4?1:0;f.packN=1;f.packT=f.packs+1;mobs=packOf(f,6,8,.3)}
 else {mobs=[mkMob(f,'Boss',.8,1)];f.nextWave=rr(14,22)}
 f.mobs0=mobs;return f;
}
function fightProg(f){return G?fightProgR(f):fightProgF(f)}
function fightProgR(f){if(!f)return'';const x=f.x,b=x.mobs.filter(m=>m.boss);
 if(f.focus==='pack'||f.focus==='big')return`Pack ${f.packN} of ${f.packT} · ${x.mobs.length} left`;
 if(b.length)return(b.length>1?`${b.length} bosses · lowest ${Math.max(1,Math.round(Math.min(...b.map(m=>m.hp))))}%`:`Boss at ${Math.max(1,Math.round(b[0].hp))}%`)+(x.mobs.length>b.length?` · ${x.mobs.length-b.length} add${x.mobs.length-b.length>1?'s':''}`:'');
 return`Bosses down · finishing ${x.mobs.length} add${x.mobs.length>1?'s':''}`}
function fightProgF(f){if(!f)return'';const x=f.x;
 if(f.focus==='raid'){const b=x.mobs.find(m=>m.boss);return b?`Boss at ${Math.max(1,Math.round(b.hp))}%`+(x.mobs.length>1?` · ${x.mobs.length-1} add${x.mobs.length>2?'s':''}`:''):'Boss down · finishing the adds'}
 if(f.focus==='dungeon')return`Pack ${f.packN} of ${f.packT} · ${x.mobs.length} left`;
 return`${x.mobs.length+f.pool} enem${x.mobs.length+f.pool===1?'y':'ies'} left`}
const DRATE=m=>m.boss?1.6:8;
function ttdOf(f){const T=f.x.mobs[0];if(!T)return 0;const r=f.rid===T.id&&f.rate>0?f.rate:DRATE(T);return Math.max(1,Math.round(T.hp/Math.max(.4,r)))}
/* apply your damage (st to the target, aoe to up to cap others), the group's damage, events, deaths and reinforcements */
function coreStep(f,a,dt,st,aoe,cap,notes,DMGA){
 const x=f.x,fo=f.focus,ev=EVR[fo],T=x.mobs[0],h0=T?T.hp:0,tid=T&&T.id;
 const hurt=(m,u)=>{m.hp-=u*.32/(m.k||1)};
 if(T)hurt(T,st);
 x.mobs.slice(1,1+(cap??99)).forEach(m=>hurt(m,aoe));
 if(dt>0){
  if(fo==='boss'||fo==='cleave'||fo==='adds')x.mobs.forEach(m=>m.hp-=(m.boss?rr(.6,.9):rr(5,8))*dt);
  else x.mobs.forEach(m=>m.hp-=(m.boss?rr(.8,1.1):rr(2.5,3.5)/(m.k/.25))*dt);
 }
 if(dt>0){
  if(x.moving&&a!=='MOVE'&&!DMGA.instant){if(R()<.5)x.moving=false}else if(!x.moving&&R()<ev.mv*dt){x.moving=true;notes.push('you have to move out of something')}
  if(x.cast){if(R()<.55){x.cast=false;notes.push('the enemy\'s cast went off')}}else if(R()<ev.cast*dt){x.cast=true;notes.push('an enemy starts casting')}
  const hitP=ev.hit*dt*(x.mobs.length>3?1.4:1);
  if(x.hit){if(R()<.4)x.hit=false}else if(a!=='DEF'&&R()<hitP){x.hit=true;notes.push('you\'re taking damage')}
  x.hp=Math.max(6,Math.min(100,x.hp+(x.hit?-rr(4,10):rr(1.5,4))*dt));
 }
 const T2=x.mobs.find(m=>m.id===tid);
 if(T&&dt>0&&T2){const inst=(h0-T2.hp)/dt;f.rate=f.rid===tid&&f.rate>0?f.rate*.7+inst*.3:inst;f.rid=tid}
 const dead=x.mobs.filter(m=>m.hp<=0);
 if(dead.length){x.mobs=x.mobs.filter(m=>m.hp>0);f.kills+=dead.length;
  notes.push(dead.some(m=>m.boss)?(dead.filter(m=>m.boss).length>1?'two bosses died':'a boss died'):dead.length>1?`${dead.length} enemies died`:'an enemy died');
  if(T&&T.hp<=0)onTargetDeath(f,notes)}
 // reinforcements
 if((fo==='adds'||fo==='mboss')&&x.mobs.some(m=>m.boss)){f.nextWave-=dt;if(f.nextWave<=0){const k=Math.max(0,5-x.mobs.length);for(let i=0;i<k;i++)x.mobs.push(mkMob(f,'Add',fo==='adds'?.14:.12));f.nextWave=fo==='adds'?rr(22,30):rr(25,35);notes.push(`${k} adds spawn`)}}
 if((fo==='pack'||fo==='big')&&!x.mobs.length&&f.packs>0){f.packs--;f.packN++;x.mobs=packOf(f,fo==='big'?6:3,fo==='big'?8:5,fo==='big'?.3:.22);x.moving=x.hit=x.cast=false;notes.push('the tank pulls the next pack');onNewPack(f,notes)}
 x.targets=x.mobs.length;
 if(!x.mobs.length||f.n>=150){f.over=1;notes.push('all enemies are dead')}
 f.t+=dt;f.n++;
 f.log=`Last: ${SP[a].n}${dt>0?` (${dt.toFixed(1)} s)`:' (off the GCD)'}${notes.length?' · '+notes.join(' · '):''}`;
}
function advance(){if(FIGHT&&cur&&!FIGHT.adv&&!FIGHT.over){const[a,r]=decide(cur);simStep(FIGHT,a,r);FIGHT.adv=1;if(MODE==='practice')store.set(NS+'fight',FIGHT)}}
function simNext(){
 const fo=$<HTMLInputElement>('focus').value;let won='';
 if(FIGHT&&FIGHT.over&&MODE==='tutor'){won=`${FTN[FIGHT.focus]} cleared in ${Math.round(FIGHT.t)} s. `;FIGHT=null}
 if(!FIGHT||FIGHT.focus!==fo){FIGHT=newFight(fo);if(won)FIGHT.log=won+'A new fight begins.'}
 else if(!FIGHT.adv){const[a,r]=decide(cur);simStep(FIGHT,a,r)}
 FIGHT.adv=0;if(MODE==='practice')store.set(NS+'fight',FIGHT);
 $('clog').textContent=`${FIGHT.n?Math.round(FIGHT.t)+' s into the fight · ':''}${FIGHT.log}`;
 return view(FIGHT);
}
function pickTarget(id){if(!FIGHT||FIGHT.over)return false;const ms=FIGHT.x.mobs,i=ms.findIndex(m=>String(m.id)===String(id));if(i<=0)return false;const [m]=ms.splice(i,1);ms.unshift(m);FIGHT.rid=null;if(MODE==='practice')store.set(NS+'fight',FIGHT);return true}
const catOf=S.catOf||(r=>Object.keys(CAT).find(k=>CAT[k].r.includes(r)));
function spIcon(k){const c=SP[k].c;return`<svg viewBox="0 0 40 40" aria-hidden="true"><defs><radialGradient id="ag-${k}" cx="35%" cy="28%" r="85%"><stop offset="0" stop-color="${shade(c,.35)}"/><stop offset=".55" stop-color="${c}"/><stop offset="1" stop-color="${shade(c,-.55)}"/></radialGradient></defs><rect width="40" height="40" fill="url(#ag-${k})"/>${AGL[k]}</svg>${gameIcon(ICONS,SP[k].n)}`}
const slotR=([k,s])=>`<button class="act slot" id="slot-${k}" data-a="${k}" aria-label="${s.n}, key ${s.k}"><span class="aic">${spIcon(k)}<span class="cdo"></span><span class="cdt"></span><span class="pg"></span><span class="bl"></span><span class="gsp"></span><kbd>${s.k}</kbd><em class="cost"></em></span><span class="anm">${s.n}</span></button>`;
const slotF=([k,s])=>`<button class="act slot" id="slot-${k}" data-a="${k}" title="${s.n} (${s.k})${costTip(k)}" aria-label="${s.n}, key ${s.k}"><span class="aic">${spIcon(k)}<span class="cdo"></span><span class="cdt"></span><span class="pg"></span><span class="bl"></span><kbd>${s.k}</kbd>${COST[k]?`<em class="cost">${COST[k]}</em>`:''}</span><span class="anm">${s.n}</span></button>`;
const slot=G?slotR:slotF;
/* our version of the game's spell activation overlays: arcs flanking the player bars, a dome on top */
const SAO_IN=(id,c1,c2,n)=>`<svg viewBox="0 0 40 110" aria-hidden="true"><defs><linearGradient id="si-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c2}" stop-opacity=".2"/><stop offset=".5" stop-color="${c1}"/><stop offset="1" stop-color="${c2}" stop-opacity=".2"/></linearGradient></defs>
 <path d="M36 2C10 22 3 40 3 55s7 33 33 53C22 86 19 70 19 55s3-31 17-53z" fill="url(#si-${id})"/>
 <path d="M30 12C16 28 11 42 11 55s5 27 19 43" fill="none" stroke="#fff" stroke-width="1.6" opacity=".85"/>
 ${Array.from({length:Math.min(3,n||0)},(_,i)=>`<g transform="translate(${[17,13,17][i]} ${[34,55,76][i]})"><circle r="8" fill="${c2}" stroke="#fff" stroke-width="1.8"/><circle r="3.4" fill="none" stroke="#fff" stroke-width="1.2"/><path d="M-2 0h4M0-2v4" stroke="#fff" stroke-width="1"/></g>`).join('')}</svg>`;
const SAO_OUT=(id,c1,c2)=>`<svg viewBox="0 0 40 120" aria-hidden="true"><defs><linearGradient id="so-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c2}" stop-opacity=".15"/><stop offset=".5" stop-color="${c1}"/><stop offset="1" stop-color="${c2}" stop-opacity=".15"/></linearGradient></defs>
 <path d="M38 1C12 24 5 42 5 60s7 36 33 59C24 98 20 80 20 60s4-38 18-59z" fill="url(#so-${id})"/>
 <path d="M24 20C17 32 14 46 14 60s3 28 10 40" fill="none" stroke="#fff" stroke-width="1.2" stroke-dasharray="3 3" opacity=".8"/>
 <path d="M10 52L2 60l8 8" fill="none" stroke="#fff" stroke-width="2.4" stroke-linejoin="round"/></svg>`;
const SAO_TOP=(id,c1,c2)=>`<svg viewBox="0 0 180 48" aria-hidden="true"><defs><linearGradient id="st-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}" stop-opacity=".5"/></linearGradient></defs>
 <path d="M6 46A84 44 0 0 1 174 46H152A62 28 0 0 0 28 46z" fill="url(#st-${id})" opacity=".9"/>
 <path d="M15 46A75 37 0 0 1 165 46" fill="none" stroke="#fff" stroke-width="1.3" stroke-dasharray="4 3 1 3" opacity=".9"/>
 <path d="M90 4V14M58 9l5 9M122 9l-5 9M30 22l8 6M150 22l-8 6" stroke="#fff" stroke-width="1.6" opacity=".9"/>
 <path d="M8 46H172" stroke="${c1}" stroke-width="1.5" opacity=".8"/></svg>`;
function renderSAO(L){
 const box=$('sao');if(!box)return;
 if(!box.dataset.k){box.innerHTML=`<div class="sao-s sao-lo"></div><div class="sao-s sao-li"></div><div class="sao-c"><div class="sao-lab"></div><div class="sao-t"></div></div><div class="sao-s sao-ri sao-r"></div><div class="sao-s sao-ro sao-r"></div>`;box.dataset.k=String(1)}
 const get=at=>L.find(o=>o.at===at&&o.on),inn=get('inner'),out=get('outer'),top=get('top');
 const put=(el,o,html)=>{const k=o?o.id+':'+(o.n||0):'';if(el.dataset.k===k)return;const was=!!el.dataset.k;el.dataset.k=k;el.innerHTML=o?html:'';el.classList.toggle('on',!!o);el.classList.remove('pop');if(o&&!was&&!RM.matches){void el.offsetWidth;el.classList.add('pop')}};
 put(box.querySelector('.sao-li'),inn,inn&&SAO_IN(inn.id+'l',inn.c1,inn.c2,inn.n));
 put(box.querySelector('.sao-ri'),inn,inn&&SAO_IN(inn.id+'r',inn.c1,inn.c2,inn.n));
 put(box.querySelector('.sao-lo'),out,out&&SAO_OUT(out.id+'l',out.c1,out.c2));
 put(box.querySelector('.sao-ro'),out,out&&SAO_OUT(out.id+'r',out.c1,out.c2));
 put(box.querySelector('.sao-t'),top,top&&SAO_TOP(top.id,top.c1,top.c2));
 const lab=[top&&top.label,inn&&inn.label+(inn.n>1?` ×${inn.n}`:''),out&&out.label].filter(Boolean);
 box.querySelector('.sao-lab').textContent=lab.join(' · ');
 box.title=lab.length?'Proc overlays: '+lab.join(', '):'No procs active';
}
function icon(g,c1,c2){return iconWith(GLY,g,c1,c2)}
function aura(on,g,c1,c2,name,tm,n){return auraWith(icon,on,g,c1,c2,name,tm,n,gameIcon(ICONS,name))}
function drawBars(){$('actbar').innerHTML=BAR1.map(k=>slot([k,SP[k]])).join('');$('actbar2').innerHTML=BAR2.map(k=>slot([k,SP[k]])).join('');document.querySelectorAll('.slot').forEach(b=>b.setAttribute('aria-label',`${SP[(b as HTMLElement).dataset.a].n}, ${KB.keyOf((b as HTMLElement).dataset.a)?'key '+keyLabel(KB.keyOf((b as HTMLElement).dataset.a)):'no key bound'}`))}
if(G){$('plN').textContent=CLS.cls;$('plI').textContent=CLS.cls[0];$('plF').style.setProperty('--cls',CLS.col);}
const tipOf=el=>{const k=el.dataset.a,s=SP[k];if(!s)return null;const w=S.SPELLS.find(([n])=>n.includes(s.n)||s.n.includes(n));return{name:s.n,key:s.k,cast:CAST[k],cd:CDMAX[k],desc:w&&w[2]}};
if(G)mountTooltips(document.body,'.slot',tipOf);
drawBars();if(BAR_COLS)$('actbar').style.setProperty('--n',BAR_COLS);
let GLOW=store.get(NS+'glow',true)!==false,gcdRaf=0,lastHud=null;
const fmtCd=t=>t>=60?Math.ceil(t/60)+'m':String(Math.ceil(t));
/** The target's debuffs. A DEB entry is [glyph, colour, colour, name, state key, options]; options can say
 *  how to read the value (v), that the value is not a timer (noT), what to say when it's missing (off),
 *  or that someone else applied it (ext, with its title and label). */
const debHTML=s=>`<span class="debs" id="tgtDeb">${DEB.map(([g,c1,c2,n,k=g,x={} as DebOpts])=>{const ext=!!(x.ext&&x.ext(s)),val=h=>x.v?x.v(h):(h[k]||0),v=ext?1:val(s),fresh=lastHud&&lastHud.fid===s.fid&&!(val(lastHud)>0)&&v>0&&!ext;return`<span class="db${v?'':' off'}${fresh?' fresh':''}" title="${n}${ext?x.extT:v?(x.noT?'':': '+v+' s left'):(x.off||' (not on the target)')}"><span class="ic">${icon(g,c1,c2)}${gameIcon(ICONS,n)}</span><b>${ext?x.extB:v&&!x.noT?v:''}</b></span>`}).join('')}</span>`;
let quietProcs=false;
function paintBars(s){if(G)paintBarsR(s);else paintBarsF(s)}
function paintBarsR(s){
 if(typeof morph==='function')morph(s);
 document.querySelectorAll('.slot').forEach(b=>{const k=(b as HTMLElement).dataset.a,on=onCd(k,s),cdk=k;b.classList.toggle('oncd',!!on);
  let t=on?(s.cdT[cdk]||0):0,max=CDMAX[k]||1;
  if(typeof chargeOf==='function'){const c=chargeOf(k,s);if(c){b.querySelector('.cost').textContent=c.n;if(c.n===0){b.classList.add('oncd');t=c.t;max=c.max}}}
  b.querySelector<HTMLElement>('.cdo').style.background=t>0?`conic-gradient(transparent 0 ${(1-t/max)*360}deg,rgba(0,0,0,.68) ${(1-t/max)*360}deg 360deg)`:'';
  b.querySelector('.cdt').textContent=t>0?fmtCd(t):'';
  const why=blockOf(k,s);b.classList.toggle('nores',why==='mana'||why==='ms');b.classList.toggle('nouse',why&&why!=='cd'&&why!=='mana'&&why!=='ms');
  {const was=b.classList.contains('proc'),now=!!(GLOW&&glowOf(k,s));b.classList.toggle('proc',now);if(now&&!was&&lastHud&&!quietProcs)bus.emit('proc',{spell:k})}
  b.classList.remove('press','bling','cdready');
  if(!on&&lastHud&&s.fid&&lastHud.fid===s.fid&&onCd(k,lastHud)&&!RM.matches){void (b as HTMLElement).offsetWidth;b.classList.add('cdready')}});
}
function paintBarsF(s){
 document.querySelectorAll('.slot').forEach(b=>{const k=(b as HTMLElement).dataset.a,ck=CDK[k],on=onCd(k,s);b.classList.toggle('oncd',on);
  const t=on?s.cdT[k]:0,max=CDMAX[k]||1;
  b.querySelector<HTMLElement>('.cdo').style.background=on?`conic-gradient(transparent 0 ${(1-t/max)*360}deg,rgba(0,0,0,.68) ${(1-t/max)*360}deg 360deg)`:'';
  b.querySelector('.cdt').textContent=on?fmtCd(t):'';
  const why=blockOf(k,s);b.classList.toggle('nores',NORES.includes(why));b.classList.toggle('nouse',NOUSE.includes(why));
  b.classList.toggle('proc',!!(GLOW&&glowOf(k,s)));
  b.classList.remove('press','bling','cdready');
  if(ck&&!on&&lastHud&&s.fid&&lastHud.fid===s.fid&&!lastHud[ck]&&!RM.matches){void (b as HTMLElement).offsetWidth;b.classList.add('cdready')}});
}
function gcdSweep(){
 cancelAnimationFrame(gcdRaf);if(RM.matches)return;const st=performance.now(),D=GCD_MS;
 const els=[...document.querySelectorAll('.slot:not(.oncd)')].filter(b=>!SWEEP_SKIP.includes((b as HTMLElement).dataset.a));
 const f=now=>{const p=Math.min(1,(now-st)/D);els.forEach(b=>{b.querySelector<HTMLElement>('.cdo').style.background=p<1?`conic-gradient(transparent 0 ${p*360}deg,rgba(0,0,0,.6) ${p*360}deg 360deg)`:'';const gs=b.querySelector('.gsp');if(gs){(gs as HTMLElement).style.opacity=String(p<1?1:0);(gs as HTMLElement).style.transform=`rotate(${p*360}deg)`}});
  if(p<1)gcdRaf=requestAnimationFrame(f);else els.forEach(b=>{b.classList.remove('bling');void (b as HTMLElement).offsetWidth;b.classList.add('bling')})};
 gcdRaf=requestAnimationFrame(f);
}
const INTR=/^(Counterspell|Wind Shear|Disrupt)/;
/** Floating combat text over the target: a simulated damage number (crits bigger, with "!") or "Interrupted". */
function combatText(a,ok){
 if(!ok)return 0;
 const intr=INTR.test(SP[a].n),crit=!intr&&Math.random()<.25,amt=intr?0:baseDmg(a)*(.9+Math.random()*.2)*(crit?2:1);
 if(crit){sound.play('crit');shake()}else if(intr)sound.play('interrupt');
 const np=document.querySelector('.np.tgt .sprw');if(!np||RM.matches)return amt;
 const box=$('hudTop').getBoundingClientRect(),r=np.getBoundingClientRect(),el=document.createElement('div');
 el.className='ct '+(intr?'intr':crit?'crit':'dmg');
 el.textContent=intr?'Interrupted':amt.toFixed(1)+'K'+(crit?'!':'');
 el.style.left=(r.left+r.width/2-box.left+(Math.random()*30-15))+'px';el.style.top=(r.top-box.top)+'px';
 $('fct').appendChild(el);setTimeout(()=>el.remove(),1500);
 return amt;
}
/** A subtle shake of the HUD on a proc or a crit. */
function shake(){if(RM.matches)return;const h=$('hudTop');h.classList.remove('shake');void h.offsetWidth;h.classList.add('shake');setTimeout(()=>h.classList.remove('shake'),320)}
/** Simulated damage meter: what the presses did versus what the right presses would have done. */
let meter={fid:0,got:0,poss:0};
const baseDmg=k=>INTR.test(SP[k].n)?0:((CAST[k]||1)+1)*22.5;
function meterAdd(right,got){if(!FIGHT)return;if(meter.fid!==FIGHT.id)meter={fid:FIGHT.id,got:0,poss:0};meter.poss+=baseDmg(right)*1.15;meter.got+=got}
const fmtK=n=>n>=1000?(n/1000).toFixed(1)+'M':Math.round(n)+'K';
function paintDps(){const el=$('dps');if(!el)return;const ok=FIGHT&&meter.fid===FIGHT.id&&FIGHT.t>=1&&meter.got>0;el.hidden=!ok;if(ok)el.innerHTML=`DPS <b>${fmtK(meter.got/FIGHT.t)}</b>`}
function dpsLine(){const L=sess.log;if(!meter.poss||!FIGHT)return'';const lost=Math.round((1-meter.got/meter.poss)*100);return`<p class="lbl dpsline">Simulated damage <b>${fmtK(meter.got)}</b> at <b>${fmtK(meter.got/Math.max(1,FIGHT.t))} DPS</b>${lost>0?` · mistakes cost about <b>${lost}%</b> of the damage the right presses would have done`:' · no damage lost to mistakes'}. A teaching estimate, not real game numbers.</p>`}
function fxAnswer(a,right,ok){
 const b=a&&document.querySelector(`.slot[data-a="${a}"]`);
 if(b){b.classList.remove('press');void (b as HTMLElement).offsetWidth;b.classList.add('press')}
 const why=a?blockOf(a,cur):'';
 if(a&&(!why||SWEEP_BLOCKED.includes(why))&&!NOGCD.includes(a))gcdSweep();
 if(!a)floatText('Too slow','err');else if(why)floatText(errOf(why,a),'err');else if(ok)floatText(OKTXT[a]||SP[right].n,'ft');else floatText('Not the best choice','err');
 let got=0;if(a&&!why){spellFx(a);if(G)got=combatText(a,ok)}if(G){meterAdd(right,got);paintDps()}
}
const SPRITE='<svg class="spr" viewBox="0 0 60 62" aria-hidden="true"><defs><radialGradient id="enG" cx="38%" cy="28%" r="80%"><stop offset="0" stop-color="#7a6c8f"/><stop offset=".6" stop-color="#40354f"/><stop offset="1" stop-color="#211a2b"/></radialGradient></defs><ellipse cx="30" cy="58" rx="18" ry="3.6" fill="#000" opacity=".5"/><path d="M15 56c-3-14 1-27 15-29 14 2 18 15 15 29z" fill="url(#enG)" stroke="#0b0812" stroke-width="1.6"/><path d="M15 38c-6 3-8 9-5 15M45 38c6 3 8 9 5 15" fill="none" stroke="#2c2338" stroke-width="5" stroke-linecap="round"/><path d="M15 38c-6 3-8 9-5 15M45 38c6 3 8 9 5 15" fill="none" stroke="#0b0812" stroke-width="1.2" stroke-linecap="round" opacity=".6"/><circle cx="30" cy="22" r="11" fill="url(#enG)" stroke="#0b0812" stroke-width="1.6"/><path d="M22 15l-5-10 9 7zM38 15l5-10-9 7z" fill="#d9ccb0" stroke="#0b0812" stroke-width="1"/><ellipse cx="25.5" cy="22.5" rx="2.6" ry="1.5" fill="#ffd84a"/><ellipse cx="34.5" cy="22.5" rx="2.6" ry="1.5" fill="#ffd84a"/><path d="M24 29q6 3 12 0" fill="none" stroke="#0b0812" stroke-width="1.4" stroke-linecap="round"/><path d="M20 30c3-2 7-3 10-3" fill="none" stroke="#fff" stroke-width="1.2" opacity=".18" stroke-linecap="round"/></svg>';
const DY=[0,14,5,18,2,12,7,16];
function renderPlates(s){if(G)renderPlatesR(s);else renderPlatesF(s)}
function renderPlatesR(s){
 const mobs=s.mobs||Array.from({length:s.targets},(_,i)=>({id:'r'+i,n:s.targets===1?'Boss':'Enemy',hp:Math.round(40+Math.random()*60),boss:s.targets===1}));
 const prev=(lastHud&&lastHud.fid===s.fid&&lastHud.mobs)||[],prevIds=new Set(prev.map(m=>m.id)),nowIds=new Set(mobs.map(m=>m.id));
 const gone=prev.filter(m=>!nowIds.has(m.id));
 const tid=mobs[0]&&mobs[0].id,plate=(m,i,cls)=>{const T=m.id===tid&&!cls;return`<div data-id="${m.id}" title="${T?'Your target':'Click to target'}" class="np${m.boss?' boss':''}${m.n==='Add'?' add':''}${T?' tgt':''}${cls||''}${T&&s.cast?' casting':''}" style="--dy:${DY[i%8]}px"><span class="nm">${m.n}</span><span class="hb"><i style="width:${m.hp}%"></i></span>${T?debHTML(s)+(s.cast?'<span class="castb"><i></i><b>Casting…</b></span>':''):''}<span class="sprw">${SPRITE}</span></div>`};
 const disp=[...mobs].sort((a,b)=>(typeof a.id==='number'&&typeof b.id==='number')?a.id-b.id:0);
 $('pips').innerHTML=disp.map((m,i)=>plate(m,i,prev.length&&!prevIds.has(m.id)?' enter':'')).join('')+gone.map((m,i)=>plate(m,mobs.length+i,' dying')).join('');
 const t0=mobs[0];$('tgtFrame').innerHTML=t0?targetFrameHTML(SPRITE,{name:t0.n,level:t0.boss?'??':'90',hp:t0.hp,boss:!!t0.boss}):'';
 const L=$('tgtL');L.textContent=`${s.targets} ${s.targets===1?'enemy':'enemies'}`;
 L.classList.remove('chg');if(lastHud&&lastHud.fid===s.fid&&lastHud.targets!==s.targets){void L.offsetWidth;L.classList.add('chg')}
 const tb=$('ttdB');tb.innerHTML=s.targets?`Target lives <b>~${s.ttd} s</b>`:'';tb.className='ttdb'+(s.ttd<6?' t1':s.ttd<12?' t2':'');
 setTimeout(()=>document.querySelectorAll('.np.dying').forEach(e=>e.remove()),800);
}
function renderPlatesF(s){
 const mobs=s.mobs||Array.from({length:s.targets},(_,i)=>({id:'r'+i,n:s.targets===1?'Boss':'Enemy',hp:Math.round(40+Math.random()*60),boss:s.targets===1}));
 const prev=(lastHud&&lastHud.fid===s.fid&&lastHud.mobs)||[],prevIds=new Set(prev.map(m=>m.id)),nowIds=new Set(mobs.map(m=>m.id));
 const gone=prev.filter(m=>!nowIds.has(m.id));
 // A spec without target debuffs (Mage) shows plain plates and an AoE note on the enemy count.
 const plate=DEB?(m,i,cls)=>`<div class="np${m.boss?' boss':''}${m.n==='Add'?' add':''}${i===0&&!cls?' tgt':''}${cls||''}${i===0&&!cls&&s.cast?' casting':''}" style="--dy:${DY[i%8]}px"><span class="nm">${m.n}${m.u?' · Undead':''}</span><span class="hb"><i style="width:${m.hp}%"></i></span>${i===0&&!cls?debHTML(s)+(s.cast?'<span class="castb"><i></i><b>Casting…</b></span>':''):''}<span class="sprw">${SPRITE}</span></div>`
  :(m,i,cls)=>`<div class="np${m.boss?' boss':''}${m.n==='Add'?' add':''}${i===0&&!cls?' tgt':''}${cls||''}" style="--dy:${DY[i%8]}px"><span class="nm">${m.n}</span><span class="hb"><i style="width:${m.hp}%"></i></span><span class="sprw">${SPRITE}</span></div>`;
 $('pips').innerHTML=mobs.map((m,i)=>plate(m,i,prev.length&&!prevIds.has(m.id)?' enter':'')).join('')+gone.map((m,i)=>plate(m,mobs.length+i,' dying')).join('');
 const L=$('tgtL');L.textContent=`${s.targets} ${s.targets===1?'enemy':'enemies'}${!DEB&&s.targets>=3?' · AoE':''}`;
 L.classList.remove('chg');if(lastHud&&lastHud.fid===s.fid&&lastHud.targets!==s.targets){void L.offsetWidth;L.classList.add('chg')}
 if(DEB){const tb=$('ttdB');tb.innerHTML=s.targets?`Target lives <b>~${s.ttd} s</b>`:'';tb.className='ttdb'+(s.ttd<6?' t1':s.ttd<12?' t2':'');}
 setTimeout(()=>document.querySelectorAll('.np.dying').forEach(e=>e.remove()),800);
}
const SIT={move:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="14" cy="4" r="2"/><path d="M8 21l3-6 3 2v5M6 12l3-4 4 1 3 4 3 1M11 15l-1-4"/></svg>',
 hit:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l2.5 6 6.5.5-5 4 1.8 6.5L12 15l-5.8 4 1.8-6.5-5-4 6.5-.5z"/></svg>',
 cast:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19L17 7"/><path d="M15 3l1 2 2 1-2 1-1 2-1-2-2-1 2-1z"/><path d="M19 12l.7 1.3L21 14l-1.3.7L19 16l-.7-1.3L17 14l1.3-.7z"/></svg>'};
function renderHUD(s){
 if(G)paintDps();
 if(!s.cdT)s.cdT=cdTimes();
 if(G)$('hudTop').dataset.fight=FIGHT?FIGHT.focus:'';
 const same=lastHud&&s.fid&&lastHud.fid===s.fid;
 $('hpI').style.width=s.hp+'%';$('hpT').textContent=`${s.hp}%`;$('hpBar').title=`Health ${s.hp}%`;
 renderPlates(s);renderRes(s,same);
 document.querySelectorAll('#auras .buff:not(.off)').forEach((e,i)=>{e.classList.add('pop');e.querySelector<HTMLElement>('.ic').style.animationDelay=(i*60)+'ms'});
 if(hudExtra)hudExtra(s,same);
 cancelAnimationFrame(gcdRaf);paintBars(s);
 lastHud={...s};
}
$('glowBtn').textContent=GLOWTXT+': '+(GLOW?'on':'off');$('glowBtn').setAttribute('aria-pressed',String(GLOW));
if(G){$('soundBtn').textContent='Sound: '+(sound.on?'on':'off');$('soundBtn').setAttribute('aria-pressed',String(sound.on));
$('soundBtn').onclick=()=>{sound.set(!sound.on);$('soundBtn').textContent='Sound: '+(sound.on?'on':'off');$('soundBtn').setAttribute('aria-pressed',String(sound.on))};
bus.on('answer',e=>{if(!e.pick)sound.play('bad');else if(!e.correct)sound.play('bad');else if(!INTR.test(SP[e.pick].n))sound.play('ok')});
bus.on('proc',()=>{sound.play('proc');shake()});}
$('glowBtn').onclick=()=>{GLOW=!GLOW;quietProcs=true;store.set(NS+'glow',GLOW);$('glowBtn').textContent=GLOWTXT+': '+(GLOW?'on':'off');$('glowBtn').setAttribute('aria-pressed',String(GLOW));if(cur)paintBars(cur);quietProcs=false};
let cur=null,answered=false,tShown=0,sess=store.get(NS+'sess',{log:[]} as Session),life=store.get(NS+'life',{best:0,sessions:0,top:0});
if(!Array.isArray(sess.log)||sess.done)sess={log:[]};
{const ff=$('focus');const sv=store.get(NS+'fo',FDEF);if(FTN[sv])(ff as HTMLInputElement).value=sv}
if(sess.log.length){FIGHT=store.get(NS+'fight',null);if(!FIGHT||FIGHT.over||!FIGHT.x){sess={log:[]};FIGHT=null}else{FIGHT.adv=1;$<HTMLInputElement>('focus').value=FIGHT.focus}}
let gcdMs=loadGcd(),gcdOn=gcdMs>0,tStart=0,tRaf=0,hintMode=false,hintN=0,hintUsed=0;
let histN=0,progCache='';
function renderHistory(){
 const L=sess.log,el=$('hist');if(!el)return;
 if(L.length<histN||!L.length){el.innerHTML='';histN=0}
 for(let i=histN;i<L.length;i++){const x=L[i],li=document.createElement('li');li.className=(x.ok?(x.hints?'hint':'ok'):'no')+(i===L.length-1&&histN?' new':'');li.dataset.i=String(i);
  li.innerHTML=`<span class="hm">${x.ok?'✓':'✗'}</span><span class="ht"><span class="hn">State ${i+1}</span> · ${x.ok?'':'<b style="color:var(--bad)">'+(x.pick?'Not quite':'Too slow')+'</b> · '}<span class="tag" style="background:${SP[x.right].c};color:${SP[x.right].t}">${x.right}</span> <b>${SP[x.right].n}</b>${!x.ok&&x.pick?` <span class="hn">(you picked ${SP[x.pick].n})</span>`:''}${x.hints?` <span class="hn">· ${x.hints} hint${x.hints>1?'s':''}</span>`:''}<span class="hr">${ruleTx(x.rule)}</span></span>`;
  el.appendChild(li)}
 if(L.length>histN)el.scrollTop=el.scrollHeight;histN=L.length;
}
function showMini(i){const x=sess.log[i];if(!x)return;$('mini').innerHTML=mapHTML(x.s,MX,MY,true);$('mini').hidden=false;$('miniCap').hidden=true;$('miniTitle').textContent=`State ${i+1} on the map`;
 document.querySelectorAll('#hist li').forEach(l=>l.classList.toggle('sel',+(l as HTMLElement).dataset.i===i))}
$('hist').addEventListener('click',e=>{const li=(e.target as HTMLElement).closest('li');if(li)showMini(+li.dataset.i)});
function renderStats(){
 renderHistory();
 const L=sess.log,ok=L.filter(x=>x.ok).length;
 $('sN').textContent=`${L.length}`;$('sAcc').textContent=L.length?Math.round(ok/L.length*100)+'%':'–';$('sStr').textContent=String(sStreak());$('sBest').textContent=String(life.best);
 const m=L.filter(x=>!x.ok);
 $('weak').innerHTML=m.length?'<ul class="tight">'+m.slice(-3).reverse().map(x=>`<li>${x.pick?`Picked ${SP[x.pick].n}`:'Too slow'}; answer was <b>${SP[x.right].n}</b></li>`).join('')+'</ul>'+(m.length>3?`<span class="lbl">+${m.length-3} more in your results</span>`:''):'Nothing yet.';
 const n=L.length;$('progT').textContent=FIGHT&&FIGHT.over&&n?`Fight over · ${n} states`:`${FIGHT?FTN[FIGHT.focus]:'Fight'} · state ${n+(answered?0:1)}${FIGHT?' · '+(progCache||fightProg(FIGHT)):''}`;
 $('prog').innerHTML=Array.from({length:n+(answered?0:1)},(_,i)=>{const x=L[i];return`<i class="${x?(x.ok?(x.hints?'hint':'ok'):'no'):'cur'}"></i>`}).join('');
}
let MODE=store.get(NS+'mode','practice')==='tutor'?'tutor':'practice',TS=null,TI=0;
let TDETAIL=store.get('tutDetail',false),TG=null,TT={n:0,ok:0};
function tutSteps(){return compactSteps(tutorSteps(cur),TDETAIL)}
function tutorShow(all?){
 if(all)TI=TS.length;if(!TI)TG=null;const fin=TI>=TS.length,[right,rule]=decide(cur);
 markFocus(TS,TI);
 $('tutBody').innerHTML=tutorHTML({steps:TS,ti:TI,right,ruleText:ruleTx(rule),name:a=>SP[a].n,icon:spIcon,key:a=>KB.keyOf(a)?keyLabel(KB.keyOf(a)):'',mapName:S.MAPN||'spell map',detail:TDETAIL,guess:TG,tally:TT});
 if(fin){answered=true;document.querySelectorAll('.act').forEach(b=>{b.classList.toggle('good',(b as HTMLElement).dataset.a===right);b.classList.toggle('bad',!!TG&&(b as HTMLElement).dataset.a===TG&&TG!==right)});$('mini').innerHTML=mapHTML(cur,MX,MY,true);$('mini').hidden=false;$('miniCap').hidden=true;$('miniCard').hidden=false}
 const li=$('tutBody').querySelector('li.cur')||$('tutBody').querySelector('.tfinal');if(li&&TI)li.scrollIntoView({block:'nearest'});
}
function tutorPick(a){
 const[right]=decide(cur);if(TI<TS.length){TT.n++;if(a===right)TT.ok++}
 TG=a;TI=TS.length;tutorShow();fxAnswer(a,right,a===right);
}
$('tutBody').addEventListener('click',e=>{if(MODE!=='tutor')return;const id=(e.target as HTMLElement).closest('button')?.id;
 if(id==='tStep'){TI++;tutorShow()}else if(id==='tAll')tutorShow(true);else if(id==='tNext')nextState();else if(id==='tDet'){TDETAIL=!TDETAIL;store.set('tutDetail',TDETAIL);TS=tutSteps();TI=TS.length;tutorShow()}else if(id==='tMap'){mapSt={...cur};location.hash='map';if(location.hash==='#map')renderMap()}});
const wideQ=matchMedia('(min-width:901px)');
function placeTut(){if(!G){placeTutF();return}const hud=$('hudTop'),p=$('tutCard');mountCallouts(hud,[p,$('hintBox')]);if(p.parentElement!==hud)hud.appendChild(p);p.classList.add('callout')}

function placeTutF(){const p=$('tutCard');if(wideQ.matches){const col=$('sessCard').parentElement;if(p.parentElement!==col){col.prepend(p)}p.classList.remove('inline')}else{const anchor=$('hudTop');if(p.previousElementSibling!==anchor)anchor.after(p);p.classList.add('inline')}}
if(!G)wideQ.addEventListener('change',placeTut);
function setMode(m){MODE=m;store.set(NS+'mode',m);document.querySelectorAll('#modeTg button').forEach(b=>b.setAttribute('aria-pressed',String((b as HTMLElement).dataset.m===m)));
 const t=m==='tutor';clearTimeout(autoT);missOpen=false;$('missPop').hidden=true;lastRes=null;$('autoWrap').innerHTML='';$('autoBtn').hidden=t;$('drill').classList.toggle('tutoring',t);placeTut();$('tutCard').hidden=!t;$('sessCard').hidden=t;$('histCard').hidden=t;$('miniTitle').textContent='Where this state sits';$('fb').hidden=true;$('miniCard').hidden=t;$('prog').hidden=t;$('pracBtns').hidden=true;$('toMap').hidden=t;$('gcdBtn').hidden=t;
 if(t){$('hintBox').hidden=true;cancelAnimationFrame(tRaf);$('timerW').hidden=true}
 if(t)FIGHT=null;else{FIGHT=sess.log.length?store.get(NS+'fight',null):null;if(FIGHT)FIGHT.adv=1}
 answered=true;nextState();}
$('modeTg').addEventListener('click',e=>{const b=(e.target as HTMLElement).closest('button');if(b&&b.dataset.m!==MODE)setMode(b.dataset.m)});
let AUTO=store.get(NS+'auto',true)!==false,autoT=0,lastRes=null,autoPaused=false;
function syncNext(){const show=MODE==='practice'&&answered&&$('results').hidden&&!missOpen&&(!AUTO||autoPaused||!autoT);$('pracBtns').hidden=!show}
let missOpen=false;
function showMiss(a,right,rule){
 clearTimeout(autoT);autoT=0;cancelAnimationFrame(gcdRaf);missOpen=true;
 const ic=k=>`<span class="aic">${spIcon(k)}</span>`;
 $('missPop').innerHTML=`<div class="tip"><h4 id="missT">${a?'Not the best choice':'Too slow'}</h4>${a?`<div class="row2 bad">${ic(a)}<span><small>You picked</small><b>${SP[a].n}</b></span></div>`:''}<div class="row2">${ic(right)}<span><small>Cast instead</small><b>${SP[right].n}</b></span></div><p>${ruleTx(rule)}</p><button class="btn" id="missOk">OK</button> <span style="font-size:12px;color:#a9a6c4">or press Enter</span></div>`;
 $('missPop').hidden=false;$('hudTop').scrollIntoView({block:'nearest',behavior:RM.matches?'auto':'smooth'});setTimeout(()=>$('missOk')&&$('missOk').focus({preventScroll:true}),30);
}
function closeMiss(){
 if(!missOpen)return;missOpen=false;$('missPop').hidden=true;$('missPop').innerHTML='';
 const last=sess.log[sess.log.length-1];if(!last)return;
 fxAnswer(last.right,last.right,true);
 if(AUTO)startAuto(FIGHT&&FIGHT.over?1200:1100);
 syncNext();
}
$('missPop').addEventListener('click',e=>{if((e.target as HTMLElement).id==='missOk')closeMiss()});
function startAuto(ms){
 clearTimeout(autoT);$('autoWrap').innerHTML=`<div class="autobar"><i style="animation-duration:${ms}ms"></i></div><p class="lbl autonote">${FIGHT&&FIGHT.over?'Fight over: results coming up.':'Next state in a moment. Hover over Cast history to pause.'}</p>`;
 autoT=window.setTimeout(()=>{if(MODE==='practice'&&answered&&$('results').hidden)nextState()},ms);syncNext();
}
$('histCard').addEventListener('mouseenter',()=>{if(!autoT||MODE!=='practice'||!answered)return;clearTimeout(autoT);autoT=0;autoPaused=true;syncNext();const n=$('autoWrap').querySelector('.autonote');if(n)n.textContent='Paused while you read. Press Next state or Enter to continue.';const b=$('autoWrap').querySelector('.autobar');if(b)b.classList.add('paused')});
$('autoBtn').textContent='Auto-advance: '+(AUTO?'on':'off');$('autoBtn').setAttribute('aria-pressed',String(AUTO));
$('autoBtn').onclick=()=>{AUTO=!AUTO;store.set(NS+'auto',AUTO);$('autoBtn').textContent='Auto-advance: '+(AUTO?'on':'off');$('autoBtn').setAttribute('aria-pressed',String(AUTO));if(!AUTO){clearTimeout(autoT);autoT=0}syncNext()};
function nextState(){
 document.querySelectorAll('.focus').forEach(e=>e.classList.remove('focus'));
 if(MODE==='tutor'){cur=simNext();answered=false;renderHUD(cur);bus.emit('state',{state:cur});document.querySelectorAll('.act').forEach(b=>b.classList.remove('good','bad'));
  $('mini').hidden=true;$('miniCap').hidden=false;$('miniCard').hidden=true;$('progT').textContent='Tutor mode · not scored';TS=tutSteps();TI=0;tutorShow();return}
 if(sess.log.length&&FIGHT&&FIGHT.over){showResults();return}
 if(sess.log.length===0&&!(FIGHT&&FIGHT.adv))FIGHT=null;cur=simNext();
 if(FIGHT.over&&sess.log.length){showResults();return}
 progCache=fightProg(FIGHT);answered=false;tShown=performance.now();hintMode=false;hintN=0;hintUsed=0;renderHUD(cur);bus.emit('state',{state:cur});
 document.querySelectorAll('.act').forEach(b=>b.classList.remove('good','bad'));
 clearTimeout(autoT);$('autoWrap').innerHTML='';missOpen=false;$('missPop').hidden=true;
 if(lastRes){const r=lastRes;$('fb').className='fb prev '+(r.ok?'ok':'no');$('fb').innerHTML=`<p class="lbl" style="margin:0 0 2px">Last state</p><h3>${r.ok?'<span class="ok">Correct.</span>':`<span class="no">${r.a?'Not quite.':'Too slow.'}</span>`} ${SP[r.right].n}${!r.ok&&r.a?` <span class="lbl" style="font:400 14px 'IBM Plex Sans'">(you picked ${SP[r.a].n})</span>`:''}</h3><p>${ruleTx(r.rule)}</p>`}
 else{$('fb').className='fb';$('fb').innerHTML='<h3>Read the state, then pick '+ANSPELL+'</h3><p class="lbl">Click a button or press its key. Stuck? Press H or Give me a hint. With auto-advance on, the next state loads by itself after you answer.</p>'}
 if(sess.log.length)showMini(sess.log.length-1);else{$('mini').hidden=true;$('miniCap').hidden=false;$('miniTitle').textContent='Where this state sits'}$('hintBox').hidden=true;$('toMap').textContent='Give me a hint';$<HTMLInputElement>('toMap').disabled=false;
 cancelAnimationFrame(tRaf);if(gcdOn){tStart=performance.now();$('timerW').hidden=false;tick()}else $('timerW').hidden=true;
 $('next').textContent='Next state';autoPaused=false;renderStats();syncNext();
}
function tick(){const p=1-(performance.now()-tStart)/gcdMs;$('timerI').style.width=Math.max(0,p*100)+'%';if(answered)return;if(p<=0){answer(null);return}tRaf=requestAnimationFrame(tick)}
function answer(a){
 if(typeof mapAct==='function')a=mapAct(a,cur);
 if(MODE==='tutor'){if(cur&&a)tutorPick(a);return}
 if(answered||!cur)return;answered=true;cancelAnimationFrame(tRaf);
 const[right,rule]=decide(cur);const ok=a===right;
 bus.emit('answer',{pick:a,right,rule,correct:ok});
 sess.log.push({s:{...cur},right,rule,pick:a,ok,hints:hintUsed,ms:Math.round(performance.now()-tShown)});
 life.best=Math.max(life.best,sStreak());store.set(NS+'sess',sess);store.set(NS+'life',life);renderStats();if(ok)fxAnswer(a,right,ok);
 advance();renderStats();if(FIGHT&&FIGHT.over)$('next').textContent='See my results';
 lastRes={ok,a,right,rule};
 document.querySelectorAll('.act').forEach(b=>{if((b as HTMLElement).dataset.a===right)b.classList.add('good');else if((b as HTMLElement).dataset.a===a)b.classList.add('bad')});
 $('fb').className='fb '+(ok?'ok':'no');
 $('fb').innerHTML=`<h3>${ok?'<span class="ok">Correct.</span>':`<span class="no">${a?'Not quite.':'Too slow.'}</span>`} ${SP[right].n}</h3><p>${ruleTx(rule)}</p>${!ok&&a?`<p class="lbl">You picked ${SP[a].n}.</p>`:''}${hintUsed?`<p class="lbl">Answered with ${hintUsed} hint${hintUsed>1?'s':''}.</p>`:''}`;
 showMini(sess.log.length-1);
 $('toMap').textContent='Open this state on the '+SPELL+' map';$<HTMLInputElement>('toMap').disabled=false;
 if(ok){if(AUTO)startAuto(1000)}else showMiss(a,right,rule);
 syncNext();
 if(hintMode){hintMode=false;mapSt={...cur};renderMap();
  $('why').className='fb '+(ok?'ok':'no');
  $('why').innerHTML=`<h3>${ok?'<span class="ok">Correct.</span>':`<span class="no">${a?'Not quite.':'Too slow.'}</span>`} ${SP[right].n}</h3><p>${ruleTx(rule)}</p>${!ok&&a?`<p class="lbl">You picked ${SP[a].n}.</p>`:''}<p class="lbl">Your state is now revealed and outlined on the map.</p><div class="row"><button class="btn pri" id="backNext">Back to practice: next state</button></div>`;}
}
$('actbar').addEventListener('click',e=>{if(missOpen)return;const b=(e.target as HTMLElement).closest('.act');if(b)answer((b as HTMLElement).dataset.a)});
$('actbar2').addEventListener('click',e=>{if(missOpen)return;const b=(e.target as HTMLElement).closest('.act');if(b)answer((b as HTMLElement).dataset.a)});
$('next').onclick=()=>{if(missOpen){closeMiss();return}nextState()};
$('focus').addEventListener('change',()=>{store.set(NS+'fo',$<HTMLInputElement>('focus').value);FIGHT=null;if(MODE==='practice')newSession();else nextState()});
$('reset').onclick=()=>{const b=$('reset');if(b.dataset.c!=='1'){b.dataset.c='1';b.textContent='Click again to confirm';setTimeout(()=>{b.dataset.c='';b.textContent='Restart session'},3000);return}
 b.dataset.c='';b.textContent='Restart session';newSession();$('resetMsg').textContent='New session started.';setTimeout(()=>$('resetMsg').textContent='',2500)};
function newSession(focus?){sess={log:[]};FIGHT=null;lastRes=null;clearTimeout(autoT);store.set(NS+'sess',sess);store.set(NS+'fight',null);if(focus){$<HTMLInputElement>('focus').value=focus;store.set(NS+'fo',focus)}$('results').hidden=true;$('drill').hidden=false;answered=true;nextState();scrollTo({top:0})}
function showResults(){
 clearTimeout(autoT);autoT=0;
 const L=sess.log,ok=L.filter(x=>x.ok).length,pct=Math.round(ok/L.length*100),hinted=L.filter(x=>x.hints).length,slow=L.filter(x=>!x.pick).length;
 const avg=(L.reduce((a,x)=>a+x.ms,0)/L.length/1000).toFixed(1);
 if(!sess.done){sess.done=1;life.sessions++;life.top=Math.max(life.top,ok);store.set(NS+'life',life);store.set(NS+'sess',sess)}
 const V=pct>=90?['Raid ready','You read almost every state correctly. Turn on the GCD timer or '+RESTXT.sharp+' to keep it sharp.']:pct>=75?['Solid','The core loop is there. Clean up the categories below and you\'re raid ready.']:pct>=50?['Getting there','You know the basics. The categories in red are costing you the most; drill them next.']:['Keep drilling','Use hints freely next session, and read the tips below before you start.'];
 const C=Object.entries(CAT).map(([k,c])=>{const xs=L.filter(x=>catOf(x.rule)===k);return{k,c,n:xs.length,ok:xs.filter(x=>x.ok&&!x.hints).length,h:xs.filter(x=>x.ok&&x.hints).length,miss:xs.filter(x=>!x.ok)}}).filter(x=>x.n);
 const good=C.filter(x=>!x.miss.length);const bad=C.filter(x=>x.miss.length).sort((a,b)=>b.miss.length/b.n-a.miss.length/a.n||b.miss.length-a.miss.length);
 const needHints=C.filter(x=>!x.miss.length&&x.h);
 const strip=L.map((x,i)=>`<i style="animation-delay:${i*45}ms;background:${x.ok?(x.hints?'#d4a106':'var(--ok)'):'var(--bad)'}" title="State ${i+1}: ${x.ok?'correct':'missed'}">${i+1}</i>`).join('');
 const top=bad[0];
 $('results').innerHTML=`<div class="card">
  <div class="res-top"><div class="score">${ok}<small>/${L.length}</small></div>
  <div><div class="verdict">${V[0]} · ${pct}%</div><p>${V[1]}</p><p class="lbl">${FIGHT?`${FTN[FIGHT.focus]} cleared in ${Math.round(FIGHT.t)} s over ${L.length} states · `:''}${hinted?`${hinted} answered with hints · `:''}${slow?`${slow} too slow · `:''}${avg} s average per answer · best streak ever ${life.best}</p></div></div>
  ${G?dpsLine():''}<div class="res-strip">${strip}</div>
  <div class="legend"><span><i style="background:var(--ok)"></i>Correct</span><span><i style="background:#d4a106"></i>Correct with hints</span><span><i style="background:var(--bad)"></i>Missed</span></div>
  <div class="row" style="margin-top:14px"><button class="btn pri" id="again">Start a new session</button>${top?`<button class="btn" id="drillWeak" data-f="${top.c.f}">Drill my weakest area (${FOCUSN[top.c.f]})</button>`:''}</div></div>
 <div class="resgrid">
  <div class="card"><h3>How you did in each area</h3><div class="cats">${C.map(x=>`<div class="catrow"><span>${x.c.n}</span><span class="catbar"><b style="width:${x.ok/x.n*100}%"></b><em style="width:${x.h/x.n*100}%"></em></span><span class="n" style="text-align:right;font-variant-numeric:tabular-nums">${x.ok+x.h}/${x.n}</span></div>`).join('')}</div>
   <h3 style="margin-top:18px">What you did right</h3>${good.length?`<ul class="tight">${good.map(x=>`<li><b>${x.c.n}</b>: ${x.n}/${x.n}${x.h?` (${x.h} with hints)`:''}</li>`).join('')}</ul>`:'<p class="lbl">No area was perfect this time. Each one below has a tip.</p>'}
   ${needHints.length?`<p class="lbl">You got ${needHints.map(x=>x.c.n.toLowerCase()).join(' and ')} right but leaned on hints. Try those without hints next time.</p>`:''}</div>
  <div class="card"><h3>What to work on</h3>${bad.length?bad.slice(0,3).map(x=>`<div class="work" style="margin-top:10px"><b>${x.c.n}</b> <span class="lbl">· missed ${x.miss.length} of ${x.n}</span><p style="margin:6px 0">${x.c.tip}</p><button class="btn" data-f="${x.c.f}">Drill this (${FOCUSN[x.c.f]})</button></div>`).join(''):'<p>Nothing! Every state was correct. Raise the difficulty: '+RESTXT.harder+'.</p>'}</div>
 </div>
 ${L.some(x=>!x.ok)?`<div class="card" style="margin-top:16px"><h3>Every miss, explained</h3><div class="cats">${L.map((x,i)=>x.ok?'':`<div class="miss"><div class="st">State ${i+1} · ${descState(x.s)}</div><div class="pk">${x.pick?`You picked <b>${SP[x.pick].n}</b>`:'<b>Too slow</b>'} → the answer was <span style="display:inline-block;width:12px;height:12px;border-radius:3px;vertical-align:-1px;background:${SP[x.right].c}"></span> <b>${SP[x.right].n}</b></div><div style="font-size:15px">${ruleTx(x.rule)}</div></div>`).join('')}</div></div>`:''}`;
 $('drill').hidden=true;$('results').hidden=false;
 {const sc=$('results').querySelector('.score');if(sc&&!RM.matches){const tgt=ok,st=performance.now(),D=900,sm=sc.querySelector('small').outerHTML;const f=n=>{const p=Math.min(1,(n-st)/D),v=Math.round(tgt*(1-(1-p)**3));sc.innerHTML=v+sm;if(p<1)requestAnimationFrame(f)};requestAnimationFrame(f)}}cancelAnimationFrame(tRaf);scrollTo({top:0});
}
$('results').addEventListener('click',e=>{const b=(e.target as HTMLElement).closest('button');if(!b)return;if(b.id==='again')newSession();else if(b.dataset.f)newSession(b.dataset.f)});$('focus').onchange=nextState;
const syncGcd=()=>{$('gcdBtn').textContent=gcdLabel(gcdMs);$('gcdBtn').setAttribute('aria-pressed',String(gcdOn));$('gcdBtn').title='How long you get per state: off, 1 s (the in-game global cooldown), 2 s or 4 s'};syncGcd();
$('gcdBtn').onclick=()=>{gcdMs=nextGcd(gcdMs);gcdOn=gcdMs>0;syncGcd();nextState()};
function showHint(){
 if(!cur||answered)return;const H=hintsFor(cur);if(hintN>=H.length)return;
 hintN++;hintUsed=hintN;cancelAnimationFrame(tRaf);$('timerW').hidden=true;
 $('hintBox').hidden=false;
 $('hintBox').innerHTML=`<span class="hintflag">Hint ${hintN} of ${H.length}</span><ol>${H.slice(0,hintN).map(h=>`<li>${h}</li>`).join('')}</ol>${gcdOn?'<p class="lbl">GCD timer paused for this state.</p>':''}`;
 $('toMap').textContent=hintN<H.length?`Another hint (${hintN}/${H.length})`:'No more hints';$<HTMLInputElement>('toMap').disabled=hintN>=H.length;
}
$('toMap').onclick=()=>{if(!cur)return;
 if(!answered){showHint();return}
 mapSt={...cur};location.hash='map';if(location.hash==='#map')renderMap()};
document.addEventListener('keydown',e=>{
 const onP=$('practice-v').classList.contains('on'),onM=hintMode&&$('map-v').classList.contains('on');
 if(!(onP||onM)||(e.target as HTMLElement).closest('select,input'))return;
 if(!$('results').hidden)return;
 if(missOpen){if(['Enter',' ','Escape'].includes(e.key)){e.preventDefault();closeMiss()}else e.preventDefault();return}
 // A bound combo on a trainer key (Shift+H, Shift+Space) casts rather than hinting or continuing.
 const combo=(e.shiftKey||e.ctrlKey||e.altKey)?KB.actionFor(keyOfEvent(e)):undefined;if(combo&&SP[combo]){e.preventDefault();answer(combo);return}
 if(MODE==='tutor'&&onP&&(e.key==='Enter'||e.key===' ')){e.preventDefault();if(TI>=TS.length)nextState();else{TI++;tutorShow()}return}
 if(e.key==='Enter'||e.key===' '){if(answered){e.preventDefault();nextState()}return}
 const k=e.key.toUpperCase();if(k==='H'&&onP&&!answered){e.preventDefault();showHint();return}
 const act=actionForKey(KB,e);if(act&&SP[act]){e.preventDefault();answer(act)}
});
/* key bindings: quick keybind mode, plus mouse-button and wheel binds while practising */
function drawKeys(){$('keys').innerHTML=Object.entries(SP).map(([k,x])=>`<span><kbd>${keyLabel(KB.keyOf(k))}</kbd>${x.n}</span>`).join('')+'<span><kbd>H</kbd>Hint (before answering)</span><span><kbd>Enter</kbd>Continue / OK</span>'}
const KBM=mountKeybindMode({KB,nameOf:a=>SP[a].n,anchor:$('glowBtn'),panelBefore:$('hudTop'),redraw(){syncKeys();drawBars();if(cur)paintBars(cur);drawKeys()},onOpen(){if(!answered&&gcdOn){cancelAnimationFrame(tRaf);$('timerW').hidden=true}}});
listenPointerBinds(KB,()=>$('practice-v').classList.contains('on')&&$('results').hidden?$('drill'):null,a=>{if(missOpen||!SP[a])return false;answer(a);return true},KBM);
/* ---------- big map ---------- */
const opts=Object.entries(VARS).map(([k,v])=>`<option value="${k}">${v.l}</option>`).join('');
$('xv').innerHTML=opts;$('yv').innerHTML=opts;$('legend').innerHTML=legendHTML();
function renderMap(){
 if(ax.x===ax.y)ax.y=ax.x===MY?MX:MY;
 $<HTMLInputElement>('xv').value=ax.x;$<HTMLInputElement>('yv').value=ax.y;
 if(hintMode)mapSt={...cur};
 $('bigmap').innerHTML=mapHTML(mapSt,ax.x,ax.y,false,hintMode);
 $('sliders').innerHTML=Object.entries(VARS).filter(([k])=>k!==ax.x&&k!==ax.y).map(([k,v])=>{const lo=Math.min(...v.v),hi=Math.max(...v.v),stp=MAPSTEP[k]||1;
  return`<label>${v.l}: <b id="v-${k}" style="color:var(--ink)">${mapSt[k]}</b><input type="range" id="r-${k}" min="${lo}" max="${hi}" step="${stp}" value="${mapSt[k]}"${hintMode?' disabled':''}></label>`}).join('');
 $('toggles').innerHTML=Object.entries(BOOL).map(([k,l])=>`<button data-b="${k}" aria-pressed="${!!mapSt[k]}"${hintMode?' disabled':''}>${l}</button>`).join('');
 $<HTMLInputElement>('randMap').disabled=hintMode;$('lockNote').hidden=!hintMode;
 if(hintMode)renderHints();else{$('cellPeek').hidden=true;if($('why').querySelector('.hintflag')){$('why').className='fb';$('why').innerHTML='<h3>Tap a cell</h3><p class="lbl">The rule that decides it shows here.</p>'}}
 store.set(NS+'map',mapSt);store.set(NS+'ax',ax);
}
function renderHints(){
 const H=hintsFor(cur);
 $('why').className='fb';
 $('why').innerHTML=`<span class="hintflag">Hint mode</span><h3>Work out your practice state</h3><p class="lbl">The striped <b>?</b> cell is your state. The cells around it show what you'd cast if just that one condition were different, so compare them. Pick ${ANSPELL} below (or use the same keys) when you're ready.</p>`+
  (hintN?`<ol class="hints">${H.slice(0,hintN).map(h=>`<li>${h}</li>`).join('')}</ol>`:'')+
  `<div class="row">${hintN<H.length?`<button class="btn" id="moreHint">${hintN?'Another hint':'Give me a hint'} (${hintN}/${H.length})</button>`:'<span class="lbl">That\'s every hint.</span>'}<a href="#practice" class="lbl">Back to the practice page</a></div>`+
  `<div class="hintbar">${Object.entries(SP).map(([k,x])=>`<button class="act" data-a="${k}" style="background:${x.c};color:${x.t}"><kbd>${x.k}</kbd><b>${k}</b>${x.n}</button>`).join('')}</div>`;
}
$('why').addEventListener('click',e=>{
 if((e.target as HTMLElement).id==='moreHint'){hintN++;hintUsed=Math.max(hintUsed,hintN);renderHints();return}
 if((e.target as HTMLElement).id==='backNext'){nextState();location.hash='practice';return}
 const b=(e.target as HTMLElement).closest('.hintbar .act');if(b&&hintMode)answer((b as HTMLElement).dataset.a)});
$('xv').onchange=e=>{ax.x=(e.target as HTMLInputElement).value;renderMap()};$('yv').onchange=e=>{ax.y=(e.target as HTMLInputElement).value;renderMap()};
$('sliders').addEventListener('input',e=>{if(hintMode)return;const k=(e.target as HTMLElement).id.slice(2);mapSt[k]=+(e.target as HTMLInputElement).value;$('v-'+k).textContent=mapSt[k];$('bigmap').innerHTML=mapHTML(mapSt,ax.x,ax.y,false);store.set(NS+'map',mapSt)});
$('toggles').addEventListener('click',e=>{const b=(e.target as HTMLElement).closest('button');if(!b||hintMode)return;mapSt[b.dataset.b]=!mapSt[b.dataset.b];renderMap()});
$('bigmap').addEventListener('click',e=>{const c=(e.target as HTMLElement).closest('.cell');if(!c)return;
 if(hintMode){if((c as HTMLElement).dataset.me){c.animate?.([{transform:'scale(1)'},{transform:'scale(1.12)'},{transform:'scale(1)'}],250);return}
  const s={...mapSt,[ax.x]:+(c as HTMLElement).dataset.x,[ax.y]:+(c as HTMLElement).dataset.y};const[a,r]=decide(s);$('cellPeek').innerHTML=`<b>${VARS[ax.x].l} ${(c as HTMLElement).dataset.x}, ${VARS[ax.y].l} ${(c as HTMLElement).dataset.y}:</b> ${SP[a].n}. ${ruleTx(r)}`;$('cellPeek').hidden=false;return}
 const s={...mapSt,[ax.x]:+(c as HTMLElement).dataset.x,[ax.y]:+(c as HTMLElement).dataset.y};const[a,r]=decide(s);
 $('why').className='fb';$('why').innerHTML=`<h3><span style="display:inline-block;width:14px;height:14px;border-radius:3px;background:${SP[a].c}"></span> ${SP[a].n}</h3><p class="lbl">${VARS[ax.x].l}: ${(c as HTMLElement).dataset.x} · ${VARS[ax.y].l}: ${(c as HTMLElement).dataset.y}</p><p>${ruleTx(r)}</p>`;});
$('randMap').onclick=()=>{mapSt=genState();renderMap()};
if(G)$('pips').addEventListener('click',e=>{const p=(e.target as HTMLElement).closest('.np:not(.dying)');if(!p||p.classList.contains('tgt')||missOpen)return;if(MODE!=='tutor'&&answered)return;
 if(!pickTarget((p as HTMLElement).dataset.id))return;cur=view(FIGHT);renderHUD(cur);
 if(MODE==='tutor'){TS=tutSteps();TI=0;tutorShow()}});
/* ---------- reference tabs ---------- */
T=(G?mountRetailTabs:mountForeverTabs)(S,{V,NS,SP,FOC,drawKeys,SPELL,SPELLW});
/* routing */
document.querySelectorAll('section[data-view]').forEach(s=>s.id=(s as HTMLElement).dataset.view+'-v');
function route(){const v=['tutorial','rotation','practice','map','window','build','spells','stats','theory','consumables','sources'].includes(location.hash.slice(1))?location.hash.slice(1):'practice';
 document.querySelectorAll('section[data-view]').forEach(s=>s.classList.toggle('on',(s as HTMLElement).dataset.view===v));
 document.querySelectorAll('#tabs a').forEach(a=>a.toggleAttribute('aria-current',a.getAttribute('href')==='#'+v));
 if(v==='map')renderMap();}
addEventListener('hashchange',route);
renderStats();setMode(MODE);T.renderWin();route();
}
