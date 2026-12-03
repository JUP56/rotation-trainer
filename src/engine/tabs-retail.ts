import type { SpecModule } from './types';
import { $, store, RM } from '../core/util';
import { mountTalentPanel } from './talentPanel';

/**
 * The retail reference tabs: header, tutorial, rotation, window player, talent build,
 * spellbook, stat calculator, theory chart, consumables and sources, all drawn from spec data.
 * S is the spec; ctx carries what these tabs need from the engine.
 */
export function mountRetailTabs(S: SpecModule, ctx: Record<string, any>) {
const { V, NS, SP, FOC, drawKeys } = ctx;
const { CLS, TUT, LAD, ROT, WINS, RESN, resPath, TAL, SPELLS, ST, BP, STNOTE, THEORY, CHART, CONS, SRC } = S;
/* ---------- retail tabs: header, tutorial, rotation, window, build, spellbook, stats, theory, consumables, sources ---------- */
$('clsTitle').textContent=CLS.title;$('clsSub').textContent=CLS.sub;$('clsTag').innerHTML=CLS.tag;$('winTabA').textContent=CLS.winTab;
const tag=k=>`<span class="tag" style="background:${SP[k].c};color:${SP[k].t}">${k}</span>`;
$('tutRead').innerHTML=TUT.read.map(([h,p])=>`<div class="card"><h4>${h}</h4><p>${p}</p></div>`).join('');
$('tutOrder').textContent=TUT.order;
$('tutFights').innerHTML=`Each session is one continuous fight that lasts until every enemy is dead; every state follows from the last as if you pressed the right spell. Choose from: ${Object.values(FOC).map(n=>`<b>${n}</b>`).join(', ')}. Every session starts at full health${CLS.startNote??(CLS.res==='Mana'?' and full mana':' (Maelstrom starts empty, as on a real pull)')} with every cooldown ready${CLS.res==='Mana'?', Time Warp included':''}, so each one opens with the opener. Packs and adds die quickly, so watch the "target lives" badge.`;
$('ladder').innerHTML=LAD.map(([c,q,ks,a])=>`<div class="rung" style="--rc:${c}"><b>${q}</b><div class="sp">${ks.map(tag).join(' ')} ${a}</div></div>`).join('');
drawKeys();
$('rotIntro').innerHTML=ROT.intro;$('rotNote').textContent=ROT.note;
$('rotGrid').innerHTML=ROT.lists.map(([h,rows],i)=>`<div class="card${i===ROT.lists.length-1?' rotmain':''}"><h3>${h}</h3><ol class="prio">${rows.map(([k,t,n])=>`<li>${tag(k)}<b>${t}</b>${n?`<small>${n}</small>`:''}</li>`).join('')}</ol></div>`).join('');
if(CLS.res==='Mana'){$('mpBar').classList.add('mp')}else{$('mpBar').classList.add('ms');$('cpRow').hidden=true;$('salvo').hidden=true}
/* window */
let wsel=Object.keys(WINS)[0];
$('winH').textContent=CLS.winTab;$('winP').innerHTML=CLS.winIntro?CLS.winIntro:CLS.res==='Mana'?'Wowhead\'s Sunfury opener, then Touch of the Magi on its own between Surges. Press Play to watch it, or read the table.':'Method\'s single-target and AoE openers into Ascendance. Press Play to watch them, or read the table.';
$('winPick').innerHTML=Object.entries(WINS).map(([k,w],i)=>`<button data-w="${k}" aria-pressed="${i===0}">${w.n}</button>`).join('');
$('resH').textContent=RESN;
function renderWin(){
 const W=WINS[wsel],L=W.L,WL=W.WL,pre=resPath(L);
 $('tl').innerHTML=L.map(([a,t0,t1])=>t1===t0?`<div class="mark" style="left:${t0/WL*100}%;background:${SP[a].c}"><span style="color:${SP[a].c}">${a}</span></div>`:`<div class="blk" style="left:${t0/WL*100}%;width:${(t1-t0)/WL*100}%;background:${SP[a].c};color:${SP[a].t}" title="${SP[a].n}">${a}</div>`).join('');
 $('stk').innerHTML=W.segs.map(([a,b,n,c])=>`<div style="width:${(b-a)/WL*100}%;background:${c}">${n}</div>`).join('');
 const tk=[];for(let t=0;t<=WL;t+=WL>16?4:2)tk.push(t);$('ticks').innerHTML=tk.map(t=>`<span style="left:${t/WL*100}%">${t}s</span>`).join('');
 $('wtab').innerHTML=L.map(([a,t0,t1,n],i)=>`<tr><td class="n">${t1===t0?t0:t0+'–'+t1} s</td><td><span style="display:inline-block;width:12px;height:12px;border-radius:3px;background:${SP[a].c}"></span> ${SP[a].n}</td><td class="n">${pre[i]}</td><td>${n}</td></tr>`).join('');
}
let wRaf=0;
function stopPlay(){cancelAnimationFrame(wRaf);wRaf=0;$('winPlay').textContent='▶ Play window';document.querySelectorAll('#tl .playhead').forEach(e=>e.remove());document.querySelectorAll('#tl .now,#wtab .now').forEach(e=>e.classList.remove('now'));$('cbI').style.width='0';$('castbar').classList.remove('inst');$('cbT').textContent='Press Play to watch the window'}
$('winPlay').onclick=()=>{if(wRaf){stopPlay();return}
 const W=WINS[wsel],L=W.L,WL=W.WL,blocks=[...$('tl').children],rows=[...$<HTMLTableElement>('wtab').rows],ph=document.createElement('div');ph.className='playhead';$('tl').appendChild(ph);
 $('winPlay').textContent='■ Stop';const st=performance.now(),SPD=RM.matches?6:1;
 const f=n=>{const t=Math.min(WL,(n-st)/1000*SPD);ph.style.left=(t/WL*100)+'%';
  let idx=L.findIndex(([,a,b])=>t>=a&&t<b);const inst=L.findIndex(([,a,b])=>a===b&&t>=a&&t<a+.6);if(inst>=0)idx=inst;
  blocks.forEach((b,i)=>b.classList.toggle('now',i===idx));rows.forEach((r,i)=>r.classList.toggle('now',i===idx));
  if(idx>=0){const[k,a,b]=L[idx],z=b===a;$('castbar').classList.toggle('inst',z);$('cbI').style.width=(z?100:Math.min(1,(t-a)/(b-a))*100)+'%';$('cbT').textContent=z?SP[k].n+' (instant)':`${SP[k].n} · ${(b-a).toFixed(1)} s`}
  else{$('cbI').style.width='0';$('cbT').textContent=t>=WL?'Window over':'—'}
  if(t<WL)wRaf=requestAnimationFrame(f);else{wRaf=0;$('winPlay').textContent='▶ Play again';setTimeout(()=>{ph.remove();blocks.forEach(b=>b.classList.remove('now'))},1200)}};
 wRaf=requestAnimationFrame(f)};
$('winPick').addEventListener('click',e=>{stopPlay();const b=(e.target as HTMLElement).closest('button');if(!b)return;wsel=b.dataset.w;document.querySelectorAll('#winPick button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));renderWin()});
/* build */
$('talDisc').innerHTML=TAL.code?`<b>Import code for this build</b> (in game: Talents → Import, then paste):<div class="tcode"><code id="tcodeT">${TAL.code}</code><button type="button" id="tcodeB">Copy</button></div>Below are the talents that shape this build and what they do in the rotation. <a href="${TAL.link}" target="_blank" rel="noopener">Wowhead's builds</a>`:`<b>Use Wowhead's import string for the exact tree.</b> Wowhead's builds are interactive trees with import codes, which this page can't copy node by node. Below are the talents that shape this build and what they do in the rotation. <a href="${TAL.link}" target="_blank" rel="noopener">Open Wowhead's builds</a> and press "copy export string", then import it in game (Talents → Import).`;
if(TAL.code)$('tcodeB').addEventListener('click',()=>{const b=$('tcodeB'),ok=()=>{b.textContent='Copied';setTimeout(()=>b.textContent='Copy',1500)};try{navigator.clipboard.writeText(TAL.code).then(ok,()=>{const r=document.createRange();r.selectNodeContents($('tcodeT'));const g=getSelection();g.removeAllRanges();g.addRange(r);b.textContent='Selected: press Ctrl+C'})}catch(e){}});
$('rbuild').innerHTML=`<div class="card"><h3>${TAL.hero.n}</h3><p>${TAL.hero.why}</p><div class="tnodes">${TAL.hero.core.map(([n,w])=>`<div class="tn on"><b>${n}</b><span>${w}</span></div>`).join('')}</div>
 <h4 style="margin-top:14px">Choice nodes</h4><div class="tnodes">${TAL.hero.choices.map(([a,b,w])=>`<div class="tn ch"><b>${a}</b><s>${b}</s><span>${w}</span></div>`).join('')}</div></div>
 <div class="card"><h3>Spec talents that matter most</h3><div class="tnodes">${TAL.spec.map(([n,w])=>`<div class="tn on"><b>${n}</b><span>${w}</span></div>`).join('')}</div></div>
${TAL.top?`<div class="card"><h3>What the top 50 Mythic+ players run</h3>${TAL.top}<p class="lbl">Source: Murlok.io (armory data of the highest-rated players, refreshed every 8 hours).</p></div>`:''}
 <div class="card note"><h3>${V==='m'?'Mythic+ vs raid':'Raid vs Mythic+'}</h3><p>${TAL.diff}</p><p class="lbl">Switch between the builds with the Class &amp; build menu at the top.</p></div>`;
if(S.TALENTS){$('talImport').hidden=false;mountTalentPanel(S.TALENTS,k=>SP[k]?.n??k)}
/* spellbook */
const PUR={rot:['Rotation','#7c3aed'],cd:['Cooldowns','#c026d3'],surv:['Survival','#dc2626'],util:['Utility','#64748b']};
$('sbLegend').innerHTML=Object.values(PUR).map(([n,c])=>`<span><i style="background:${c}"></i>${n}</span>`).join('');
$('sbReq').innerHTML='<div class="sbflow">'+SPELLS.map(([n,pu,why])=>`<div class="sp" style="--pc:${PUR[pu][1]}"><h4>${n}<span class="ptag">${PUR[pu][0]}</span></h4><p>${why}</p></div>`).join('')+'</div>';
/* stats */
const SC=Object.fromEntries(ST.map(x=>[x.k,x]));
$('statOrder').innerHTML=ST.map(x=>`<span class="o" style="--sc:${x.c}">${x.n}${BP&&x.k==='mastery'?` (to ${BP})`:''}</span>`).join('<i>›</i>');
$('statCards').innerHTML=ST.map(x=>`<div class="stc" style="--sc:${x.c}"><h3>${x.n}<small>≈ ${x.w} Int per point</small></h3><p>${x.what}</p><p class="why">${x.why}</p></div>`).join('');
$('statNote').textContent=STNOTE;
$('bpRow').hidden=!BP;
const ICOL=['#7c3aed','#ca8a04','#0d9488','#e11d48'];
const exItems=()=>CLS.res==='Mana'?[{n:'Ring A (Haste + Crit)',s:{haste:180,crit:120}},{n:'Ring B (Mastery + Vers)',s:{mastery:200,vers:100}}]:[{n:'Ring A (Mastery + Haste)',s:{mastery:180,haste:120}},{n:'Ring B (Crit + Vers)',s:{crit:200,vers:100}}];
let CMP=store.get(NS+'cmp',null);
if(!CMP||!Array.isArray(CMP.items))CMP={have:1000,bp:BP||0,w:Object.fromEntries(ST.map(x=>[x.k,x.w])),items:exItems()};
function itemHTML(it,i){return`<div class="itm" style="--ic:${ICOL[i%4]}" data-i="${i}"><div class="ih"><label style="flex:1">Item ${i+1}<input data-f="n" value="${(it.n||'').replace(/"/g,'&quot;')}" placeholder="Name"></label>${CMP.items.length>2?`<button class="x" data-rm="${i}" aria-label="Remove item ${i+1}">✕</button>`:''}</div>
 <div class="ig">${ST.map(x=>`<label>${x.n}<input type="number" inputmode="decimal" min="0" step="any" data-f="${x.k}" value="${it.s[x.k]??''}" placeholder="0"></label>`).join('')}</div></div>`}
function contrib(it){const room=BP?Math.max(0,CMP.bp-CMP.have):Infinity;
 return ST.map(x=>{const a=+it.s[x.k]||0,w=+CMP.w[x.k]||0;if(!a)return{k:x.k,v:0};if(BP&&x.k==='mastery'){const e=Math.min(a,room);return{k:x.k,v:e*w+(a-e)*(+CMP.w.vers||w*.6)}}return{k:x.k,v:a*w}})}
function renderCmp(full?){
 if(full){$('cmpItems').innerHTML=CMP.items.map(itemHTML).join('');$('wGrid').innerHTML=ST.map(x=>`<label>${x.n}<input type="number" step="any" data-w="${x.k}" value="${CMP.w[x.k]}"></label>`).join('');$<HTMLInputElement>('cmpHit').value=CMP.have;$<HTMLInputElement>('cmpCap').value=CMP.bp}
 const R2=CMP.items.map((it,i)=>{const c=contrib(it);return{i,n:it.n||`Item ${i+1}`,c,t:c.reduce((a,x)=>a+x.v,0)}});
 const max=Math.max(1,...R2.map(r=>r.t)),best=[...R2].sort((a,b)=>b.t-a.t);
 $('cmpBars').innerHTML=R2.map(r=>`<div class="cbar${r===best[0]&&best[0].t>0?' win':''}"><span>${r.n}</span><span class="trk">${r.c.filter(x=>x.v>0).map(x=>`<i style="width:${x.v/max*100}%;background:${SC[x.k].c}" title="${SC[x.k].n}: ${x.v.toFixed(0)}"></i>`).join('')}</span><span class="n">${r.t.toFixed(0)}</span></div>`).join('')+`<div class="legend">${ST.map(x=>`<span><i style="background:${x.c}"></i>${x.n}</span>`).join('')}</div>`;
 const[a,b]=best;
 if(!a||a.t===0){$('cmpVerdict').textContent='Enter some stats to compare';$('cmpWhy').innerHTML=''}
 else if(b&&Math.abs(a.t-b.t)<.05*Math.max(a.t,b.t)){$('cmpVerdict').textContent=`Too close to call: ${a.n} and ${b.n}`;$('cmpWhy').innerHTML='<p>Within 5% of each other. Sim both on Raidbots, or take the higher item level.</p>'}
 else{$('cmpVerdict').textContent=`${a.n} wins by ${(a.t-(b?b.t:0)).toFixed(0)} Intellect equivalent`;$('cmpWhy').innerHTML=`<p class="lbl">${BP?`Mastery above ${CMP.bp} rating is counted at the Versatility weight. `:''}Higher item level usually beats a better stat mix; this compares only the secondary stats you typed in.</p>`}
 store.set(NS+'cmp',CMP)}
$('cmpItems').addEventListener('input',e=>{const t=e.target,c=(t as HTMLElement).closest('.itm');if(!c)return;const it=CMP.items[+(c as HTMLElement).dataset.i];if((t as HTMLElement).dataset.f==='n')it.n=(t as HTMLInputElement).value;else{const v=(t as HTMLInputElement).value===''?undefined:+(t as HTMLInputElement).value;if(v===undefined||isNaN(v))delete it.s[(t as HTMLElement).dataset.f];else it.s[(t as HTMLElement).dataset.f]=Math.max(0,v)}renderCmp()});
$('cmpItems').addEventListener('click',e=>{const b=(e.target as HTMLElement).closest('[data-rm]');if(b){CMP.items.splice(+(b as HTMLElement).dataset.rm,1);renderCmp(1)}});
$('cmpAdd').onclick=()=>{if(CMP.items.length>=4){$('cmpAdd').textContent='Up to 4 items';return}CMP.items.push({n:'',s:{}});renderCmp(1)};
$('cmpEx').onclick=()=>{CMP.items=exItems();renderCmp(1)};
$('wGrid').addEventListener('input',e=>{const t=e.target;if((t as HTMLElement).dataset.w)CMP.w[(t as HTMLElement).dataset.w]=+(t as HTMLInputElement).value||0;renderCmp()});
$('cmpHit').addEventListener('input',e=>{CMP.have=+(e.target as HTMLInputElement).value||0;renderCmp()});$('cmpCap').addEventListener('input',e=>{CMP.bp=+(e.target as HTMLInputElement).value||0;renderCmp()});
renderCmp(1);
/* theory */
$('thNav').innerHTML=THEORY.map(([id,h])=>`<a href="#${id}">${h.split(':')[0]}</a>`).join('');
$('thBody').innerHTML=THEORY.map(([id,h,b])=>`<div class="thsec" id="${id}"><h3>${h}</h3>${b}</div>`).join('');
$('thCap').textContent=CHART.cap;
$('thNav').addEventListener('click',e=>{const a=(e.target as HTMLElement).closest('a');if(!a)return;e.preventDefault();const t=document.getElementById(a.getAttribute('href').slice(1));if(t)t.scrollIntoView({behavior:RM.matches?'auto':'smooth'})});
{const s=$('thSvg');const W0=WINS[Object.keys(WINS)[0]];const draw=()=>{const r=s.getBoundingClientRect(),W=Math.round(r.width),H=Math.round(r.height);if(!W||!H)return;s.setAttribute('viewBox',`0 0 ${W} ${H}`);const m={l:W<520?34:52,r:14,t:34,b:30},iw=W-m.l-m.r,ih=H-m.t-m.b;
 const x=t=>m.l+t/W0.WL*iw,y=v=>m.t+ih-v/CHART.max*ih,P=CHART.path(W0.L);
 const tk=[];for(let t=0;t<=W0.WL;t+=W0.WL>16?4:2)tk.push(t);
 s.innerHTML=`<rect x="${x(CHART.band[0])}" y="${m.t}" width="${x(CHART.band[1])-x(CHART.band[0])}" height="${ih}" fill="#a21caf" opacity=".10"/>`+
 CHART.ticks.map(n=>`<line x1="${m.l}" x2="${W-m.r}" y1="${y(n)}" y2="${y(n)}" stroke="currentColor" opacity=".12"/><text x="${m.l-8}" y="${y(n)+4}" text-anchor="end" font-size="12" fill="currentColor" opacity=".7">${n}</text>`).join('')+
 tk.map(t=>`<text x="${x(t)}" y="${H-12}" text-anchor="middle" font-size="12" fill="currentColor" opacity=".7">${t}s</text>`).join('')+
 `<line x1="${m.l}" x2="${W-m.r}" y1="${y(CHART.line)}" y2="${y(CHART.line)}" stroke="#c026d3" stroke-dasharray="6 4" stroke-width="1.5"/>`+
 `<path d="${P.map(([t,v],i)=>(i?'L':'M')+x(t).toFixed(1)+','+y(v).toFixed(1)).join('')}" fill="none" stroke="#7c3aed" stroke-width="3" stroke-linejoin="round"/>`+
 `<text x="0" y="14" font-size="13" font-weight="700" fill="currentColor">${CHART.title}</text>`;
 s.style.color=getComputedStyle(document.body).color};new ResizeObserver(draw).observe(s);draw();}
/* consumables */
const TIER={core:['Always','#0f7a4a'],prog:['Hard content','#7c3aed'],sit:['Situational','#64748b']};
let CNT='all';
function renderCons(){$('cnList').innerHTML=CONS.map(([cat,items])=>{const it=items.filter(x=>CNT==='all'||x[2]===CNT);if(!it.length)return'';
 return`<div class="cncat"><h3>${cat}</h3><div class="cngrid">${it.map(([n,e,t,why])=>`<div class="cn" style="--tc:${TIER[t][1]}"><h4>${n}<span class="ptag" style="--pc:${TIER[t][1]}">${TIER[t][0]}</span></h4><p class="eff">${e}</p>${why?`<p class="nt">${why}</p>`:''}</div>`).join('')}</div></div>`}).join('');
 document.querySelectorAll('#cnTier button').forEach(b=>b.setAttribute('aria-pressed',String((b as HTMLElement).dataset.t===CNT)))}
$('cnTier').addEventListener('click',e=>{const b=(e.target as HTMLElement).closest('button');if(b){CNT=b.dataset.t;renderCons()}});renderCons();
/* sources */
$('srcList').innerHTML=SRC.map(([g,l])=>`<div class="card"><h3>${g}</h3><ul>${l.map(([n,u,w])=>`<li><a href="${u}" target="_blank" rel="noopener">${n}</a><span>${w}</span></li>`).join('')}</ul></div>`).join('');
return { renderWin, stopPlay };
}
