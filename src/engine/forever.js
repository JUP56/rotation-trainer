import { iconWith, auraWith } from '../core/icons.js';
import { gameIcon } from '../core/gameIcons';
import { $, store, rnd, ch, pick, R, rr, sec, RM } from '../core/util.js';
import { createKeybinds, actionForKey, keyOfEvent, keyShort, keyLabel } from '../input/keybinds';
import { mountKeybindMode, listenPointerBinds } from '../input/keybindMode';
import { compactSteps, markFocus, tutorHTML } from './tutor';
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
const fmtCd=t=>t>=60?Math.ceil(t/60)+'m':String(Math.ceil(t));
const setLV=v=>{LV=Math.min(60,Math.max(10,v));renderTrees()};
const talAt=b=>{const[ti,ri,i]=b.dataset.t.split('-').map(Number);return[TREES[ti],TREES[ti].t[ri][i],ri]};

const E = { tick, tutorShow, tutSteps, spIcon, aura, mapHTML, fightProg, renderStats, syncNext, tutorPick, startAuto, stopPlay, sbList, itemHTML, icon, get FIGHT() { return FIGHT; }, set FIGHT(v) { FIGHT = v; }, get cur() { return cur; }, set cur(v) { cur = v; }, get MODE() { return MODE; }, get FTN() { return FTN; }, get fmtCd() { return fmtCd; }, get GLOW() { return GLOW; }, set GLOW(v) { GLOW = v; }, get lastHud() { return lastHud; }, set lastHud(v) { lastHud = v; }, get gcdRaf() { return gcdRaf; }, set gcdRaf(v) { gcdRaf = v; }, get DY() { return DY; }, get SPRITE() { return SPRITE; }, get sess() { return sess; }, get histN() { return histN; }, set histN(v) { histN = v; }, get TI() { return TI; }, set TI(v) { TI = v; }, get TS() { return TS; }, set TS(v) { TS = v; }, get answered() { return answered; }, set answered(v) { answered = v; }, get autoT() { return autoT; }, set autoT(v) { autoT = v; }, get missOpen() { return missOpen; }, set missOpen(v) { missOpen = v; }, get progCache() { return progCache; }, set progCache(v) { progCache = v; }, get tShown() { return tShown; }, set tShown(v) { tShown = v; }, get hintMode() { return hintMode; }, set hintMode(v) { hintMode = v; }, get hintN() { return hintN; }, set hintN(v) { hintN = v; }, get hintUsed() { return hintUsed; }, set hintUsed(v) { hintUsed = v; }, get lastRes() { return lastRes; }, set lastRes(v) { lastRes = v; }, get tRaf() { return tRaf; }, get gcdOn() { return gcdOn; }, get tStart() { return tStart; }, set tStart(v) { tStart = v; }, get autoPaused() { return autoPaused; }, set autoPaused(v) { autoPaused = v; }, get life() { return life; }, get sStreak() { return sStreak; }, get AUTO() { return AUTO; }, get mapSt() { return mapSt; }, set mapSt(v) { mapSt = v; }, get FOCUSN() { return FOCUSN; }, get wsel() { return wsel; }, get wRaf() { return wRaf; }, set wRaf(v) { wRaf = v; }, get CMP() { return CMP; }, set CMP(v) { CMP = v; }, get SC() { return SC; }, get CNT() { return CNT; } };
const S = defineSpec(V, E);
const { ICONS, HOOKS, tag, tlv, VARS, decide, SP, NS, DEF_ST, AGL, BAR1, slot, BAR2, GLY, showMini, renderHistory, fxAnswer, nextState, renderMap, answer, hintsFor, renderHints, renderWin, ORDER, TREES, LWHY, EFF, whyOf, LAD, PUR, renderSB, ST, ORDTXT, ICOL, RATE, renderCmp, exItems, renderCons, SRC } = S;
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
HOOKS[5]?.();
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
function drawBars(){$('actbar').innerHTML=BAR1.map(k=>slot([k,SP[k]])).join('');$('actbar2').innerHTML=BAR2.map(k=>slot([k,SP[k]])).join('');document.querySelectorAll('.slot').forEach(b=>b.setAttribute('aria-label',`${SP[b.dataset.a].n}, ${KB.keyOf(b.dataset.a)?'key '+keyLabel(KB.keyOf(b.dataset.a)):'no key bound'}`))}
drawBars();
function icon(g,c1,c2){return iconWith(GLY,g,c1,c2)}
function aura(on,g,c1,c2,name,tm,n){return auraWith(icon,on,g,c1,c2,name,tm,n,gameIcon(ICONS,name))}
let GLOW=store.get(NS+'glow',true)!==false,gcdRaf=0;
HOOKS[26]?.();
let lastHud=null;
HOOKS[27]?.();
const SPRITE='<svg class="spr" viewBox="0 0 60 62" aria-hidden="true"><defs><radialGradient id="enG" cx="38%" cy="28%" r="80%"><stop offset="0" stop-color="#7a6c8f"/><stop offset=".6" stop-color="#40354f"/><stop offset="1" stop-color="#211a2b"/></radialGradient></defs><ellipse cx="30" cy="58" rx="18" ry="3.6" fill="#000" opacity=".5"/><path d="M15 56c-3-14 1-27 15-29 14 2 18 15 15 29z" fill="url(#enG)" stroke="#0b0812" stroke-width="1.6"/><path d="M15 38c-6 3-8 9-5 15M45 38c6 3 8 9 5 15" fill="none" stroke="#2c2338" stroke-width="5" stroke-linecap="round"/><path d="M15 38c-6 3-8 9-5 15M45 38c6 3 8 9 5 15" fill="none" stroke="#0b0812" stroke-width="1.2" stroke-linecap="round" opacity=".6"/><circle cx="30" cy="22" r="11" fill="url(#enG)" stroke="#0b0812" stroke-width="1.6"/><path d="M22 15l-5-10 9 7zM38 15l5-10-9 7z" fill="#d9ccb0" stroke="#0b0812" stroke-width="1"/><ellipse cx="25.5" cy="22.5" rx="2.6" ry="1.5" fill="#ffd84a"/><ellipse cx="34.5" cy="22.5" rx="2.6" ry="1.5" fill="#ffd84a"/><path d="M24 29q6 3 12 0" fill="none" stroke="#0b0812" stroke-width="1.4" stroke-linecap="round"/><path d="M20 30c3-2 7-3 10-3" fill="none" stroke="#fff" stroke-width="1.2" opacity=".18" stroke-linecap="round"/></svg>';
const DY=[0,14,5,18,2,12,7,16];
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
const ruleText=S.ruleTx||(r=>S.RULE[r]);
function tutSteps(){return compactSteps(S.tutorSteps(cur),TDETAIL)}
function tutorShow(all){
 if(all)TI=TS.length;if(!TI)TG=null;const fin=TI>=TS.length,[right,rule]=decide(cur);
 markFocus(TS,TI);
 $('tutBody').innerHTML=tutorHTML({steps:TS,ti:TI,right,ruleText:ruleText(rule),name:a=>SP[a].n,icon:spIcon,key:a=>KB.keyOf(a)?keyLabel(KB.keyOf(a)):'',mapName:S.MAPN,detail:TDETAIL,guess:TG,tally:TT});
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
const KBM=mountKeybindMode({KB,nameOf:a=>SP[a].n,anchor:$('glowBtn'),panelBefore:$('hudTop'),redraw(){syncKeys();drawBars();if(cur)S.paintBars(cur);drawKeys()},onOpen(){if(!answered&&gcdOn){cancelAnimationFrame(tRaf);$('timerW').hidden=true}}});
listenPointerBinds(KB,()=>$('practice-v').classList.contains('on')&&$('results').hidden?$('drill'):null,a=>{if(missOpen||!SP[a])return false;answer(a);return true},KBM);
/* ---------- big map ---------- */
const opts=Object.entries(VARS).map(([k,v])=>`<option value="${k}">${v.l}</option>`).join('');
$('xv').innerHTML=opts;$('yv').innerHTML=opts;$('legend').innerHTML=legendHTML();
$('why').addEventListener('click',e=>{
 if(e.target.id==='moreHint'){hintN++;hintUsed=Math.max(hintUsed,hintN);renderHints();return}
 if(e.target.id==='backNext'){nextState();location.hash='practice';return}
 const b=e.target.closest('.hintbar .act');if(b&&hintMode)answer(b.dataset.a)});
$('xv').onchange=e=>{S.ax.x=e.target.value;renderMap()};$('yv').onchange=e=>{S.ax.y=e.target.value;renderMap()};
$('sliders').addEventListener('input',e=>{if(hintMode)return;const k=e.target.id.slice(2);mapSt[k]=+e.target.value;$('v-'+k).textContent=mapSt[k];$('bigmap').innerHTML=mapHTML(mapSt,S.ax.x,S.ax.y,false);store.set(NS+'map',mapSt)});
$('toggles').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||hintMode)return;mapSt[b.dataset.b]=!mapSt[b.dataset.b];renderMap()});
HOOKS[72]?.();
let wsel='std';
let wRaf=0;
function stopPlay(){cancelAnimationFrame(wRaf);wRaf=0;$('winPlay').textContent='▶ Play window';document.querySelectorAll('#tl .playhead').forEach(e=>e.remove());document.querySelectorAll('#tl .now,#wtab .now').forEach(e=>e.classList.remove('now'));$('cbI').style.width='0';$('castbar').classList.remove('inst');$('cbT').textContent='Press Play to watch the window'}
HOOKS[75]?.();
$('winPick').addEventListener('click',e=>{stopPlay();const b=e.target.closest('button');if(!b)return;wsel=b.dataset.w;document.querySelectorAll('#winPick button').forEach(x=>x.setAttribute('aria-pressed',x===b));renderWin()});
HOOKS[76]?.();
let LV=Math.min(60,Math.max(10,+store.get(NS+'lvl',60)||60));
function ptsAt(lv){const c={};ORDER.slice(0,lv-9).forEach(n=>c[n]=(c[n]||0)+1);return c}
// A spec with no leveling order (no source gives the ranks) lists its talents without ranks or a level slider.
const LEVELING=ORDER.length>0;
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
 const nextL=Object.keys(g).map(Number).filter(l=>l>S.SBL).sort((a,b)=>a-b)[0];
 $(el).innerHTML='<div class="sbflow">'+[...list].sort((a,b)=>a[0]-b[0]).map(([l,n,pu,why,tal])=>`<div class="sp${l>S.SBL?' future':''}${l===S.SBL?' now':''}" style="--pc:${PUR[pu][1]}"><h4><span class="lvb" title="Level ${l}">${l}</span>${n}<span class="ptag">${PUR[pu][0]}</span>${tal?'<span class="ttag">Talent</span>':''}</h4><p>${why}</p></div>`).join('')+'</div>';
 return nextL;
}
$('sbLegend').innerHTML=Object.values(PUR).map(([n,c])=>`<span><i style="background:${c}"></i>${n}</span>`).join('')+'<span><i style="background:#e0a800"></i>Talent (from your talent point)</span>';
$('sbLv').addEventListener('input',e=>{S.SBL=+e.target.value;renderSB()});
HOOKS[100]?.();
renderSB();
const SC=Object.fromEntries(ST.map(x=>[x.k,x]));
$('statOrder').innerHTML=ORDTXT.map(([k,n],i)=>`<span class="o" style="--sc:${SC[k].c}">${n}</span>`).join('<i>›</i>');
HOOKS[103]?.();
let CMP=store.get(NS+'cmp',null);
HOOKS[104]?.();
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
HOOKS[113]?.();
renderCmp(1);
/* ---------- theory figure ---------- */
$('thNav').addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;e.preventDefault();const t=document.getElementById(a.getAttribute('href').slice(1));if(t)t.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})});
HOOKS[115]?.();
let CNT='all';
HOOKS[116]?.();
$('cnTier').addEventListener('click',e=>{const b=e.target.closest('button');if(b){CNT=b.dataset.t;renderCons()}});
renderCons();
$('srcList').innerHTML=SRC.map(([g,l])=>`<div class="card"><h3>${g}</h3><ul>${l.map(([n,u,w])=>`<li><a href="${u}" target="_blank" rel="noopener">${n}</a><span>${w}</span></li>`).join('')}</ul></div>`).join('');
HOOKS[119]?.();
/* ---------- routing ---------- */
document.querySelectorAll('section[data-view]').forEach(s=>s.id=s.dataset.view+'-v');
function route(){const v=['tutorial','rotation','practice','map','window','build','spells','stats','theory','consumables','sources'].includes(location.hash.slice(1))?location.hash.slice(1):'practice';
 document.querySelectorAll('section[data-view]').forEach(s=>s.classList.toggle('on',s.dataset.view===v));
 document.querySelectorAll('#tabs a').forEach(a=>a.toggleAttribute('aria-current',a.getAttribute('href')==='#'+v));
 if(v==='map')renderMap();}
addEventListener('hashchange',route);
renderStats();setMode(MODE);renderWin();route();
}
