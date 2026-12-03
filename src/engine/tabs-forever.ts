import type { SpecModule } from './types';
import { $, store, RM } from '../core/util';

/**
 * The WoW Forever reference tabs: window player, talent trees with a leveling order,
 * spellbook by level, stat calculator, consumables, theory figure and sources.
 * S is the spec; ctx carries the engine words and helpers these tabs use.
 */
export function mountForeverTabs(S: SpecModule, ctx: Record<string, any>) {
const { NS, SP, SPELL, SPELLW, drawKeys } = ctx;
const { ORDER, TREES, LWHY, EFF, LAD, PUR, ST, ORDTXT, ICOL, RATE, exItems, CONS, TIER, WIN, REQ, OPT, SRC } = S;
const renderWin = () => S.renderWin();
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
$('ladder').innerHTML=LAD.map(([c,q,a])=>`<div class="rung" style="--rc:${c}"><b>${q}</b><div class="sp">${a}</div></div>`).join('');
drawKeys();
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
function renderCmp(full?){
 if(full){$('cmpItems').innerHTML=CMP.items.map(itemHTML).join('');
  $('wGrid').innerHTML=ST.map(x=>`<label>${x.n}${x.u?' (per 1%)':''}<input type="number" step="any" data-w="${x.k}" value="${CMP.w[x.k]}"></label>`).join('')+Object.keys(RATE).map(k=>`<label>${SC[k].n} rating per 1%<input type="number" step="any" data-r="${k}" value="${CMP.rate[k]}"></label>`).join('');
  $<HTMLInputElement>('cmpHit').value=CMP.hit;$<HTMLInputElement>('cmpCap').value=CMP.cap;$<HTMLInputElement>('cmpUnit').value=CMP.unit;
  document.querySelectorAll('#cmpPreset button').forEach(b=>b.setAttribute('aria-pressed',String((b as HTMLElement).dataset.p===CMP.preset)));}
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
$('cmpItems').addEventListener('input',e=>{const t=e.target,c=(t as HTMLElement).closest('.itm');if(!c)return;const it=CMP.items[+(c as HTMLElement).dataset.i];
 if((t as HTMLElement).dataset.f==='n')it.n=(t as HTMLInputElement).value;else{const v=(t as HTMLInputElement).value===''?undefined:+(t as HTMLInputElement).value;if(v===undefined||isNaN(v))delete it.s[(t as HTMLElement).dataset.f];else it.s[(t as HTMLElement).dataset.f]=Math.max(0,v)}renderCmp()});
$('cmpItems').addEventListener('click',e=>{const b=(e.target as HTMLElement).closest('[data-rm]');if(b){CMP.items.splice(+(b as HTMLElement).dataset.rm,1);renderCmp(1)}});
$('cmpAdd').onclick=()=>{if(CMP.items.length>=4){$('cmpAdd').textContent='Up to 4 items';return}CMP.items.push({n:'',s:{}});renderCmp(1)};
$('cmpEx').onclick=()=>{CMP.items=exItems();$('cmpAdd').textContent='Add another item';renderCmp(1)};
$('wGrid').addEventListener('input',e=>{const t=e.target;if((t as HTMLElement).dataset.w)CMP.w[(t as HTMLElement).dataset.w]=+(t as HTMLInputElement).value||0;if((t as HTMLElement).dataset.r)CMP.rate[(t as HTMLElement).dataset.r]=+(t as HTMLInputElement).value||1;renderCmp()});
$('cmpHit').addEventListener('input',e=>{CMP.hit=+(e.target as HTMLInputElement).value||0;renderCmp()});
$('cmpCap').addEventListener('input',e=>{CMP.cap=+(e.target as HTMLInputElement).value||0;renderCmp()});
$('cmpUnit').addEventListener('change',e=>{CMP.unit=(e.target as HTMLInputElement).value;renderCmp(1)});
$('cmpPreset').addEventListener('click',e=>{const b=(e.target as HTMLElement).closest('button');if(!b)return;CMP.preset=b.dataset.p;CMP.w=Object.fromEntries(ST.map(x=>[x.k,x.w[CMP.preset]]));CMP.cap=CMP.preset==='raid'?CMPX.cap:CMPX.capLvl;renderCmp(1)});
renderCmp(1);
/* ---------- theory figure ---------- */
$('thNav').addEventListener('click',e=>{const a=(e.target as HTMLElement).closest('a');if(!a)return;e.preventDefault();const t=document.getElementById(a.getAttribute('href').slice(1));if(t)t.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})});
S.drawTheory?.();
let CNT='all';
$('cnSum').innerHTML=S.CNSUM;
function renderCons(){
 $('cnList').innerHTML=CONS.map(([cat,items])=>{const it=items.filter(x=>CNT==='all'||x[2]===CNT);if(!it.length)return'';
  return`<div class="cncat"><h3>${cat}</h3><div class="cngrid">${it.map(([n,e,t,why,eq])=>`<div class="cn" style="--tc:${TIER[t][1]}"><h4>${n}<span class="ptag" style="--pc:${TIER[t][1]}">${TIER[t][0]}</span></h4><p class="eff">${e}</p><p class="nt">${why}</p>${eq?`<p class="nt"><span class="sp">≈ ${eq} ${CMPX.short} equivalent</span></p>`:''}</div>`).join('')}</div></div>`}).join('');
 document.querySelectorAll('#cnTier button').forEach(b=>b.setAttribute('aria-pressed',String((b as HTMLElement).dataset.t===CNT)));
}
$('cnTier').addEventListener('click',e=>{const b=(e.target as HTMLElement).closest('button');if(b){CNT=b.dataset.t;renderCons()}});
renderCons();
$('srcList').innerHTML=SRC.map(([g,l])=>`<div class="card"><h3>${g}</h3><ul>${l.map(([n,u,w])=>`<li><a href="${u}" target="_blank" rel="noopener">${n}</a><span>${w}</span></li>`).join('')}</ul></div>`).join('');
S.fillRotation?.();
return { renderWin, stopPlay, get wsel() { return wsel; } };
}
