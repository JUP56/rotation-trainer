import type { SpecModule } from './types';
import { $, store, RM } from '../core/util';
import { mountWeaponPanel } from './weaponPanel';
import { mountForeverTalentPanel } from './foreverTalentPanel';

/**
 * The WoW Forever reference tabs that remain beside the Learn page: the cycle window (Review pop-out), talent trees
 * with a leveling order, the spellbook by level (a pop-out from Learn) and sources (footer pop-out).
 * S is the spec; ctx carries the engine words and helpers these tabs use.
 */
export function mountForeverTabs(S: SpecModule, ctx: Record<string, any>) {
const { NS, SPELL, SPELLW } = ctx;
const { ORDER, TREES, LWHY, EFF, PUR, WIN, REQ, OPT, SRC } = S;
const renderWin = () => S.renderWin();
if (S.WEAPONS) mountWeaponPanel(S.WEAPONS); // optional: specs whose rotation follows the weapon
const whyOf=S.whyOf||(x=>x[3]||'Not part of this build.');
const setLV=v=>{LV=Math.min(60,Math.max(10,v));renderTrees()};
const talAt=b=>{const[ti,ri,i]=b.dataset.t.split('-').map(Number);return[TREES[ti],TREES[ti].t[ri][i],ri]};
let wsel=S.WSEL||'std';
let wRaf=0;
function stopPlay(){cancelAnimationFrame(wRaf);wRaf=0;$('winPlay').textContent='▶ Play window';document.querySelectorAll('#tl .playhead').forEach(e=>e.remove());document.querySelectorAll('#tl .now,#wtab .now').forEach(e=>e.classList.remove('now'));$('cbI').style.width='0';$('castbar').classList.remove('inst');$('cbT').textContent='Press Play to watch the window'}
// The window tab's player. WP (from the spec) says which rows are instant, how full the cast bar is and what it reads.
const WP=S.WP,WL=S.WL;
$('winPlay').onclick=()=>{if(wRaf){stopPlay();return}
 const L=WIN[wsel],blocks=[...$('tl').children],rows=[...$<HTMLTableElement>('wtab').rows],ph=document.createElement('div');ph.className='playhead';$('tl').appendChild(ph);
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
$('winPick').addEventListener('click',e=>{stopPlay();const b=(e.target as HTMLElement).closest('button');if(!b)return;wsel=b.dataset.w;document.querySelectorAll('#winPick button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));renderWin()});
let LV=Math.min(60,Math.max(10,+store.get(NS+'lvl',60)||60));
function ptsAt(lv){const c={};ORDER.slice(0,lv-9).forEach(n=>c[n]=(c[n]||0)+1);return c}
// A spec with no leveling order (no source gives the ranks) lists its talents without ranks or a level slider.
const LEVELING=ORDER.length>0;
// sanity: the leveling order spends exactly the build's ranks
if(LEVELING){const want={};TREES.forEach(T=>T.t.flat().forEach(x=>{if(x[1])want[x[0]]=x[1]}));const got={};ORDER.forEach(n=>got[n]=(got[n]||0)+1);
 if(ORDER.length!==51||Object.keys(want).some(k=>want[k]!==got[k]))console.warn('Leveling order mismatch',want,got)}
// The string format needs each talent's max rank, which a spec with no leveling order (Paladin) doesn't have yet.
if(LEVELING)mountForeverTalentPanel(NS,TREES,S.TIER);
function renderPlainTrees(){
 $('trees').innerHTML=TREES.map((T,ti)=>`<div class="card tree" style="--c:${T.c}"><h3 style="color:${T.c}">${T.n}<span>${T.t.flat().filter(x=>x[1]).length} talents in the build</span></h3>`+T.t.map((row,ri)=>`<div class="lbl" style="margin-top:6px">${(T.labels&&T.labels[ri])||'Tier '+(ri+1)}</div><div class="tier">`+row.map((x,i)=>`<button class="tal${x[1]?' on full':''}" data-t="${ti}-${ri}-${i}">${x[0]}</button>`).join('')+'</div>').join('')+'</div>').join('');
}
function renderTrees(){
 if(!LEVELING){renderPlainTrees();return}
 const c=ptsAt(LV),nw=ORDER[LV-10];
 $('trees').innerHTML=TREES.map((T,ti)=>{const sum=T.t.flat().reduce((a,x)=>a+(c[x[0]]||0),0);
 return`<div class="card tree" style="--c:${T.c}"><h3 style="color:${T.c}">${T.n}<span>${sum} pts</span></h3>`+
 T.t.map((row,ri)=>`<div class="lbl" style="margin-top:6px">Tier ${ri+1} · ${ri*5} pts</div><div class="tier">`+row.map((x,i)=>{const v=c[x[0]]||0;return`<button class="tal${v?' on':''}${v===x[2]?' full':''}${x[0]===nw?' new':''}" data-t="${ti}-${ri}-${i}">${x[0]}<b>${v}/${x[2]}</b></button>`}).join('')+'</div>').join('')+'</div>'}).join('');
 $<HTMLInputElement>('lvl').value=String(LV);$('lvlT').textContent=`Level ${LV} · ${LV-9} of 51 points`;
 const tree=TREES.find(T=>T.t.flat().some(x=>x[0]===nw));
 $('lvlNew').innerHTML=`<span class="newtag">NEW</span><span><b>${nw} ${c[nw]}/${tree.t.flat().find(x=>x[0]===nw)[2]}</b> <span class="lbl">(${tree.n})</span> · ${LWHY[nw]}</span>`;
 document.querySelectorAll('.lvlorder button').forEach(b=>b.classList.toggle('on',+(b as HTMLElement).dataset.l<=LV&&LV<=+(b as HTMLElement).dataset.e));
 store.set(NS+'lvl',LV);
}
if(LEVELING){$('lvl').addEventListener('input',e=>setLV(+(e.target as HTMLInputElement).value));
$('lvlPrev').onclick=()=>setLV(LV-1);$('lvlNext').onclick=()=>setLV(LV+1);$('lvlFull').onclick=()=>setLV(60);}
if(LEVELING){const runs=[];ORDER.forEach((n,i)=>{const l=i+10,r=runs[runs.length-1];if(r&&r.n===n&&r.b===l-1)r.b=l;else runs.push({n,a:l,b:l})});
 const ranks={};$('lvlList').innerHTML=runs.map(r=>{const from=(ranks[r.n]||0)+1;ranks[r.n]=(ranks[r.n]||0)+(r.b-r.a+1);
  return`<button data-l="${r.a}" data-e="${r.b}"><span class="lv">${r.a===r.b?r.a:r.a+'–'+r.b}</span><span>${r.n} ${from===ranks[r.n]?ranks[r.n]:from+'–'+ranks[r.n]}</span></button>`}).join('')}
if(LEVELING)$('lvlList').addEventListener('click',e=>{const b=(e.target as HTMLElement).closest('button');if(b)setLV(+b.dataset.l)});
renderTrees();
const tip=$('tip');
$('trees').addEventListener('click',e=>{const b=(e.target as HTMLElement).closest('.tal');if(!b)return;const[T,x,ri]=talAt(b);
 document.querySelectorAll('.tal').forEach(t=>t.classList.toggle('sel',t===b));tip.hidden=true;
 const lvR=LEVELING?ptsAt(LV)[x[0]]||0:0;$('tnote').innerHTML=`<h3 style="color:${T.c}">${x[0]}${LEVELING?` · ${x[1]}/${x[2]} in the final build`:''}</h3>${LEVELING&&LV<60?`<p class="lbl">At level ${LV}: ${lvR}/${x[2]}</p>`:''}<p class="lbl">${LEVELING?`${T.n} · tier ${ri+1} · needs ${ri*5} points in ${T.n}`:`${T.n} · ${(T.labels&&T.labels[ri])||'tier '+(ri+1)}`}</p><p><b>What it does.</b> ${EFF[x[0]]||'—'}</p><p><b>${x[1]?'Why it\'s in':'Why it\'s out'}.</b> ${whyOf(x)}</p>`;
 if(matchMedia('(max-width:900px)').matches)$('tnote').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'nearest'})});
$('trees').addEventListener('pointerover',e=>{if(e.pointerType!=='mouse')return;const b=(e.target as HTMLElement).closest('.tal');if(!b){tip.hidden=true;return}const[T,x]=talAt(b);
 tip.innerHTML=`<b style="color:${T.c}">${x[0]}</b> ${LEVELING?`<span class="lbl">${x[1]}/${x[2]}</span>`:''}<p>${EFF[x[0]]||''}</p><p class="lbl">${x[1]?'In the build':'Skipped'}: ${whyOf(x)}</p>`;tip.hidden=false;
 const r=b.getBoundingClientRect(),w=Math.min(320,innerWidth-24);tip.style.width=w+'px';let l=Math.min(Math.max(12,r.left+r.width/2-w/2),innerWidth-w-12);tip.style.left=l+'px';
 const th=tip.offsetHeight;tip.style.top=(r.top-th-8>8?r.top-th-8:r.bottom+8)+'px'});
$('trees').addEventListener('pointerleave',()=>tip.hidden=true);addEventListener('scroll',()=>tip.hidden=true,{passive:true});
function sbList(list,el){
 const g={};list.forEach(x=>(g[x[0]]=g[x[0]]||[]).push(x));
 const nextL=Object.keys(g).map(Number).filter(l=>l>SBL).sort((a,b)=>a-b)[0];
 $(el).innerHTML='<div class="sbflow">'+[...list].sort((a,b)=>a[0]-b[0]).map(([l,n,pu,why,tal])=>`<div class="sp${l>SBL?' future':''}${l===SBL?' now':''}" style="--pc:${PUR[pu][1]}"><h4><span class="lvb" title="Level ${l}">${l}</span>${n}<span class="ptag">${PUR[pu][0]}</span>${tal?'<span class="ttag">Talent</span>':''}</h4><p>${why}</p></div>`).join('')+'</div>';
 return nextL;
}
$('sbLegend').innerHTML=Object.values(PUR as Record<string, [string, string]>).map(([n,c])=>`<span><i style="background:${c}"></i>${n}</span>`).join('')+'<span><i style="background:#e0a800"></i>Talent (from your talent point)</span>';
// SB (from the spec) can add rows to the optional list (opt), a note, and its own controls (mount, after, save).
const SB=S.SB||{};
let SBL=Math.min(60,Math.max(1,+store.get(NS+'sbl',60)||60));
function renderSB(){
 const nR=sbList(REQ,'sbReq');sbList(SB.opt?SB.opt():OPT,'sbOpt');
 $<HTMLInputElement>('sbLv').value=String(SBL);$('sbLvT').textContent=`Level ${SBL}`;
 SB.after?.();
 const now=REQ.filter(x=>x[0]===SBL).map(x=>x[1]);
 const nxt=nR?REQ.filter(x=>x[0]===nR).map(x=>x[1]):[];
 $('sbNext').innerHTML=(now.length?`<b>New at ${SBL}:</b> ${now.join(', ')}. `:'')+(nR?`<b>Next required at ${nR}:</b> ${nxt.join(', ')}.`:`<b>You have every required ${SPELL}.</b>`)+(SBL%2===0||now.length?` Don't forget new ranks of the ${SB.ranks||SPELLW} you already use.`:'')+(SB.note||'');
 store.set(NS+'sbl',SBL);SB.save?.();
}
$('sbLv').addEventListener('input',e=>{SBL=+(e.target as HTMLInputElement).value;renderSB()});
SB.mount?.(renderSB);
renderSB();
$('srcList').innerHTML=SRC.map(([g,l])=>`<div class="card"><h3>${g}</h3><ul>${l.map(([n,u,w])=>`<li><a href="${u}" target="_blank" rel="noopener">${n}</a><span>${w}</span></li>`).join('')}</ul></div>`).join('');
return { renderWin, stopPlay, get wsel() { return wsel; } };
}
