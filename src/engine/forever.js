import { iconWith, auraWith } from '../core/icons.js';
import { gameIcon } from '../core/gameIcons';
import { $, store, rnd, ch, pick, R, rr, sec, RM } from '../core/util.js';
import { createKeybinds, actionForKey, keyOfEvent, keyShort, keyLabel } from '../input/keybinds';
import { mountKeybindMode, listenPointerBinds } from '../input/keybindMode';
import { compactSteps, markFocus, tutorHTML } from './tutor';
import { floatText } from '../render/domFx.js';
import { loadGcd, nextGcd, gcdLabel } from './gcdTimer';

/**
 * foreverTrainer: the practice engine shared by the WoW Forever specs. A spec module
 * supplies the data and rules, plus HOOKS for its own page set-up steps.
 */
export function foreverTrainer(V, defineSpec) {
// Helpers with no set-up work, declared first so spec set-up can use them.
const legendHTML=()=>Object.entries(SP).map(([k,s])=>`<span><i style="background:${s.c}"></i>${k} · ${s.n}</span>`).join('');
const sStreak=()=>{let n=0;for(let i=sess.log.length-1;i>=0&&sess.log[i].ok;i--)n++;return n};
const shade=(h,p)=>{const n=parseInt(h.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const f=p<0?0:255,t=Math.abs(p);r=Math.round(r+(f-r)*t);g=Math.round(g+(f-g)*t);b=Math.round(b+(f-b)*t);return'#'+((1<<24)|(r<<16)|(g<<8)|b).toString(16).slice(1)};
const setLV=v=>{LV=Math.min(60,Math.max(10,v));renderTrees()};
const talAt=b=>{const[ti,ri,i]=b.dataset.t.split('-').map(Number);return[TREES[ti],TREES[ti].t[ri][i],ri]};

const E = { tick, tutorShow, tutSteps, spIcon, aura, mapHTML, fightProg, renderStats, syncNext, tutorPick, startAuto, stopPlay, sbList, itemHTML, icon, get FIGHT() { return FIGHT; }, set FIGHT(v) { FIGHT = v; }, get cur() { return cur; }, set cur(v) { cur = v; }, get MODE() { return MODE; }, get FTN() { return FTN; }, get fmtCd() { return fmtCd; }, get GLOW() { return GLOW; }, set GLOW(v) { GLOW = v; }, get lastHud() { return lastHud; }, set lastHud(v) { lastHud = v; }, get gcdRaf() { return gcdRaf; }, set gcdRaf(v) { gcdRaf = v; }, get DY() { return DY; }, get SPRITE() { return SPRITE; }, get sess() { return sess; }, get histN() { return histN; }, set histN(v) { histN = v; }, get TI() { return TI; }, set TI(v) { TI = v; }, get TS() { return TS; }, set TS(v) { TS = v; }, get answered() { return answered; }, set answered(v) { answered = v; }, get autoT() { return autoT; }, set autoT(v) { autoT = v; }, get missOpen() { return missOpen; }, set missOpen(v) { missOpen = v; }, get progCache() { return progCache; }, set progCache(v) { progCache = v; }, get tShown() { return tShown; }, set tShown(v) { tShown = v; }, get hintMode() { return hintMode; }, set hintMode(v) { hintMode = v; }, get hintN() { return hintN; }, set hintN(v) { hintN = v; }, get hintUsed() { return hintUsed; }, set hintUsed(v) { hintUsed = v; }, get lastRes() { return lastRes; }, set lastRes(v) { lastRes = v; }, get tRaf() { return tRaf; }, get gcdOn() { return gcdOn; }, get tStart() { return tStart; }, set tStart(v) { tStart = v; }, get autoPaused() { return autoPaused; }, set autoPaused(v) { autoPaused = v; }, get life() { return life; }, get sStreak() { return sStreak; }, get AUTO() { return AUTO; }, get mapSt() { return mapSt; }, set mapSt(v) { mapSt = v; }, get FOCUSN() { return FOCUSN; }, get wsel() { return wsel; }, get wRaf() { return wRaf; }, set wRaf(v) { wRaf = v; }, get CMP() { return CMP; }, set CMP(v) { CMP = v; }, get SC() { return SC; }, get CNT() { return CNT; } };
const S = defineSpec(V, E);
const { ICONS, HOOKS, tag, tlv, VARS, BOOL, decide, simStep, newFight, view, renderRes, hudExtra, spellFx, cdTimes, CDK, CDMAX, DEB, blockOf, glowOf, CAT, catOf, descState, genState, MX, MY, SP, NS, DEF_ST, AGL, BAR1, BAR2, GLY, hintsFor, renderWin, ORDER, TREES, LWHY, EFF, LAD, PUR, ST, ORDTXT, ICOL, RATE, exItems, CONS, TIER, WIN, REQ, OPT, SRC } = S;
const whyOf=S.whyOf||(x=>x[3]||'Not part of this build.');
const NOGCD=S.NOGCD||[],ERR=S.ERR||{},errOf=S.errOf||(why=>ERR[why]),OKTXT=S.OKTXT||{},COST=S.BARCOST||{},costTip=S.costTip||(k=>COST[k]?' · '+COST[k]+' energy':'');
const NORES=S.NORES||[],NOUSE=S.NOUSE||[],SWEEP_BLOCKED=S.SWEEP_BLOCKED||[],GCD_MS=S.GCD_MS||1000,SWEEP_SKIP=S.SWEEP_SKIP||NOGCD;
const onCd=S.onCd||((k,s)=>!!CDK[k]&&!s[CDK[k]]);
// Words that differ by spec: "spell" for casters, "ability" otherwise.
const SPELL=S.SPELL||'ability',SPELLS=SPELL==='ability'?'abilities':SPELL+'s',ANSPELL=(/^[aeiou]/.test(SPELL)?'an ':'a ')+SPELL;
const RESTXT=S.RESTXT||{sharp:'switch fight type',harder:'another fight type with the GCD timer on'};
const ruleTx=S.ruleTx||(r=>S.RULE[r]);
// Spell map slider steps (1 unless a spec says otherwise).
const MAPSTEP=S.MAPSTEP||{energy:5,hp:5};
/* ---------- practice loop: fight steps, history, answers, results ---------- */
function advance(){if(FIGHT&&cur&&!FIGHT.adv&&!FIGHT.over){const[a,r]=decide(cur);simStep(FIGHT,a,r);FIGHT.adv=1;if(MODE==='practice')store.set(NS+'fight',FIGHT)}}
function simNext(){
 const fo=$('focus').value;let won='';
 if(FIGHT&&FIGHT.over&&MODE==='tutor'){won=`${FTN[FIGHT.focus]} cleared in ${Math.round(FIGHT.t)} s. `;FIGHT=null}
 if(!FIGHT||FIGHT.focus!==fo){FIGHT=newFight(fo);if(won)FIGHT.log=won+'A new fight begins.'}
 else if(!FIGHT.adv){const[a,r]=decide(cur);simStep(FIGHT,a,r)}
 FIGHT.adv=0;if(MODE==='practice')store.set(NS+'fight',FIGHT);
 $('clog').textContent=`${FIGHT.n?Math.round(FIGHT.t)+' s into the fight · ':''}${FIGHT.log}`;
 return view(FIGHT);
}
function renderHistory(){
 const L=sess.log,el=$('hist');if(!el)return;
 if(L.length<histN||!L.length){el.innerHTML='';histN=0}
 for(let i=histN;i<L.length;i++){const x=L[i],li=document.createElement('li');li.className=(x.ok?(x.hints?'hint':'ok'):'no')+(i===L.length-1&&histN?' new':'');li.dataset.i=i;
  li.innerHTML=`<span class="hm">${x.ok?'✓':'✗'}</span><span class="ht"><span class="hn">State ${i+1}</span> · ${x.ok?'':'<b style="color:var(--bad)">'+(x.pick?'Not quite':'Too slow')+'</b> · '}<span class="tag" style="background:${SP[x.right].c};color:${SP[x.right].t}">${x.right}</span> <b>${SP[x.right].n}</b>${!x.ok&&x.pick?` <span class="hn">(you picked ${SP[x.pick].n})</span>`:''}${x.hints?` <span class="hn">· ${x.hints} hint${x.hints>1?'s':''}</span>`:''}<span class="hr">${ruleTx(x.rule)}</span></span>`;
  el.appendChild(li)}
 if(L.length>histN)el.scrollTop=el.scrollHeight;histN=L.length;
}
function showMini(i){const x=sess.log[i];if(!x)return;$('mini').innerHTML=mapHTML(x.s,MX,MY,true);$('mini').hidden=false;$('miniCap').hidden=true;$('miniTitle').textContent=`State ${i+1} on the map`;
 document.querySelectorAll('#hist li').forEach(l=>l.classList.toggle('sel',+l.dataset.i===i))}
function showMiss(a,right,rule){
 clearTimeout(autoT);autoT=0;cancelAnimationFrame(gcdRaf);missOpen=true;
 const ic=k=>`<span class="aic">${spIcon(k)}</span>`;
 $('missPop').innerHTML=`<div class="tip"><h4 id="missT">${a?'Not the best choice':'Too slow'}</h4>${a?`<div class="row2 bad">${ic(a)}<span><small>You picked</small><b>${SP[a].n}</b></span></div>`:''}<div class="row2">${ic(right)}<span><small>Cast instead</small><b>${SP[right].n}</b></span></div><p>${ruleTx(rule)}</p><button class="btn" id="missOk">OK</button> <span style="font-size:12px;color:#a9a6c4">or press Enter</span></div>`;
 $('missPop').hidden=false;$('hudTop').scrollIntoView({block:'nearest',behavior:RM.matches?'auto':'smooth'});setTimeout(()=>$('missOk')&&$('missOk').focus({preventScroll:true}),30);
}
function nextState(){
 document.querySelectorAll('.focus').forEach(e=>e.classList.remove('focus'));
 if(MODE==='tutor'){cur=simNext();answered=false;renderHUD(cur);document.querySelectorAll('.act').forEach(b=>b.classList.remove('good','bad'));
  $('mini').hidden=true;$('miniCap').hidden=false;$('miniCard').hidden=true;$('progT').textContent='Tutor mode · not scored';TS=tutSteps();TI=0;tutorShow();return}
 if(sess.log.length&&FIGHT&&FIGHT.over){showResults();return}
 if(sess.log.length===0&&!(FIGHT&&FIGHT.adv))FIGHT=null;cur=simNext();
 if(FIGHT.over&&sess.log.length){showResults();return}
 progCache=fightProg(FIGHT);answered=false;tShown=performance.now();hintMode=false;hintN=0;hintUsed=0;renderHUD(cur);
 document.querySelectorAll('.act').forEach(b=>b.classList.remove('good','bad'));
 clearTimeout(autoT);$('autoWrap').innerHTML='';missOpen=false;$('missPop').hidden=true;
 if(lastRes){const r=lastRes;$('fb').className='fb prev '+(r.ok?'ok':'no');$('fb').innerHTML=`<p class="lbl" style="margin:0 0 2px">Last state</p><h3>${r.ok?'<span class="ok">Correct.</span>':`<span class="no">${r.a?'Not quite.':'Too slow.'}</span>`} ${SP[r.right].n}${!r.ok&&r.a?` <span class="lbl" style="font:400 14px 'IBM Plex Sans'">(you picked ${SP[r.a].n})</span>`:''}</h3><p>${ruleTx(r.rule)}</p>`}
 else{$('fb').className='fb';$('fb').innerHTML='<h3>Read the state, then pick '+ANSPELL+'</h3><p class="lbl">Click a button or press its key. Stuck? Press H or Give me a hint. With auto-advance on, the next state loads by itself after you answer.</p>'}
 if(sess.log.length)showMini(sess.log.length-1);else{$('mini').hidden=true;$('miniCap').hidden=false;$('miniTitle').textContent='Where this state sits'}$('hintBox').hidden=true;$('toMap').textContent='Give me a hint';$('toMap').disabled=false;
 cancelAnimationFrame(tRaf);if(gcdOn){tStart=performance.now();$('timerW').hidden=false;tick()}else $('timerW').hidden=true;
 $('next').textContent='Next state';autoPaused=false;renderStats();syncNext();
}
function answer(a){
 if(MODE==='tutor'){if(cur&&a)tutorPick(a);return}
 if(answered||!cur)return;answered=true;cancelAnimationFrame(tRaf);
 const[right,rule]=decide(cur);const ok=a===right;
 sess.log.push({s:{...cur},right,rule,pick:a,ok,hints:hintUsed,ms:Math.round(performance.now()-tShown)});
 life.best=Math.max(life.best,sStreak());store.set(NS+'sess',sess);store.set(NS+'life',life);renderStats();if(ok)fxAnswer(a,right,ok);
 advance();renderStats();if(FIGHT&&FIGHT.over)$('next').textContent='See my results';
 lastRes={ok,a,right,rule};
 document.querySelectorAll('.act').forEach(b=>{if(b.dataset.a===right)b.classList.add('good');else if(b.dataset.a===a)b.classList.add('bad')});
 $('fb').className='fb '+(ok?'ok':'no');
 $('fb').innerHTML=`<h3>${ok?'<span class="ok">Correct.</span>':`<span class="no">${a?'Not quite.':'Too slow.'}</span>`} ${SP[right].n}</h3><p>${ruleTx(rule)}</p>${!ok&&a?`<p class="lbl">You picked ${SP[a].n}.</p>`:''}${hintUsed?`<p class="lbl">Answered with ${hintUsed} hint${hintUsed>1?'s':''}.</p>`:''}`;
 showMini(sess.log.length-1);
 $('toMap').textContent='Open this state on the '+SPELL+' map';$('toMap').disabled=false;
 if(ok){if(AUTO)startAuto(1000)}else showMiss(a,right,rule);
 syncNext();
 if(hintMode){hintMode=false;mapSt={...cur};renderMap();
  $('why').className='fb '+(ok?'ok':'no');
  $('why').innerHTML=`<h3>${ok?'<span class="ok">Correct.</span>':`<span class="no">${a?'Not quite.':'Too slow.'}</span>`} ${SP[right].n}</h3><p>${ruleTx(rule)}</p>${!ok&&a?`<p class="lbl">You picked ${SP[a].n}.</p>`:''}<p class="lbl">Your state is now revealed and outlined on the map.</p><div class="row"><button class="btn pri" id="backNext">Back to practice: next state</button></div>`;}
}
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
  <div class="res-strip">${strip}</div>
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
function renderMap(){
 if(ax.x===ax.y)ax.y=ax.x===MY?MX:MY;
 $('xv').value=ax.x;$('yv').value=ax.y;
 if(hintMode)mapSt={...cur};
 $('bigmap').innerHTML=mapHTML(mapSt,ax.x,ax.y,false,hintMode);
 $('sliders').innerHTML=Object.entries(VARS).filter(([k])=>k!==ax.x&&k!==ax.y).map(([k,v])=>{const lo=Math.min(...v.v),hi=Math.max(...v.v),stp=MAPSTEP[k]||1;
  return`<label>${v.l}: <b id="v-${k}" style="color:var(--ink)">${mapSt[k]}</b><input type="range" id="r-${k}" min="${lo}" max="${hi}" step="${stp}" value="${mapSt[k]}"${hintMode?' disabled':''}></label>`}).join('');
 $('toggles').innerHTML=Object.entries(BOOL).map(([k,l])=>`<button data-b="${k}" aria-pressed="${!!mapSt[k]}"${hintMode?' disabled':''}>${l}</button>`).join('');
 $('randMap').disabled=hintMode;$('lockNote').hidden=!hintMode;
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
/* ---------- map ---------- */
function mapHTML(st,xv,yv,small,mask){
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
// Spell keys: the spec's defaults plus any the player has rebound (input/keybinds.ts).
const KB = createKeybinds(NS, Object.fromEntries(Object.entries(SP).map(([k, s]) => [k, s.k])), [...BAR1, ...BAR2]);
const syncKeys = () => { for (const k in SP) SP[k].k = keyShort(KB.keyOf(k)); };
syncKeys();
let mapSt=store.get(NS+'map',{...DEF_ST});
let ax=store.get(NS+'ax',{x:MX,y:MY});
if(!VARS[ax.x]||!VARS[ax.y])ax={x:MX,y:MY};
const FTN={raid:'Raid boss',dungeon:'Dungeon',world:'Open world'};
let FIGHT=null;
function fightProg(f){if(!f)return'';const x=f.x;
 if(f.focus==='raid'){const b=x.mobs.find(m=>m.boss);return b?`Boss at ${Math.max(1,Math.round(b.hp))}%`+(x.mobs.length>1?` · ${x.mobs.length-1} add${x.mobs.length>2?'s':''}`:''):'Boss down · finishing the adds'}
 if(f.focus==='dungeon')return`Pack ${f.packN} of ${f.packT} · ${x.mobs.length} left`;
 return`${x.mobs.length+f.pool} enem${x.mobs.length+f.pool===1?'y':'ies'} left`}
const FOCUSN={raid:'Raid',dungeon:'Dungeon',world:'Open world'};
let cur=null,answered=false,tShown=0,sess=store.get(NS+'sess',{log:[]}),life=store.get(NS+'life',{best:0,sessions:0,top:0});
if(!Array.isArray(sess.log)||sess.done)sess={log:[]};
{const ff=$('focus');const sv=store.get(NS+'fo','raid');if(['raid','dungeon','world'].includes(sv))ff.value=sv}
if(sess.log.length){FIGHT=store.get(NS+'fight',null);if(!FIGHT||FIGHT.over||!FIGHT.x){sess={log:[]};FIGHT=null}else{FIGHT.adv=1;$('focus').value=FIGHT.focus}}
let gcdMs=loadGcd(),gcdOn=gcdMs>0,tStart=0,tRaf=0,hintMode=false,hintN=0,hintUsed=0;
function spIcon(k){const c=SP[k].c;return`<svg viewBox="0 0 40 40" aria-hidden="true"><defs><radialGradient id="ag-${k}" cx="35%" cy="28%" r="85%"><stop offset="0" stop-color="${shade(c,.35)}"/><stop offset=".55" stop-color="${c}"/><stop offset="1" stop-color="${shade(c,-.55)}"/></radialGradient></defs><rect width="40" height="40" fill="url(#ag-${k})"/>${AGL[k]}</svg>${gameIcon(ICONS,SP[k].n)}`}
const slot=([k,s])=>`<button class="act slot" id="slot-${k}" data-a="${k}" title="${s.n} (${s.k})${costTip(k)}" aria-label="${s.n}, key ${s.k}"><span class="aic">${spIcon(k)}<span class="cdo"></span><span class="cdt"></span><span class="pg"></span><span class="bl"></span><kbd>${s.k}</kbd>${COST[k]?`<em class="cost">${COST[k]}</em>`:''}</span><span class="anm">${s.n}</span></button>`;
function drawBars(){$('actbar').innerHTML=BAR1.map(k=>slot([k,SP[k]])).join('');$('actbar2').innerHTML=BAR2.map(k=>slot([k,SP[k]])).join('');document.querySelectorAll('.slot').forEach(b=>b.setAttribute('aria-label',`${SP[b.dataset.a].n}, ${KB.keyOf(b.dataset.a)?'key '+keyLabel(KB.keyOf(b.dataset.a)):'no key bound'}`))}
drawBars();
function icon(g,c1,c2){return iconWith(GLY,g,c1,c2)}
function aura(on,g,c1,c2,name,tm,n){return auraWith(icon,on,g,c1,c2,name,tm,n,gameIcon(ICONS,name))}
let GLOW=store.get(NS+'glow',true)!==false,gcdRaf=0;
let lastHud=null;
const GLOWTXT=S.GLOWTXT||'Ability glows';
$('glowBtn').textContent=GLOWTXT+': '+(GLOW?'on':'off');$('glowBtn').setAttribute('aria-pressed',GLOW);
$('glowBtn').onclick=()=>{GLOW=!GLOW;store.set(NS+'glow',GLOW);$('glowBtn').textContent=GLOWTXT+': '+(GLOW?'on':'off');$('glowBtn').setAttribute('aria-pressed',GLOW);if(cur)paintBars(cur)};
const SPRITE='<svg class="spr" viewBox="0 0 60 62" aria-hidden="true"><defs><radialGradient id="enG" cx="38%" cy="28%" r="80%"><stop offset="0" stop-color="#7a6c8f"/><stop offset=".6" stop-color="#40354f"/><stop offset="1" stop-color="#211a2b"/></radialGradient></defs><ellipse cx="30" cy="58" rx="18" ry="3.6" fill="#000" opacity=".5"/><path d="M15 56c-3-14 1-27 15-29 14 2 18 15 15 29z" fill="url(#enG)" stroke="#0b0812" stroke-width="1.6"/><path d="M15 38c-6 3-8 9-5 15M45 38c6 3 8 9 5 15" fill="none" stroke="#2c2338" stroke-width="5" stroke-linecap="round"/><path d="M15 38c-6 3-8 9-5 15M45 38c6 3 8 9 5 15" fill="none" stroke="#0b0812" stroke-width="1.2" stroke-linecap="round" opacity=".6"/><circle cx="30" cy="22" r="11" fill="url(#enG)" stroke="#0b0812" stroke-width="1.6"/><path d="M22 15l-5-10 9 7zM38 15l5-10-9 7z" fill="#d9ccb0" stroke="#0b0812" stroke-width="1"/><ellipse cx="25.5" cy="22.5" rx="2.6" ry="1.5" fill="#ffd84a"/><ellipse cx="34.5" cy="22.5" rx="2.6" ry="1.5" fill="#ffd84a"/><path d="M24 29q6 3 12 0" fill="none" stroke="#0b0812" stroke-width="1.4" stroke-linecap="round"/><path d="M20 30c3-2 7-3 10-3" fill="none" stroke="#fff" stroke-width="1.2" opacity=".18" stroke-linecap="round"/></svg>';
const DY=[0,14,5,18,2,12,7,16];
/* ---------- HUD: action bar, target plates, buffs (the spec paints its own resources and auras) ---------- */
const fmtCd=t=>t>=60?Math.ceil(t/60)+'m':String(Math.ceil(t));
/** The target's debuffs. A DEB entry is [glyph, colour, colour, name, state key, options]; options can say
 *  how to read the value (v), that the value is not a timer (noT), what to say when it's missing (off),
 *  or that someone else applied it (ext, with its title and label). */
const debHTML=s=>`<span class="debs" id="tgtDeb">${DEB.map(([g,c1,c2,n,k=g,x={}])=>{const ext=!!(x.ext&&x.ext(s)),val=h=>x.v?x.v(h):(h[k]||0),v=ext?1:val(s),fresh=lastHud&&lastHud.fid===s.fid&&!(val(lastHud)>0)&&v>0&&!ext;return`<span class="db${v?'':' off'}${fresh?' fresh':''}" title="${n}${ext?x.extT:v?(x.noT?'':': '+v+' s left'):(x.off||' (not on the target)')}"><span class="ic">${icon(g,c1,c2)}${gameIcon(ICONS,n)}</span><b>${ext?x.extB:v&&!x.noT?v:''}</b></span>`}).join('')}</span>`;
function paintBars(s){
 document.querySelectorAll('.slot').forEach(b=>{const k=b.dataset.a,ck=CDK[k],on=onCd(k,s);b.classList.toggle('oncd',on);
  const t=on?s.cdT[k]:0,max=CDMAX[k]||1;
  b.querySelector('.cdo').style.background=on?`conic-gradient(transparent 0 ${(1-t/max)*360}deg,rgba(0,0,0,.68) ${(1-t/max)*360}deg 360deg)`:'';
  b.querySelector('.cdt').textContent=on?fmtCd(t):'';
  const why=blockOf(k,s);b.classList.toggle('nores',NORES.includes(why));b.classList.toggle('nouse',NOUSE.includes(why));
  b.classList.toggle('proc',!!(GLOW&&glowOf(k,s)));
  b.classList.remove('press','bling','cdready');
  if(ck&&!on&&lastHud&&s.fid&&lastHud.fid===s.fid&&!lastHud[ck]&&!RM.matches){void b.offsetWidth;b.classList.add('cdready')}});
}
function gcdSweep(){
 cancelAnimationFrame(gcdRaf);if(RM.matches)return;const st=performance.now(),D=GCD_MS;
 const els=[...document.querySelectorAll('.slot:not(.oncd)')].filter(b=>!SWEEP_SKIP.includes(b.dataset.a));
 const f=now=>{const p=Math.min(1,(now-st)/D);els.forEach(b=>{b.querySelector('.cdo').style.background=p<1?`conic-gradient(transparent 0 ${p*360}deg,rgba(0,0,0,.6) ${p*360}deg 360deg)`:''});
  if(p<1)gcdRaf=requestAnimationFrame(f);else els.forEach(b=>{b.classList.remove('bling');void b.offsetWidth;b.classList.add('bling')})};
 gcdRaf=requestAnimationFrame(f);
}
function fxAnswer(a,right,ok){
 const b=a&&document.querySelector(`.slot[data-a="${a}"]`);
 if(b){b.classList.remove('press');void b.offsetWidth;b.classList.add('press')}
 const why=a?blockOf(a,cur):'';
 if(a&&(!why||SWEEP_BLOCKED.includes(why))&&!NOGCD.includes(a))gcdSweep();
 if(!a)floatText('Too slow','err');
 else if(why)floatText(errOf(why,a),'err');
 else if(ok)floatText(OKTXT[a]||SP[right].n,'ft');
 else floatText('Not the best choice','err');
 if(a&&!why)spellFx(a);
}
function renderPlates(s){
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
function renderHUD(s){
 if(!s.cdT)s.cdT=cdTimes();
 const same=lastHud&&s.fid&&lastHud.fid===s.fid;
 $('hpI').style.width=s.hp+'%';$('hpT').textContent=`${s.hp}%`;$('hpBar').title=`Health ${s.hp}%`;
 renderRes(s,same);
 renderPlates(s);
 document.querySelectorAll('#auras .buff:not(.off)').forEach((e,i)=>{e.classList.add('pop');e.querySelector('.ic').style.animationDelay=(i*60)+'ms'});
 if(hudExtra)hudExtra(s,same);
 cancelAnimationFrame(gcdRaf);paintBars(s);
 lastHud={...s};
}
let histN=0,progCache='';
$('hist').addEventListener('click',e=>{const li=e.target.closest('li');if(li)showMini(+li.dataset.i)});
function renderStats(){
 renderHistory();
 const L=sess.log,ok=L.filter(x=>x.ok).length;
 $('sN').textContent=`${L.length}`;$('sAcc').textContent=L.length?Math.round(ok/L.length*100)+'%':'–';$('sStr').textContent=sStreak();$('sBest').textContent=life.best;
 const m=L.filter(x=>!x.ok);
 $('weak').innerHTML=m.length?'<ul class="tight">'+m.slice(-3).reverse().map(x=>`<li>${x.pick?`Picked ${SP[x.pick].n}`:'Too slow'}; answer was <b>${SP[x.right].n}</b></li>`).join('')+'</ul>'+(m.length>3?`<span class="lbl">+${m.length-3} more in your results</span>`:''):'Nothing yet.';
 const n=L.length;$('progT').textContent=FIGHT&&FIGHT.over&&n?`Fight over · ${n} states`:`${FIGHT?FTN[FIGHT.focus]:'Fight'} · state ${n+(answered?0:1)}${FIGHT?' · '+(progCache||fightProg(FIGHT)):''}`;
 $('prog').innerHTML=Array.from({length:n+(answered?0:1)},(_,i)=>{const x=L[i];return`<i class="${x?(x.ok?(x.hints?'hint':'ok'):'no'):'cur'}"></i>`}).join('');
}
let MODE=store.get(NS+'mode','practice')==='tutor'?'tutor':'practice',TS=null,TI=0;
let TDETAIL=store.get('tutDetail',false),TG=null,TT={n:0,ok:0};
function tutSteps(){return compactSteps(S.tutorSteps(cur),TDETAIL)}
function tutorShow(all){
 if(all)TI=TS.length;if(!TI)TG=null;const fin=TI>=TS.length,[right,rule]=decide(cur);
 markFocus(TS,TI);
 $('tutBody').innerHTML=tutorHTML({steps:TS,ti:TI,right,ruleText:ruleTx(rule),name:a=>SP[a].n,icon:spIcon,key:a=>KB.keyOf(a)?keyLabel(KB.keyOf(a)):'',mapName:S.MAPN,detail:TDETAIL,guess:TG,tally:TT});
 if(fin){answered=true;document.querySelectorAll('.act').forEach(b=>{b.classList.toggle('good',b.dataset.a===right);b.classList.toggle('bad',!!TG&&b.dataset.a===TG&&TG!==right)});$('mini').innerHTML=mapHTML(cur,S.MX,S.MY,true);$('mini').hidden=false;$('miniCap').hidden=true;$('miniCard').hidden=false}
 const li=$('tutBody').querySelector('li.cur')||$('tutBody').querySelector('.tfinal');if(li&&TI)li.scrollIntoView({block:'nearest'});
}
function tutorPick(a){
 const[right]=decide(cur);if(TI<TS.length){TT.n++;if(a===right)TT.ok++}
 TG=a;TI=TS.length;tutorShow();fxAnswer(a,right,a===right);
}
$('tutBody').addEventListener('click',e=>{if(MODE!=='tutor')return;const id=e.target.closest('button')?.id;
 if(id==='tStep'){TI++;tutorShow()}else if(id==='tAll')tutorShow(true);else if(id==='tNext')nextState();else if(id==='tDet'){TDETAIL=!TDETAIL;store.set('tutDetail',TDETAIL);TS=tutSteps();TI=TS.length;tutorShow()}else if(id==='tMap'){mapSt={...cur};location.hash='map';if(location.hash==='#map')renderMap()}});
const wideQ=matchMedia('(min-width:901px)');
function placeTut(){const p=$('tutCard');if(wideQ.matches){const col=$('sessCard').parentElement;if(p.parentElement!==col){col.prepend(p)}p.classList.remove('inline')}else{const anchor=$('hudTop');if(p.previousElementSibling!==anchor)anchor.after(p);p.classList.add('inline')}}
wideQ.addEventListener('change',placeTut);
function setMode(m){MODE=m;store.set(NS+'mode',m);document.querySelectorAll('#modeTg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===m));
 const t=m==='tutor';clearTimeout(autoT);missOpen=false;$('missPop').hidden=true;lastRes=null;$('autoWrap').innerHTML='';$('autoBtn').hidden=t;$('drill').classList.toggle('tutoring',t);placeTut();$('tutCard').hidden=!t;$('sessCard').hidden=t;$('histCard').hidden=t;$('miniTitle').textContent='Where this state sits';$('fb').hidden=true;$('miniCard').hidden=t;$('prog').hidden=t;$('pracBtns').hidden=true;$('toMap').hidden=t;$('gcdBtn').hidden=t;
 if(t){$('hintBox').hidden=true;cancelAnimationFrame(tRaf);$('timerW').hidden=true}
 if(t)FIGHT=null;else{FIGHT=sess.log.length?store.get(NS+'fight',null):null;if(FIGHT)FIGHT.adv=1}
 answered=true;nextState();}
$('modeTg').addEventListener('click',e=>{const b=e.target.closest('button');if(b&&b.dataset.m!==MODE)setMode(b.dataset.m)});
let AUTO=store.get(NS+'auto',true)!==false,autoT=0,lastRes=null,autoPaused=false;
function syncNext(){const show=MODE==='practice'&&answered&&$('results').hidden&&!missOpen&&(!AUTO||autoPaused||!autoT);$('pracBtns').hidden=!show}
let missOpen=false;
function closeMiss(){
 if(!missOpen)return;missOpen=false;$('missPop').hidden=true;$('missPop').innerHTML='';
 const last=sess.log[sess.log.length-1];if(!last)return;
 fxAnswer(last.right,last.right,true);
 if(AUTO)startAuto(FIGHT&&FIGHT.over?1200:1100);
 syncNext();
}
$('missPop').addEventListener('click',e=>{if(e.target.id==='missOk')closeMiss()});
function startAuto(ms){
 clearTimeout(autoT);$('autoWrap').innerHTML=`<div class="autobar"><i style="animation-duration:${ms}ms"></i></div><p class="lbl autonote">${FIGHT&&FIGHT.over?'Fight over: results coming up.':'Next state in a moment. Hover over Cast history to pause.'}</p>`;
 autoT=setTimeout(()=>{if(MODE==='practice'&&answered&&$('results').hidden)nextState()},ms);syncNext();
}
$('histCard').addEventListener('mouseenter',()=>{if(!autoT||MODE!=='practice'||!answered)return;clearTimeout(autoT);autoT=0;autoPaused=true;syncNext();const n=$('autoWrap').querySelector('.autonote');if(n)n.textContent='Paused while you read. Press Next state or Enter to continue.';const b=$('autoWrap').querySelector('.autobar');if(b)b.classList.add('paused')});
$('autoBtn').textContent='Auto-advance: '+(AUTO?'on':'off');$('autoBtn').setAttribute('aria-pressed',AUTO);
$('autoBtn').onclick=()=>{AUTO=!AUTO;store.set(NS+'auto',AUTO);$('autoBtn').textContent='Auto-advance: '+(AUTO?'on':'off');$('autoBtn').setAttribute('aria-pressed',AUTO);if(!AUTO){clearTimeout(autoT);autoT=0}syncNext()};
function tick(){const p=1-(performance.now()-tStart)/gcdMs;$('timerI').style.width=Math.max(0,p*100)+'%';if(answered)return;if(p<=0){answer(null);return}tRaf=requestAnimationFrame(tick)}
$('actbar').addEventListener('click',e=>{if(missOpen)return;const b=e.target.closest('.act');if(b)answer(b.dataset.a)});
$('actbar2').addEventListener('click',e=>{if(missOpen)return;const b=e.target.closest('.act');if(b)answer(b.dataset.a)});
$('next').onclick=()=>{if(missOpen){closeMiss();return}nextState()};
$('focus').addEventListener('change',()=>{store.set(NS+'fo',$('focus').value);FIGHT=null;if(MODE==='practice')newSession();else nextState()});
$('reset').onclick=()=>{const b=$('reset');if(b.dataset.c!=='1'){b.dataset.c='1';b.textContent='Click again to confirm';setTimeout(()=>{b.dataset.c='';b.textContent='Restart session'},3000);return}
 b.dataset.c='';b.textContent='Restart session';newSession();$('resetMsg').textContent='New session started.';setTimeout(()=>$('resetMsg').textContent='',2500)};
function newSession(focus){sess={log:[]};FIGHT=null;lastRes=null;clearTimeout(autoT);store.set(NS+'sess',sess);store.set(NS+'fight',null);if(focus){$('focus').value=focus;store.set(NS+'fo',focus)}$('results').hidden=true;$('drill').hidden=false;answered=true;nextState();scrollTo({top:0})}
$('results').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='again')newSession();else if(b.dataset.f)newSession(b.dataset.f)});$('focus').onchange=nextState;
const syncGcd=()=>{$('gcdBtn').textContent=gcdLabel(gcdMs);$('gcdBtn').setAttribute('aria-pressed',gcdOn);$('gcdBtn').title='How long you get per state: off, 1 s (the in-game global cooldown), 2 s or 4 s'};syncGcd();
$('gcdBtn').onclick=()=>{gcdMs=nextGcd(gcdMs);gcdOn=gcdMs>0;syncGcd();nextState()};
function showHint(){
 if(!cur||answered)return;const H=hintsFor(cur);if(hintN>=H.length)return;
 hintN++;hintUsed=hintN;cancelAnimationFrame(tRaf);$('timerW').hidden=true;
 $('hintBox').hidden=false;
 $('hintBox').innerHTML=`<span class="hintflag">Hint ${hintN} of ${H.length}</span><ol>${H.slice(0,hintN).map(h=>`<li>${h}</li>`).join('')}</ol>${gcdOn?'<p class="lbl">GCD timer paused for this state.</p>':''}`;
 $('toMap').textContent=hintN<H.length?`Another hint (${hintN}/${H.length})`:'No more hints';$('toMap').disabled=hintN>=H.length;
}
$('toMap').onclick=()=>{if(!cur)return;
 if(!answered){showHint();return}
 mapSt={...cur};location.hash='map';if(location.hash==='#map')renderMap()};
document.addEventListener('keydown',e=>{
 const onP=$('practice-v').classList.contains('on'),onM=hintMode&&$('map-v').classList.contains('on');
 if(!(onP||onM)||e.target.closest('select,input'))return;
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
$('why').addEventListener('click',e=>{
 if(e.target.id==='moreHint'){hintN++;hintUsed=Math.max(hintUsed,hintN);renderHints();return}
 if(e.target.id==='backNext'){nextState();location.hash='practice';return}
 const b=e.target.closest('.hintbar .act');if(b&&hintMode)answer(b.dataset.a)});
$('xv').onchange=e=>{ax.x=e.target.value;renderMap()};$('yv').onchange=e=>{ax.y=e.target.value;renderMap()};
$('sliders').addEventListener('input',e=>{if(hintMode)return;const k=e.target.id.slice(2);mapSt[k]=+e.target.value;$('v-'+k).textContent=mapSt[k];$('bigmap').innerHTML=mapHTML(mapSt,ax.x,ax.y,false);store.set(NS+'map',mapSt)});
$('toggles').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||hintMode)return;mapSt[b.dataset.b]=!mapSt[b.dataset.b];renderMap()});
$('bigmap').addEventListener('click',e=>{const c=e.target.closest('.cell');if(!c)return;
 if(hintMode){if(c.dataset.me){c.animate?.([{transform:'scale(1)'},{transform:'scale(1.12)'},{transform:'scale(1)'}],250);return}
  const s={...mapSt,[ax.x]:+c.dataset.x,[ax.y]:+c.dataset.y};const[a,r]=decide(s);$('cellPeek').innerHTML=`<b>${VARS[ax.x].l} ${c.dataset.x}, ${VARS[ax.y].l} ${c.dataset.y}:</b> ${SP[a].n}. ${ruleTx(r)}`;$('cellPeek').hidden=false;return}
 const s={...mapSt,[ax.x]:+c.dataset.x,[ax.y]:+c.dataset.y};const[a,r]=decide(s);
 $('why').className='fb';$('why').innerHTML=`<h3><span style="display:inline-block;width:14px;height:14px;border-radius:3px;background:${SP[a].c}"></span> ${SP[a].n}</h3><p class="lbl">${VARS[ax.x].l}: ${c.dataset.x} · ${VARS[ax.y].l}: ${c.dataset.y}</p><p>${ruleTx(r)}</p>`;});
$('randMap').onclick=()=>{mapSt=genState();renderMap()};
let wsel=S.WSEL||'std';
let wRaf=0;
function stopPlay(){cancelAnimationFrame(wRaf);wRaf=0;$('winPlay').textContent='▶ Play window';document.querySelectorAll('#tl .playhead').forEach(e=>e.remove());document.querySelectorAll('#tl .now,#wtab .now').forEach(e=>e.classList.remove('now'));$('cbI').style.width='0';$('castbar').classList.remove('inst');$('cbT').textContent='Press Play to watch the window'}
// The window tab's player. WP (from the spec) says which rows are instant, how full the cast bar is and what it reads.
const WP=S.WP,WL=S.WL;
$('winPlay').onclick=()=>{if(wRaf){stopPlay();return}
 const L=WIN[wsel],blocks=[...$('tl').children],rows=[...$('wtab').rows],ph=document.createElement('div');ph.className='playhead';$('tl').appendChild(ph);
 $('winPlay').textContent='■ Stop';const st=performance.now(),SPD=RM.matches?6:1;
 const f=n=>{const t=Math.min(WL,(n-st)/1000*SPD);ph.style.left=(t/WL*100)+'%';
  let idx=L.findIndex(([,a,b])=>t>=a&&t<b);
  if(WP.marks!==false){const inst=L.findIndex(([,a,b])=>a===b&&t>=a&&t<a+.6);if(inst>=0)idx=inst;}
  blocks.forEach((b,i)=>b.classList.toggle('now',i===idx));rows.forEach((r,i)=>r.classList.toggle('now',i===idx));
  if(idx>=0){const[k,a,b]=L[idx],z=WP.inst(k,a,b);$('castbar').classList.toggle('inst',z);$('cbI').style.width=(z?100:WP.bar(t,a,b)*100)+'%';
   $('cbT').textContent=WP.text(k,t,a,b,z)}
  else{$('cbI').style.width='0';$('cbT').textContent=t>=WL?WP.end:'—'}
  if(t<WL)wRaf=requestAnimationFrame(f);else{wRaf=0;$('winPlay').textContent='▶ Play again';setTimeout(()=>{ph.remove();blocks.forEach(b=>b.classList.remove('now'))},1200)}};
 wRaf=requestAnimationFrame(f)};
$('winPick').addEventListener('click',e=>{stopPlay();const b=e.target.closest('button');if(!b)return;wsel=b.dataset.w;document.querySelectorAll('#winPick button').forEach(x=>x.setAttribute('aria-pressed',x===b));renderWin()});
let LV=Math.min(60,Math.max(10,+store.get(NS+'lvl',60)||60));
function ptsAt(lv){const c={};ORDER.slice(0,lv-9).forEach(n=>c[n]=(c[n]||0)+1);return c}
// A spec with no leveling order (no source gives the ranks) lists its talents without ranks or a level slider.
const LEVELING=ORDER.length>0;
// sanity: the leveling order spends exactly the build's ranks
if(LEVELING){const want={};TREES.forEach(T=>T.t.flat().forEach(x=>{if(x[1])want[x[0]]=x[1]}));const got={};ORDER.forEach(n=>got[n]=(got[n]||0)+1);
 if(ORDER.length!==51||Object.keys(want).some(k=>want[k]!==got[k]))console.warn('Leveling order mismatch',want,got)}
function renderPlainTrees(){
 $('trees').innerHTML=TREES.map((T,ti)=>`<div class="card tree" style="--c:${T.c}"><h3 style="color:${T.c}">${T.n}<span>${T.t.flat().filter(x=>x[1]).length} talents in the build</span></h3>`+T.t.map((row,ri)=>`<div class="lbl" style="margin-top:6px">${(T.labels&&T.labels[ri])||'Tier '+(ri+1)}</div><div class="tier">`+row.map((x,i)=>`<button class="tal${x[1]?' on full':''}" data-t="${ti}-${ri}-${i}">${x[0]}</button>`).join('')+'</div>').join('')+'</div>').join('');
}
function renderTrees(){
 if(!LEVELING){renderPlainTrees();return}
 const c=ptsAt(LV),nw=ORDER[LV-10];
 $('trees').innerHTML=TREES.map((T,ti)=>{const sum=T.t.flat().reduce((a,x)=>a+(c[x[0]]||0),0);
 return`<div class="card tree" style="--c:${T.c}"><h3 style="color:${T.c}">${T.n}<span>${sum} pts</span></h3>`+
 T.t.map((row,ri)=>`<div class="lbl" style="margin-top:6px">Tier ${ri+1} · ${ri*5} pts</div><div class="tier">`+row.map((x,i)=>{const v=c[x[0]]||0;return`<button class="tal${v?' on':''}${v===x[2]?' full':''}${x[0]===nw?' new':''}" data-t="${ti}-${ri}-${i}">${x[0]}<b>${v}/${x[2]}</b></button>`}).join('')+'</div>').join('')+'</div>'}).join('');
 $('lvl').value=LV;$('lvlT').textContent=`Level ${LV} · ${LV-9} of 51 points`;
 const tree=TREES.find(T=>T.t.flat().some(x=>x[0]===nw));
 $('lvlNew').innerHTML=`<span class="newtag">NEW</span><span><b>${nw} ${c[nw]}/${tree.t.flat().find(x=>x[0]===nw)[2]}</b> <span class="lbl">(${tree.n})</span> · ${LWHY[nw]}</span>`;
 document.querySelectorAll('.lvlorder button').forEach(b=>b.classList.toggle('on',+b.dataset.l<=LV&&LV<=+b.dataset.e));
 store.set(NS+'lvl',LV);
}
if(LEVELING){$('lvl').addEventListener('input',e=>setLV(+e.target.value));
$('lvlPrev').onclick=()=>setLV(LV-1);$('lvlNext').onclick=()=>setLV(LV+1);$('lvlFull').onclick=()=>setLV(60);}
if(LEVELING){const runs=[];ORDER.forEach((n,i)=>{const l=i+10,r=runs[runs.length-1];if(r&&r.n===n&&r.b===l-1)r.b=l;else runs.push({n,a:l,b:l})});
 const ranks={};$('lvlList').innerHTML=runs.map(r=>{const from=(ranks[r.n]||0)+1;ranks[r.n]=(ranks[r.n]||0)+(r.b-r.a+1);
  return`<button data-l="${r.a}" data-e="${r.b}"><span class="lv">${r.a===r.b?r.a:r.a+'–'+r.b}</span><span>${r.n} ${from===ranks[r.n]?ranks[r.n]:from+'–'+ranks[r.n]}</span></button>`}).join('')}
if(LEVELING)$('lvlList').addEventListener('click',e=>{const b=e.target.closest('button');if(b)setLV(+b.dataset.l)});
renderTrees();
const tip=$('tip');
$('trees').addEventListener('click',e=>{const b=e.target.closest('.tal');if(!b)return;const[T,x,ri]=talAt(b);
 document.querySelectorAll('.tal').forEach(t=>t.classList.toggle('sel',t===b));tip.hidden=true;
 const lvR=LEVELING?ptsAt(LV)[x[0]]||0:0;$('tnote').innerHTML=`<h3 style="color:${T.c}">${x[0]}${LEVELING?` · ${x[1]}/${x[2]} in the final build`:''}</h3>${LEVELING&&LV<60?`<p class="lbl">At level ${LV}: ${lvR}/${x[2]}</p>`:''}<p class="lbl">${LEVELING?`${T.n} · tier ${ri+1} · needs ${ri*5} points in ${T.n}`:`${T.n} · ${(T.labels&&T.labels[ri])||'tier '+(ri+1)}`}</p><p><b>What it does.</b> ${EFF[x[0]]||'—'}</p><p><b>${x[1]?'Why it\'s in':'Why it\'s out'}.</b> ${whyOf(x)}</p>`;
 if(matchMedia('(max-width:900px)').matches)$('tnote').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'nearest'})});
$('trees').addEventListener('pointerover',e=>{if(e.pointerType!=='mouse')return;const b=e.target.closest('.tal');if(!b){tip.hidden=true;return}const[T,x]=talAt(b);
 tip.innerHTML=`<b style="color:${T.c}">${x[0]}</b> ${LEVELING?`<span class="lbl">${x[1]}/${x[2]}</span>`:''}<p>${EFF[x[0]]||''}</p><p class="lbl">${x[1]?'In the build':'Skipped'}: ${whyOf(x)}</p>`;tip.hidden=false;
 const r=b.getBoundingClientRect(),w=Math.min(320,innerWidth-24);tip.style.width=w+'px';let l=Math.min(Math.max(12,r.left+r.width/2-w/2),innerWidth-w-12);tip.style.left=l+'px';
 const th=tip.offsetHeight;tip.style.top=(r.top-th-8>8?r.top-th-8:r.bottom+8)+'px'});
$('trees').addEventListener('pointerleave',()=>tip.hidden=true);addEventListener('scroll',()=>tip.hidden=true,{passive:true});
$('ladder').innerHTML=LAD.map(([c,q,a])=>`<div class="rung" style="--rc:${c}"><b>${q}</b><div class="sp">${a}</div></div>`).join('');
drawKeys();
function sbList(list,el){
 const g={};list.forEach(x=>(g[x[0]]=g[x[0]]||[]).push(x));
 const nextL=Object.keys(g).map(Number).filter(l=>l>SBL).sort((a,b)=>a-b)[0];
 $(el).innerHTML='<div class="sbflow">'+[...list].sort((a,b)=>a[0]-b[0]).map(([l,n,pu,why,tal])=>`<div class="sp${l>SBL?' future':''}${l===SBL?' now':''}" style="--pc:${PUR[pu][1]}"><h4><span class="lvb" title="Level ${l}">${l}</span>${n}<span class="ptag">${PUR[pu][0]}</span>${tal?'<span class="ttag">Talent</span>':''}</h4><p>${why}</p></div>`).join('')+'</div>';
 return nextL;
}
$('sbLegend').innerHTML=Object.values(PUR).map(([n,c])=>`<span><i style="background:${c}"></i>${n}</span>`).join('')+'<span><i style="background:#e0a800"></i>Talent (from your talent point)</span>';
// SB (from the spec) can add rows to the optional list (opt), a note, and its own controls (mount, after, save).
const SB=S.SB||{};
let SBL=Math.min(60,Math.max(1,+store.get(NS+'sbl',60)||60));
function renderSB(){
 const nR=sbList(REQ,'sbReq');sbList(SB.opt?SB.opt():OPT,'sbOpt');
 $('sbLv').value=SBL;$('sbLvT').textContent=`Level ${SBL}`;
 SB.after?.();
 const now=REQ.filter(x=>x[0]===SBL).map(x=>x[1]);
 const nxt=nR?REQ.filter(x=>x[0]===nR).map(x=>x[1]):[];
 $('sbNext').innerHTML=(now.length?`<b>New at ${SBL}:</b> ${now.join(', ')}. `:'')+(nR?`<b>Next required at ${nR}:</b> ${nxt.join(', ')}.`:`<b>You have every required ${SPELL}.</b>`)+(SBL%2===0||now.length?` Don't forget new ranks of the ${SB.ranks||SPELLS} you already use.`:'')+(SB.note||'');
 store.set(NS+'sbl',SBL);SB.save?.();
}
$('sbLv').addEventListener('input',e=>{SBL=+e.target.value;renderSB()});
SB.mount?.(renderSB);
renderSB();
const SC=Object.fromEntries(ST.map(x=>[x.k,x]));
$('statOrder').innerHTML=ORDTXT.map(([k,n],i)=>`<span class="o" style="--sc:${SC[k].c}">${n}</span>`).join('<i>›</i>');
// CMPX (from the spec): the stat calculator's unit, defaults and wording.
const CMPX=S.CMPX,PER=CMPX.per||{};
$('statCards').innerHTML=ST.map(x=>`<div class="stc" style="--sc:${x.c}"><h3>${x.n}<small>≈ ${x.w.raid}${x.u?' per 1'+x.u:PER[x.k]||''} ${CMPX.short}</small></h3><p>${x.what}</p><p class="why">${x.why}</p></div>`).join('');
let CMP=store.get(NS+'cmp',null);
if(!CMP||!Array.isArray(CMP.items))CMP={preset:'raid',hit:CMPX.hit,cap:CMPX.cap,unit:'pct',w:Object.fromEntries(ST.map(x=>[x.k,x.w.raid])),rate:{...RATE},items:exItems()};
/** Each stat on an item in the calculator's unit; hit past the cap counts 1/overDiv (or nothing). */
function contrib(it){
 const hitRoom=Math.max(0,CMP.cap-CMP.hit);
 return ST.map(x=>{let a=+it.s[x.k]||0;if(!a)return{k:x.k,v:0,a:0};
  if(x.u&&CMP.unit==='rat'&&CMP.rate[x.k])a=a/CMP.rate[x.k];
  const w=+CMP.w[x.k]||0;
  if(x.k==='hit'){const eff=Math.min(a,hitRoom);return{k:x.k,v:CMPX.overDiv?eff*w+(a-eff)*w/CMPX.overDiv:eff*w,a,eff}}
  return{k:x.k,v:a*w,a,eff:a}});
}
function renderCmp(full){
 if(full){$('cmpItems').innerHTML=CMP.items.map(itemHTML).join('');
  $('wGrid').innerHTML=ST.map(x=>`<label>${x.n}${x.u?' (per 1%)':''}<input type="number" step="any" data-w="${x.k}" value="${CMP.w[x.k]}"></label>`).join('')+Object.keys(RATE).map(k=>`<label>${SC[k].n} rating per 1%<input type="number" step="any" data-r="${k}" value="${CMP.rate[k]}"></label>`).join('');
  $('cmpHit').value=CMP.hit;$('cmpCap').value=CMP.cap;$('cmpUnit').value=CMP.unit;
  document.querySelectorAll('#cmpPreset button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.p===CMP.preset));}
 const R=CMP.items.map((it,i)=>{const c=contrib(it);return{i,n:it.n||`Item ${i+1}`,c,t:c.reduce((a,x)=>a+x.v,0)}});
 const max=Math.max(1,...R.map(r=>r.t)),best=[...R].sort((a,b)=>b.t-a.t);
 $('cmpBars').innerHTML=R.map(r=>`<div class="cbar${r===best[0]&&best[0].t>0?' win':''}"><span>${r.n}</span><span class="trk">${r.c.filter(x=>x.v>0).map(x=>`<i style="width:${x.v/max*100}%;background:${SC[x.k].c}" title="${SC[x.k].n}: ${x.v.toFixed(1)}"></i>`).join('')}</span><span class="n">${r.t.toFixed(1)}</span></div>`).join('')+
  `<div class="legend">${ST.filter(x=>R.some(r=>r.c.find(c=>c.k===x.k).v>0)).map(x=>`<span><i style="background:${x.c}"></i>${x.n}</span>`).join('')}</div>`;
 const[a,b]=best;
 if(!a||a.t===0){$('cmpVerdict').textContent='Enter some stats to compare';$('cmpWhy').innerHTML='';}
 else if(b&&Math.abs(a.t-b.t)<0.05*Math.max(a.t,b.t)){$('cmpVerdict').textContent=`Too close to call: ${a.n} and ${b.n}`;$('cmpWhy').innerHTML=`<p>They're within 5% of each other (${a.t.toFixed(1)} vs ${b.t.toFixed(1)} ${CMPX.unit} equivalent). ${CMPX.close}</p>`;}
 else{const diff=b?a.t-b.t:a.t;
  const edges=ST.map(x=>{const da=a.c.find(c=>c.k===x.k).v,db=b?b.c.find(c=>c.k===x.k).v:0;return{x,d:da-db}}).filter(e=>Math.abs(e.d)>=0.05).sort((p,q)=>q.d-p.d);
  const pro=edges.filter(e=>e.d>0).slice(0,3),con=edges.filter(e=>e.d<0).slice(-3).reverse();
  const capped=CMP.items.some(it=>(+it.s.hit||0)>0)&&CMP.hit>=CMP.cap;
  $('cmpVerdict').textContent=`${a.n} wins${b?` by ${diff.toFixed(1)} (${b.t>0?Math.round(diff/b.t*100)+'% more':'much more'} value)`:''}`;
  $('cmpWhy').innerHTML=(pro.length?`<p><b>Where it pulls ahead:</b> ${pro.map(e=>`${e.x.n} (+${e.d.toFixed(1)})`).join(', ')}.</p>`:'')+(con.length&&b?`<p><b>What ${b.n} does better:</b> ${con.map(e=>`${e.x.n} (+${(-e.d).toFixed(1)})`).join(', ')}.</p>`:'')+
   (capped?`<p class="lbl">${CMPX.capped}</p>`:'')+
   `<p class="lbl">Numbers are ${CMPX.unit} equivalents using the ${CMP.preset==='raid'?'raid boss':'leveling'} weights. Shared stats cancel out, so only the differences decide.</p>`;}
 store.set(NS+'cmp',CMP);
}
function itemHTML(it,i){return`<div class="itm" style="--ic:${ICOL[i%4]}" data-i="${i}"><div class="ih"><label style="flex:1">Item ${i+1}<input data-f="n" value="${(it.n||'').replace(/"/g,'&quot;')}" placeholder="Name"></label>${CMP.items.length>2?`<button class="x" data-rm="${i}" aria-label="Remove item ${i+1}">✕</button>`:''}</div>
 <div class="ig">${ST.map(x=>`<label>${x.n}${x.u?(CMP.unit==='rat'&&RATE[x.k]?' rating':' %'):''}<input type="number" inputmode="decimal" min="0" step="any" data-f="${x.k}" value="${it.s[x.k]??''}" placeholder="0"></label>`).join('')}</div></div>`}
$('cmpItems').addEventListener('input',e=>{const t=e.target,c=t.closest('.itm');if(!c)return;const it=CMP.items[+c.dataset.i];
 if(t.dataset.f==='n')it.n=t.value;else{const v=t.value===''?undefined:+t.value;if(v===undefined||isNaN(v))delete it.s[t.dataset.f];else it.s[t.dataset.f]=Math.max(0,v)}renderCmp()});
$('cmpItems').addEventListener('click',e=>{const b=e.target.closest('[data-rm]');if(b){CMP.items.splice(+b.dataset.rm,1);renderCmp(1)}});
$('cmpAdd').onclick=()=>{if(CMP.items.length>=4){$('cmpAdd').textContent='Up to 4 items';return}CMP.items.push({n:'',s:{}});renderCmp(1)};
$('cmpEx').onclick=()=>{CMP.items=exItems();$('cmpAdd').textContent='Add another item';renderCmp(1)};
$('wGrid').addEventListener('input',e=>{const t=e.target;if(t.dataset.w)CMP.w[t.dataset.w]=+t.value||0;if(t.dataset.r)CMP.rate[t.dataset.r]=+t.value||1;renderCmp()});
$('cmpHit').addEventListener('input',e=>{CMP.hit=+e.target.value||0;renderCmp()});
$('cmpCap').addEventListener('input',e=>{CMP.cap=+e.target.value||0;renderCmp()});
$('cmpUnit').addEventListener('change',e=>{CMP.unit=e.target.value;renderCmp(1)});
$('cmpPreset').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;CMP.preset=b.dataset.p;CMP.w=Object.fromEntries(ST.map(x=>[x.k,x.w[CMP.preset]]));CMP.cap=CMP.preset==='raid'?CMPX.cap:CMPX.capLvl;renderCmp(1)});
renderCmp(1);
/* ---------- theory figure ---------- */
$('thNav').addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;e.preventDefault();const t=document.getElementById(a.getAttribute('href').slice(1));if(t)t.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})});
S.drawTheory?.();
let CNT='all';
$('cnSum').innerHTML=S.CNSUM;
function renderCons(){
 $('cnList').innerHTML=CONS.map(([cat,items])=>{const it=items.filter(x=>CNT==='all'||x[2]===CNT);if(!it.length)return'';
  return`<div class="cncat"><h3>${cat}</h3><div class="cngrid">${it.map(([n,e,t,why,eq])=>`<div class="cn" style="--tc:${TIER[t][1]}"><h4>${n}<span class="ptag" style="--pc:${TIER[t][1]}">${TIER[t][0]}</span></h4><p class="eff">${e}</p><p class="nt">${why}</p>${eq?`<p class="nt"><span class="sp">≈ ${eq} ${CMPX.short} equivalent</span></p>`:''}</div>`).join('')}</div></div>`}).join('');
 document.querySelectorAll('#cnTier button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===CNT));
}
$('cnTier').addEventListener('click',e=>{const b=e.target.closest('button');if(b){CNT=b.dataset.t;renderCons()}});
renderCons();
$('srcList').innerHTML=SRC.map(([g,l])=>`<div class="card"><h3>${g}</h3><ul>${l.map(([n,u,w])=>`<li><a href="${u}" target="_blank" rel="noopener">${n}</a><span>${w}</span></li>`).join('')}</ul></div>`).join('');
S.fillRotation?.();
/* ---------- routing ---------- */
document.querySelectorAll('section[data-view]').forEach(s=>s.id=s.dataset.view+'-v');
function route(){const v=['tutorial','rotation','practice','map','window','build','spells','stats','theory','consumables','sources'].includes(location.hash.slice(1))?location.hash.slice(1):'practice';
 document.querySelectorAll('section[data-view]').forEach(s=>s.classList.toggle('on',s.dataset.view===v));
 document.querySelectorAll('#tabs a').forEach(a=>a.toggleAttribute('aria-current',a.getAttribute('href')==='#'+v));
 if(v==='map')renderMap();}
addEventListener('hashchange',route);
renderStats();setMode(MODE);renderWin();route();
}
