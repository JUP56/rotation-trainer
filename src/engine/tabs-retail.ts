import type { SpecModule } from './types';
import { $, store, RM } from '../core/util';
import { mountTalentPanel } from './talentPanel';

/**
 * The retail reference tabs that remain beside the Learn page: header, the opener window (Review pop-out),
 * talent build and sources (footer pop-out), all drawn from spec data.
 * S is the spec; ctx carries what these tabs need from the engine.
 */
export function mountRetailTabs(S: SpecModule, ctx: Record<string, any>) {
const { V, NS, SP } = ctx;
const { CLS, WINS, RESN, resPath, TAL, SRC } = S;
/* ---------- retail tabs: header, window, build, sources ---------- */
$('clsTitle').textContent=CLS.title;$('clsSub').textContent=CLS.sub;$('clsTag').innerHTML=CLS.tag;
const tag=k=>`<span class="tag" style="background:${SP[k].c};color:${SP[k].t}">${k}</span>`;
if(CLS.res==='Mana'){$('mpBar').classList.add('mp')}else{$('mpBar').classList.add('ms');$('cpRow').hidden=true;$('salvo').hidden=true}
/* window */
let wsel=Object.keys(WINS)[0];
$('winH').textContent='Review: '+CLS.winTab;$('winP').innerHTML=CLS.winIntro?CLS.winIntro:CLS.res==='Mana'?'Wowhead\'s Sunfury opener, then Touch of the Magi on its own between Surges. Press Play to watch it, or read the table.':'Method\'s single-target and AoE openers into Ascendance. Press Play to watch them, or read the table.';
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
/* sources */
$('srcList').innerHTML=SRC.map(([g,l])=>`<div class="card"><h3>${g}</h3><ul>${l.map(([n,u,w])=>`<li><a href="${u}" target="_blank" rel="noopener">${n}</a><span>${w}</span></li>`).join('')}</ul></div>`).join('');
return { renderWin, stopPlay };
}
