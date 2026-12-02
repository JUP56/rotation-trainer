import { iconWith, auraWith } from '../../core/icons.js';

export function ARC(V){
const NS='ra'+V+'.';
const SP={
 AB:{n:'Arcane Blast',k:'1',c:'#c026d3',t:'#fff'}, AM:{n:'Arcane Missiles',k:'2',c:'#7c3aed',t:'#fff'},
 BAR:{n:'Arcane Barrage',k:'3',c:'#2563eb',t:'#fff'}, ORB:{n:'Arcane Orb',k:'4',c:'#0891b2',t:'#fff'},
 PB:{n:'Prismatic Bolt',k:'1',c:'#f472b6',t:'#1b1428'}, TOUCH:{n:'Barrage → Touch macro',k:'5',c:'#9333ea',t:'#fff'},
 SURGE:{n:'Arcane Surge',k:'6',c:'#e879f9',t:'#1b1428'}, AE:{n:'Arcane Explosion',k:'7',c:'#6366f1',t:'#fff'},
 TW:{n:'Time Warp',k:'Q',c:'#d97706',t:'#fff'},
 CS:{n:'Counterspell',k:'E',c:'#0284c7',t:'#fff'}, DEF:{n:'Survive: Prismatic Barrier + defensive',k:'R',c:'#94a3b8',t:'#1b1428'},
 MOVE:{n:'Just move (Shimmer)',k:'T',c:'#475569',t:'#fff'}
};
const CAST={AB:1.8,AM:2.0,BAR:1.1,ORB:1.1,PB:1.2,TOUCH:1.2,SURGE:2.0,AE:1.1,TW:0,CS:0,DEF:1.1,MOVE:1.5};
const CDMAX={ORB:20,TOUCH:45,SURGE:90,CS:24};
const RULE={
 def:'Health under 35% while you\'re taking damage: Prismatic Barrier (it absorbs and, with Merely a Setback, keeps a barrier effect going) plus a defensive such as Ice Block or Mirror Image. Damage can wait one GCD.',
 cs:'The enemy is casting and Counterspell is ready: interrupt it. It\'s off the global cooldown, and a landed cast in a key usually costs the group more than one cast of yours.',
 moveBar:'You have to move and your next press would be Blast, Prismatic Bolt or Surge, which all need you standing still. Barrage is instant and worth it with 12+ Salvo or 4 charges, so cast it on the move.',
 moveOrb:'You have to move and your next press would need you standing still: Arcane Orb is instant and rebuilds charges.',
 move:'You have to move and nothing instant is worth pressing: Shimmer or just move. (Missiles still works on the move thanks to Slipstream, but you have no Clearcasting.)',
 surge:'Arcane Surge is ready: use it, standing still. The opener is Surge → the Barrage → Touch macro → Arcane Missiles (top logs land Touch about 2 s after Surge). Pressing Surge on cooldown keeps it lined up with every second Touch of the Magi (90 s vs 45 s).',
 touch:'Use your Barrage → Touch macro: Arcane Barrage goes out and Touch of the Magi lands while it\'s in the air, so the Barrage is stored too. Touch then gives 4 charges and Clearcasting. Cast it as soon as Arcane Surge goes up (the opener), or between Surges at the 45 s mark. If Surge is less than 12 s away, hold Touch for it so the two stay synced.',
 am:'You have Clearcasting and fewer than 12 Arcane Salvo stacks: Arcane Missiles (Slipstream lets you channel it on the move). It hits up to 5 targets (7 with Overpowered Missiles), adds roughly 10–13 Salvo and builds Cumulative Power.',
 soul:'Arcane Soul is active: cast Arcane Barrage, every time, whatever your Salvo or Clearcasting. For these 4 s Barrage keeps your Salvo, adds 5 stacks and gives Clearcasting and 4 charges.',
 pb:'Nothing above applies, so it\'s Arcane Blast, and with a Prismatic Bolt proc up your Blast button is Prismatic Bolt: cast it.',
 ccBar:'You have Clearcasting but already 12+ Salvo stacks: Barrage now to cash in the Salvo (and roll for Prismatic Bolt) before Missiles would push you toward the 25 cap.',
 cap:'Arcane Salvo is at 25, the cap: Barrage now, or every stack you build next is wasted.',
 aoeBar:'5+ targets, 12+ Salvo and Arcane Orb ready: Barrage now and rebuild charges with Orb.',
 orb:'Fewer than 3 Arcane Charges and Arcane Orb is ready: Orb rebuilds charges instantly and builds Salvo. Not when Touch of the Magi is ready, though: the Touch macro gives 4 charges by itself, so an Orb right before it is wasted.',
 oom:'You\'re out of mana, so you can\'t Blast: Arcane Barrage costs nothing. (The build takes neither Evocation nor Mana Adept, so Arcane Surge is your refill.)',
 pb8:'Prismatic Bolt is up and Cumulative Power is at 8 stacks: cast it now (Arcane Blast has turned into Prismatic Bolt). It hits the target and anything nearby, gives 4 charges and Clearcasting.',
 ab:'Nothing else applies: Arcane Blast, your filler in single target and AoE. It builds a charge and 2 Salvo.',
 abHold:'Arcane Blast. 12+ Salvo alone isn\'t a reason to Barrage: you Barrage at 12+ Salvo only with Clearcasting (check 4), at 25 Salvo (check 5), or on 5+ targets with Orb ready (check 6). Until then Blast keeps building: +2 Salvo and a charge, and a bigger Barrage later hits harder (3% per stack) and has more chances to proc Prismatic Bolt (2% per stack).'
};
const ruleTx=r=>RULE[r];
function decide(o){
 const s={...o},mv=s.moving;
 if(s.hp<35&&s.hit) return['DEF','def'];
 if(s.cast&&s.cs) return['CS','cs'];
 if(s.soul>0) return['BAR','soul'];
 if(s.srT===0&&!(s.soul>0)&&!mv) return['SURGE','surge'];
 if(s.ts&&((s.surge>0)||(!(s.surge>0)&&s.srT>=12))&&s.ttd>=10) return['TOUCH','touch'];
 if(s.cc>0&&s.salvo<12) return['AM','am'];
 if(s.pb&&s.cpw>=8&&!mv) return['PB','pb8'];
 if(s.cc>0&&s.salvo>=12) return['BAR','ccBar'];
 if(s.salvo>=25) return['BAR','cap'];
 if(s.targets>=5&&s.orb&&s.salvo>=12) return['BAR','aoeBar'];
 if(s.orb&&s.ch<3&&!(s.ts&&s.ttd>=10)) return['ORB','orb'];
 if(mv){ if(s.salvo>=12||s.ch>=4) return['BAR','moveBar']; if(s.orb&&s.ch<4) return['ORB','moveOrb']; return['MOVE','move']; }
 if(s.mana<8) return['BAR','oom'];
 if(s.pb) return['PB','pb'];
 return['AB',s.salvo>=12?'abHold':'ab'];
}
const NUDGE={
 def:'Look at your health and the Situation row first.',cs:'The enemy is casting something, and you have an interrupt that\'s off the GCD.',
 moveBar:'You have to move, and your normal press needs a cast time. Which instant spender is worth it with your Salvo and charges?',
 moveOrb:'You have to move and Barrage isn\'t worth it yet. Which instant rebuilds charges?',move:'You have to move and nothing instant is worth casting.',
 surge:'Check your cooldowns: your biggest one is ready.',
 touch:'Your Barrage → Touch macro is ready. Check how long Arcane Surge has left, or how far away it is.',
 am:'The Clearcasting overlay is lit and your Salvo is still under 12.',soul:'Look at the outer overlay arcs: a Sunfury proc tells you exactly what to press.',
 pb:'Nothing above applies, so it\'s your filler. What has your filler turned into?',pb8:'Look at your buff bar: your Apex proc is up. Check Cumulative Power.',ccBar:'You have Clearcasting, but your Salvo is already 12 or more.',cap:'Look at your Salvo counter.',
 aoeBar:'Lots of targets, plenty of Salvo, and an instant charge builder is ready.',orb:'Look at your Arcane Charges and your cooldowns.',
 oom:'You\'re out of mana. Which spell costs nothing?',ab:'Nothing special applies. What\'s your filler?',abHold:'Is there a reason to cash in that Salvo yet: Clearcasting, 25 stacks, or 5+ targets with Orb ready?'
};
const nudge=r=>NUDGE[r];
function hintsFor(s){
 const[,rule]=decide(s);const H=[];
 H.push(s.hp<35&&s.hit?'Start with the Situation row and your health bar. Is it safe to keep casting?':s.cast?'Look at the Situation row: the enemy is casting.':s.moving?'Look at the Situation row: you have to move, so only instants work.':'You\'re safe, standing still and nothing needs interrupting: this is a normal rotation decision.');
 H.push(`Cooldowns: Arcane Surge ${s.srT===0?'ready':s.srT+' s'}, Touch of the Magi ${s.ts?'ready':'on cooldown'}, Arcane Orb ${s.orb?'ready':'on cooldown'}.`);
 H.push(`Buffs: Clearcasting ${s.cc||'none'}, Prismatic Bolt ${s.pb?'ready':'no'}, Cumulative Power ${s.cpw||0}, Arcane Soul ${s.soul?s.soul+' s':'no'}. Salvo ${s.salvo}/25, charges ${s.ch}/4.`);
 H.push(nudge(rule));return H;
}
const VARS={
 salvo:{l:'Arcane Salvo',v:[0,4,8,11,12,15,19,20,24,25]},
 ch:{l:'Arcane Charges',v:[4,3,2,1,0]},
 cc:{l:'Clearcasting stacks',v:[0,1,2,3]},
 mana:{l:'Mana %',v:[100,80,60,40,20,10,7,5,0]},
 srT:{l:'Arcane Surge ready in (s)',v:[0,5,10,12,20,45,90]},
 soul:{l:'Arcane Soul (s)',v:[0,1,2,3,4]},
 surge:{l:'Arcane Surge active (s)',v:[0,3,6,10,13,14,15]},
 cpw:{l:'Cumulative Power (4pc)',v:[0,2,4,6,8]},
 targets:{l:'Enemies',v:[1,2,3,4,5,6,8]},
 ttd:{l:'Target lives (s)',v:[4,8,10,15,30,90]},
 hp:{l:'Health %',v:[100,80,60,40,30,20]}
};
const BOOL={pb:'Prismatic Bolt proc',ts:'Touch of the Magi ready',orb:'Arcane Orb ready',cs:'Counterspell ready',moving:'Must move',hit:'Taking damage',cast:'Enemy casting'};
const MX='salvo',MY='ch';
const DEF_ST={salvo:8,ch:3,cc:0,mana:80,srT:45,soul:0,surge:0,cpw:0,targets:1,ttd:90,hp:90,pb:false,ts:false,orb:true,lust:false,cs:true,moving:false,hit:false,cast:false};

const $=id=>document.getElementById(id);
const store={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1)), ch=p=>Math.random()<p, pick=a=>a[Math.floor(Math.random()*a.length)];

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
const legendHTML=()=>Object.entries(SP).map(([k,s])=>`<span><i style="background:${s.c}"></i>${k} · ${s.n}</span>`).join('');

let mapSt=store.get(NS+'map',{...DEF_ST}); let ax=store.get(NS+'ax',{x:MX,y:MY});
if(!VARS[ax.x]||!VARS[ax.y])ax={x:MX,y:MY};
for(const k in DEF_ST)if(!(k in mapSt))mapSt[k]=DEF_ST[k];

/* ---------- fight framework (retail): fight types, enemies, events, deaths ---------- */
const FOC=V==='m'?{pack:'Trash packs (5 enemies)',big:'Big pull (5 tougher enemies)',mboss:'Dungeon boss'}:{boss:'Raid boss',cleave:'Cleave (2–3 bosses)',adds:'Boss with add waves'};
const FTN=FOC,FOCUSN=FOC,FDEF=Object.keys(FOC)[0];
$('focus').innerHTML=Object.entries(FOC).map(([k,n])=>`<option value="${k}">${n}</option>`).join('');
const EVR={boss:{mv:.05,hit:.05,cast:.02},cleave:{mv:.06,hit:.06,cast:.03},adds:{mv:.06,hit:.06,cast:.05},pack:{mv:.05,hit:.08,cast:.10},big:{mv:.06,hit:.11,cast:.10},mboss:{mv:.07,hit:.07,cast:.05}};
const R=Math.random,rr=(a,b)=>a+R()*(b-a);
let FIGHT=null;
function mkMob(f,n,k,boss){return{id:++f.mid,n,hp:boss?100:rr(92,100),k,boss:boss?1:0}}
function packOf(f,lo,hi,k){const h=rr(92,100);return Array.from({length:5},()=>({...mkMob(f,'Pack mob',k),hp:h}))}
function baseFight(focus){
 if(!FOC[focus])focus=FDEF;
 const f={focus,t:0,n:0,adv:0,over:0,id:Math.random(),mid:0,kills:0,rate:0,rid:null,wave:0};
 let mobs;
 if(focus==='boss')mobs=[mkMob(f,'Boss',1,1)];
 else if(focus==='cleave')mobs=Array.from({length:Math.floor(rr(2,4))},(_,i)=>({...mkMob(f,'Council '+'ABC'[i],.5,1)}));
 else if(focus==='adds'){mobs=[mkMob(f,'Boss',1,1)];f.nextWave=rr(10,16)}
 else if(focus==='pack'){f.packs=Math.floor(rr(1,3));f.packN=1;f.packT=f.packs+1;mobs=packOf(f,3,5,.22)}
 else if(focus==='big'){f.packs=R()<.4?1:0;f.packN=1;f.packT=f.packs+1;mobs=packOf(f,6,8,.3)}
 else {mobs=[mkMob(f,'Boss',.8,1)];f.nextWave=rr(14,22)}
 f.mobs0=mobs;return f;
}
function fightProg(f){if(!f)return'';const x=f.x,b=x.mobs.filter(m=>m.boss);
 if(f.focus==='pack'||f.focus==='big')return`Pack ${f.packN} of ${f.packT} · ${x.mobs.length} left`;
 if(b.length)return(b.length>1?`${b.length} bosses · lowest ${Math.max(1,Math.round(Math.min(...b.map(m=>m.hp))))}%`:`Boss at ${Math.max(1,Math.round(b[0].hp))}%`)+(x.mobs.length>b.length?` · ${x.mobs.length-b.length} add${x.mobs.length-b.length>1?'s':''}`:'');
 return`Bosses down · finishing ${x.mobs.length} add${x.mobs.length>1?'s':''}`}
const DRATE=m=>m.boss?1.6:8;
function ttdOf(f){const T=f.x.mobs[0];if(!T)return 0;const r=f.rid===T.id&&f.rate>0?f.rate:DRATE(T);return Math.max(1,Math.round(T.hp/Math.max(.4,r)))}
const sec=v=>Math.max(0,Math.ceil(v-.05));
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
 const fo=$('focus').value;let won='';
 if(FIGHT&&FIGHT.over&&MODE==='tutor'){won=`${FTN[FIGHT.focus]} cleared in ${Math.round(FIGHT.t)} s. `;FIGHT=null}
 if(!FIGHT||FIGHT.focus!==fo){FIGHT=newFight(fo);if(won)FIGHT.log=won+'A new fight begins.'}
 else if(!FIGHT.adv){const[a,r]=decide(cur);simStep(FIGHT,a,r)}
 FIGHT.adv=0;if(MODE==='practice')store.set(NS+'fight',FIGHT);
 $('clog').textContent=`${FIGHT.n?Math.round(FIGHT.t)+' s into the fight · ':''}${FIGHT.log}`;
 return view(FIGHT);
}
function pickTarget(id){if(!FIGHT||FIGHT.over)return false;const ms=FIGHT.x.mobs,i=ms.findIndex(m=>String(m.id)===String(id));if(i<=0)return false;const [m]=ms.splice(i,1);ms.unshift(m);FIGHT.rid=null;if(MODE==='practice')store.set(NS+'fight',FIGHT);return true}

/* ---------- Arcane combat model ---------- */
function newFight(focus){
 const f=baseFight(focus);
 f.log='Pull. Opener: Arcane Surge, then Arcane Missiles, then the Barrage → Touch macro.';
 const x={hp:100,mana:100,ch:0,salvo:0,cc:0,pb:false,cpw:0,soul:0,surge:0,haste:0,lust:true,touchT:0,touchS:0,
  moving:false,hit:false,cast:false,cd:{ORB:0,TOUCH:0,SURGE:0,CS:0}};
 x.mobs=f.mobs0;delete f.mobs0;x.targets=x.mobs.length;f.x=x;return f;
}
function onTargetDeath(f,notes){const x=f.x;if(x.touchT>0){notes.push('Touch of the Magi\'s target died before it detonated');x.touchT=0;x.touchS=0}}
function onNewPack(f,notes){}
function view(f){const x=f.x;
 return{salvo:Math.round(x.salvo),ch:x.ch,cc:x.cc,mana:Math.floor(x.mana),srT:sec(x.cd.SURGE),soul:sec(x.soul),surge:sec(x.surge),cpw:x.cpw,targets:x.targets,ttd:ttdOf(f),hp:Math.round(x.hp),
 pb:x.pb,op:!!x.op,ts:x.cd.TOUCH<=0,orb:x.cd.ORB<=0,lust:x.lust,cs:x.cd.CS<=0,moving:x.moving,hit:x.hit,cast:x.cast,touch:sec(x.touchT),
 cdT:Object.fromEntries(Object.entries(x.cd).map(([k,v])=>[k,Math.max(0,v)])),fid:f.id,mobs:x.mobs.map(m=>({...m,hp:Math.max(3,Math.round(m.hp))}))}}
const INSTANT=['BAR','ORB','TOUCH','TW','CS','AE','MOVE','DEF','AM'];
function simStep(f,a,rule){
 const x=f.x,notes=[],n=x.mobs.length;
 const hs=1+(x.haste>0?.3:0)+(x.surge>0?.1:0);
 let dt=CAST[a]/hs;if(['TW','CS'].includes(a))dt=0;
 if(CDMAX[a])x.cd[a]=CDMAX[a];
 let st=0,aoe=0,cap=99;
 const gainCC=src=>{x.cc=Math.min(3,x.cc+1);notes.push('Clearcasting'+(src?' ('+src+')':''));if(R()<.25){x.op=true;notes.push('Overpowered Missiles procced')}};
 const spendBar=()=>{const sv=x.salvo,c=x.ch;st=(1+.35*c+.06*sv)*(1+.08*Math.min(c,n-1));aoe=st*.4;cap=c;
  if(x.soul>0){x.salvo=Math.min(25,x.salvo+5);x.ch=4;notes.push('Arcane Soul: Barrage keeps your Salvo, adds 5, and gives Clearcasting and 4 charges');gainCC('Arcane Soul');return}
  const p=Math.min(.95,.02*sv);if(!x.pb&&R()<p){x.pb=true;notes.push('Prismatic Bolt procced')}
  x.salvo=0;x.ch=0;if(R()<Math.min(.95,.04*sv)){x.ch=Math.min(4,2+n);aoe+=.9;notes.push('Orb Barrage launched a free Arcane Orb')}};
 if(a==='AB'){x.mana-=2+1.2*x.ch;x.ch=Math.min(4,x.ch+1);x.salvo=Math.min(25,x.salvo+2);st=1+.25*x.ch}
 if(a==='AM'){{let g=0;for(let w=0;w<8;w++)if(R()<.5)g++;if(g&&x.ch<4){x.ch=Math.min(4,x.ch+g);notes.push('High Voltage: +'+g+' Arcane Charge'+(g>1?'s':''))}}x.cc=Math.max(0,x.cc-1);const op=x.op;x.op=false;x.salvo=op?25:Math.min(25,x.salvo+8+Math.round(rr(2,5)));x.cpw=Math.min(8,x.cpw+8);st=2.6*(op?2:1);if(n>1){aoe=st*.5;cap=op?6:4}if(op)notes.push('Overpowered Missiles: hits up to 7 targets and maxes your Salvo')}
 if(a==='BAR')spendBar();
 if(a==='ORB'){x.ch=Math.min(4,x.ch+2+n);x.salvo=Math.min(25,x.salvo+1);st=.9;aoe=.9}
 if(a==='PB'){x.pb=false;st=3.4*(1+.03*x.cpw);aoe=2.6*(1+.03*x.cpw);cap=5;x.cpw=0;x.ch=4;x.salvo=Math.min(25,x.salvo+4);gainCC('Prismatic Bolt')}
 if(a==='TOUCH'){spendBar();x.ch=4;x.touchT=12;x.touchS=0;notes.push('Barrage → Touch macro: Barrage in the air, Touch of the Magi storing damage · 4 charges');gainCC('Aegwynn\'s Technique')}
 if(a==='SURGE'){x.mana=0;x.surge=15+dt;st=2.5;aoe=2.5;cap=5;notes.push('the Arcane Phoenix joins you');gainCC('Arcane Surge')}
 if(a==='AE'){x.mana-=3;st=.45;aoe=.45;if(n>1)x.ch=Math.min(4,x.ch+1)}
 if(a==='TW'){x.lust=false;x.haste=40;notes.push('Time Warp: +30% haste for the group')}
 if(a==='CS'){if(x.cast)notes.push('interrupted');x.cast=false}
 if(a==='DEF'){x.hit=false}
 if(['AB','BAR','ORB','PB','AM','AE','SURGE','TOUCH'].includes(a)&&R()<.25)gainCC();
 if(a==='AM'&&R()<.025)gainCC('Pyrocosm Meteorite');
 if(a==='MOVE'||INSTANT.includes(a))x.moving=false;
 x.mana=Math.max(0,x.mana);
 if(dt>0){
  if(x.surge>0){st+=.5*dt;aoe+=.35*dt}
  if(x.touchT>0){x.touchS+=st*.25;x.touchT-=dt;if(x.touchT<=0){x.touchT=0;st+=x.touchS;{const sp=x.touchS*.3;x.mobs.slice(1).forEach(m=>m.hp-=sp*.32/(m.k||1))}notes.push('Touch of the Magi detonated');x.touchS=0}}
  x.mana=Math.min(100,x.mana+(x.surge>0?6:1.2)*dt);
  const sEnd=x.surge>0&&x.surge-dt<=0;x.surge=Math.max(0,x.surge-dt);if(sEnd){x.soul=4;notes.push('Arcane Surge ended: Arcane Soul')}else x.soul=Math.max(0,x.soul-dt);
  x.haste=Math.max(0,x.haste-dt);for(const k in x.cd)x.cd[k]-=dt;
 }
 coreStep(f,a,dt,st,aoe,cap,notes,{instant:INSTANT.includes(a)});
}
function genState(){const s={...DEF_ST};
 s.salvo=pick([0,3,8,11,12,15,20,24,25]);s.ch=rnd(0,4);s.cc=ch(.35)?rnd(1,3):0;s.mana=ch(.12)?pick([0,3,6]):pick([30,60,80,100]);
 s.srT=ch(.15)?0:pick([5,10,14,30,60,85]);s.soul=ch(.12)?rnd(1,4):0;s.surge=ch(.2)?rnd(1,15):0;s.cpw=pick([0,0,6,8]);s.targets=ch(.5)?1:(ch(.6)?5:rnd(2,3));s.ttd=pick([5,9,15,30,90]);
 s.hp=ch(.15)?pick([15,25,30]):pick([50,70,90]);s.pb=ch(.25);s.op=s.cc>0&&ch(.25);s.ts=ch(.35);s.orb=ch(.5);s.lust=ch(.1)&&s.surge>0;s.cs=ch(.6);s.moving=ch(.1);s.hit=ch(.25);s.cast=ch(.1);return s}
const CAT={
 safe:{n:'Survival, movement and interrupts',r:['def','cs','moveBar','moveOrb','move'],f:V==='m'?'big':'adds',tip:'Health and the Situation row first. Interrupt with Counterspell (off the GCD). On the move, only instants: Barrage if it\'s worth it, otherwise Orb.'},
 cds:{n:'Arcane Surge and the Touch macro',r:['surge','touch'],f:V==='m'?'mboss':'boss',tip:'Surge on cooldown (standing still). Opener: Surge → Barrage → Touch macro → Missiles. Then the macro again every 45 s, right after each Surge or between Surges, holding it if Surge is under 12 s away so the two stay synced.'},
 procs:{n:'Clearcasting, Prismatic Bolt and Soul',r:['am','soul','pb8','pb','ccBar'],f:V==='m'?'mboss':'boss',tip:'Clearcasting under 12 Salvo: Missiles. Arcane Soul: Barrage. Prismatic Bolt as soon as it procs. Clearcasting at 12+ Salvo: Barrage first.'},
 salvo:{n:'Salvo, charges and filler',r:['cap','aoeBar','orb','ab','abHold'],f:V==='m'?'pack':'cleave',tip:'Barrage at 25 Salvo. On 5+ targets, Barrage at 12+ Salvo when Orb is ready. Orb under 3 charges, unless Touch of the Magi is ready (Touch gives 4 charges itself). Otherwise Arcane Blast (it turns into Prismatic Bolt when that procs).'},
 mana:{n:'Mana',r:['oom'],f:V==='m'?'pack':'boss',tip:'Out of mana: Arcane Barrage costs nothing. The build takes neither Evocation nor Mana Adept; Arcane Surge is the refill.'}
};
const catOf=r=>Object.keys(CAT).find(k=>CAT[k].r.includes(r));
function descState(s){const a=[];
 a.push(`${s.targets} ${s.targets===1?'enemy':'enemies'} (target lives ~${s.ttd} s)`,`${s.ch} charge${s.ch===1?'':'s'}`,`Salvo ${s.salvo}`,`mana ${s.mana}%`);
 if(s.cc)a.push(`Clearcasting ×${s.cc}`);if(s.pb)a.push('Prismatic Bolt proc');if(s.soul)a.push(`Arcane Soul ${s.soul} s`);if(s.surge)a.push(`Surge ${s.surge} s`);if(s.cpw)a.push(`Cumulative Power ${s.cpw}`);
 if(s.hp<50)a.push(`health ${s.hp}%`);if(s.moving)a.push('must move');if(s.hit)a.push('taking damage');if(s.cast)a.push('enemy casting');
 const r=[s.srT===0&&'Arcane Surge',s.ts&&'Touch of the Magi',s.orb&&'Arcane Orb',s.lust&&'Time Warp',s.cs&&'Counterspell'].filter(Boolean);
 a.push(r.length?'ready: '+r.join(', '):'nothing off cooldown');return a.join(' · ');}

const AGL={
 AB:'<circle cx="20" cy="20" r="6.5" fill="#fff"/><circle cx="20" cy="20" r="11" fill="none" stroke="#fff" stroke-width="2" opacity=".75"/><g stroke="#fff" stroke-width="2.4" stroke-linecap="round"><path d="M20 3v4M20 33v4M3 20h4M33 20h4M8 8l3 3M29 29l3 3M32 8l-3 3M11 29l-3 3"/></g>', AM:'<g fill="#fff"><path d="M30 8l4-2-2 4-6 6-2-2z"/><path d="M24 20l4-2-2 4-6 6-2-2z"/><path d="M18 32l4-2-2 4-6 6-2-2z" transform="translate(-6 -6)"/></g><g stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".5"><path d="M24 14L12 26M18 26L8 36M30 8L18 20"/></g>', AE:'<circle cx="20" cy="20" r="4" fill="#fff"/><circle cx="20" cy="20" r="10" fill="none" stroke="#fff" stroke-width="2.4"/><circle cx="20" cy="20" r="16" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="4 3" opacity=".8"/>', SURGE:'<g fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 33l10-8 10 8"/><path d="M10 24l10-8 10 8" opacity=".85"/><path d="M10 15l10-8 10 8" opacity=".7"/></g>', DEF:'<path d="M20 4l13 5v9c0 9-6 15-13 18C13 33 7 27 7 18V9z" fill="#fff" opacity=".95"/><path d="M20 9l8 3v6c0 6-4 10-8 12" fill="none" stroke="#475569" stroke-width="2" opacity=".6"/>', MOVE:'<g fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M14 20h20M26 12l8 8-8 8"/><path d="M5 14h7M3 20h6M5 26h7" opacity=".6"/></g>',
 BAR:'<g fill="#fff"><path d="M6 30l14-6-3 3 17-13-14 6 3-3z"/><path d="M6 21l12-5-2 2 14-10-12 5 2-2z" opacity=".75"/><path d="M8 37l11-4-2 2 12-8-11 4 2-2z" opacity=".55"/></g>',
 ORB:'<circle cx="20" cy="20" r="8" fill="#fff"/><circle cx="20" cy="20" r="13.5" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="5 4"/><path d="M6 10l4 2M34 30l-4-2M33 8l-3 3M7 32l3-3" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>',
 PB:'<path d="M20 5L33 29H7z" fill="#fff" opacity=".95"/><path d="M20 5L26 29" stroke="#f472b6" stroke-width="1.5"/><path d="M27 22l11 4M27 24l11 7M27 26l10 10" stroke-width="2.4" stroke-linecap="round" stroke="#fde68a"/><path d="M27 24l11 7" stroke="#67e8f9" stroke-width="2.4" stroke-linecap="round"/><path d="M2 18l14 6" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>',
 TOUCH:'<path d="M14 34V18a2.5 2.5 0 0 1 5 0v-6a2.5 2.5 0 0 1 5 0v4a2.5 2.5 0 0 1 5 0v4a2.5 2.5 0 0 1 4 1v7c0 5-4 8-9 8h-3c-4 0-7-3-7-6z" fill="#fff"/><circle cx="12" cy="10" r="5.5" fill="none" stroke="#f0abfc" stroke-width="2"/><path d="M12 6.5v7M8.5 10h7" stroke="#f0abfc" stroke-width="1.6"/>',
 TW:'<circle cx="20" cy="21" r="13" fill="none" stroke="#fff" stroke-width="3"/><path d="M20 12v9l6 4" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M14 4h12" stroke="#fde68a" stroke-width="3" stroke-linecap="round"/><path d="M4 14c-2 6 0 12 4 16M36 14c2 6 0 12-4 16" stroke="#fde68a" stroke-width="2" fill="none" opacity=".8"/>',
 CS:'<circle cx="20" cy="20" r="13" fill="none" stroke="#fff" stroke-width="3.2"/><path d="M11 29L29 11" stroke="#fff" stroke-width="3.2" stroke-linecap="round"/><path d="M15 16l5-6 5 6" stroke="#bae6fd" stroke-width="2" fill="none"/>'
};

const shade=(h,p)=>{const n=parseInt(h.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const f=p<0?0:255,t=Math.abs(p);r=Math.round(r+(f-r)*t);g=Math.round(g+(f-g)*t);b=Math.round(b+(f-b)*t);return'#'+((1<<24)|(r<<16)|(g<<8)|b).toString(16).slice(1)};
function spIcon(k){const c=SP[k].c;return`<svg viewBox="0 0 40 40" aria-hidden="true"><defs><radialGradient id="ag-${k}" cx="35%" cy="28%" r="85%"><stop offset="0" stop-color="${shade(c,.35)}"/><stop offset=".55" stop-color="${c}"/><stop offset="1" stop-color="${shade(c,-.55)}"/></radialGradient></defs><rect width="40" height="40" fill="url(#ag-${k})"/>${AGL[k]}</svg>`}
const slot=([k,s])=>`<button class="act slot" id="slot-${k}" data-a="${k}" title="${s.n} (${s.k})" aria-label="${s.n}, key ${s.k}"><span class="aic">${spIcon(k)}<span class="cdo"></span><span class="cdt"></span><span class="pg"></span><span class="bl"></span><kbd>${s.k}</kbd><em class="cost"></em></span><span class="anm">${s.n}</span></button>`;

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
 if(!box.dataset.k){box.innerHTML=`<div class="sao-s sao-lo"></div><div class="sao-s sao-li"></div><div class="sao-c"><div class="sao-lab"></div><div class="sao-t"></div></div><div class="sao-s sao-ri sao-r"></div><div class="sao-s sao-ro sao-r"></div>`;box.dataset.k=1}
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
function aura(on,g,c1,c2,name,tm,n){return auraWith(icon,on,g,c1,c2,name,tm,n)}


const BAR1=['AB','AM','BAR','ORB','TOUCH','SURGE','AE'],BAR2=['CS','TW','DEF','MOVE'];
$('actbar').innerHTML=BAR1.map(k=>slot([k,SP[k]])).join('');$('actbar').style.setProperty('--n',BAR1.length);$('actbar2').innerHTML=BAR2.map(k=>slot([k,SP[k]])).join('');
const GLY={ 
 pb:AGL.PB,
 surge:AGL.SURGE, cpw:'<g fill="#fff"><rect x="8" y="26" width="5" height="8" rx="1"/><rect x="15" y="20" width="5" height="14" rx="1"/><rect x="22" y="14" width="5" height="20" rx="1"/><rect x="29" y="8" width="5" height="26" rx="1"/></g>',
 touch:AGL.TOUCH, salvo:AGL.BAR
};
const DEB=[['touch','#f0abfc','#581c87','Touch of the Magi','touch']];

const RM=matchMedia('(prefers-reduced-motion:reduce)');
let GLOW=store.get(NS+'glow',true)!==false,gcdRaf=0,lastHud=null;
const fmtCd=t=>t>=60?Math.ceil(t/60)+'m':String(Math.ceil(t));
const debHTML=s=>`<span class="debs" id="tgtDeb">${DEB.map(([g,c1,c2,n,k])=>{const v=s[k]||0,fresh=lastHud&&lastHud.fid===s.fid&&!(lastHud[k]>0)&&v>0;return`<span class="db${v?'':' off'}${fresh?' fresh':''}" title="${n}${v?': '+v+' s left':' (not on the target)'}"><span class="ic">${icon(g,c1,c2)}</span><b>${v?v:''}</b></span>`}).join('')}</span>`;
function paintBars(s){
 if(typeof morph==='function')morph(s);
 document.querySelectorAll('.slot').forEach(b=>{const k=b.dataset.a,on=onCd(k,s),cdk=k;b.classList.toggle('oncd',!!on);
  let t=on?(s.cdT[cdk]||0):0,max=CDMAX[k]||1;
  if(typeof chargeOf==='function'){const c=chargeOf(k,s);if(c){b.querySelector('.cost').textContent=c.n;if(c.n===0){b.classList.add('oncd');t=c.t;max=c.max}}}
  b.querySelector('.cdo').style.background=t>0?`conic-gradient(transparent 0 ${(1-t/max)*360}deg,rgba(0,0,0,.68) ${(1-t/max)*360}deg 360deg)`:'';
  b.querySelector('.cdt').textContent=t>0?fmtCd(t):'';
  const why=blockOf(k,s);b.classList.toggle('nores',why==='mana'||why==='ms');b.classList.toggle('nouse',why&&why!=='cd'&&why!=='mana'&&why!=='ms');
  b.classList.toggle('proc',GLOW&&glowOf(k,s));
  b.classList.remove('press','bling','cdready');
  if(!on&&lastHud&&s.fid&&lastHud.fid===s.fid&&onCd(k,lastHud)&&!RM.matches){void b.offsetWidth;b.classList.add('cdready')}});
}
function gcdSweep(){
 cancelAnimationFrame(gcdRaf);if(RM.matches)return;const st=performance.now(),D=1100;
 const els=[...document.querySelectorAll('.slot:not(.oncd)')].filter(b=>!NOGCD.includes(b.dataset.a));
 const f=now=>{const p=Math.min(1,(now-st)/D);els.forEach(b=>{b.querySelector('.cdo').style.background=p<1?`conic-gradient(transparent 0 ${p*360}deg,rgba(0,0,0,.6) ${p*360}deg 360deg)`:''});
  if(p<1)gcdRaf=requestAnimationFrame(f);else els.forEach(b=>{b.classList.remove('bling');void b.offsetWidth;b.classList.add('bling')})};
 gcdRaf=requestAnimationFrame(f);
}
function floatText(txt,cls){$('fct').querySelectorAll('.'+cls).forEach(e=>e.remove());const hb=$('hudTop').getBoundingClientRect(),ab=($('sao')&&$('sao').offsetParent?$('sao'):$('auras')).getBoundingClientRect();const el=document.createElement('div');el.className=cls;el.textContent=txt;if(cls==='ft')el.style.top=(ab.top-hb.top-30)+'px';$('fct').appendChild(el);setTimeout(()=>el.remove(),2100)}
function fxAnswer(a,right,ok){
 const b=a&&document.querySelector(`.slot[data-a="${a}"]`);
 if(b){b.classList.remove('press');void b.offsetWidth;b.classList.add('press')}
 const why=a?blockOf(a,cur):'';
 if(a&&!why&&!NOGCD.includes(a))gcdSweep();
 if(!a)floatText('Too slow','err');else if(why)floatText(ERR[why],'err');else if(ok)floatText(SP[right].n,'ft');else floatText('Not the best choice','err');
 if(a&&!why)spellFx(a);
}
function fxLayer(){const box=$('hudTop').getBoundingClientRect(),o=$('auras').getBoundingClientRect();return{layer:$('fct'),box,ox:o.left+o.width/2-box.left,oy:o.top-box.top}}
function ctrOf(np,box){const r=np.querySelector('.sprw').getBoundingClientRect();return[r.left+r.width/2-box.left,r.top+r.height/2-box.top]}
function burst(np,cls,delay=0,shake=true){setTimeout(()=>{const w=np.querySelector('.sprw');if(!w)return;const e=document.createElement('span');e.className='fxb '+cls;w.appendChild(e);setTimeout(()=>e.remove(),1200);
  if(shake){np.classList.remove('hit');void np.offsetWidth;np.classList.add('hit')}},delay)}
function bolt(cls,np,dur,delay,then){setTimeout(()=>{const L=fxLayer(),[x,y]=ctrOf(np,L.box),p=document.createElement('div');p.className='proj '+cls;L.layer.appendChild(p);
  const an=p.animate([{transform:`translate(${L.ox}px,${L.oy}px) scale(.5)`,opacity:.6},{transform:`translate(${x}px,${y}px) scale(1)`,opacity:1}],{duration:dur,easing:'cubic-bezier(.45,0,.9,.6)'});
  an.onfinish=()=>{p.remove();then&&then()}},delay)}
function nova(cls='nova'){const L=fxLayer(),e=document.createElement('div');e.className=cls;e.style.left=L.ox+'px';e.style.top=(L.oy+30)+'px';L.layer.appendChild(e);setTimeout(()=>e.remove(),900)}
const SPRITE='<svg class="spr" viewBox="0 0 60 62" aria-hidden="true"><defs><radialGradient id="enG" cx="38%" cy="28%" r="80%"><stop offset="0" stop-color="#7a6c8f"/><stop offset=".6" stop-color="#40354f"/><stop offset="1" stop-color="#211a2b"/></radialGradient></defs><ellipse cx="30" cy="58" rx="18" ry="3.6" fill="#000" opacity=".5"/><path d="M15 56c-3-14 1-27 15-29 14 2 18 15 15 29z" fill="url(#enG)" stroke="#0b0812" stroke-width="1.6"/><path d="M15 38c-6 3-8 9-5 15M45 38c6 3 8 9 5 15" fill="none" stroke="#2c2338" stroke-width="5" stroke-linecap="round"/><path d="M15 38c-6 3-8 9-5 15M45 38c6 3 8 9 5 15" fill="none" stroke="#0b0812" stroke-width="1.2" stroke-linecap="round" opacity=".6"/><circle cx="30" cy="22" r="11" fill="url(#enG)" stroke="#0b0812" stroke-width="1.6"/><path d="M22 15l-5-10 9 7zM38 15l5-10-9 7z" fill="#d9ccb0" stroke="#0b0812" stroke-width="1"/><ellipse cx="25.5" cy="22.5" rx="2.6" ry="1.5" fill="#ffd84a"/><ellipse cx="34.5" cy="22.5" rx="2.6" ry="1.5" fill="#ffd84a"/><path d="M24 29q6 3 12 0" fill="none" stroke="#0b0812" stroke-width="1.4" stroke-linecap="round"/><path d="M20 30c3-2 7-3 10-3" fill="none" stroke="#fff" stroke-width="1.2" opacity=".18" stroke-linecap="round"/></svg>';
const DY=[0,14,5,18,2,12,7,16];
function renderPlates(s){
 const mobs=s.mobs||Array.from({length:s.targets},(_,i)=>({id:'r'+i,n:s.targets===1?'Boss':'Enemy',hp:Math.round(40+Math.random()*60),boss:s.targets===1}));
 const prev=(lastHud&&lastHud.fid===s.fid&&lastHud.mobs)||[],prevIds=new Set(prev.map(m=>m.id)),nowIds=new Set(mobs.map(m=>m.id));
 const gone=prev.filter(m=>!nowIds.has(m.id));
 const tid=mobs[0]&&mobs[0].id,plate=(m,i,cls)=>{const T=m.id===tid&&!cls;return`<div data-id="${m.id}" title="${T?'Your target':'Click to target'}" class="np${m.boss?' boss':''}${m.n==='Add'?' add':''}${T?' tgt':''}${cls||''}${T&&s.cast?' casting':''}" style="--dy:${DY[i%8]}px"><span class="nm">${m.n}</span><span class="hb"><i style="width:${m.hp}%"></i></span>${T?debHTML(s)+(s.cast?'<span class="castb"><i></i><b>Casting…</b></span>':''):''}<span class="sprw">${SPRITE}</span></div>`};
 const disp=[...mobs].sort((a,b)=>(typeof a.id==='number'&&typeof b.id==='number')?a.id-b.id:0);
 $('pips').innerHTML=disp.map((m,i)=>plate(m,i,prev.length&&!prevIds.has(m.id)?' enter':'')).join('')+gone.map((m,i)=>plate(m,mobs.length+i,' dying')).join('');
 const L=$('tgtL');L.textContent=`${s.targets} ${s.targets===1?'enemy':'enemies'}`;
 L.classList.remove('chg');if(lastHud&&lastHud.fid===s.fid&&lastHud.targets!==s.targets){void L.offsetWidth;L.classList.add('chg')}
 const tb=$('ttdB');tb.innerHTML=s.targets?`Target lives <b>~${s.ttd} s</b>`:'';tb.className='ttdb'+(s.ttd<6?' t1':s.ttd<12?' t2':'');
 setTimeout(()=>document.querySelectorAll('.np.dying').forEach(e=>e.remove()),800);
}
const SIT={move:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="14" cy="4" r="2"/><path d="M8 21l3-6 3 2v5M6 12l3-4 4 1 3 4 3 1M11 15l-1-4"/></svg>',
 hit:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l2.5 6 6.5.5-5 4 1.8 6.5L12 15l-5.8 4 1.8-6.5-5-4 6.5-.5z"/></svg>',
 cast:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19L17 7"/><path d="M15 3l1 2 2 1-2 1-1 2-1-2-2-1 2-1z"/><path d="M19 12l.7 1.3L21 14l-1.3.7L19 16l-.7-1.3L17 14l1.3-.7z"/></svg>'};
function renderHUD(s){
 if(!s.cdT)s.cdT=cdTimes();
 const same=lastHud&&s.fid&&lastHud.fid===s.fid;
 $('hpI').style.width=s.hp+'%';$('hpT').textContent=`${s.hp}%`;$('hpBar').title=`Health ${s.hp}%`;
 renderPlates(s);renderRes(s,same);
 document.querySelectorAll('#auras .buff:not(.off)').forEach((e,i)=>{e.classList.add('pop');e.querySelector('.ic').style.animationDelay=(i*60)+'ms'});
 if(typeof hudExtra==='function')hudExtra(s,same);
 cancelAnimationFrame(gcdRaf);paintBars(s);
 lastHud={...s};
}
$('glowBtn').textContent='Proc glows: '+(GLOW?'on':'off');$('glowBtn').setAttribute('aria-pressed',GLOW);
$('glowBtn').onclick=()=>{GLOW=!GLOW;store.set(NS+'glow',GLOW);$('glowBtn').textContent='Proc glows: '+(GLOW?'on':'off');$('glowBtn').setAttribute('aria-pressed',GLOW);if(cur)paintBars(cur)};


const CDK={ORB:'orb',TOUCH:'ts',CS:'cs'};
const CDMAP=k=>k==='SURGE'?'srT':null;
function cdTimes(){return{ORB:1+R()*18,TOUCH:2+R()*40,SURGE:2+R()*80,CS:1+R()*20}}
function onCd(k,s){if(k==='SURGE')return s.srT>0;return CDK[k]?!s[CDK[k]]:false}
function blockOf(k,s){
 if(onCd(k,s))return'cd';
 if(s.moving&&['AB','PB','SURGE'].includes(k))return'moving';
 if(k==='AM'&&!s.cc)return'proc';if(k==='PB'&&!s.pb)return'proc';if(k==='TW'&&!s.lust)return'used';
 if(s.mana<3&&['AB','AE','AM'].includes(k)&&k!=='AM')return'mana';
 return'';}
const glowOf=(k,s)=>(k==='AM'&&s.cc>0)||(k==='PB'&&s.pb)||(k==='BAR'&&s.soul>0)||(k==='CS'&&s.cast&&s.cs);
const ERR={cd:'Spell is not ready yet',moving:'Can\'t do that while moving',proc:'You can\'t cast that yet',used:'Time Warp has already been used',mana:'Not enough mana'};
const NOGCD=['TW','CS'];
function spellFx(a){
 if(RM.matches)return;const all=[...document.querySelectorAll('#pips .np:not(.dying)')],tg=all.find(e=>e.classList.contains('tgt'))||all[0],plates=tg?[tg,...all.filter(e=>e!==tg)]:[];if(!plates.length)return;
 const t=plates[0],o=plates.slice(1,6);
 ({AB:()=>bolt('arc',t,420,0,()=>burst(t,'b-arc')),
   AM:()=>{const k=(typeof cur!=='undefined'&&cur&&cur.op)?7:5,tg=plates.slice(0,k);nova('mvolley');
     [0,200,400,600,800].forEach((d,w)=>tg.forEach((p,i)=>[0,40,80].forEach((e,j)=>bolt('misv',p,300,d+e+i*25,()=>{if(j===2)burst(p,'b-arc sm',0,w===4&&i===0)}))))},
   BAR:()=>[t,...o].forEach((p,i)=>[0,90,180].forEach(d=>bolt('bar',p,300,d+i*60,()=>d===180&&burst(p,'b-arc',0,i===0)))),
   ORB:()=>{bolt('orb',t,700,0,()=>{[t,...plates.slice(1)].forEach((p,i)=>burst(p,'b-arc',i*60,false))})},
   PB:()=>bolt('prism',t,380,0,()=>{burst(t,'b-prism');o.forEach((p,i)=>burst(p,'b-prism sm',80+i*60,false))}),
   TOUCH:()=>burst(t,'b-mark',0,false),
   SURGE:()=>{nova();[t,...o].forEach((p,i)=>burst(p,'b-arc',120+i*70))},
   AE:()=>{nova();plates.forEach((p,i)=>burst(p,'b-arc sm',60+i*40,false))},
   CS:()=>burst(t,'b-kick')}[a]||(()=>{}))();
}
function morph(s){const k=s.pb?'PB':'AB',b=$('slot-AB')||$('slot-PB');if(!b||b.dataset.a===k)return;const t=document.createElement('div');t.innerHTML=slot([k,SP[k]]);b.replaceWith(t.firstElementChild)}
function mapAct(a,s){return a==='AB'&&s&&s.pb?'PB':a}
function renderRes(s,same){
 $('mpI').style.width=s.mana+'%';$('mpT').textContent=`${s.mana}%`;$('mpBar').title=`Mana ${s.mana}%`;
 const was=same?lastHud.ch:s.ch;
 $('cpRow').innerHTML=Array.from({length:4},(_,i)=>`<i class="arc${i<s.ch?' on':''}${i<s.ch&&i>=was?' gain':''}${i>=s.ch&&i<was?' spent':''}"></i>`).join('');$('cpRow').title=`${s.ch} Arcane Charge${s.ch===1?'':'s'}`;
 $('cpRow').classList.toggle('full',s.ch===4);
 $('salvo').innerHTML=`<span class="lbl2">Salvo</span><span class="sv"><i style="width:${s.salvo/25*100}%"></i><em style="left:48%"></em></span><b>${s.salvo}</b>`;$('salvo').classList.toggle('cap',s.salvo>=25);$('salvo').title=`Arcane Salvo ${s.salvo} of 25 (mark at 12)`;
 renderSAO([{at:'inner',on:s.cc>0,id:'cc',c1:'#fbcfe8',c2:'#c026d3',label:'Clearcasting',n:s.cc},{at:'outer',on:s.soul>0,id:'soul',c1:'#fdf4ff',c2:'#e879f9',label:`Arcane Soul ${s.soul}s`},{at:'top',on:s.op,id:'op',c1:'#f5d0fe',c2:'#a21caf',label:'Overpowered Missiles'}]);
 $('auras').innerHTML=aura(s.pb,'pb','#fbcfe8','#9d174d','Prismatic Bolt','')+aura(s.surge>0,'surge','#f5d0fe','#86198f','Arcane Surge',s.surge?s.surge+'s':'')+aura(s.salvo>0,'salvo','#bfdbfe','#1e40af','Arcane Salvo',s.salvo+'/25',s.salvo)+aura(s.cpw>0,'cpw','#bae6fd','#075985','Cumulative Power','',s.cpw);
 const sit=(on,ic,c,yes,no)=>`<div class="sit${on?' on':''}" style="--sc:${c}">${SIT[ic]}<span>${on?yes:no}</span></div>`;
 $('chips').innerHTML=sit(s.moving,'move','#2563eb','MUST MOVE','Standing still')+sit(s.hit,'hit','#dc2626','TAKING DAMAGE','Not being hit')+sit(s.cast,'cast','#7c3aed','ENEMY CASTING','No cast to interrupt');
}

let cur=null,answered=false,tShown=0,sess=store.get(NS+'sess',{log:[]}),life=store.get(NS+'life',{best:0,sessions:0,top:0});
if(!Array.isArray(sess.log)||sess.done)sess={log:[]};
{const ff=$('focus');const sv=store.get(NS+'fo',FDEF);if(FOC[sv])ff.value=sv}
if(sess.log.length){FIGHT=store.get(NS+'fight',null);if(!FIGHT||FIGHT.over||!FIGHT.x){sess={log:[]};FIGHT=null}else{FIGHT.adv=1;$('focus').value=FIGHT.focus}}
const sStreak=()=>{let n=0;for(let i=sess.log.length-1;i>=0&&sess.log[i].ok;i--)n++;return n};
let gcdOn=false,tStart=0,tRaf=0,hintMode=false,hintN=0,hintUsed=0;
const GCD_MS=4000;

let histN=0,progCache='';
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
function tutorSteps(o){
 const s={...o},L=[];
 const add=(area,q,a,mk,act)=>L.push({area,q,a,mk,act});
 const chk=(ok,act,area,need,miss,lab)=>{add(area,lab||`${SP[act].n}?`,ok?`Yes: ${need}.`:`Not this one: ${miss.filter(Boolean).join(', ')}.`,ok?'y':'n',ok?act:null);return ok};
 const danger=s.hp<35&&s.hit;
 add(['hpBar','chips'],'Are you in danger?',`Health ${s.hp}%, ${s.hit?'taking damage':'not being hit'}. `+(danger?'Under 35% while being hit: defensive first.':'Not under 35% while being hit, so keep going.'),danger?'y':'n',danger?'DEF':null);if(danger)return L;
 const csOk=s.cast&&s.cs;
 add(['chips','slot-CS'],'Does anything need interrupting?',!s.cast?'No: nothing is casting.':csOk?'Yes: an enemy is casting and Counterspell is ready (off the GCD).':'An enemy is casting, but Counterspell is on cooldown. Carry on.',csOk?'y':s.cast?'n':'i',csOk?'CS':null);if(csOk)return L;
 const mv=s.moving;
 add(['chips'],'Do you have to move?',mv?'Yes: Blast, Prismatic Bolt and Surge need you standing still. Missiles works on the move (Slipstream), and so does anything instant.':'No: you can cast anything.',mv?'y':'n');
 if(chk(s.soul>0,'BAR',['sao'],'Arcane Soul is active: Barrage every time, whatever your Salvo',['no Arcane Soul'],'Arcane Soul up?'))return L;
 if(chk(s.srT===0&&!(s.soul>0)&&!mv,'SURGE',['slot-SURGE'],'it\'s ready: press it on cooldown',[s.srT>0&&`Arcane Surge is ${s.srT} s away`,s.srT===0&&s.soul>0&&'Arcane Soul is active, so spend it first',s.srT===0&&!(s.soul>0)&&mv&&'it has a cast time and you\'re moving'],'Arcane Surge?'))return L;
 {const tw=(s.surge>0)||(!(s.surge>0)&&s.srT>=12);if(chk(s.ts&&tw&&s.ttd>=10,'TOUCH',['slot-TOUCH','auras','ttdB'],s.surge>0?'it\'s ready and Arcane Surge is up: cast it right away, Barrage goes out and Touch lands while it\'s in the air':'it\'s ready and Surge is 12 s or more away (the 45 s Touch between Surges)',[!s.ts&&'Touch of the Magi is on cooldown',s.ts&&!(s.surge>0)&&s.srT<12&&`Arcane Surge is only ${s.srT} s away, so hold it for Surge to keep them synced`,s.ts&&tw&&s.ttd<10&&`the target dies in ~${s.ttd} s, before Touch would detonate`],'Barrage → Touch macro?'))return L}
 if(chk(s.cc>0&&s.salvo<12,'AM',['sao','salvo'],'Clearcasting and under 12 Salvo'+(mv?' (Slipstream: fine on the move)':''),[!s.cc&&'no Clearcasting',s.cc>0&&`Salvo is already ${s.salvo}`],'Arcane Missiles?'))return L;
 if(chk(s.pb&&s.cpw>=8&&!mv,'PB',['auras','slot-PB'],'the proc is up and Cumulative Power is at 8',[!s.pb&&'no Prismatic Bolt proc',s.pb&&s.cpw<8&&`Cumulative Power is ${s.cpw||0}, not 8`,s.pb&&s.cpw>=8&&mv&&'it has a cast time and you\'re moving'],'Prismatic Bolt at 8 Cumulative Power?'))return L;
 if(chk(s.cc>0&&s.salvo>=12,'BAR',['sao','salvo'],'Clearcasting with 12+ Salvo: cash the Salvo in first',[!s.cc&&'no Clearcasting'],'Barrage before Missiles?'))return L;
 if(chk(s.salvo>=25,'BAR',['salvo'],'Salvo is capped at 25',[`Salvo is ${s.salvo}`],'Salvo capped?'))return L;
 if(chk(s.targets>=5&&s.orb&&s.salvo>=12,'BAR',['tgtL','salvo','slot-ORB'],'5+ targets, 12+ Salvo and Orb ready to rebuild',[s.targets<5&&`${s.targets} target${s.targets>1?'s':''}, not 5+`,s.targets>=5&&!s.orb&&'Orb isn\'t ready',s.targets>=5&&s.orb&&s.salvo<12&&`Salvo is only ${s.salvo}`],'AoE Barrage?'))return L;
 if(chk(s.orb&&s.ch<3&&!(s.ts&&s.ttd>=10),'ORB',['slot-ORB','cpRow'],'under 3 charges and Orb is ready',[!s.orb&&'Arcane Orb is on cooldown',s.orb&&s.ch<3&&s.ts&&s.ttd>=10&&'Touch of the Magi is ready and gives 4 charges by itself, so Orb would be wasted',s.orb&&s.ch>=3&&`you have ${s.ch} charges`],'Arcane Orb?'))return L;
 if(mv){
  if(chk(s.salvo>=12||s.ch>=4,'BAR',['salvo','cpRow'],'Blast needs you still, and Barrage is instant and worth it',[`Salvo ${s.salvo} and ${s.ch} charges`],'Barrage on the move?'))return L;
  if(chk(s.orb&&s.ch<4,'ORB',['slot-ORB','cpRow'],'Orb is instant and rebuilds charges',[!s.orb&&'Arcane Orb is on cooldown',s.orb&&s.ch>=4&&'you already have 4 charges'],'Arcane Orb on the move?'))return L;
  chk(true,'MOVE',['chips'],'nothing instant is worth casting, so just move',[],'Otherwise?');return L;
 }
 add(['mpBar'],'Do you have mana?',s.mana<8?`No: ${s.mana}%.`:`Yes: ${s.mana}%.`,s.mana<8?'n':'y');
 if(s.mana<8){chk(true,'BAR',['mpBar'],'you can\'t Blast, and Barrage costs nothing',[],'Arcane Barrage?');return L}
 if(s.pb){chk(true,'PB',['slot-PB','auras'],'Arcane Blast has turned into Prismatic Bolt, so your filler is the Bolt',[],'Otherwise?');return L}
 chk(true,'AB',['cpRow','salvo'],s.salvo>=12?`your filler. ${s.salvo} Salvo doesn\'t make you Barrage on its own: that needs Clearcasting (check 4), 25 Salvo (check 5) or 5+ targets with Orb ready (check 6), so keep building`:'your filler, building a charge and Salvo',[],'Otherwise?');return L;
}


let TDETAIL=store.get('tutDetail',false);
function tutCompact(L){
 if(TDETAIL)return L;const out=[];let grp=null;const strip=t=>t.replace(/^(Yes|No|Not this one): /,'').replace(/\.\s*$/,'');
 const short=t=>{const q=t.q;if(q==='Are you in danger?')return t.mk==='y'?null:'not in danger';if(q==='Does anything need interrupting?')return t.mk==='y'?null:(/^No/.test(t.a)?'nothing to interrupt':'enemy casting, but your interrupt is on cooldown');if(q==='Do you have to move?')return t.mk==='y'?null:'no need to move';if(q==='Do you have mana?')return 'mana '+strip(t.a);return q.replace(/\?$/,'')+': '+strip(t.a)};
 const flush=()=>{if(grp){out.push(grp.kind==='c'?{area:grp.area,q:'Quick checks:',a:grp.items.join(' · ')+'.',mk:'i'}:{area:grp.area,q:'Ruled out:',a:grp.items.join(' · ')+'.',mk:'n'});grp=null}};
 L.forEach(t=>{const info=!t.act&&!/^Not this one/.test(t.a);const sh=info?short(t):null;
  if(t.act||(info&&sh===null)){flush();out.push(t);return}
  const kind=info?'c':'r';let item=sh;if(!info){const lab=t.q.replace(/\?$/,''),core=lab.replace(/ up$/,'');let why=strip(t.a);const i=why.toLowerCase().indexOf(core.toLowerCase());if(i>=0)why=(why.slice(0,i)+why.slice(i+core.length)).replace(/^\s*(is|are)\s+/,'').replace(/\s{2,}/g,' ').trim();item=why?`${lab} (${why})`:lab}
  if(!grp||grp.kind!==kind){flush();grp={kind,items:[],area:[]}}grp.items.push(item);grp.area.push(...t.area)});
 flush();return out}
function tutorShow(all){
 if(all)TI=TS.length;const fin=TI>=TS.length,[right,rule]=decide(cur);
 document.querySelectorAll('.focus').forEach(e=>e.classList.remove('focus'));
 const curStep=TS[Math.min(TI,TS.length)-1];if(curStep&&!fin)curStep.area.forEach(id=>$(id)&&$(id).classList.add('focus'));
 const mk={y:'✓',n:'–',i:'i'};
 $('tutBody').innerHTML=`<h3>Tutor: let's read this state</h3><ol class="tsteps">${TS.slice(0,TI).map((t,i)=>`<li class="${i===TI-1&&!fin?'cur':''}"><span class="mk ${t.mk}">${mk[t.mk]}</span><span><b>${t.q}</b> ${t.a}</span></li>`).join('')}</ol>`+
  (fin?`<div class="tfinal"><b>Cast: <span class="tag" style="background:${SP[right].c};color:${SP[right].t}">${right}</span> ${SP[right].n}</b><p style="margin:6px 0 0">${ruleTx(rule)}</p></div>`:(TI?'':'<p class="lbl">Press Next step to start. Each step outlines the part of the screen it looks at.</p>'))+
  `<div class="row" style="margin-top:10px">${fin?'<button class="btn pri" id="tNext">Next state</button><button class="btn" id="tMap">Open this state on the spell map</button><button class="btn" id="tDet">'+(TDETAIL?'Group the checks':'Show every check')+'</button>':`<button class="btn pri" id="tStep">Next step (${TI+1} of ${TS.length+1})</button><button class="btn" id="tAll">Show all steps</button>`}</div>`;
 if(fin){answered=true;document.querySelectorAll('.act').forEach(b=>b.classList.toggle('good',b.dataset.a===right));$('mini').innerHTML=mapHTML(cur,MX,MY,true);$('mini').hidden=false;$('miniCap').hidden=true;$('miniCard').hidden=false}
 const li=$('tutBody').querySelector('li.cur')||$('tutBody').querySelector('.tfinal');if(li&&TI)li.scrollIntoView({block:'nearest'});
}
function tutorPick(a){
 const[right]=decide(cur);TI=TS.length;tutorShow();fxAnswer(a,right,a===right);
 document.querySelectorAll('.act').forEach(b=>{b.classList.toggle('good',b.dataset.a===right);b.classList.toggle('bad',b.dataset.a===a&&a!==right)});
 $('tutBody').insertAdjacentHTML('afterbegin',`<p style="margin:0 0 6px"><b class="${a===right?'ok':'no'}" style="color:var(--${a===right?'ok':'bad'})">${a===right?'Your guess was right.':'Your guess: '+SP[a].n+'.'}</b> Here's the full walkthrough.</p>`);
}
$('tutBody').addEventListener('click',e=>{if(MODE!=='tutor')return;const id=e.target.id;
 if(id==='tStep'){TI++;tutorShow()}else if(id==='tAll')tutorShow(true);else if(id==='tNext')nextState();else if(id==='tDet'){TDETAIL=!TDETAIL;store.set('tutDetail',TDETAIL);TS=tutCompact(tutorSteps(cur));TI=TS.length;tutorShow()}else if(id==='tMap'){mapSt={...cur};location.hash='map';if(location.hash==='#map')renderMap()}});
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
$('missPop').addEventListener('click',e=>{if(e.target.id==='missOk')closeMiss()});
function startAuto(ms){
 clearTimeout(autoT);$('autoWrap').innerHTML=`<div class="autobar"><i style="animation-duration:${ms}ms"></i></div><p class="lbl autonote">${FIGHT&&FIGHT.over?'Fight over: results coming up.':'Next state in a moment. Hover over Cast history to pause.'}</p>`;
 autoT=setTimeout(()=>{if(MODE==='practice'&&answered&&$('results').hidden)nextState()},ms);syncNext();
}
$('histCard').addEventListener('mouseenter',()=>{if(!autoT||MODE!=='practice'||!answered)return;clearTimeout(autoT);autoT=0;autoPaused=true;syncNext();const n=$('autoWrap').querySelector('.autonote');if(n)n.textContent='Paused while you read. Press Next state or Enter to continue.';const b=$('autoWrap').querySelector('.autobar');if(b)b.classList.add('paused')});
$('autoBtn').textContent='Auto-advance: '+(AUTO?'on':'off');$('autoBtn').setAttribute('aria-pressed',AUTO);
$('autoBtn').onclick=()=>{AUTO=!AUTO;store.set(NS+'auto',AUTO);$('autoBtn').textContent='Auto-advance: '+(AUTO?'on':'off');$('autoBtn').setAttribute('aria-pressed',AUTO);if(!AUTO){clearTimeout(autoT);autoT=0}syncNext()};
function nextState(){
 document.querySelectorAll('.focus').forEach(e=>e.classList.remove('focus'));
 if(MODE==='tutor'){cur=simNext();answered=false;renderHUD(cur);document.querySelectorAll('.act').forEach(b=>b.classList.remove('good','bad'));
  $('mini').hidden=true;$('miniCap').hidden=false;$('miniCard').hidden=true;$('progT').textContent='Tutor mode · not scored';TS=tutCompact(tutorSteps(cur));TI=0;tutorShow();return}
 if(sess.log.length&&FIGHT&&FIGHT.over){showResults();return}
 if(sess.log.length===0&&!(FIGHT&&FIGHT.adv))FIGHT=null;cur=simNext();
 if(FIGHT.over&&sess.log.length){showResults();return}
 progCache=fightProg(FIGHT);answered=false;tShown=performance.now();hintMode=false;hintN=0;hintUsed=0;renderHUD(cur);
 document.querySelectorAll('.act').forEach(b=>b.classList.remove('good','bad'));
 clearTimeout(autoT);$('autoWrap').innerHTML='';missOpen=false;$('missPop').hidden=true;
 if(lastRes){const r=lastRes;$('fb').className='fb prev '+(r.ok?'ok':'no');$('fb').innerHTML=`<p class="lbl" style="margin:0 0 2px">Last state</p><h3>${r.ok?'<span class="ok">Correct.</span>':`<span class="no">${r.a?'Not quite.':'Too slow.'}</span>`} ${SP[r.right].n}${!r.ok&&r.a?` <span class="lbl" style="font:400 14px 'IBM Plex Sans'">(you picked ${SP[r.a].n})</span>`:''}</h3><p>${ruleTx(r.rule)}</p>`}
 else{$('fb').className='fb';$('fb').innerHTML='<h3>Read the state, then pick a spell</h3><p class="lbl">Click a button or press its key. Stuck? Press H or Give me a hint. With auto-advance on, the next state loads by itself after you answer.</p>'}
 if(sess.log.length)showMini(sess.log.length-1);else{$('mini').hidden=true;$('miniCap').hidden=false;$('miniTitle').textContent='Where this state sits'}$('hintBox').hidden=true;$('toMap').textContent='Give me a hint';$('toMap').disabled=false;
 cancelAnimationFrame(tRaf);if(gcdOn){tStart=performance.now();$('timerW').hidden=false;tick()}else $('timerW').hidden=true;
 $('next').textContent='Next state';autoPaused=false;renderStats();syncNext();
}
function tick(){const p=1-(performance.now()-tStart)/GCD_MS;$('timerI').style.width=Math.max(0,p*100)+'%';if(answered)return;if(p<=0){answer(null);return}tRaf=requestAnimationFrame(tick)}
function answer(a){
 if(typeof mapAct==='function')a=mapAct(a,cur);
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
 $('toMap').textContent='Open this state on the spell map';$('toMap').disabled=false;
 if(ok){if(AUTO)startAuto(1000)}else showMiss(a,right,rule);
 syncNext();
 if(hintMode){hintMode=false;mapSt={...cur};renderMap();
  $('why').className='fb '+(ok?'ok':'no');
  $('why').innerHTML=`<h3>${ok?'<span class="ok">Correct.</span>':`<span class="no">${a?'Not quite.':'Too slow.'}</span>`} ${SP[right].n}</h3><p>${ruleTx(rule)}</p>${!ok&&a?`<p class="lbl">You picked ${SP[a].n}.</p>`:''}<p class="lbl">Your state is now revealed and outlined on the map.</p><div class="row"><button class="btn pri" id="backNext">Back to practice: next state</button></div>`;}
}
$('actbar').addEventListener('click',e=>{if(missOpen)return;const b=e.target.closest('.act');if(b)answer(b.dataset.a)});
$('actbar2').addEventListener('click',e=>{if(missOpen)return;const b=e.target.closest('.act');if(b)answer(b.dataset.a)});
$('next').onclick=()=>{if(missOpen){closeMiss();return}nextState()};
$('focus').addEventListener('change',()=>{store.set(NS+'fo',$('focus').value);FIGHT=null;if(MODE==='practice')newSession();else nextState()});
$('reset').onclick=()=>{const b=$('reset');if(b.dataset.c!=='1'){b.dataset.c='1';b.textContent='Click again to confirm';setTimeout(()=>{b.dataset.c='';b.textContent='Restart session'},3000);return}
 b.dataset.c='';b.textContent='Restart session';newSession();$('resetMsg').textContent='New session started.';setTimeout(()=>$('resetMsg').textContent='',2500)};
function newSession(focus){sess={log:[]};FIGHT=null;lastRes=null;clearTimeout(autoT);store.set(NS+'sess',sess);store.set(NS+'fight',null);if(focus){$('focus').value=focus;store.set(NS+'fo',focus)}$('results').hidden=true;$('drill').hidden=false;answered=true;nextState();scrollTo({top:0})}
function showResults(){
 clearTimeout(autoT);autoT=0;
 const L=sess.log,ok=L.filter(x=>x.ok).length,pct=Math.round(ok/L.length*100),hinted=L.filter(x=>x.hints).length,slow=L.filter(x=>!x.pick).length;
 const avg=(L.reduce((a,x)=>a+x.ms,0)/L.length/1000).toFixed(1);
 if(!sess.done){sess.done=1;life.sessions++;life.top=Math.max(life.top,ok);store.set(NS+'life',life);store.set(NS+'sess',sess)}
 const V=pct>=90?['Raid ready','You read almost every state correctly. Turn on the GCD timer or switch fight type to keep it sharp.']:pct>=75?['Solid','The core loop is there. Clean up the categories below and you\'re raid ready.']:pct>=50?['Getting there','You know the basics. The categories in red are costing you the most; drill them next.']:['Keep drilling','Use hints freely next session, and read the tips below before you start.'];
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
  <div class="card"><h3>What to work on</h3>${bad.length?bad.slice(0,3).map(x=>`<div class="work" style="margin-top:10px"><b>${x.c.n}</b> <span class="lbl">· missed ${x.miss.length} of ${x.n}</span><p style="margin:6px 0">${x.c.tip}</p><button class="btn" data-f="${x.c.f}">Drill this (${FOCUSN[x.c.f]})</button></div>`).join(''):'<p>Nothing! Every state was correct. Raise the difficulty: another fight type with the GCD timer on.</p>'}</div>
 </div>
 ${L.some(x=>!x.ok)?`<div class="card" style="margin-top:16px"><h3>Every miss, explained</h3><div class="cats">${L.map((x,i)=>x.ok?'':`<div class="miss"><div class="st">State ${i+1} · ${descState(x.s)}</div><div class="pk">${x.pick?`You picked <b>${SP[x.pick].n}</b>`:'<b>Too slow</b>'} → the answer was <span style="display:inline-block;width:12px;height:12px;border-radius:3px;vertical-align:-1px;background:${SP[x.right].c}"></span> <b>${SP[x.right].n}</b></div><div style="font-size:15px">${ruleTx(x.rule)}</div></div>`).join('')}</div></div>`:''}`;
 $('drill').hidden=true;$('results').hidden=false;
 {const sc=$('results').querySelector('.score');if(sc&&!RM.matches){const tgt=ok,st=performance.now(),D=900,sm=sc.querySelector('small').outerHTML;const f=n=>{const p=Math.min(1,(n-st)/D),v=Math.round(tgt*(1-(1-p)**3));sc.innerHTML=v+sm;if(p<1)requestAnimationFrame(f)};requestAnimationFrame(f)}}cancelAnimationFrame(tRaf);scrollTo({top:0});
}
$('results').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='again')newSession();else if(b.dataset.f)newSession(b.dataset.f)});$('focus').onchange=nextState;
$('gcdBtn').onclick=()=>{gcdOn=!gcdOn;$('gcdBtn').textContent='GCD timer: '+(gcdOn?'4 s':'off');$('gcdBtn').setAttribute('aria-pressed',gcdOn);nextState()};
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
 if(MODE==='tutor'&&onP&&(e.key==='Enter'||e.key===' ')){e.preventDefault();if(TI>=TS.length)nextState();else{TI++;tutorShow()}return}
 if(e.key==='Enter'||e.key===' '){if(answered){e.preventDefault();nextState()}return}
 const k=e.key.toUpperCase();if(k==='H'&&onP&&!answered){e.preventDefault();showHint();return}
 const hit=Object.entries(SP).find(([,s])=>s.k===k);if(hit){e.preventDefault();answer(hit[0])}
});

/* ---------- big map ---------- */
const opts=Object.entries(VARS).map(([k,v])=>`<option value="${k}">${v.l}</option>`).join('');
$('xv').innerHTML=opts;$('yv').innerHTML=opts;$('legend').innerHTML=legendHTML();
function renderMap(){
 if(ax.x===ax.y)ax.y=ax.x===MY?MX:MY;
 $('xv').value=ax.x;$('yv').value=ax.y;
 if(hintMode)mapSt={...cur};
 $('bigmap').innerHTML=mapHTML(mapSt,ax.x,ax.y,false,hintMode);
 $('sliders').innerHTML=Object.entries(VARS).filter(([k])=>k!==ax.x&&k!==ax.y).map(([k,v])=>{const lo=Math.min(...v.v),hi=Math.max(...v.v),stp=k==='energy'||k==='hp'?5:1;
  return`<label>${v.l}: <b id="v-${k}" style="color:var(--ink)">${mapSt[k]}</b><input type="range" id="r-${k}" min="${lo}" max="${hi}" step="${stp}" value="${mapSt[k]}"${hintMode?' disabled':''}></label>`}).join('');
 $('toggles').innerHTML=Object.entries(BOOL).map(([k,l])=>`<button data-b="${k}" aria-pressed="${!!mapSt[k]}"${hintMode?' disabled':''}>${l}</button>`).join('');
 $('randMap').disabled=hintMode;$('lockNote').hidden=!hintMode;
 if(hintMode)renderHints();else{$('cellPeek').hidden=true;if($('why').querySelector('.hintflag')){$('why').className='fb';$('why').innerHTML='<h3>Tap a cell</h3><p class="lbl">The rule that decides it shows here.</p>'}}
 store.set(NS+'map',mapSt);store.set(NS+'ax',ax);
}
function renderHints(){
 const H=hintsFor(cur);
 $('why').className='fb';
 $('why').innerHTML=`<span class="hintflag">Hint mode</span><h3>Work out your practice state</h3><p class="lbl">The striped <b>?</b> cell is your state. The cells around it show what you'd cast if just that one condition were different, so compare them. Pick a spell below (or use the same keys) when you're ready.</p>`+
  (hintN?`<ol class="hints">${H.slice(0,hintN).map(h=>`<li>${h}</li>`).join('')}</ol>`:'')+
  `<div class="row">${hintN<H.length?`<button class="btn" id="moreHint">${hintN?'Another hint':'Give me a hint'} (${hintN}/${H.length})</button>`:'<span class="lbl">That\'s every hint.</span>'}<a href="#practice" class="lbl">Back to the practice page</a></div>`+
  `<div class="hintbar">${Object.entries(SP).map(([k,x])=>`<button class="act" data-a="${k}" style="background:${x.c};color:${x.t}"><kbd>${x.k}</kbd><b>${k}</b>${x.n}</button>`).join('')}</div>`;
}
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

$('pips').addEventListener('click',e=>{const p=e.target.closest('.np:not(.dying)');if(!p||p.classList.contains('tgt')||missOpen)return;if(MODE!=='tutor'&&answered)return;
 if(!pickTarget(p.dataset.id))return;cur=view(FIGHT);renderHUD(cur);
 if(MODE==='tutor'){TS=tutCompact(tutorSteps(cur));TI=0;tutorShow()}});

/* ---------- Arcane (retail) tab content ---------- */
const CLS={
 title:'Arcane Mage Rotation Trainer',
 sub:V==='m'?'World of Warcraft: Midnight · patch 12.1.7 · Wowhead\'s Sunfury Mythic+ build':'World of Warcraft: Midnight · patch 12.1.7 · Wowhead\'s Sunfury raid build',
 tag:`<b>Sunfury</b> · ${V==='m'?'Mythic+':'Raid'} · Prismatic Bolt apex`,
 res:'Mana',winTab:'Arcane Surge Window'
};
const TUT={
 read:[
  ['Health, mana and Arcane Charges','Health (green) sits above mana (blue), centered under your buff bar. Your four Arcane Charges are the pips under the mana bar, and next to them the <b>Salvo</b> meter counts Arcane Salvo from 0 to 25, with a notch at 12, the number most of the rules care about.'],
  ['Proc overlays','Like the game\'s spell alerts, procs light up as art around your bars instead of buff icons. Inner arcs on both sides: <b>Clearcasting</b>, with a rune on the arcs for each stack (up to 3). Outer arcs: <b>Arcane Soul</b> (Sunfury, a few seconds after Arcane Surge ends). The dome on top: <b>Overpowered Missiles</b> (your next Missiles hits 7 targets and maxes Salvo). The label above the bars names what\'s lit.'],
  ['Your buffs','Above your health bar: <b>Prismatic Bolt</b> (your Apex proc: Arcane Blast turns into it), <b>Arcane Surge</b> with its timer, <b>Arcane Salvo</b> (stacks to 25) and <b>Cumulative Power</b> from the 4-piece. Faded means you don\'t have it.'],
  ['Your target','Each enemy gets a nameplate across the top; your target has a gold arrow and shows <b>Touch of the Magi</b> while it\'s storing damage. The badge on the right estimates how long the target will live, which matters for Touch.'],
  ['Cooldowns and procs','Shown on the action bar like the in-game Cooldown Manager: a sweep and countdown on cooldowns, a gold flash when one comes back, and a glow on Missiles (Clearcasting), Prismatic Bolt and Barrage (Arcane Soul).'],
  ['Situation','Must move, Taking damage and Enemy casting. When you must move, Arcane Blast, Prismatic Bolt and Arcane Surge fail; Missiles still works on the move thanks to Slipstream, and everything else is instant.']
 ],
 order:'The trainer\'s answers follow the Sunfury priority list (check it from the top after every cast), with survival, interrupts and your Surge / Touch macro cooldowns checked first.'
};
const LAD=[
 ['#94a3b8','Health under 35% and taking damage?',['DEF'],'defensive first'],
 ['#0284c7','Enemy casting and Counterspell ready?',['CS'],'interrupt (off the GCD)'],
 ['#c026d3','Cooldowns',['SURGE','TOUCH'],'Surge on cooldown · Barrage → Touch macro at right after Surge, or every 45 s between Surges · hold Touch if Surge is under 12 s away'],
 ['#7c3aed','1–3',['AM','BAR','PB'],'Missiles: Clearcasting under 12 Salvo · Barrage: Arcane Soul · Prismatic Bolt: 8 Cumulative Power'],
 ['#2563eb','4–6',['BAR'],'Barrage: Clearcasting at 12+ Salvo · 25 Salvo · 5+ targets with Orb ready and 12+ Salvo'],
 ['#0891b2','7–9',['ORB','AB','BAR'],'Orb under 3 charges (not right before Touch) · Arcane Blast (Prismatic Bolt when it\'s procced) · Barrage if out of mana'],
 ['#2563eb','Must move?',['AM','BAR','ORB'],'same list, but Blast, Prismatic Bolt and Surge wait: Barrage at 12+ Salvo or 4 charges, else Orb']
];
const ROT={intro:'Opener: <b>Arcane Surge</b> → your <b>Barrage → Touch of the Magi macro</b> → <b>Arcane Missiles</b> on the Clearcasting that Surge and Touch give. In the top Warcraft Logs runs, Touch lands about 2 s after Surge. Then the macro again every 45 s, so every 90 s you cast Surge then Touch, and halfway between them Touch alone. Keep the two synced. In between, run down the priority list after every cast and press the highest line that applies.',
 lists:[['Always check first',[['DEF','Survive','Under 35% health and taking damage.'],['CS','Counterspell','An enemy is casting and it\'s ready.']]],
  ['Cooldowns',[['SURGE','Arcane Surge','On cooldown, standing still.'],['TOUCH','Barrage → Touch macro','Touch lands while Barrage is in the air. Right after Surge goes up, or at the 45 s mark between Surges. Hold it if Surge is under 12 s away.']]],
  ['Priority list (from the top, after every cast)',[['AM','Arcane Missiles','Clearcasting and under 12 Salvo.'],['BAR','Arcane Barrage','Arcane Soul is active (always, whatever your Salvo).'],['PB','Prismatic Bolt','Cumulative Power is at 8.'],['BAR','Arcane Barrage','Clearcasting and 12+ Salvo.'],['BAR','Arcane Barrage','25 Salvo.'],['BAR','Arcane Barrage','Orb ready, 12+ Salvo and 5+ targets.'],['ORB','Arcane Orb','Under 3 charges (not right before the Touch macro).'],['AB','Arcane Blast','Your filler; it becomes Prismatic Bolt while that\'s procced.'],['BAR','Arcane Barrage','Out of mana.']]],
  ['On the move',[['AM','Arcane Missiles','Still fine thanks to Slipstream.'],['BAR','Arcane Barrage','Instead of Blast or Prismatic Bolt, with 12+ Salvo or 4 charges.'],['ORB','Arcane Orb','Under 4 charges and Orb is ready.']]],
  ['Situational',[['TW','Time Warp','On the side bar: only when your group calls for it.']]]],
 note:'Time Warp sits on the side bar with Counterspell and your defensives, since it\'s only used when the group calls for it.'};
const WINS={
 std:{n:'Arcane Surge opener',WL:22,segs:[[0,2,'Casting Surge','#475569'],[2,17,'Arcane Surge (15 s)','#a21caf'],[17,21,'Arcane Soul (4 s)','#c2410c'],[21,22,'','#334155']],
  L:[['SURGE',0,2,'1. Arcane Surge: spends your mana into a big hit, then 15 s of +35% spell damage and +425% mana regen. It always gives Clearcasting, and Sunfury\'s Arcane Phoenix joins you.'],
  ['TOUCH',2,3,'2. Barrage → Touch macro right away: Barrage goes out and Touch of the Magi lands while it\'s in the air. 4 charges, another Clearcasting, and Touch stores 20% of your damage for 12 s. Top logs land it about 2 s after Surge.'],
  ['AM',3,5,'3. Arcane Missiles on the Clearcasting. Each wave adds a Salvo stack (roughly 10–13 per cast), can give a charge (High Voltage) and builds Cumulative Power.'],
  ['AM',5,7,'Missiles again: you had 2 Clearcastings stacked.'],
  ['PB',7,8,'Prismatic Bolt procced and Cumulative Power is at 8: your Blast button is now Prismatic Bolt. 4 charges, 4 Salvo and Clearcasting.'],
  ['AM',8,10,'Missiles on that Clearcasting.'],
  ['BAR',10,11,'A Clearcasting procs with 12+ Salvo: Barrage first. 2% Prismatic Bolt chance per stack spent.'],
  ['AM',11,13,'Then the Missiles.'],
  ['AB',13,15,'Arcane Blast. Touch of the Magi detonates.'],
  ['AM',15,17,'Missiles on a fresh Clearcasting.'],
  ['BAR',17,18,'The Phoenix leaves: Arcane Soul (Memory of Al\'ar). Barrage keeps your Salvo, adds 5, and gives Clearcasting and 4 charges.'],['BAR',18,19,'Arcane Soul: Barrage.'],['BAR',19,20,'Arcane Soul: Barrage.'],['BAR',20,21,'Arcane Soul: Barrage. Salvo is now at the cap.'],
  ['BAR',21,22,'Soul is over: Clearcasting with 25 Salvo, so Barrage to cash it all in.']]},
 touch:{n:'Touch between Surges',WL:15,segs:[[0,1,'','#334155'],[1,13,'Touch of the Magi storing (12 s)','#7e22ce'],[13,15,'','#334155']],
  L:[['AB',0,1,'Arcane Blast while Touch comes off cooldown (no Orb: the macro gives 4 charges).'],['TOUCH',1,2,'45 s after the opener Touch: the Barrage → Touch macro again. Surge is about 45 s away, so they stay synced. 4 charges and Clearcasting.'],['AM',2,4,'Missiles on Touch\'s Clearcasting: Salvo is under 12.'],['AB',4,6,'Arcane Blast.'],['AB',6,8,'Arcane Blast. A Clearcasting procs.'],
  ['BAR',8,9,'Clearcasting with 12+ Salvo: Barrage first.'],['AM',9,11,'Then the Missiles.'],['AB',11,13,'Arcane Blast.'],['TOUCH',13,13,'Touch detonates: the stored damage lands. Next: Surge and Touch together again 45 s later.'],['AB',13,15,'Arcane Blast.']]}
};
function salvoStep(v,a,n){if(a==='AB')return Math.min(25,v+2);if(a==='AM')return Math.min(25,v+11);if(a==='ORB')return Math.min(25,v+1);if(a==='PB')return Math.min(25,v+4);if(a==='BAR')return /Soul:|Arcane Soul \(/.test(n)?Math.min(25,v+5):0;return v}
function resPath(L){let v=0;const pre=[];L.forEach(([a,t0,t1,n],i)=>{pre[i]=v;if(t0===t1)return;v=salvoStep(v,a,n)});return pre}
const RESN='Salvo before';
const TAL={code:V==='m'?'C4DAAAAAAAAAAAAAAAAAAAAAAMzwYZmZmFMzQzMGAAAGAwMz0sssMDAEbAAsBzMDbWmxMLzYMzMzMswMzMzMAADAAwAMzAMAYYmZA':'C4DAAAAAAAAAAAAAAAAAAAAAAYGGLzMzswMDamZGAAAGAwMz0sssMDAEbAAAmZG2sMjZWmxYmZmZYhZMzMDAwAAAMAzMgZAwwMzA',
 hero:{n:'Sunfury (hero talents)',why:'Wowhead marks Sunfury as the best hero tree for raid and Mythic+ in Season 2, and its rotation guide says Sunfury is recommended for everything. Node text below is from GuildOrder\'s talent database (patch 12.1.5).',
  core:[['Spellfire Spheres','6% chance per damaging spell to conjure a Sphere: +1% spell damage each, up to 3.'],['Invocation: Arcane Phoenix','Arcane Surge summons a Phoenix that casts random Arcane and Fire spells for the Surge\'s duration.'],['Codex of the Sunstriders','Summoning the Phoenix consumes your Spheres; each adds 1% spell damage during Surge and an exceptional Phoenix spell.'],['Memory of Al\'ar (Arcane Soul)','When the Phoenix leaves you get 4 s of Arcane Soul: Barrage grants Clearcasting and 4 charges, adds 5 Salvo and doesn\'t consume Salvo.'],['Burden of Power','Arcane Blast +30% damage (Pulse +20%).'],['Glorious Incandescence','Barrage summons a Meteorite per 5 Salvo stacks spent; it lands 3 s later.'],['Spellfire Salvo','Max Salvo +5 (to 25), Meteorite damage +15%.'],['Mana Cascade, Ashes of Inspiration','Blast, Barrage and Prismatic Bolt (and Phoenix casts) give stacking 0.5% Haste for 6 s.'],['Pyrocosm','Each Missiles wave has a 10% chance to summon a Meteorite; a landing Meteorite has a 5% chance to give Clearcasting.'],['Rondurmancy','+6% chance to make Spellfire Spheres, and each Sphere gives an extra 1% spell damage.'],['Pyrocosm, Rondurmancy','Missiles waves can drop Meteorites; more and stronger Spheres.']],
  choices:[['Merely a Setback','Time Twist','Prismatic Barrier\'s bonuses stay at 100% for 8 s after it breaks (vs Alter Time 10 s shorter). Wowhead calls it a defensive powerhouse.'],['Lessons in Debilitation','Explosive Potential','The Phoenix Spellsteals when it arrives and leaves (vs a Blink knockback after Surge). Swapped dungeon by dungeon.'],['Savor the Moment','Sunfury Execution','Surge lasts 0.8 s longer per Sphere, up to 2.4 s (vs Barrage +5% on Touch targets).']]},
 spec:[['Arcane Salvo','Each Missiles wave stacks +3% Arcane Barrage damage, up to 20 stacks (25 with Spellfire Salvo).'],['Expanded Mind','Blast gives 2 Salvo, Orb 1, Prismatic Bolt 4.'],['Prismatic Bolt (Apex, 4/4)','Barrage: 1% per Salvo stack spent, 2% at rank 4 to turn your next Blast into Prismatic Bolt, which hits the target and nearby enemies, gives 4 charges and (ranks 2–3) always Clearcasting. Barrage +15%.'],
  ['Arcane Missiles, Concentrated Power, Amplification','5 waves, channelled 20% faster, plus 2 extra missiles: every Missiles is a big Salvo gain.'],['Clearcasting, Improved Clearcasting, Eureka','The tooltip gives damaging Arcane spells an 8% chance to give Clearcasting, but top Warcraft Logs runs gain about 18 Clearcastings a minute (up 67% of the time), so practice uses a 25% chance per cast to match that (Illuminated Thoughts would add 3%, but the build skips it). Clearcasting stacks 3 times; spells that spend it deal 20% more. Arcane Surge, the Touch macro (Aegwynn\'s Technique), Prismatic Bolt and Arcane Soul Barrages also give it, and Pyrocosm Meteorites have a 5% chance.'],['Focusing Crystal','Each Missiles wave has a 50% chance to add another Salvo stack.'],['Overpowered Missiles','Every Clearcasting you gain has a 25% chance to make your next Missiles deal double damage, hit 3 extra targets and max out your Salvo.'],
  ['Arcane Surge','2.5 s cast. Spends all mana for damage to the target and nearby enemies, then +35% spell damage and +425% mana regen for 15 s. Grants Clearcasting.'],['Touch of the Magi, Aegwynn\'s Technique','Stores 20% of your damage on the target for 12 s, then explodes; 4 charges. Aegwynn\'s Technique (choice vs Arcane Echo) makes it grant Clearcasting.'],
  ['Arcing Cleave, Resonance','Barrage hits one extra target per charge at 40%; Resonance adds 8% per extra target hit.'],['Aether Attunement (2/2)','Arcane Missiles hits 2 extra targets at 50%.'],['Consortium\'s Bauble, Arcane Tempo, Enlightened','Blast costs 5% less mana and hits 8% harder; 2% haste; Arcane damage up to 6% higher at full mana, mana regen up to 20% faster when low.'],['Refractive Images','Defensive: 10% of incoming damage is spread over 8 s (30% for 15 s after Mirror Image).'],['Intuition, Orb Barrage','Intuition: Barrage hits harder at max Salvo. Orb Barrage: Barrage has a 4% chance per Salvo stack spent to launch a free Arcane Orb.'],['Prodigious Savant, Arcane Singularity','Charges add more to Blast and Barrage; Salvo\'s bonus per stack is higher.'],
  ['Arcane Orb, Charged Orb','Instant; 1 charge on cast and 1 per enemy hit, +1 with Charged Orb, so 3 on a single target and 4 on two or more.'],['High Voltage (over Charged Missiles)','Each Missiles wave has a 50% chance to give an Arcane Charge, and Missiles deals 20% more. With 8 waves a Missiles cast usually fills your charges. All of the top 50 Arcane Mages take it.'],['Slipstream (over Presence of Mind)','Wowhead\'s builds take Slipstream: Arcane Missiles can be channelled while moving.'],['Skipped: Evocation / Mana Adept','The M+ tree leaves this choice node empty, so there\'s no Evocation button and no Barrage mana refund.']],
 diff:V==='m'?'This is the M+ tree as Wowhead lays it out. All 14 Sunfury nodes are taken. In the spec tree it skips Arcane Pulse, Reverberate, Mana Bomb, Arcane Familiar, Energized Familiar, Impetus, Illuminated Thoughts, Overflowing Insight, Orb Mastery and the Evocation / Mana Adept choice. In the class tree it takes the dungeon utility: Spellsteal, Remove Curse, Supernova, Greater Invisibility and Mirror Image (top players often swap Spellsteal and Remove Curse out; see below), plus Master of Escape, Tome of Rhonin and Tome of Antonidas, and the Ice Cold and Barrier Diffusion defensives. Use the import code above for the exact tree.':'Wowhead calls the raid build the most standard Arcane build. For cleave or AoE fights, Wowhead swaps Stimulus, Arcane Familiar and Empowered Familiar for Resonance and both points of Ether Harmonization.',
 top:'<p>From Murlok.io\'s snapshot of the top 50 Arcane Mages in Season 2 Mythic+ (ratings about 4,130 to 4,340), every one of them plays Sunfury.</p><ul><li><b>Taken by all 50:</b> Slipstream, High Voltage, Aegwynn\'s Technique, Orb Barrage and Merely a Setback. None take Evocation, Illuminated Thoughts, Impetus, Orb Mastery, Arcane Pulse, Reverberate, Arcane Familiar or Overflowing Insight.</li><li><b>Hero choices:</b> Savor the Moment 49, Lessons in Debilitation 44.</li><li><b>Class utility varies:</b> Time Walk 49, Supernova 39, Mass Invisibility 29, Spellsteal 18, Remove Curse 17. Mana Bomb 4.</li><li><b>Gear:</b> 4-piece tier, Jan\'thrazet, the Soul Fang (49), Aqirbane Reliquary (50), trinkets Twisted Horror\'s Tendril (45) and Freightrunner\'s Flask (20). Dwarf is the race for 41 of 50.</li></ul>',
 link:'https://www.wowhead.com/fr/guide/classes/mage/arcane/talent-builds-pve-dps'
};
const SPELLS=[
 ['Arcane Blast','rot','Filler. +1 charge and +2 Salvo.'],['Arcane Missiles','rot','Spend Clearcasting under 12 Salvo. Hits up to 5 targets at once (7 with an Overpowered Missiles proc, which also maxes your Salvo). 5 waves (more with Amplification and the 2-piece), each adding a Salvo stack and, with the 4-piece, Cumulative Power.'],
 ['Arcane Barrage','rot','Instant. Spends charges and Salvo; each Salvo stack spent is a 2% chance (Apex 4/4) at Prismatic Bolt. During Arcane Soul it keeps your Salvo and adds 5.'],['Arcane Orb','rot','Instant charge builder under 3 charges.'],
 ['Prismatic Bolt','rot','Apex proc: Arcane Blast turns into Prismatic Bolt (same button). Cast it right away. Hits the target and nearby enemies, gives 4 charges and Clearcasting.'],['Touch of the Magi (Barrage → Touch macro)','cd','45 s cooldown, 4 charges, always gives Clearcasting, stores damage for about 12 s. Most players macro it after Arcane Barrage so it lands while Barrage is in the air; the trainer\'s button is that macro.'],
 ['Arcane Surge','cd','Burst cooldown: +35% spell damage and 425% mana regen for 15 s. Always gives Clearcasting. Sunfury: Arcane Phoenix, then Arcane Soul.'],['Time Warp','util','Group haste. Situational: on the side bar, used when your group calls for it.'],
 ['Counterspell','util','Interrupt, off the global cooldown.'],['Prismatic Barrier','surv','Your barrier. Its cast time is now 0.5 s (Wowhead).'],['Ice Block, Mirror Image, Alter Time','surv','Defensives.'],
 ['Blink / Shimmer','util','Movement.'],['Spellsteal, Remove Curse','util','Dispels; Remove Curse is an M+ pick.'],['Arcane Explosion','util','Not in the priority: Icy Veins says to Arcane Blast instead, even in AoE.']
];
const ST=[
 {k:'int',n:'Intellect',c:'#7c3aed',w:1,what:'Your main stat.',why:'Always first.'},
 {k:'haste',n:'Haste',c:'#0891b2',w:.62,what:'Faster casts and GCD.',why:'Wowhead calls Haste the safest option for gearing; Icy Veins and Archon put it first among secondaries.'},
 {k:'crit',n:'Critical Strike',c:'#e0a800',w:.57,what:'Chance for extra damage.',why:'Second among secondaries for Icy Veins.'},
 {k:'mastery',n:'Mastery',c:'#16a34a',w:.53,what:'Arcane\'s mastery effect.',why:'Close to Crit.'},
 {k:'vers',n:'Versatility',c:'#64748b',w:.5,what:'Damage and damage reduction.',why:'Last for damage, but Wowhead\'s cheat sheet lists it second; secondaries are close, so sim your character.'}
];
const STNOTE='Wowhead\'s Arcane cheat sheet lists Intellect, Haste, Versatility, Crit, Mastery; Icy Veins lists Intellect > Haste > Crit > Mastery > Versatility and says item level matters more than secondaries. The trainer\'s weights follow Icy Veins and are estimates.';
const BP=null;
const CONS=[
 ['Consumables',[['Flask of the Blood Knights','Flask','core','Wowhead\'s flask pick.'],['Light\'s Potential','Combat potion','core','Wowhead: Arcane Mages will always use it. Pop it with Arcane Surge.'],['Concentrated Silvermoon Health Potion','Health potion','sit','Wowhead\'s best healing potion.'],['Thalassian Phoenix Oil','Weapon oil','core','Wowhead: always use it.'],['Void-Touched Augment Rune','Augment rune','prog','The expansion\'s augment rune.'],['Silvermoon Parade','Feast','core','Max-level main stat food.']]],
 ['Enchants and gems',[['Rite of the Hash\'ey','Weapon','core','Called the best weapon enchant.'],['Empowered Rune of Avoidance','Head','core',''],['Silvermoon\'s Mending','Shoulders','core',''],['Mark of the Worldsoul','Chest','core',''],['Arcanoweave Spellthread','Legs','core',''],['Shaladrassil\'s Roots','Boots','core',''],['Eyes of the Eagle','Rings','core',''],['Powerful Eversong Diamond','Diamond socket','core','The main-stat-only Eversong Diamond is just as good.'],['Flawless Quick Amethyst','Other sockets','core','At least one of each other gem type, then Quick Amethyst in the rest.']]]
];
const SRC=[
 ['Top players',[
  ['Murlok.io: Mythic+ top 50','https://murlok.io/mage/arcane/m+','Top 50 Arcane Mages in Season 2 Mythic+: talents, gear, stats']]],
 ['Wowhead (builds and rotation)',[
  ['Wowhead: Arcane Mage talent builds','https://www.wowhead.com/fr/guide/classes/mage/arcane/talent-builds-pve-dps','Sunfury Raid (Best) and Mythic+ (Best) builds and how they differ'],
  ['Wowhead: Arcane Mage rotation','https://www.wowhead.com/ptr/guide/classes/mage/arcane/rotation-cooldowns-pve-dps','The Sunfury priority list, opener, Surge and Touch details'],
  ['Wowhead: Arcane Mage Mythic+ guide','https://www.wowhead.com/ptr/guide/classes/mage/arcane/mythic-plus-dungeon-tips','Per-dungeon builds and strengths'],
  ['Wowhead: Arcane enchants and consumables','https://www.wowhead.com/ptr/guide/classes/mage/arcane/enchants-gems-pve-dps','Flask, potion, oil, enchants and gems'],
  ['Wowhead: Season 2 tier set overview','https://www.wowhead.com/guide/midnight/season-2-tier-set-bonus-appearance-overview','The Missiles 2-piece and Cumulative Power 4-piece'],
  ['Wowhead: Prismatic Bolt and tier set review','https://www.wowhead.com/news/new-prismatic-bolt-ability-and-improved-defensives-arcane-mage-class-changes-and-382132','Prismatic Bolt\'s proc chance per Salvo stack']]],
 ['Second opinions',[
  ['Icy Veins: Arcane Mage builds','https://www.icy-veins.com/wow/arcane-mage-pve-dps-spec-builds-talents','Raid vs Mythic+ utility differences'],
  ['Icy Veins: Arcane Mage easy mode','https://www.icy-veins.com/wow/arcane-mage-pve-dps-easy-mode','Salvo, Clearcasting and the basic priority; stat priority'],
  ['GuildOrder: Arcane Mage talents, rank by rank','https://guildorder.com/games/wow/talents/mage-arcane','Every Arcane, Sunfury and class node with tooltip numbers (patch 12.1.5)'],
  ['Method: Arcane Mage talents','https://www.method.gg/guides/arcane-mage/talents','Prismatic Bolt ranks explained'],
  ['Wowhead: Apex talents overview','https://www.wowhead.com/guide/midnight/apex-talents-overview','Prismatic Bolt rank by rank'],
  ['Archon: Arcane Mage Mythic+ builds','https://www.archon.gg/wow/builds/arcane/mage/mythic-plus/talents/high-keys/altar-of-fangs/this-week','Hero talent usage in high keys']]]
];
const THEORY=[
 ['th-model','The core idea: Salvo in, Barrage out',`<p>Midnight\'s Arcane is built around <b>Arcane Salvo</b>: Blast and Missiles build it (up to 25), and Arcane Barrage spends it. Every stack Barrage spends is a 1% chance (more at higher Apex ranks) at <b>Prismatic Bolt</b>, which hits the target and nearby enemies and gives back 4 charges and Clearcasting. So the loop is: build Salvo, spend it at the right moment, and cast Prismatic Bolt whenever it procs.</p><p>Wowhead notes the spec is highly dependent on that random Prismatic Bolt proc to do competent damage, which is why most rules are about when to spend Salvo.</p>`],
 ['th-12','Why 12 Salvo is the magic number',`<p>Each Missiles wave is a Salvo stack, and with Amplification, the 2-piece and Focusing Crystal one Missiles adds roughly 10–13. So under 12 Salvo, Missiles has room; at 12 or more, the next Missiles would overflow the 25 cap, which is why Wowhead\'s list spends the Salvo with Barrage first and casts the Missiles afterwards. At 25, Barrage right away: anything you build is wasted.</p>`],
 ['th-cds','Arcane Surge and Touch of the Magi',`<p>Surge is your burst and your mana: press it on cooldown (Icy Veins: slightly early beats late). Touch of the Magi has a 45 s cooldown and stores 20% of your damage for 12 s, with most of it landing when it ends, so put it on the toughest target. Pair it with Surge, and use it once alone between Surges. Wowhead says not to sit on Touch, especially when it isn\'t paired with Surge. Both Surge and Touch always give you a Clearcasting proc, so an Arcane Missiles follows each of them.</p><p><span class="test">Test in game</span> The trainer holds a lone Touch when Surge is under 12 s away so the two line up; that threshold is mine.</p>`],
 ['th-sun','Sunfury',`<p>Casting Surge consumes your Spellfire Spheres into the Surge buff and spawns the Arcane Phoenix. When the Phoenix leaves you get 4 s of Arcane Soul (Memory of Al\'ar): every GCD is Arcane Barrage, and each one keeps your Salvo, adds 5 stacks and gives Clearcasting and 4 charges. You come out of Soul with a full Salvo and Clearcasting, ready for a big Barrage. Wowhead\'s one warning: don\'t Barrage on the GCD right before Arcane Soul starts.</p>`],
 ['th-tier','The tier set',`<p><b>The trainer always assumes you have the full 4-piece bonus (so the 2-piece too).</b> The 2-piece makes Missiles fire one more missile, and each wave deals 5% more damage; the 4-piece makes each wave add Cumulative Power to your next Blast or Prismatic Bolt (Wowhead lists 3% per wave up to 24%). Wowhead\'s rotation says to get to 8 Cumulative Power before Prismatic Bolt when you can, which is why Missiles sits above Prismatic Bolt in the list.</p>`],
 ['th-mana','Mana',`<p>Wowhead says mana isn\'t really relevant this season. The build takes neither Evocation nor Mana Adept (that choice node is left empty), so Arcane Surge (+425% mana regen) is your refill, and Enlightened speeds up regen as your mana drops. If you ever run dry, Barrage costs nothing.</p><p>The build takes Slipstream instead of Presence of Mind, so Arcane Missiles can be channelled on the move: when you have to move, the priority stays the same except that Blast, Prismatic Bolt and Surge wait.</p>`],
 ['th-mplus','Mythic+ and AoE',`<p>Arcane Blast stays your filler even in AoE (Icy Veins). On 5+ targets, Barrage at 12+ Salvo when Arcane Orb is ready to rebuild charges. Face Orb toward the pack, and use Touch of the Magi on the priority target; Arcane\'s strength in keys is killing priority targets very quickly while still doing good AoE.</p>`]
];
const CHART={title:'Arcane Salvo through the Arcane Surge opener',max:25,ticks:[0,5,12,20,25],path:L=>{let v=0;const P=[[0,0]];L.forEach(([a,t0,t1,n])=>{if(t0===t1)return;P.push([t0,v]);v=salvoStep(v,a,n);P.push([t1,v])});return P},cap:'Salvo jumps with each Missiles, creeps up with Blast and drops to 0 with each Barrage, except during Arcane Soul, when Barrage adds 5 instead. Dashed line: the 12-stack mark the rules care about. Shaded: Arcane Surge.',band:[2,17],line:12};

/* ---------- retail tabs: header, tutorial, rotation, window, build, spellbook, stats, theory, consumables, sources ---------- */
$('clsTitle').textContent=CLS.title;$('clsSub').textContent=CLS.sub;$('clsTag').innerHTML=CLS.tag;$('winTabA').textContent=CLS.winTab;
const tag=k=>`<span class="tag" style="background:${SP[k].c};color:${SP[k].t}">${k}</span>`;
$('tutRead').innerHTML=TUT.read.map(([h,p])=>`<div class="card"><h4>${h}</h4><p>${p}</p></div>`).join('');
$('tutOrder').textContent=TUT.order;
$('tutFights').innerHTML=`Each session is one continuous fight that lasts until every enemy is dead; every state follows from the last as if you pressed the right spell. Choose from: ${Object.values(FOC).map(n=>`<b>${n}</b>`).join(', ')}. Every session starts at full health${CLS.res==='Mana'?' and full mana':' (Maelstrom starts empty, as on a real pull)'} with every cooldown ready${CLS.res==='Mana'?', Time Warp included':''}, so each one opens with the opener. Packs and adds die quickly, so watch the "target lives" badge.`;
$('ladder').innerHTML=LAD.map(([c,q,ks,a])=>`<div class="rung" style="--rc:${c}"><b>${q}</b><div class="sp">${ks.map(tag).join(' ')} ${a}</div></div>`).join('');
$('keys').innerHTML=Object.entries(SP).map(([k,x])=>`<span><kbd>${x.k}</kbd>${x.n}</span>`).join('')+'<span><kbd>H</kbd>Hint (before answering)</span><span><kbd>Enter</kbd>Continue / OK</span>';
$('rotIntro').innerHTML=ROT.intro;$('rotNote').textContent=ROT.note;
$('rotGrid').innerHTML=ROT.lists.map(([h,rows],i)=>`<div class="card${i===ROT.lists.length-1?' rotmain':''}"><h3>${h}</h3><ol class="prio">${rows.map(([k,t,n])=>`<li>${tag(k)}<b>${t}</b>${n?`<small>${n}</small>`:''}</li>`).join('')}</ol></div>`).join('');
if(CLS.res==='Mana'){$('mpBar').classList.add('mp')}else{$('mpBar').classList.add('ms');$('cpRow').hidden=true;$('salvo').hidden=true}

/* window */
let wsel=Object.keys(WINS)[0];
$('winH').textContent=CLS.winTab;$('winP').innerHTML=CLS.res==='Mana'?'Wowhead\'s Sunfury opener, then Touch of the Magi on its own between Surges. Press Play to watch it, or read the table.':'Method\'s single-target and AoE openers into Ascendance. Press Play to watch them, or read the table.';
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
 const W=WINS[wsel],L=W.L,WL=W.WL,blocks=[...$('tl').children],rows=[...$('wtab').rows],ph=document.createElement('div');ph.className='playhead';$('tl').appendChild(ph);
 $('winPlay').textContent='■ Stop';const st=performance.now(),SPD=RM.matches?6:1;
 const f=n=>{const t=Math.min(WL,(n-st)/1000*SPD);ph.style.left=(t/WL*100)+'%';
  let idx=L.findIndex(([,a,b])=>t>=a&&t<b);const inst=L.findIndex(([,a,b])=>a===b&&t>=a&&t<a+.6);if(inst>=0)idx=inst;
  blocks.forEach((b,i)=>b.classList.toggle('now',i===idx));rows.forEach((r,i)=>r.classList.toggle('now',i===idx));
  if(idx>=0){const[k,a,b]=L[idx],z=b===a;$('castbar').classList.toggle('inst',z);$('cbI').style.width=(z?100:Math.min(1,(t-a)/(b-a))*100)+'%';$('cbT').textContent=z?SP[k].n+' (instant)':`${SP[k].n} · ${(b-a).toFixed(1)} s`}
  else{$('cbI').style.width='0';$('cbT').textContent=t>=WL?'Window over':'—'}
  if(t<WL)wRaf=requestAnimationFrame(f);else{wRaf=0;$('winPlay').textContent='▶ Play again';setTimeout(()=>{ph.remove();blocks.forEach(b=>b.classList.remove('now'))},1200)}};
 wRaf=requestAnimationFrame(f)};
$('winPick').addEventListener('click',e=>{stopPlay();const b=e.target.closest('button');if(!b)return;wsel=b.dataset.w;document.querySelectorAll('#winPick button').forEach(x=>x.setAttribute('aria-pressed',x===b));renderWin()});

/* build */
$('talDisc').innerHTML=TAL.code?`<b>Import code for this build</b> (in game: Talents → Import, then paste):<div class="tcode"><code id="tcodeT">${TAL.code}</code><button type="button" id="tcodeB">Copy</button></div>Below are the talents that shape this build and what they do in the rotation. <a href="${TAL.link}" target="_blank" rel="noopener">Wowhead's builds</a>`:`<b>Use Wowhead's import string for the exact tree.</b> Wowhead's builds are interactive trees with import codes, which this page can't copy node by node. Below are the talents that shape this build and what they do in the rotation. <a href="${TAL.link}" target="_blank" rel="noopener">Open Wowhead's builds</a> and press "copy export string", then import it in game (Talents → Import).`;
if(TAL.code)$('tcodeB').addEventListener('click',()=>{const b=$('tcodeB'),ok=()=>{b.textContent='Copied';setTimeout(()=>b.textContent='Copy',1500)};try{navigator.clipboard.writeText(TAL.code).then(ok,()=>{const r=document.createRange();r.selectNodeContents($('tcodeT'));const g=getSelection();g.removeAllRanges();g.addRange(r);b.textContent='Selected: press Ctrl+C'})}catch(e){}});
$('rbuild').innerHTML=`<div class="card"><h3>${TAL.hero.n}</h3><p>${TAL.hero.why}</p><div class="tnodes">${TAL.hero.core.map(([n,w])=>`<div class="tn on"><b>${n}</b><span>${w}</span></div>`).join('')}</div>
 <h4 style="margin-top:14px">Choice nodes</h4><div class="tnodes">${TAL.hero.choices.map(([a,b,w])=>`<div class="tn ch"><b>${a}</b><s>${b}</s><span>${w}</span></div>`).join('')}</div></div>
 <div class="card"><h3>Spec talents that matter most</h3><div class="tnodes">${TAL.spec.map(([n,w])=>`<div class="tn on"><b>${n}</b><span>${w}</span></div>`).join('')}</div></div>
${TAL.top?`<div class="card"><h3>What the top 50 Mythic+ players run</h3>${TAL.top}<p class="lbl">Source: Murlok.io (armory data of the highest-rated players, refreshed every 8 hours).</p></div>`:''}
 <div class="card note"><h3>${V==='m'?'Mythic+ vs raid':'Raid vs Mythic+'}</h3><p>${TAL.diff}</p><p class="lbl">Switch between the builds with the Class &amp; build menu at the top.</p></div>`;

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
function renderCmp(full){
 if(full){$('cmpItems').innerHTML=CMP.items.map(itemHTML).join('');$('wGrid').innerHTML=ST.map(x=>`<label>${x.n}<input type="number" step="any" data-w="${x.k}" value="${CMP.w[x.k]}"></label>`).join('');$('cmpHit').value=CMP.have;$('cmpCap').value=CMP.bp}
 const R2=CMP.items.map((it,i)=>{const c=contrib(it);return{i,n:it.n||`Item ${i+1}`,c,t:c.reduce((a,x)=>a+x.v,0)}});
 const max=Math.max(1,...R2.map(r=>r.t)),best=[...R2].sort((a,b)=>b.t-a.t);
 $('cmpBars').innerHTML=R2.map(r=>`<div class="cbar${r===best[0]&&best[0].t>0?' win':''}"><span>${r.n}</span><span class="trk">${r.c.filter(x=>x.v>0).map(x=>`<i style="width:${x.v/max*100}%;background:${SC[x.k].c}" title="${SC[x.k].n}: ${x.v.toFixed(0)}"></i>`).join('')}</span><span class="n">${r.t.toFixed(0)}</span></div>`).join('')+`<div class="legend">${ST.map(x=>`<span><i style="background:${x.c}"></i>${x.n}</span>`).join('')}</div>`;
 const[a,b]=best;
 if(!a||a.t===0){$('cmpVerdict').textContent='Enter some stats to compare';$('cmpWhy').innerHTML=''}
 else if(b&&Math.abs(a.t-b.t)<.05*Math.max(a.t,b.t)){$('cmpVerdict').textContent=`Too close to call: ${a.n} and ${b.n}`;$('cmpWhy').innerHTML='<p>Within 5% of each other. Sim both on Raidbots, or take the higher item level.</p>'}
 else{$('cmpVerdict').textContent=`${a.n} wins by ${(a.t-(b?b.t:0)).toFixed(0)} Intellect equivalent`;$('cmpWhy').innerHTML=`<p class="lbl">${BP?`Mastery above ${CMP.bp} rating is counted at the Versatility weight. `:''}Higher item level usually beats a better stat mix; this compares only the secondary stats you typed in.</p>`}
 store.set(NS+'cmp',CMP)}
$('cmpItems').addEventListener('input',e=>{const t=e.target,c=t.closest('.itm');if(!c)return;const it=CMP.items[+c.dataset.i];if(t.dataset.f==='n')it.n=t.value;else{const v=t.value===''?undefined:+t.value;if(v===undefined||isNaN(v))delete it.s[t.dataset.f];else it.s[t.dataset.f]=Math.max(0,v)}renderCmp()});
$('cmpItems').addEventListener('click',e=>{const b=e.target.closest('[data-rm]');if(b){CMP.items.splice(+b.dataset.rm,1);renderCmp(1)}});
$('cmpAdd').onclick=()=>{if(CMP.items.length>=4){$('cmpAdd').textContent='Up to 4 items';return}CMP.items.push({n:'',s:{}});renderCmp(1)};
$('cmpEx').onclick=()=>{CMP.items=exItems();renderCmp(1)};
$('wGrid').addEventListener('input',e=>{const t=e.target;if(t.dataset.w)CMP.w[t.dataset.w]=+t.value||0;renderCmp()});
$('cmpHit').addEventListener('input',e=>{CMP.have=+e.target.value||0;renderCmp()});$('cmpCap').addEventListener('input',e=>{CMP.bp=+e.target.value||0;renderCmp()});
renderCmp(1);

/* theory */
$('thNav').innerHTML=THEORY.map(([id,h])=>`<a href="#${id}">${h.split(':')[0]}</a>`).join('');
$('thBody').innerHTML=THEORY.map(([id,h,b])=>`<div class="thsec" id="${id}"><h3>${h}</h3>${b}</div>`).join('');
$('thCap').textContent=CHART.cap;
$('thNav').addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;e.preventDefault();const t=document.getElementById(a.getAttribute('href').slice(1));if(t)t.scrollIntoView({behavior:RM.matches?'auto':'smooth'})});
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
 document.querySelectorAll('#cnTier button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===CNT))}
$('cnTier').addEventListener('click',e=>{const b=e.target.closest('button');if(b){CNT=b.dataset.t;renderCons()}});renderCons();

/* sources */
$('srcList').innerHTML=SRC.map(([g,l])=>`<div class="card"><h3>${g}</h3><ul>${l.map(([n,u,w])=>`<li><a href="${u}" target="_blank" rel="noopener">${n}</a><span>${w}</span></li>`).join('')}</ul></div>`).join('');

/* routing */
document.querySelectorAll('section[data-view]').forEach(s=>s.id=s.dataset.view+'-v');
function route(){const v=['tutorial','rotation','practice','map','window','build','spells','stats','theory','consumables','sources'].includes(location.hash.slice(1))?location.hash.slice(1):'practice';
 document.querySelectorAll('section[data-view]').forEach(s=>s.classList.toggle('on',s.dataset.view===v));
 document.querySelectorAll('#tabs a').forEach(a=>a.toggleAttribute('aria-current',a.getAttribute('href')==='#'+v));
 if(v==='map')renderMap();}
addEventListener('hashchange',route);
renderStats();setMode(MODE);renderWin();route();

}
