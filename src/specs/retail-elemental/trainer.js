import { iconWith, auraWith } from '../../core/icons.js';

export function ELE(V){
const NS='re'+V+'.';
const MSC=V==='m'?175:125,EBC=90,EQC=60;
const SP={
 LB:{n:'Lightning Bolt',k:'1',c:'#2563eb',t:'#fff'}, LVB:{n:'Lava Burst',k:'2',c:'#ea580c',t:'#fff'},
 EB:{n:'Elemental Blast',k:'3',c:'#7c3aed',t:'#fff'}, FS:{n:V==='m'?'Voltaic Blaze':'Flame Shock',k:'4',c:'#dc2626',t:'#fff'},
 CL:{n:'Chain Lightning',k:'5',c:'#0ea5e9',t:'#fff'}, EQ:{n:'Earthquake',k:'6',c:'#a16207',t:'#fff'},
 SK:{n:'Stormkeeper',k:'7',c:'#4f46e5',t:'#fff'}, AS:{n:'Ancestral Swiftness',k:'8',c:'#14b8a6',t:'#fff'},
 ASC:{n:'Ascendance',k:'9',c:'#f59e0b',t:'#1b1428'}, ES:{n:'Earth Shock',k:'0',c:'#65a30d',t:'#fff'},
 SWG:{n:'Spiritwalker\'s Grace',k:'Q',c:'#38bdf8',t:'#1b1428'},
 WS:{n:'Wind Shear',k:'E',c:'#0284c7',t:'#fff'}, DEF:{n:'Survive: Astral Shift',k:'R',c:'#94a3b8',t:'#1b1428'},
 MOVE:{n:'Just move',k:'T',c:'#475569',t:'#fff'}
};
const COST={EB:EBC,EQ:EQC,ES:60};
const CAST={LB:1.6,LVB:1.6,EB:1.6,FS:1.1,CL:1.6,EQ:1.1,SK:1.2,AS:0,ASC:1.1,ES:1.1,SWG:0,WS:0,DEF:0,MOVE:1.5};
const CDMAX={SK:60,AS:30,ASC:120,SWG:120,WS:12,FS:V==='m'?10:4.5};
const RULE={
 def:'Health under 35% while taking damage: Astral Shift (40% damage reduction). It\'s off the global cooldown; keep casting right after.',
 ws:'An enemy is casting and Wind Shear is ready: interrupt it. It\'s off the global cooldown.',
 swg:'You have to move and Spiritwalker\'s Grace is ready: it lets you keep casting on the move (Method pairs it with Ascendance).',
 moveLvb:'You have to move and Lava Surge has procced: an instant Lava Burst is the best thing to press while running.',
 moveEq:'You have to move, there are 3+ enemies and you have the Maelstrom: Earthquake is instant.',
 moveFs:'You have to move and Flame Shock is low: refresh it. It\'s instant and keeps Lava Burst critting.',
 move:'You have to move and nothing instant is worth pressing: just move, then get back to casting.',
 sk:'Stormkeeper is ready: cast it. Method says to use it on cooldown and only hold it for damage amps or more targets, never more than about 10 s. It also calls an Ancestor.',
 as:'Ancestral Swiftness is ready: use it. The Ancestor it spawns is a big part of Farseer\'s damage, so Method says to press it on cooldown, then follow with a spell that has a cast time.',
 asc:'Ascendance is ready: use it after Stormkeeper, together with your trinket, potion and Bloodlust.',
 vb:'2+ enemies and Voltaic Blaze is ready: cast it on cooldown. It spreads Flame Shock, which feeds Lava Surge.',
 fs:V==='m'?'Flame Shock has under 6 s left and Voltaic Blaze is ready: refresh it. Lava Burst only always crits on a Flame Shocked target.':'Flame Shock has under 6 s left: refresh it. Lava Burst only always crits on a Flame Shocked target.',
 ebCap:'You\'re within 15 Maelstrom of the cap: Elemental Blast now so the next builder isn\'t wasted.',
 lvb:'Master of the Elements isn\'t active and you have a Lava Burst charge (or a Lava Surge): Lava Burst. It empowers your next non-Fire spell by 15%, so never cast two in a row.',
 skLb:'Master of the Elements is active and Stormkeeper has charges: spend one on an empowered Lightning Bolt (Chain Lightning on 2 targets) so both buffs land together.',
 ebMote:'Master of the Elements is active and you can afford Elemental Blast: spend it now so the 15% lands on your biggest hit.',
 cl2:'Two targets and nothing else applies: Chain Lightning instead of Lightning Bolt.',
 lb:'Nothing else applies: Lightning Bolt, your filler. It builds Maelstrom.',
 lvbAoe:'3+ enemies and Lava Surge has procced: an instant Lava Burst (Method: ideally on a Lava Surge proc).',
 eq:'3+ enemies and you can afford it: Earthquake, your AoE spender.',
 eq5:'6+ enemies and you can afford it: Earthquake, whether or not Ancestors are up.',
 eqAnc:'3–5 enemies, Ancestors are up and you can afford it: Earthquake. Ancestors copy it, so it\'s worth more than Elemental Blast now.',
 ebNoAnc:'3–5 enemies, no Ancestors up and you can afford it: Elemental Blast. Without Ancestors to copy Earthquake, the single big hit is worth more.',
 cl:'3+ enemies and nothing else applies: Chain Lightning, your AoE builder.'
};
const ruleTx=r=>RULE[r];
function decide(o){
 const s={...o};const aoe=s.targets>=3;const canEB=s.ms>=EBC||s.free,canEQ=s.ms>=EQC||s.free;
 if(s.hp<35&&s.hit) return['DEF','def'];
 if(s.cast&&s.ws) return['WS','ws'];
 if(s.moving){
  if(s.swg) return['SWG','swg'];
  if(s.surge) return['LVB','moveLvb'];
  if(aoe&&canEQ) return['EQ','moveEq'];
  if(s.fs<6&&s.fsR) return['FS','moveFs'];
  return['MOVE','move'];
 }
 if(s.skR) return['SK','sk'];
 if(s.asR) return['AS','as'];
 if(s.ascR) return['ASC','asc'];
 if(V==='m'&&s.fsR&&s.targets>=2) return['FS','vb'];
 if(!aoe){
  if(s.fs<6&&s.fsR) return['FS','fs'];
  if(s.ms>=MSC-15) return['EB','ebCap'];
  if(!s.mote&&(s.lvb>0||s.surge)) return['LVB','lvb'];
  if(V==='r'&&s.mote&&s.sk>0) return[s.targets===2?'CL':'LB','skLb'];
  if(s.mote&&canEB) return['EB','ebMote'];
  return s.targets===2?['CL','cl2']:['LB','lb'];
 }
 if(s.surge) return['LVB','lvbAoe'];
 if(V==='r'){if(canEQ) return['EQ','eq']}
 else if(s.targets>=6){if(canEQ) return['EQ','eq5']}
 else{if(s.anc>0&&canEQ) return['EQ','eqAnc'];if(!(s.anc>0)&&canEB) return['EB','ebNoAnc']}
 return['CL','cl'];
}
const NUDGE={def:'Look at your health and the Situation row first.',ws:'An enemy is casting, and your interrupt is off the GCD.',swg:'You have to move. One of your cooldowns lets you cast on the move.',
 moveLvb:'You have to move. A proc made one of your spells instant.',moveEq:'You have to move and there are several enemies. Which spender is instant?',moveFs:'You have to move. Check your DoT on the target.',move:'You have to move and nothing instant is worth it.',
 sk:'One of your cooldowns empowers your next two Lightning spells and is ready.',as:'Your Farseer cooldown is ready.',asc:'Your big 2-minute cooldown is ready.',
 vb:'More than one enemy, and a short cooldown that spreads your DoT is ready.',fs:'Look at the target\'s debuff.',ebCap:'Look at your Maelstrom bar: how close to the cap are you?',
 lvb:'No Master of the Elements buff, and you have a Lava Burst charge.',skLb:'Master of the Elements is up and you still have Stormkeeper charges.',ebMote:'Master of the Elements is up. What\'s your biggest single-target spender?',
 cl2:'Two targets and nothing special. What\'s your filler here?',lb:'Nothing special applies. What\'s your filler?',lvbAoe:'Several enemies and a proc made Lava Burst instant.',
 eq:'Several enemies and enough Maelstrom.',eq5:'6+ enemies and enough Maelstrom.',eqAnc:'3–5 enemies, Ancestors up and enough Maelstrom.',ebNoAnc:'3–5 enemies, no Ancestors and enough Maelstrom.',cl:'Several enemies and nothing else applies.'};
const nudge=r=>NUDGE[r];
function hintsFor(s){const[,rule]=decide(s);const H=[];
 H.push(s.hp<35&&s.hit?'Start with your health bar and the Situation row.':s.cast?'Look at the Situation row: an enemy is casting.':s.moving?'Look at the Situation row: you have to move.':'You\'re safe and standing still: a normal rotation decision.');
 H.push(`Cooldowns: Stormkeeper ${s.skR?'ready':'not ready'}, Ancestral Swiftness ${s.asR?'ready':'not ready'}, Ascendance ${s.ascR?'ready':'not ready'}.`);
 H.push(`${s.targets} ${s.targets===1?'enemy':'enemies'}: ${s.targets>=3?'use the AoE priority':'use the single-target priority'}. Maelstrom ${s.ms}/${MSC}, Flame Shock ${s.fs?s.fs+' s':'missing'}, Lava Burst charges ${s.lvb}.`);
 H.push(nudge(rule));return H}
const VARS={
 ms:{l:'Maelstrom',v:[175,150,125,100,90,75,60,50,40,20,0]},
 targets:{l:'Enemies',v:[1,2,3,4,5,6,8]},
 fs:{l:'Flame Shock (s)',v:[0,3,5,6,9,14,18]},
 lvb:{l:'Lava Burst charges',v:[0,1,2,3]},
 sk:{l:'Stormkeeper charges',v:[0,1,2]},
 anc:{l:'Ancestors up (s)',v:[0,2,4,6]},
 ttd:{l:'Target lives (s)',v:[5,10,20,60]},
 hp:{l:'Health %',v:[100,80,60,40,30,20]}
};
const BOOL={surge:'Lava Surge proc',mote:'Master of the Elements',free:'Free spender (4pc)',skR:'Stormkeeper ready',asR:'Ancestral Swiftness ready',ascR:'Ascendance ready',fsR:(V==='m'?'Voltaic Blaze':'Flame Shock')+' ready',swg:'Spiritwalker\'s Grace ready',ws:'Wind Shear ready',moving:'Must move',hit:'Taking damage',cast:'Enemy casting'};
const MX='targets',MY='ms';
const DEF_ST={ms:60,targets:1,fs:12,lvb:1,sk:0,anc:0,ttd:60,hp:90,surge:false,mote:false,free:false,skR:false,asR:false,ascR:false,fsR:true,swg:true,ws:true,moving:false,hit:false,cast:false};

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

/* ---------- Elemental combat model ---------- */
function newFight(focus){
 const f=baseFight(focus);
 f.log='Pull. Method\'s opener: Stormkeeper, Lava Burst, Ancestral Swiftness, Ascendance.';
 const x={hp:100,ms:0,fs:0,fsO:0,lvb:3,lvbT:0,surge:false,mote:false,sk:0,asc:0,anc:0,free:false,swgA:0,inst:false,
  moving:false,hit:false,cast:false,cd:{SK:0,AS:0,ASC:0,SWG:0,WS:0,FS:0}};
 x.mobs=f.mobs0;delete f.mobs0;x.targets=x.mobs.length;f.x=x;return f;
}
function onTargetDeath(f,notes){const x=f.x;x.fs=x.fsO>0&&x.mobs.length?x.fsO:0}
function onNewPack(f,notes){f.x.fs=0;f.x.fsO=0}
function view(f){const x=f.x;
 return{ms:Math.round(x.ms),targets:x.targets,fs:sec(x.fs),lvb:x.lvb,sk:x.sk,anc:sec(x.anc),ttd:ttdOf(f),hp:Math.round(x.hp),surge:x.surge,mote:x.mote,free:x.free,
 skR:x.cd.SK<=0,asR:x.cd.AS<=0,ascR:x.cd.ASC<=0,fsR:x.cd.FS<=0,swg:x.cd.SWG<=0,ws:x.cd.WS<=0,moving:x.moving&&!(x.swgA>0),hit:x.hit,cast:x.cast,asc:sec(x.asc),swgA:sec(x.swgA),lvbT:x.lvbT,
 cdT:Object.fromEntries(Object.entries(x.cd).map(([k,v])=>[k,Math.max(0,v)])),fid:f.id,mobs:x.mobs.map(m=>({...m,hp:Math.max(3,Math.round(m.hp))}))}}
const INSTANT=['FS','EQ','AS','ASC','ES','SWG','WS','DEF','MOVE'];
function simStep(f,a,rule){
 const x=f.x,notes=[],n=x.mobs.length;
 const hs=1.25*(x.asc>0?1.25:1);
 let dt=CAST[a]/hs;if(['AS','SWG','WS','DEF'].includes(a))dt=0;
 const instNow=x.inst&&['LB','LVB','CL','EB'].includes(a);if(instNow){dt=1.1/hs;x.inst=false}
 if(a==='LVB'&&x.surge){dt=1.1/hs}
 if(CDMAX[a])x.cd[a]=CDMAX[a];
 let st=0,aoe=0,cap=99;const amp=(x.asc>0?1.3:1)*(x.mote&&['LB','CL','EB','EQ','ES'].includes(a)?1.15:1);
 const spend=c=>{if(x.free){x.free=false;notes.push('free spender (4-piece)')}else x.ms-=c};
 const ol=()=>R()<.45?1:0;
 if(a==='LB'){const b=x.sk>0;st=(1+(b?1.5:0))*amp*(1+.75*ol());x.ms+=8+3*ol();if(b){x.sk--;if(!x.sk){x.free=true;notes.push('Stormkeeper fades: next spender free')}}if(R()<.05){x.anc=Math.max(x.anc,12);notes.push('an Ancestor answers your call')}}
 if(a==='CL'){const b=x.sk>0;const k=Math.min(5,n);st=.7*amp*(b?1.6:1);aoe=st;cap=4;x.ms+=4*k+(b?4*k:0);if(b){x.sk--;if(!x.sk){x.free=true;notes.push('Stormkeeper fades: next spender free')}}if(R()<.05){x.anc=Math.max(x.anc,12);notes.push('an Ancestor answers your call')}}
 if(a==='LVB'){if(x.surge)x.surge=false;else x.lvb--;st=(x.fs>0?1.9:1)*(x.asc>0?1.3:1);x.ms+=11;x.mote=true;if(x.lvb<3&&x.lvbT<=0)x.lvbT=8/hs}
 if(a!=='LVB'&&x.mote&&['LB','CL','EB','EQ','ES'].includes(a))x.mote=false;
 if(a==='EB'){spend(EBC);st=3.3*amp}
 if(a==='ES'){spend(60);st=2.0*amp}
 if(a==='EQ'){spend(EQC);st=.9*amp;aoe=.9*amp}
 if(a==='FS'){if(V==='m'){st=.6;aoe=.4;cap=5;x.fs=18;x.fsO=n>1?18:0}else{st=.3;x.fs=18}}
 if(a==='SK'){x.sk=2;x.anc=Math.max(x.anc,12);notes.push('Stormkeeper: 2 empowered Lightning spells, and an Ancestor')}
 if(a==='AS'){x.anc=Math.max(x.anc,12);x.inst=true;notes.push('an Ancestor joins you; your next cast is instant')}
 if(a==='ASC'){x.asc=15;x.fs=18;x.fsO=n>1?18:0;st=1.6;aoe=1.0;cap=5;notes.push('Ascendance: Flame Shock and Lava Burst on up to 6 enemies')}
 if(a==='SWG'){x.swgA=15;x.moving=false}
 if(a==='WS'){if(x.cast)notes.push('interrupted');x.cast=false}
 if(a==='DEF'){x.hit=false}
 if(INSTANT.includes(a)||(a==='LVB'&&dt<1.2)||instNow)x.moving=false;
 x.ms=Math.max(0,x.ms);if(x.ms>MSC){notes.push('Maelstrom capped: some was wasted');x.ms=MSC}
 if(dt>0){
  const t1=Math.min(dt,x.fs),t2=Math.min(dt,x.fsO);st+=.3*t1;aoe+=.25*t2;
  const ticks=(t1+t2*Math.min(5,n-1))/(V==='m'?1.74:2);if(!x.surge&&ticks>0&&R()<1-Math.pow(.9,ticks)){x.surge=true;notes.push('Lava Surge')}
  if(x.anc>0){const t=Math.min(dt,x.anc);st+=.55*t;aoe+=(n>=2?.4:0)*t;const end=x.anc-dt<=0;x.anc=Math.max(0,x.anc-dt);if(end&&R()<.2){x.anc=12;notes.push('Ancient Fellowship: another Ancestor')}}
  x.fs=Math.max(0,x.fs-dt);x.fsO=Math.max(0,x.fsO-dt);x.asc=Math.max(0,x.asc-dt);x.swgA=Math.max(0,x.swgA-dt);
  if(x.lvb<3){x.lvbT-=dt;while(x.lvbT<=0&&x.lvb<3){x.lvb++;x.lvbT+=8/hs}if(x.lvb>=3)x.lvbT=0}
  for(const k in x.cd)x.cd[k]-=dt;
 }
 coreStep(f,a,dt,st,aoe,cap,notes,{instant:INSTANT.includes(a)||dt<1.2});
}
function genState(){const s={...DEF_ST};
 s.ms=pick([0,20,40,55,60,75,90,110,140,165,175]);s.targets=ch(.45)?1:pick([2,3,4,5,6,8]);s.fs=pick([0,3,5,8,14,18]);s.lvb=rnd(0,3);s.sk=ch(.3)?rnd(1,2):0;s.anc=ch(.35)?rnd(1,6):0;
 s.ttd=pick([5,10,20,60]);s.hp=ch(.15)?pick([15,25,30]):pick([50,70,90]);s.surge=ch(.25);s.mote=ch(.35);s.free=ch(.12);s.skR=ch(.2);s.asR=ch(.25);s.ascR=ch(.12);s.fsR=ch(.6);s.swg=ch(.5);s.ws=ch(.6);
 s.moving=ch(.1);s.hit=ch(.25);s.cast=ch(.1);return s}
const CAT={
 safe:{n:'Survival, movement and interrupts',r:['def','ws','swg','moveLvb','moveEq','moveFs','move'],f:V==='m'?'big':'adds',tip:'Health and the Situation row first. Wind Shear casts. On the move: Spiritwalker\'s Grace if it\'s ready, otherwise only instants (Lava Surge, Earthquake, Flame Shock).'},
 cds:{n:'Stormkeeper, Ancestral Swiftness and Ascendance',r:['sk','as','asc'],f:V==='m'?'mboss':'boss',tip:'Stormkeeper, Ancestral Swiftness and Ascendance on cooldown, in that order. Hold Stormkeeper for more targets only up to about 10 s.'},
 st:{n:'Single target: Lava Burst, Master of the Elements and spenders',r:['fs','ebCap','lvb','skLb','ebMote','cl2','lb'],f:V==='m'?'mboss':'boss',tip:'Flame Shock under 6 s. Elemental Blast within 15 of the cap. Lava Burst when Master of the Elements isn\'t up, then spend the buff on Elemental Blast (or a Stormkeeper bolt). Otherwise Lightning Bolt.'},
 aoe:{n:'AoE: Earthquake, Chain Lightning and spreads',r:['vb','lvbAoe','eq','eq5','eqAnc','ebNoAnc','cl'],f:V==='m'?'pack':'adds',tip:V==='m'?'Voltaic Blaze on cooldown. Lava Surge: Lava Burst. 3–5 targets: Earthquake with Ancestors up, Elemental Blast without; 6+: always Earthquake. Otherwise Chain Lightning.':'3+ targets: Lava Burst on Lava Surge, then Earthquake whenever you can afford it, then Chain Lightning.'}
};
const catOf=r=>Object.keys(CAT).find(k=>CAT[k].r.includes(r));
function descState(s){const a=[];
 a.push(`${s.targets} ${s.targets===1?'enemy':'enemies'}`,`Maelstrom ${s.ms}`,`Flame Shock ${s.fs?s.fs+' s':'off'}`,`${s.lvb} Lava Burst charge${s.lvb===1?'':'s'}`);
 if(s.surge)a.push('Lava Surge');if(s.mote)a.push('Master of the Elements');if(s.sk)a.push(`Stormkeeper ×${s.sk}`);if(s.anc)a.push(`Ancestors ${s.anc} s`);if(s.free)a.push('free spender');
 if(s.hp<50)a.push(`health ${s.hp}%`);if(s.moving)a.push('must move');if(s.hit)a.push('taking damage');if(s.cast)a.push('enemy casting');
 const r=[s.skR&&'Stormkeeper',s.asR&&'Ancestral Swiftness',s.ascR&&'Ascendance',s.fsR&&SP.FS.n,s.swg&&'Spiritwalker\'s Grace',s.ws&&'Wind Shear'].filter(Boolean);
 a.push(r.length?'ready: '+r.join(', '):'nothing off cooldown');return a.join(' · ');}

const ZAP='M23 3L9 22h8l-4 15 16-21h-8z';
const AGL={
 LB:`<path d="${ZAP}" fill="#fff"/>`,
 LVB:'<path d="M20 4c4 7 10 11 10 19a10 10 0 0 1-20 0C10 15 16 11 20 4z" fill="#fed7aa"/><path d="M20 14c2 4 5 6 5 10a5 5 0 0 1-10 0c0-4 3-6 5-10z" fill="#fff"/><path d="M6 34h28" stroke="#7c2d12" stroke-width="3" stroke-linecap="round"/>',
 EB:'<circle cx="20" cy="20" r="7" fill="#fff"/><path d="M20 4a16 16 0 0 1 14 8" stroke="#fb923c" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M34 26a16 16 0 0 1-14 10" stroke="#38bdf8" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M12 34A16 16 0 0 1 5 16" stroke="#a3e635" stroke-width="3" fill="none" stroke-linecap="round"/>',
 FS:'<path d="M20 30c5 0 8-3 8-8 0-6-5-8-5-15-4 3-5 6-5 9-1.5-1-2.5-2.5-2.5-4.5-3 3-4 6-4 10 0 5 3.5 8.5 8.5 8.5z" fill="#ffd27a"/><ellipse cx="20" cy="33" rx="14" ry="3.5" fill="none" stroke="#fff" stroke-width="2.4"/>',
 CL:'<path d="M8 4l-2 12h6L9 26l9-12h-6l3-10z" fill="#fff"/><path d="M26 10l-2 10h5l-3 9 8-11h-5l3-8z" fill="#fff" opacity=".85"/><path d="M14 30l6 4 6-4" stroke="#bae6fd" stroke-width="2" fill="none"/>',
 EQ:'<path d="M2 26h36" stroke="#fff" stroke-width="3"/><path d="M8 26l4 8 3-5 4 7 3-6 4 6 3-7 3 5" stroke="#fff" stroke-width="2.4" fill="none" stroke-linejoin="round"/><path d="M10 18l3-5 4 3 3-7 4 6 3-3 3 6" stroke="#fde68a" stroke-width="2.2" fill="none" stroke-linejoin="round"/>',
 SK:'<path d="M9 20a7 7 0 0 1 2-13.7A9 9 0 0 1 28 8a6 6 0 0 1 3 12z" fill="#fff"/><path d="M19 20l-5 8h5l-3 8 9-10h-5l3-6z" fill="#fde047"/>',
 AS:'<path d="M20 4c-6 0-9 5-9 10 0 6 5 8 5 13h8c0-5 5-7 5-13 0-5-3-10-9-10z" fill="#fff" opacity=".9"/><circle cx="17" cy="14" r="1.6" fill="#0f766e"/><circle cx="23" cy="14" r="1.6" fill="#0f766e"/><path d="M8 32c4 3 20 3 24 0M12 36c3 1.5 13 1.5 16 0" stroke="#99f6e4" stroke-width="2" fill="none" stroke-linecap="round"/>',
 ASC:'<circle cx="20" cy="9" r="4" fill="#fff"/><path d="M14 16h12l-2 10h-8z" fill="#fff"/><path d="M14 18C6 14 4 6 4 4c4 4 8 6 10 8M26 18c8-4 10-12 10-14-4 4-8 6-10 8" fill="#fde68a"/><path d="M16 26l-3 10M24 26l3 10" stroke="#fed7aa" stroke-width="3" stroke-linecap="round"/>',
 ES:'<path d="M8 30l4-14 8-6 9 4 4 12-7 6H12z" fill="#fff"/><path d="M14 18l5 4 6-3M20 22l-2 8" stroke="#3f6212" stroke-width="1.8" fill="none"/>',
 SWG:'<path d="M10 30c2-8 8-14 18-18-2 8-8 16-18 18z" fill="#fff"/><path d="M10 30l12-12" stroke="#0369a1" stroke-width="1.6"/><path d="M26 30h8M28 25h7M30 35h6" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".7"/>',
 WS:'<path d="M6 14c8-4 18-4 26 0M6 22c8-4 18-4 26 0M10 30c6-3 14-3 20 0" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M10 34L32 6" stroke="#fde68a" stroke-width="3" stroke-linecap="round"/>',
 DEF:'<path d="M20 4l13 5v9c0 9-6 15-13 18C13 33 7 27 7 18V9z" fill="#fff" opacity=".95"/><path d="M20 9l8 3v6c0 6-4 10-8 12" fill="none" stroke="#475569" stroke-width="2" opacity=".6"/>', MOVE:'<g fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M14 20h20M26 12l8 8-8 8"/><path d="M5 14h7M3 20h6M5 26h7" opacity=".6"/></g>'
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

const BAR1=['LB','LVB','EB','FS','CL','EQ','SK','AS','ASC','ES','SWG'],BAR2=['WS','DEF','MOVE'];
$('actbar').innerHTML=BAR1.map(k=>slot([k,SP[k]])).join('');$('actbar2').innerHTML=BAR2.map(k=>slot([k,SP[k]])).join('');
const GLY={mote:AGL.EB,sk:AGL.SK,anc:AGL.AS,asc:AGL.ASC,swg:AGL.SWG,fs:AGL.FS};
const DEB=[['fs','#fdba74','#7f1d1d','Flame Shock','fs']];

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

const CDK={SK:'skR',AS:'asR',ASC:'ascR',SWG:'swg',WS:'ws',FS:'fsR'};
function cdTimes(){return{SK:2+R()*55,AS:2+R()*28,ASC:5+R()*110,SWG:5+R()*110,WS:1+R()*11,FS:1+R()*(V==='m'?9:4)}}
function onCd(k,s){return CDK[k]?!s[CDK[k]]:false}
function chargeOf(k,s){if(k!=='LVB')return null;return{n:s.surge?Math.max(1,s.lvb):s.lvb,t:s.lvbT||4,max:8/1.25}}
const CASTS=['LB','LVB','EB','CL','SK','ES'];
function blockOf(k,s){
 if(onCd(k,s))return'cd';
 if(k==='LVB'&&!s.lvb&&!s.surge)return'cd';
 if(s.moving&&CASTS.includes(k)&&!(k==='LVB'&&s.surge))return'moving';
 if((k==='EB'&&s.ms<EBC||k==='EQ'&&s.ms<EQC||k==='ES'&&s.ms<60)&&!s.free)return'ms';
 return'';}
const glowOf=(k,s)=>(k==='LVB'&&s.surge)||(['EB','EQ','ES'].includes(k)&&s.free)||(k==='WS'&&s.cast&&s.ws)||(['LB','CL'].includes(k)&&s.sk>0);
const ERR={cd:'Spell is not ready yet',moving:'Can\'t do that while moving',ms:'Not enough Maelstrom'};
const NOGCD=['AS','SWG','WS','DEF'];
function spellFx(a){
 if(RM.matches)return;const all=[...document.querySelectorAll('#pips .np:not(.dying)')],tg=all.find(e=>e.classList.contains('tgt'))||all[0],plates=tg?[tg,...all.filter(e=>e!==tg)]:[];if(!plates.length)return;
 const t=plates[0],o=plates.slice(1,5);
 ({LB:()=>burst(t,'b-zap'),
   CL:()=>{burst(t,'b-zap');o.forEach((p,i)=>burst(p,'b-zap',110*(i+1)))},
   LVB:()=>bolt('lava',t,420,0,()=>burst(t,'b-lava')),
   EB:()=>bolt('eblast',t,450,0,()=>burst(t,'b-eblast')),
   ES:()=>bolt('rock',t,380,0,()=>burst(t,'b-rock')),
   FS:()=>{burst(t,'b-flame');if(V==='m')o.forEach((p,i)=>burst(p,'b-flame',90*(i+1),false))},
   EQ:()=>plates.forEach((p,i)=>burst(p,'b-quake',i*50)),
   ASC:()=>{nova('nova lavanova');plates.forEach((p,i)=>burst(p,'b-lava',150+i*60))},
   SK:()=>nova('nova storm'),AS:()=>nova('nova spirit'),
   WS:()=>burst(t,'b-kick')}[a]||(()=>{}))();
}
function renderRes(s,same){
 $('mpI').style.width=(s.ms/MSC*100)+'%';$('mpT').textContent=`${s.ms} / ${MSC}`;$('mpBar').title=`Maelstrom ${s.ms} of ${MSC} (marks at ${EQC} and ${EBC})`;
 $('mpBar').classList.toggle('capnear',s.ms>=MSC-15);
 renderSAO([{at:'inner',on:!!s.surge,id:'ls',c1:'#fed7aa',c2:'#ea580c',label:'Lava Surge',n:0},{at:'top',on:!!s.free,id:'fr',c1:'#fef9c3',c2:'#ca8a04',label:'Free spender (4pc)'}]);
 $('auras').innerHTML=aura(s.mote,'mote','#ddd6fe','#4c1d95','Master of the Elements','')+aura(s.sk>0,'sk','#c7d2fe','#3730a3','Stormkeeper','',s.sk)+aura(s.anc>0,'anc','#99f6e4','#115e59','Ancestors',s.anc?s.anc+'s':'')+aura(s.asc>0,'asc','#fde68a','#b45309','Ascendance',s.asc?s.asc+'s':'');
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
 const s={...o},L=[];const aoe=s.targets>=3;const canEB=s.ms>=EBC||s.free,canEQ=s.ms>=EQC||s.free;
 const add=(area,q,a,mk,act)=>L.push({area,q,a,mk,act});
 const chk=(ok,act,area,need,miss,lab)=>{add(area,lab||`${SP[act].n}?`,ok?`Yes: ${need}.`:`Not this one: ${miss.filter(Boolean).join(', ')}.`,ok?'y':'n',ok?act:null);return ok};
 const danger=s.hp<35&&s.hit;
 add(['hpBar','chips'],'Are you in danger?',`Health ${s.hp}%, ${s.hit?'taking damage':'not being hit'}. `+(danger?'Under 35% while being hit: Astral Shift.':'Not under 35% while being hit, so keep going.'),danger?'y':'n',danger?'DEF':null);if(danger)return L;
 const wsOk=s.cast&&s.ws;
 add(['chips','slot-WS'],'Does anything need interrupting?',!s.cast?'No: nothing is casting.':wsOk?'Yes: an enemy is casting and Wind Shear is ready (off the GCD).':'An enemy is casting, but Wind Shear is on cooldown. Carry on.',wsOk?'y':s.cast?'n':'i',wsOk?'WS':null);if(wsOk)return L;
 add(['chips'],'Do you have to move?',s.moving?'Yes: only instants work (or Spiritwalker\'s Grace).':'No.',s.moving?'y':'n');
 if(s.moving){
  if(chk(s.swg,'SWG',['slot-SWG'],'it lets you keep casting on the move',['Spiritwalker\'s Grace is on cooldown'],'Spiritwalker\'s Grace?'))return L;
  if(chk(s.surge,'LVB',['sao'],'Lava Surge makes Lava Burst instant',['no Lava Surge'],'Instant Lava Burst?'))return L;
  if(chk(aoe&&canEQ,'EQ',['tgtL','mpBar'],'3+ enemies and Earthquake is instant',[!aoe&&'fewer than 3 enemies',aoe&&!canEQ&&`only ${s.ms} Maelstrom`],'Earthquake on the move?'))return L;
  if(chk(s.fs<6&&s.fsR,'FS',['tgtDeb'],'Flame Shock is low and it\'s instant',[s.fs>=6&&`Flame Shock has ${s.fs} s`,s.fs<6&&!s.fsR&&`${SP.FS.n} is on cooldown`],'Refresh Flame Shock?'))return L;
  chk(true,'MOVE',['chips'],'nothing instant is worth it',[],'Otherwise?');return L;
 }
 if(chk(s.skR,'SK',['slot-SK'],'it\'s ready: use it on cooldown (hold at most ~10 s for more targets)',['Stormkeeper is on cooldown'],'Stormkeeper?'))return L;
 if(chk(s.asR,'AS',['slot-AS'],'it\'s ready: use it on cooldown',['Ancestral Swiftness is on cooldown'],'Ancestral Swiftness?'))return L;
 if(chk(s.ascR,'ASC',['slot-ASC'],'it\'s ready, after Stormkeeper',['Ascendance is on cooldown'],'Ascendance?'))return L;
 if(V==='m'&&chk(s.fsR&&s.targets>=2,'FS',['slot-FS','tgtL'],'2+ enemies and it\'s ready: on cooldown',[!s.fsR&&'Voltaic Blaze is on cooldown',s.fsR&&s.targets<2&&'only one enemy'],'Voltaic Blaze on cooldown?'))return L;
 add(['tgtL'],'How many enemies?',aoe?`${s.targets}: use the AoE priority.`:`${s.targets}: use the single-target priority.`,'i');
 if(!aoe){
  if(chk(s.fs<6&&s.fsR,'FS',['tgtDeb'],'Flame Shock has under 6 s',[s.fs>=6&&`Flame Shock has ${s.fs} s`,s.fs<6&&!s.fsR&&`${SP.FS.n} isn't ready`],'Refresh Flame Shock?'))return L;
  if(chk(s.ms>=MSC-15,'EB',['mpBar'],`you're within 15 of the ${MSC} cap`,[`${s.ms} Maelstrom, not near the cap`],'Maelstrom near the cap?'))return L;
  if(chk(!s.mote&&(s.lvb>0||s.surge),'LVB',['auras','slot-LVB'],'no Master of the Elements and a charge (or Lava Surge) is available',[s.mote&&'Master of the Elements is already up: don\'t cast two in a row',!s.mote&&!s.lvb&&!s.surge&&'no Lava Burst charges'],'Lava Burst?'))return L;
  if(V==='r'&&chk(s.mote&&s.sk>0,s.targets===2?'CL':'LB',['auras'],'Master of the Elements and Stormkeeper together',[!s.mote&&'no Master of the Elements',s.mote&&!s.sk&&'no Stormkeeper charges'],'Stormkeeper bolt?'))return L;
  if(chk(s.mote&&canEB,'EB',['auras','mpBar'],'Master of the Elements is up and you can afford it',[!s.mote&&'no Master of the Elements',s.mote&&!canEB&&`only ${s.ms} Maelstrom (needs ${EBC})`],'Elemental Blast?'))return L;
  chk(true,s.targets===2?'CL':'LB',['mpBar'],s.targets===2?'two targets: Chain Lightning as filler':'your filler',[],'Otherwise?');return L;
 }
 if(chk(s.surge,'LVB',['sao'],'Lava Surge: instant Lava Burst',['no Lava Surge'],'Lava Surge?'))return L;
 if(V==='r'){if(chk(canEQ,'EQ',['mpBar'],'you can afford it',[`only ${s.ms} Maelstrom (needs ${EQC})`],'Earthquake?'))return L}
 else if(s.targets>=6){if(chk(canEQ,'EQ',['mpBar'],'6+ enemies and you can afford it',[`only ${s.ms} Maelstrom (needs ${EQC})`],'Earthquake?'))return L}
 else{add(['auras'],'Are Ancestors up?',s.anc>0?`Yes, ${s.anc} s: they copy Earthquake.`:'No.','i');
  if(s.anc>0){if(chk(canEQ,'EQ',['mpBar'],'Ancestors are up and you can afford it',[`only ${s.ms} Maelstrom`],'Earthquake?'))return L}
  else if(chk(canEB,'EB',['mpBar'],'no Ancestors, and you can afford it',[`only ${s.ms} Maelstrom (needs ${EBC})`],'Elemental Blast?'))return L}
 chk(true,'CL',['tgtL'],'your AoE filler',[],'Otherwise?');return L;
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

/* ---------- Elemental (retail) tab content ---------- */
const CLS={
 title:'Elemental Shaman Rotation Trainer',
 sub:V==='m'?'World of Warcraft: Midnight · patch 12.1.7 · Wowhead\'s Farseer Mythic+ build':'World of Warcraft: Midnight · patch 12.1.7 · Wowhead\'s Farseer raid build',
 tag:`<b>Farseer</b> · ${V==='m'?'Mythic+':'Raid'}`,
 res:'Maelstrom',winTab:'Ascendance Window'
};
const TUT={
 read:[
  ['Health and Maelstrom','Health (green) sits above your Maelstrom bar (purple), which caps at 175 in Mythic+ (125 in raid) with Farseer\'s Primordial Capacity. The two marks on the bar show what you can afford: Earthquake at 60 and Elemental Blast at 90. The bar glows when you\'re within 15 of the cap.'],
  ['Proc overlays','Like the game\'s spell alerts, procs light up as art around your bars instead of buff icons. Orange arcs on both sides: <b>Lava Surge</b> (your next Lava Burst is instant). A gold dome on top: the 4-piece\'s <b>free spender</b>.'],
  ['Your buffs','Above your health bar: <b>Master of the Elements</b> (your next non-Fire spell +15%), <b>Stormkeeper</b> with its charges, <b>Ancestors</b> with their timer and <b>Ascendance</b>.'],
  ['Your target','Each enemy has a nameplate; your target shows <b>Flame Shock</b> with its timer. Lava Burst only always crits on a Flame Shocked target. The count badge says how many enemies there are, which decides single-target or AoE.'],
  ['Cooldowns and charges','Like the in-game Cooldown Manager: sweeps and countdowns on cooldowns, a gold flash when one comes back, Lava Burst\'s charge count in the corner of its icon, and glows on Lava Burst (Lava Surge), your spenders (free spender) and Lightning spells (Stormkeeper).'],
  ['Situation','Must move, Taking damage and Enemy casting. When you must move, anything with a cast time fails unless Spiritwalker\'s Grace is up or a proc made it instant.']
 ],
 order:'The trainer\'s answers follow Method\'s Farseer priority lists for the raid and Mythic+ builds, with survival, interrupts and movement checked first.'
};
const LAD=[
 ['#94a3b8','Health under 35% and taking damage?',['DEF'],'Astral Shift'],
 ['#0284c7','Enemy casting and Wind Shear ready?',['WS'],'interrupt (off the GCD)'],
 ['#2563eb','Must move?',['SWG','LVB','EQ','FS','MOVE'],'Spiritwalker\'s Grace, then instants'],
 ['#4f46e5','Cooldowns',['SK','AS','ASC'],'Stormkeeper → Ancestral Swiftness → Ascendance, on cooldown'],
 ['#ea580c','Single target (1–2 enemies)',['FS','EB','LVB','EB','LB'],'Flame Shock under 6 s · Blast near the cap · Lava Burst without Master of the Elements · Blast with it · Lightning Bolt (Chain Lightning on 2)'],
 ['#a16207','AoE (3+ enemies)',V==='m'?['FS','LVB','EQ','EB','CL']:['LVB','EQ','CL'],V==='m'?'Voltaic Blaze on cooldown · Lava Surge · Earthquake with Ancestors (always at 5+) · Blast without · Chain Lightning':'Lava Surge · Earthquake · Chain Lightning']
];
const ROT={intro:'Keep <b>Flame Shock</b> up so <b>Lava Burst</b> always crits, and alternate Lava Burst with your other spells so <b>Master of the Elements</b> always empowers something. Spend Maelstrom on <b>Elemental Blast</b> (single target) or <b>Earthquake</b> (AoE). Use <b>Stormkeeper</b>, <b>Ancestral Swiftness</b> and <b>Ascendance</b> on cooldown, in that order: Farseer\'s Ancestors are a big part of your damage.',
 lists:[['Always check first',[['DEF','Astral Shift','Under 35% health and taking damage.'],['WS','Wind Shear','An enemy is casting and it\'s ready.'],['SWG','Moving','Spiritwalker\'s Grace, or an instant: Lava Surge, Earthquake (3+), Flame Shock.']]],
  ['Cooldowns',[['SK','Stormkeeper','On cooldown; hold up to ~10 s for more targets.'],['AS','Ancestral Swiftness','On cooldown, then a spell with a cast time.'],['ASC','Ascendance','After Stormkeeper, with trinket, potion and Bloodlust.']]],
  ['Single target',[['FS',SP.FS.n,'Under 6 s left.'],['EB','Elemental Blast','Within 15 Maelstrom of the cap.'],['LVB','Lava Burst','Master of the Elements not active.'],...(V==='r'?[['LB','Lightning Bolt','Stormkeeper charge with Master of the Elements.']]:[]),['EB','Elemental Blast','Master of the Elements active.'],['LB','Lightning Bolt','Filler (Chain Lightning on 2 targets).']]],
  ['AoE (3+ enemies)',V==='m'?[['FS','Voltaic Blaze','On cooldown.'],['LVB','Lava Burst','On Lava Surge.'],['EQ','Earthquake','Ancestors up, or 6+ targets.'],['EB','Elemental Blast','No Ancestors, 3–5 targets.'],['CL','Chain Lightning','Filler.']]:[['LVB','Lava Burst','On Lava Surge.'],['EQ','Earthquake','Whenever you can afford it.'],['CL','Chain Lightning','Filler.']]]],
 note:'Method\'s raid list treats 3 targets like 4+. Its exact lines use Purging Flames for Lava Burst in AoE; the trainer simply casts Lava Burst on Lava Surge procs.'};
const WINS={
 std:{n:'Single-target opener',WL:15,segs:[[0,2,'Pre-pull','#475569'],[2,15,'Ascendance (15 s)','#b45309']],
  L:[['SK',0,1,'Stormkeeper about 3 s before the pull: 2 empowered Lightning spells, and an Ancestor.'],['LVB',1,2,'Lava Burst timed to land on the pull.'],['AS',2,2,'Ancestral Swiftness: an Ancestor spawns now; your next cast is instant.'],['ASC',2,3,'Ascendance with trinket and potion (and Bloodlust).'],
  ['LB',3,4,'Lightning Bolt (empowered by Stormkeeper).'],['LVB',4,5,'Lava Burst: Master of the Elements.'],['EB',5,6,'Elemental Blast with Master of the Elements.'],['LB',6,7,'Second Stormkeeper bolt. Stormkeeper fades: the 4-piece makes your next spender free.'],['LVB',7,8,'Lava Burst.'],['EB',8,9,'Free Elemental Blast (4-piece) with Master of the Elements.'],['LB',9,10,'Lightning Bolt.'],['LVB',10,11,'Lava Burst.'],['LB',11,12,'Lightning Bolt.'],['LB',12,13,'Lightning Bolt: not enough Maelstrom for Elemental Blast yet.'],['LVB',13,14,'Lava Burst.'],['EB',14,15,'Elemental Blast with Master of the Elements.']]},
 aoe:{n:'AoE opener',WL:13,segs:[[0,2,'Pre-pull','#475569'],[2,13,'Ascendance','#b45309']],
  L:[['SK',0,1,'Stormkeeper about 1.5 s before the pull.'],['AS',1,1,'Ancestral Swiftness.'],['FS',1,2,V==='m'?'Voltaic Blaze: Flame Shock on several targets.':'Flame Shock.'],['ASC',2,3,'Ascendance with trinket and potion: Flame Shock and Lava Burst on up to 6 enemies.'],['LVB',3,4,'Lava Burst.'],
  ['CL',4,5,'Chain Lightning with Stormkeeper.'],['EQ',5,6,'Earthquake while Ancestors are up.'],['CL',6,7,'Chain Lightning with Stormkeeper.'],['EQ',7,8,'Free Earthquake (4-piece).'],['CL',8,9,'Chain Lightning.'],['LVB',9,10,'Lava Surge procced: instant Lava Burst.'],['EQ',10,11,'Earthquake.'],['CL',11,13,'Chain Lightning.']]}
};
function resPath(L){let v=70;const pre=[];L.forEach(([a,t0,t1,n],i)=>{pre[i]=v;const free=/free/i.test(n||'')&&(a==='EB'||a==='EQ');if(a==='LB')v+=8;if(a==='CL')v+=20;if(a==='LVB')v+=11;if(a==='EB'&&!free)v-=90;if(a==='EQ'&&!free)v-=60;v=Math.max(0,Math.min(MSC,v))});return pre}
const RESN='Maelstrom before';
const TAL={
 hero:{n:'Farseer (hero talents)',why:'Wowhead\'s Season 2 talent page: Farseer is pulling ahead in all types of competitive PvE content, because nerfs to overloads left Stormbringer struggling, so the flat damage from Ancestors works out better. Wowhead\'s raid tips recommend Farseer on every boss.',
  core:[['Call of the Ancestors','Stormkeeper summons an Ancestor for 6 s that copies your spells: single-target casts fire a Lava Burst that always crits; AoE casts fire a Chain Lightning (now up to 5 targets).'],['Ancestral Swiftness','Capstone: buffs your next damage or heal spell and spawns an Ancestor. Method: use it on cooldown.'],['Primordial Capacity','Maelstrom cap +25 (to 175 with Swelling Maelstrom).'],['Elemental Reverb','Lava Burst gets a third charge and more damage (Icy Veins: now +10%).'],['Final Calling','An expiring Ancestor casts Elemental Blast.'],['Offering from Beyond','Each Ancestor spawn cuts your Elementals\' cooldown by 5 s.']],
  choices:[['Ancient Fellowship','Latent Wisdom','20% chance for an expiring Ancestor to call another (vs Ancestor spells 20% stronger).'],['Routine Communication','Heed My Call','Generators have a 5% chance to call an Ancestor (vs Ancestors last 4 s longer).'],['Natural Harmony','Earthen Communion','Defensive choice: Nature\'s Guardian improvements (vs a stronger Earth Shield).']]},
 spec:[['Lava Burst, Echo of the Elements','2 s cast; always crits on a Flame Shocked target. Echo of the Elements and Farseer\'s Elemental Reverb give it 3 charges.'],['Lava Surge, Mystic Knowledge','Flame Shock ticks can reset Lava Burst and make it instant; Mystic Knowledge raises the chance.'],
  ['Earth Shock / Elemental Blast','Choice. Elemental Blast (2 s cast) also gives +3% Crit or Haste or +6% Mastery for 10 s; Method: much more damage than Earth Shock if you can manage the cast time.'],['Earthquake (at target / at location)','Choice. Method prefers the targeted version: less to think about, and it can\'t clip into the ceiling.'],['Swelling Maelstrom (no Eye of the Storm)','Mythic+: every top Warcraft Logs run takes Swelling Maelstrom (+50 cap, 175 with Farseer) and none take Eye of the Storm, so Elemental Blast costs 90 and Earthquake 60. Raid (Wowhead) skips both: cap 125.'],
  ['Master of the Elements / Molten Wrath','Choice. Master of the Elements: Lava Burst empowers your next Nature or Frost spell by 15%. Molten Wrath: a flat +10% to Lava Burst. The trainer uses Master of the Elements, as Method\'s priority lists do.'],
  ['Stormkeeper, Fury of the Storms / Herald of the Storms','1.5 s cast: your next 2 Lightning Bolts (+150%) or Chain Lightnings (overload on every target). Fury of the Storms adds a Storm Elemental and is usually better; Herald shortens Stormkeeper (more Ancestors).'],
  ['Ascendance, First Ascendant / Preeminence','15 s: Flame Shock and a half-strength Lava Burst on up to 6 enemies, overloads +30% and one extra. First Ascendant (60 s shorter cooldown) is slightly better this tier (Method).'],['Call of Fire, Primal Elementalist','Ascendance also summons a Fire Elemental; Primal makes your elementals 80% stronger with extra abilities.'],
  (V==='m'?['Flames of the Cauldron','Flame Shock ticks 15% faster (more Lava Surges) with a shorter cooldown. Taken in every top Mythic+ log, though Wowhead\'s tree skips it.']:['Flames of the Firelord','Flame Shock damage doubled. Wowhead\'s raid tree skips Flames of the Cauldron.']),
  ...(V==='m'?[['Voltaic Blaze, Crackling Fury, Purging Flames','Voltaic Blaze shocks the target and up to 5 nearby enemies, applying Flame Shock; Crackling Fury shortens it; Purging Flames makes your next Lava Burst also hit 5 other Flame Shocked targets. Method\'s M+ and raid-cleave builds.']]:[['Power of the Maelstrom, Fusion of Elements','Method\'s single-target build: Lightning spells can empower your next Lava Burst, and consuming that fires a 40% Elemental Blast.']]),
  ['Elemental Fury, Primordial Fury, Echo Chamber, Lava Flows','Bigger crits, stronger overloads, +1 Maelstrom per Lava Burst.'],['Apex: Feedback Loop','Season 2: rank 1 adds 10% overload and 10% spell damage; rank 2 adds crit damage. Passive, no rotation change.']],
 diff:V==='m'?'Wowhead\'s Farseer Mythic+ build. The trainer follows the top Warcraft Logs Mythic+ runs, which match Wowhead\'s Mythic+ tree except for two swaps: they take Swelling Maelstrom and Flames of the Cauldron instead of Everlasting Elements and Elemental Unity. Voltaic Blaze, Purging Flames and Crackling Fury (2/2) spread Flame Shock and cleave with Lava Burst; Eye of the Storm is skipped. In 3–5 target AoE it chooses Earthquake or Elemental Blast depending on whether Ancestors are up.':'Wowhead\'s Farseer raid build. Method splits raid into a single-target build (Master of the Elements, Power of the Maelstrom, Fusion of Elements) and a raid-cleave build (Voltaic Blaze, Purging Flames, Crackling Fury). The trainer drills the single-target priority: Flame Shock kept up directly, Stormkeeper bolts lined up with Master of the Elements.',
 top:V==='m'?'<p>From Murlok.io\'s snapshot of the top 50 Elemental Shamans in Season 2 Mythic+ (ratings about 4,220 to 4,410), every one of them plays Farseer.</p><ul><li><b>Taken by all 50:</b> Echo of the Elements, Elemental Reverb, Mystic Knowledge, Stormkeeper, Ascendance, Elemental Blast, Master of the Elements, Storm Frenzy, Ancient Fellowship, Routine Communication, Natural Harmony and Spiritwalker\'s Grace.</li><li><b>Most take:</b> Voltaic Blaze, Purging Flames, Crackling Fury and Flames of the Cauldron (45), Swelling Maelstrom (45; Wowhead\'s builds skip it and Flames of the Cauldron, but every top Warcraft Logs run takes both, so Mythic+ here does too), First Ascendant (43). Earthquake is a choice between the targeted and the location version: 36 pick the one Murlok lists, the rest the other.</li><li><b>Almost none take:</b> Eye of the Storm (0), Lava Flows (0), Lightning Rod (0), Fusion of Elements (5). Wowhead\'s builds skip it too, so the trainer uses Elemental Blast 90 and Earthquake 60.</li><li><b>Gear:</b> 4-piece tier, Jan\'thrazet, the Soul Fang (50), Aqirbane Reliquary (50), trinkets Twisted Horror\'s Tendril (49) and Gebbo\'s Bottomless Bag (32). All 50 are Dwarves.</li></ul>':'',
 link:'https://www.wowhead.com/ru/guide/classes/shaman/elemental/talent-builds-pve-dps'
};
const SPELLS=[
 ['Lightning Bolt','rot','Single-target filler and Maelstrom builder.'],['Chain Lightning','rot','AoE filler, and single-target filler on 2 targets.'],['Lava Burst','rot','Always crits on Flame Shocked targets. Three charges with Elemental Reverb. Alternate it with other spells for Master of the Elements.'],
 ['Flame Shock','rot','DoT; refresh under 6 s. Its ticks proc Lava Surge.'],...(V==='m'?[['Voltaic Blaze','rot','Applies Flame Shock; on cooldown on 2+ targets.']]:[]),['Elemental Blast','rot','Single-target spender, 90 Maelstrom.'],['Earthquake','rot','AoE spender, 60 Maelstrom.'],
 ['Stormkeeper','cd','Empowers your next two Lightning spells and calls an Ancestor.'],['Ancestral Swiftness','cd','Spawns an Ancestor and makes your next cast instant.'],['Ascendance','cd','Burst cooldown; use with trinket, potion and Bloodlust.'],
 ['Wind Shear','util','Interrupt, off the GCD.'],['Astral Shift','surv','40% damage reduction.'],['Spiritwalker\'s Grace','util','Cast while moving.'],['Earth Shock','util','Single-target spender you don\'t use when you have Elemental Blast.'],['Bloodlust','cd','Group haste; line it up with Ascendance.'],['Poison Cleansing Totem','util','Wowhead notes poison removal helps Elemental in Mythic+.']
];
const ST=[
 {k:'int',n:'Intellect',c:'#7c3aed',w:1,what:'Your main stat.',why:'Main stat.'},
 {k:'mastery',n:'Mastery',c:'#16a34a',w:.7,what:'Elemental Overload chance and damage.',why:'Wowhead: Mastery first, up to 1200 rating, for both hero trees.'},
 {k:'haste',n:'Haste',c:'#0891b2',w:.55,what:'Faster casts, GCD and most rotational cooldowns.',why:'Tied with Crit after the Mastery breakpoint.'},
 {k:'crit',n:'Critical Strike',c:'#e0a800',w:.55,what:'Chance for extra damage.',why:'Tied with Haste.'},
 {k:'vers',n:'Versatility',c:'#64748b',w:.45,what:'Damage and damage reduction.',why:'After Haste and Crit.'}
];
const STNOTE='Wowhead\'s order for both Farseer and Stormbringer: Mastery to 1200 rating, then Haste and Crit, then Versatility. Archon\'s high-key data shows the same Mastery-first shape. Above 1200 rating the trainer counts Mastery at about the value of Versatility; the weights are estimates.';
const BP=1200;
const CONS=[
 ['Consumables',[['Light\'s Potential','Combat potion','core','Use it with Ascendance (wow.gg pairs them).'],['Flask of the Blood Knights','Flask','core','The caster flask on Wowhead\'s Arcane page; check Wowhead\'s Elemental page for your build.'],['Concentrated Silvermoon Health Potion','Health potion','sit','Emergency healing.'],['Void-Touched Augment Rune','Augment rune','prog','The expansion\'s augment rune.'],['Silvermoon Parade','Feast','core','Max-level main stat food.']]],
 ['Enchants and gems (Wowhead)',[['Berserker\'s Rage or Zan\'alai\'s Precision','Weapon','core','Wowhead\'s two weapon options (names translated from the Korean page).'],['Empowered Area-of-Effect Evasion Rune','Head','core',''],['Amirdrassil\'s Grace','Shoulders','core',''],['Mark of the Worldsoul','Chest','core',''],['Sunfire Silk Spellthread','Legs','core',''],['Lynx\'s Dexterity','Boots','core',''],['Eagle\'s Eye','Rings','core',''],['Flawless Powerful Garnet, Peridot, Lapis; Quick Amethyst','Gems','core','Plus the Thalassian Diamond Wowhead lists.']]]
];
const SRC=[
 ['Top players',[
  ['Murlok.io: Mythic+ top 50','https://murlok.io/shaman/elemental/m+','Top 50 Elemental Shamans in Season 2 Mythic+: talents, gear, stats']]],
 ['Wowhead (builds)',[
  ['Wowhead: Elemental Shaman talent builds','https://www.wowhead.com/ru/guide/classes/shaman/elemental/talent-builds-pve-dps','Farseer Raid (Best) and Mythic+ (Best) builds, and why Farseer is ahead in Season 2'],
  ['Wowhead: Elemental abilities and talents','https://www.wowhead.com/guide/classes/shaman/elemental/abilities-talents-pve-dps','What each Farseer, Stormbringer and spec talent does'],
  ['Wowhead: Elemental Midnight Season 2 guide','https://www.wowhead.com/ko/guide/classes/shaman/elemental/midnight-season-2','Season 2 changes, tier set, stats and enchants'],
  ['Wowhead: Elemental stat priority','https://www.wowhead.com/ru/guide/classes/shaman/elemental/stat-priority-pve-dps','Mastery to 1200 rating, then Haste and Crit'],
  ['Wowhead: Elemental Season 2 raid tips','https://www.wowhead.com/ptr/guide/classes/shaman/elemental/midnight-season-2-raid-tips','Farseer on every boss']]],
 ['Rotation and second opinions',[
  ['Method: Elemental Shaman rotation','https://www.method.gg/guides/elemental-shaman/playstyle-and-rotation','Raid and M+ priority lists, openers and cooldown notes the trainer follows'],
  ['Icy Veins: Elemental Shaman guide','https://www.icy-veins.com/wow/elemental-shaman-pve-dps-guide','Season 2 overview and Farseer tuning'],
  ['Method: Elemental Shaman talents','https://www.method.gg/guides/elemental-shaman/talents','Which talents the single-target, raid-cleave and M+ Farseer builds take, and why'],
  ['GuildOrder: Elemental Shaman talents','https://guildorder.com/games/wow/talents/shaman-elemental','Spec-tree node data (patch 12.1.5)'],
  ['Icy Veins: Elemental Shaman builds','https://www.icy-veins.com/wow/elemental-shaman-pve-dps-spec-builds-talents','Farseer on everything in raid, generally ahead in Mythic+'],
  ['Archon: Elemental Shaman Mythic+ builds','https://www.archon.gg/wow/builds/elemental/shaman/mythic-plus/talents/high-keys/the-blinding-vale/this-week','Farseer usage and choice-node picks in high keys']]]
];
const THEORY=[
 ['th-model','The core idea: Lava Burst, then spend',`<p>Elemental is a builder-spender spec. Lightning Bolt, Chain Lightning and Lava Burst build Maelstrom; Elemental Blast and Earthquake spend it. <b>Master of the Elements</b> makes Lava Burst empower your next non-Fire spell by 15%, so you alternate: Lava Burst, then something stronger, never two Lava Bursts in a row (Method). <b>Flame Shock</b> has to be up because Lava Burst only always crits on a Flame Shocked target, and its ticks proc Lava Surge.</p>`],
 ['th-far','Farseer and Ancestors',`<p>Farseer\'s damage comes from Ancestors: Stormkeeper and Ancestral Swiftness each call one, Routine Communication adds random ones and Ancient Fellowship can chain them. They copy your single-target spells as a guaranteed-crit Lava Burst and your AoE spells as a 5-target Chain Lightning. That\'s why every cooldown goes out on cooldown, and why the Mythic+ AoE list picks Earthquake when Ancestors are up and Elemental Blast when they aren\'t.</p>`],
 ['th-cap','Never cap Maelstrom',`<p>With Farseer\'s Primordial Capacity the cap is 175 in Mythic+. Within 15 of it, Elemental Blast comes first so the next builder isn\'t wasted (Method).</p>`],
 ['th-cds','Cooldown order',`<p>Stormkeeper, then Ancestral Swiftness, then Ascendance. Hold Stormkeeper only for damage amps or more targets, and never for more than about 10 s. Ancestral Swiftness\'s cooldown only starts after the instant cast it gives you, so follow it with a spell that has a cast time, not Earth Shock (Method). Ascendance goes with trinket, potion and Bloodlust.</p>`],
 ['th-tier','The tier set',`<p><b>The trainer always assumes you have the full 4-piece bonus (so the 2-piece too).</b> Season 2\'s 2-piece makes Earth Shock, Earthquake and Elemental Blast deal 25% more damage. The 4-piece: when Stormkeeper or Lava Burst fades, your next 2 Lightning Bolts, Chain Lightnings or Lava Bursts deal 25% more damage and your next spender costs no Maelstrom. Method\'s tip: during cooldown windows, alternate builders and spenders even without enough Maelstrom, because the spender is free.</p>`],
 ['th-aoe','AoE',`<p>${V==='m'?'In Mythic+, Voltaic Blaze goes on cooldown on 2+ targets and spreads Flame Shock, which makes Lava Surge proc far more. 3–5 targets: Earthquake with Ancestors up, Elemental Blast without. 6+: always Earthquake.':'In raid, Method treats 3 targets like 4+: Lava Burst on Lava Surge, Earthquake when you can afford it, Chain Lightning otherwise. On 2 targets, Chain Lightning replaces Lightning Bolt.'} Wowhead notes Elemental struggles on 2-target raid bosses this season.</p>`],
 ['th-move','Movement',`<p>Elemental lacks quiet movement (Wowhead). Use Spiritwalker\'s Grace and Nature\'s Swiftness to keep casting, ask an Evoker for Time Spiral, and on the move fall back to instants: a Lava Surge Lava Burst, Earthquake on packs, a Flame Shock refresh.</p>`]
];
const CHART={title:'Maelstrom through the single-target opener',max:MSC,ticks:[0,60,90,125,175].filter(v=>v<=MSC),path:L=>{const pre=resPath(L);const P=[];L.forEach(([a,t0,t1],i)=>{P.push([t0,pre[i]]);const nx=i+1<L.length?pre[i+1]:pre[i];P.push([t1,nx])});return P},cap:'Builders push the bar up, Elemental Blast takes 90 off; the 4-piece makes the one after Stormkeeper fades free. Dashed line: 80, what Elemental Blast costs. Shaded: Ascendance.',band:[2,15],line:80};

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
