import iconData from './icons.json';
import talentData from './talents.json';
import buildList from './builds.json';
import { loadTalents } from '../../core/talentBuild';
import { $, rnd, ch, pick, R, sec, RM } from '../../core/util';
import type { FightState, SpecModule } from '../../engine/types';

/**
 * Retail Elemental Shaman: everything the shared retail engine needs to know about this spec
 * (spells, priority rules, combat model, HUD pieces and tab content).
 * E is the engine API (see src/engine/trainer.js).
 */
export function defineElemental(V: string, E: any): SpecModule {
const { baseFight, ttdOf, coreStep, burst, bolt, nova, renderSAO, aura } = E;
const NS='re'+V+'.';
/* Talents: the spells the imported build has (everything, until a build is imported). */
const GATES: Record<string,string[]>={SK:['Stormkeeper'],AS:['Ancestral Swiftness'],ASC:['Ascendance'],SWG:['Spiritwalker\'s Grace'],EQ:['Earthquake'],CL:['Chain Lightning'],EB:['Elemental Blast'],ES:['Earth Shock'],WS:['Wind Shear'],DEF:['Astral Shift'],FS:V==='m'?['Voltaic Blaze']:[]};
const TALENTS=loadTalents('elemental',talentData as any,buildList as any,'Farseer',GATES,{SK:'Stormkeeper',AS:'Ancestral Swiftness',ASC:'Ascendance',SWG:'Spiritwalker\'s Grace',EQ:'Earthquake',CL:'Chain Lightning',EB:'Elemental Blast',ES:'Earth Shock',WS:'Wind Shear',DEF:'Astral Shift',FS:V==='m'?'Voltaic Blaze':'Flame Shock'});
const TS=TALENTS.set;
const known=(k:string)=>(GATES[k]||[]).every(n=>TS.has(n));
const AN=TS.has('Call of the Ancestors');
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
 fsAoe:'Exactly 3 enemies, Master of the Elements isn\'t up and Flame Shock has under 6 s left: refresh it. It feeds Lava Surge and Inferno Arc (SimC).',
 lvbAoe3:'Exactly 3 enemies and Lava Surge has procced: an instant Lava Burst, which also gives Master of the Elements (SimC).',
 eqAncR:'3+ enemies, Ancestors are up and you can afford it: Earthquake. Ancestors copy it, so it beats Elemental Blast (SimC).',
 eq5R:'5+ enemies and you can afford it: Earthquake, whether or not Ancestors are up (SimC).',
 eq:'3+ enemies and you can afford it: Earthquake, your AoE spender.',
 eq5:'6+ enemies and you can afford it: Earthquake, whether or not Ancestors are up.',
 eqAnc:'3–5 enemies, Ancestors are up and you can afford it: Earthquake. Ancestors copy it, so it\'s worth more than Elemental Blast now.',
 ebNoAnc:'3–5 enemies, no Ancestors up and you can afford it: Elemental Blast. Without Ancestors to copy Earthquake, the single big hit is worth more.',
 cl:'3+ enemies and nothing else applies: Chain Lightning, your AoE builder.'
};
/** The priority list, then swapped for what the build has: Earth Shock for Elemental Blast, Chain Lightning or Lightning Bolt for Earthquake. */
function decide(o){if(!known('DEF'))o={...o,hit:false};const r=decide0(o);
 if(r[0]==='EB'&&!known('EB'))return known('ES')&&(o.ms>=60||o.free)?['ES',r[1]]:['LB','lb'];
 if(r[0]==='EQ'&&!known('EQ'))return known('CL')?['CL','cl']:['LB','lb'];
 if(r[0]==='CL'&&!known('CL'))return['LB','lb'];
 return r}
function decide0(o){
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
 if(V==='r'){
  /* SimC Farseer list at 3+ targets (profile talents: Master of the Elements, Elemental Blast, Call of the Ancestors) */
  if(s.targets===3&&!s.mote&&s.fs<6&&s.fsR) return['FS','fsAoe'];
  if(canEQ&&(s.anc>0||s.targets>=5)) return['EQ',s.anc>0?'eqAncR':'eq5R'];
  if(canEB&&s.targets<=4&&!(s.anc>0)) return['EB','ebNoAnc'];
  if(s.surge&&s.targets===3) return['LVB','lvbAoe3'];
  return['CL','cl'];
 }
 if(s.surge) return['LVB','lvbAoe'];
 if(s.targets>=6){if(canEQ) return['EQ','eq5']}
 else{if(s.anc>0&&canEQ) return['EQ','eqAnc'];if(!(s.anc>0)&&canEB) return['EB','ebNoAnc']}
 return['CL','cl'];
}
const NUDGE={def:'Look at your health and the Situation row first.',ws:'An enemy is casting, and your interrupt is off the GCD.',swg:'You have to move. One of your cooldowns lets you cast on the move.',
 moveLvb:'You have to move. A proc made one of your spells instant.',moveEq:'You have to move and there are several enemies. Which spender is instant?',moveFs:'You have to move. Check your DoT on the target.',move:'You have to move and nothing instant is worth it.',
 sk:'One of your cooldowns empowers your next two Lightning spells and is ready.',as:'Your Farseer cooldown is ready.',asc:'Your big 2-minute cooldown is ready.',
 vb:'More than one enemy, and a short cooldown that spreads your DoT is ready.',fs:'Look at the target\'s debuff.',ebCap:'Look at your Maelstrom bar: how close to the cap are you?',
 lvb:'No Master of the Elements buff, and you have a Lava Burst charge.',skLb:'Master of the Elements is up and you still have Stormkeeper charges.',ebMote:'Master of the Elements is up. What\'s your biggest single-target spender?',
 cl2:'Two targets and nothing special. What\'s your filler here?',lb:'Nothing special applies. What\'s your filler?',lvbAoe:'Several enemies and a proc made Lava Burst instant.',
 fsAoe:'Three enemies and a DoT that is running low.',lvbAoe3:'Three enemies and a proc made Lava Burst instant.',eqAncR:'Several enemies, Ancestors up and enough Maelstrom.',eq5R:'5+ enemies and enough Maelstrom.',eq:'Several enemies and enough Maelstrom.',eq5:'6+ enemies and enough Maelstrom.',eqAnc:'3–5 enemies, Ancestors up and enough Maelstrom.',ebNoAnc:'3–5 enemies, no Ancestors and enough Maelstrom.',cl:'Several enemies and nothing else applies.'};
function hintsFor(s){const[,rule]=decide(s);const H=[];
 H.push(s.hp<35&&s.hit?'Start with your health bar and the Situation row.':s.cast?'Look at the Situation row: an enemy is casting.':s.moving?'Look at the Situation row: you have to move.':'You\'re safe and standing still: a normal rotation decision.');
 H.push(`Cooldowns: Stormkeeper ${s.skR?'ready':'not ready'}, Ancestral Swiftness ${s.asR?'ready':'not ready'}, Ascendance ${s.ascR?'ready':'not ready'}.`);
 H.push(`${s.targets} ${s.targets===1?'enemy':'enemies'}: ${s.targets>=3?'use the AoE priority':'use the single-target priority'}. Maelstrom ${s.ms}/${MSC}, Flame Shock ${s.fs?s.fs+' s':'missing'}, Lava Burst charges ${s.lvb}.`);
 H.push(E.nudge(rule));return H}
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
/* ---------- Elemental combat model ---------- */
function newFight(focus){
 const f=baseFight(focus);
 f.log='Pull. Method\'s opener: Stormkeeper, Lava Burst, Ancestral Swiftness, Ascendance.';
 const x: FightState={hp:100,ms:0,fs:0,fsO:0,lvb:3,lvbT:0,surge:false,mote:false,sk:0,asc:0,anc:0,free:false,swgA:0,inst:false,
  moving:false,hit:false,cast:false,cd:{SK:known('SK')?0:1e9,AS:known('AS')?0:1e9,ASC:known('ASC')?0:1e9,SWG:known('SWG')?0:1e9,WS:known('WS')?0:1e9,FS:known('FS')?0:1e9}};
 x.mobs=f.mobs0;delete f.mobs0;x.targets=x.mobs.length;f.x=x;return f;
}
function onTargetDeath(f,notes){const x=f.x;x.fs=x.fsO>0&&x.mobs.length?x.fsO:0}
function onNewPack(f,notes){f.x.fs=0;f.x.fsO=0}
function view(f){const x=f.x;
 return{ms:Math.round(x.ms),targets:x.targets,fs:sec(x.fs),lvb:x.lvb,sk:x.sk,anc:sec(x.anc),ttd:ttdOf(f),hp:Math.round(x.hp),surge:x.surge,mote:x.mote,free:x.free,
 skR:x.cd.SK<=0,asR:x.cd.AS<=0,ascR:x.cd.ASC<=0,fsR:x.cd.FS<=0,swg:x.cd.SWG<=0,ws:x.cd.WS<=0,moving:x.moving&&!(x.swgA>0),hit:x.hit,cast:x.cast,asc:sec(x.asc),swgA:sec(x.swgA),lvbT:x.lvbT,
 cdT:Object.fromEntries(Object.entries(x.cd as Record<string, number>).map(([k,v])=>[k,Math.max(0,v)])),fid:f.id,mobs:x.mobs.map(m=>({...m,hp:Math.max(3,Math.round(m.hp))}))}}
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
 if(a==='LB'){const b=x.sk>0;st=(1+(b?1.5:0))*amp*(1+.75*ol());x.ms+=8+3*ol();if(b){x.sk--;if(!x.sk){x.free=true;notes.push('Stormkeeper fades: next spender free')}}if(AN&&R()<.05){x.anc=Math.max(x.anc,12);notes.push('an Ancestor answers your call')}}
 if(a==='CL'){const b=x.sk>0;const k=Math.min(5,n);st=.7*amp*(b?1.6:1);aoe=st;cap=4;x.ms+=4*k+(b?4*k:0);if(b){x.sk--;if(!x.sk){x.free=true;notes.push('Stormkeeper fades: next spender free')}}if(AN&&R()<.05){x.anc=Math.max(x.anc,12);notes.push('an Ancestor answers your call')}}
 if(a==='LVB'){if(x.surge)x.surge=false;else x.lvb--;st=(x.fs>0?1.9:1)*(x.asc>0?1.3:1);x.ms+=11;x.mote=true;if(x.lvb<3&&x.lvbT<=0)x.lvbT=8/hs}
 if(a!=='LVB'&&x.mote&&['LB','CL','EB','EQ','ES'].includes(a))x.mote=false;
 if(a==='EB'){spend(EBC);st=3.3*amp}
 if(a==='ES'){spend(60);st=2.0*amp}
 if(a==='EQ'){spend(EQC);st=.9*amp;aoe=.9*amp}
 if(a==='FS'){if(V==='m'){st=.6;aoe=.4;cap=5;x.fs=18;x.fsO=n>1?18:0}else{st=.3;x.fs=18}}
 if(a==='SK'){x.sk=2;x.anc=Math.max(x.anc,AN?12:0);notes.push(AN?'Stormkeeper: 2 empowered Lightning spells, and an Ancestor':'Stormkeeper: 2 empowered Lightning spells')}
 if(a==='AS'){x.anc=Math.max(x.anc,AN?12:0);x.inst=true;notes.push(AN?'an Ancestor joins you; your next cast is instant':'your next cast is instant')}
 if(a==='ASC'){x.asc=15;x.fs=18;x.fsO=n>1?18:0;st=1.6;aoe=1.0;cap=5;notes.push('Ascendance: Flame Shock and Lava Burst on up to 6 enemies')}
 if(a==='SWG'){x.swgA=15;x.moving=false}
 if(a==='WS'){if(x.cast)notes.push('interrupted');x.cast=false}
 if(a==='DEF'){x.hit=false}
 if(INSTANT.includes(a)||(a==='LVB'&&dt<1.2)||instNow)x.moving=false;
 x.ms=Math.max(0,x.ms);if(x.ms>MSC){notes.push('Maelstrom capped: some was wasted');x.ms=MSC}
 if(dt>0){
  const t1=Math.min(dt,x.fs),t2=Math.min(dt,x.fsO);st+=.3*t1;aoe+=.25*t2;
  const ticks=(t1+t2*Math.min(5,n-1))/(V==='m'?1.74:2);if(!x.surge&&ticks>0&&R()<1-Math.pow(.9,ticks)){x.surge=true;notes.push('Lava Surge')}
  if(x.anc>0){const t=Math.min(dt,x.anc);st+=.55*t;aoe+=(n>=2?.4:0)*t;const end=x.anc-dt<=0;x.anc=Math.max(0,x.anc-dt);if(end&&AN&&R()<.2){x.anc=12;notes.push('Ancient Fellowship: another Ancestor')}}
  x.fs=Math.max(0,x.fs-dt);x.fsO=Math.max(0,x.fsO-dt);x.asc=Math.max(0,x.asc-dt);x.swgA=Math.max(0,x.swgA-dt);
  if(x.lvb<3){x.lvbT-=dt;while(x.lvbT<=0&&x.lvb<3){x.lvb++;x.lvbT+=8/hs}if(x.lvb>=3)x.lvbT=0}
  for(const k in x.cd)x.cd[k]-=dt;
 }
 coreStep(f,a,dt,st,aoe,cap,notes,{instant:INSTANT.includes(a)||dt<1.2});
}
/** Random practice states only offer what the build has. */
function genState(){const s=genState0();
 if(!known('SK'))s.skR=false;if(!known('AS'))s.asR=false;if(!known('ASC'))s.ascR=false;if(!known('SWG'))s.swg=false;if(!known('FS'))s.fsR=false;if(!known('WS'))s.ws=false;if(!known('SK'))s.sk=0;if(!AN)s.anc=0;
 return s}
function genState0(){const s={...DEF_ST};
 s.ms=pick([0,20,40,55,60,75,90,110,140,165,175]);s.targets=ch(.45)?1:pick([2,3,4,5,6,8]);s.fs=pick([0,3,5,8,14,18]);s.lvb=rnd(0,3);s.sk=ch(.3)?rnd(1,2):0;s.anc=ch(.35)?rnd(1,6):0;
 s.ttd=pick([5,10,20,60]);s.hp=ch(.15)?pick([15,25,30]):pick([50,70,90]);s.surge=ch(.25);s.mote=ch(.35);s.free=ch(.12);s.skR=ch(.2);s.asR=ch(.25);s.ascR=ch(.12);s.fsR=ch(.6);s.swg=ch(.5);s.ws=ch(.6);
 s.moving=ch(.1);s.hit=ch(.25);s.cast=ch(.1);return s}
const CAT={
 safe:{n:'Survival, movement and interrupts',r:['def','ws','swg','moveLvb','moveEq','moveFs','move'],f:V==='m'?'big':'adds',tip:'Health and the Situation row first. Wind Shear casts. On the move: Spiritwalker\'s Grace if it\'s ready, otherwise only instants (Lava Surge, Earthquake, Flame Shock).'},
 cds:{n:'Stormkeeper, Ancestral Swiftness and Ascendance',r:['sk','as','asc'],f:V==='m'?'mboss':'boss',tip:'Stormkeeper, Ancestral Swiftness and Ascendance on cooldown, in that order. Hold Stormkeeper for more targets only up to about 10 s.'},
 st:{n:'Single target: Lava Burst, Master of the Elements and spenders',r:['fs','ebCap','lvb','skLb','ebMote','cl2','lb'],f:V==='m'?'mboss':'boss',tip:'Flame Shock under 6 s. Elemental Blast within 15 of the cap. Lava Burst when Master of the Elements isn\'t up, then spend the buff on Elemental Blast (or a Stormkeeper bolt). Otherwise Lightning Bolt.'},
 aoe:{n:'AoE: Earthquake, Chain Lightning and spreads',r:V==='m'?['vb','lvbAoe','eq','eq5','eqAnc','ebNoAnc','cl']:['fsAoe','eqAncR','eq5R','ebNoAnc','lvbAoe3','cl'],f:V==='m'?'pack':'adds',tip:V==='m'?'Voltaic Blaze on cooldown. Lava Surge: Lava Burst. 3–5 targets: Earthquake with Ancestors up, Elemental Blast without; 6+: always Earthquake. Otherwise Chain Lightning.':'3+ targets (SimC): Flame Shock at exactly 3 when it runs low; Earthquake with Ancestors up or at 5+; Elemental Blast at 3–4 without Ancestors; Lava Burst on Lava Surge at exactly 3; otherwise Chain Lightning.'}
};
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
const BAR1=['LB','LVB','EB','FS','CL','EQ','SK','AS','ASC','ES','SWG'].filter(known),BAR2=['WS','DEF','MOVE'].filter(known);
const GLY={mote:AGL.EB,sk:AGL.SK,anc:AGL.AS,asc:AGL.ASC,swg:AGL.SWG,fs:AGL.FS};
const DEB=[['fs','#fdba74','#7f1d1d','Flame Shock','fs']];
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
 const sit=(on,ic,c,yes,no)=>`<div class="sit${on?' on':''}" data-ic="${ic}" style="--sc:${c}">${E.SIT[ic]}<span>${on?yes:no}</span></div>`;
 $('chips').innerHTML=sit(s.moving,'move','#2563eb','MUST MOVE','Standing still')+sit(s.hit,'hit','#dc2626','TAKING DAMAGE','Not being hit')+sit(s.cast,'cast','#7c3aed','ENEMY CASTING','No cast to interrupt');
}
function tutorSteps(o){
 const s={...o},L=[];const aoe=s.targets>=3;const canEB=s.ms>=EBC||s.free,canEQ=s.ms>=EQC||s.free;
 const add=(area,q,a,mk,act?)=>L.push({area,q,a,mk,act});
 const chk=(ok,act,area,need,miss,lab)=>{if(!known(act))return false;add(area,lab||`${SP[act].n}?`,ok?`Yes: ${need}.`:`Not this one: ${miss.filter(Boolean).join(', ')}.`,ok?'y':'n',ok?act:null);return ok};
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
 if(V==='r'){
  if(s.targets===3){if(chk(!s.mote&&s.fs<6&&s.fsR,'FS',['tgtL'],'exactly 3 enemies and Flame Shock is running low',[s.mote&&'Master of the Elements is up',!s.mote&&s.fs>=6&&'Flame Shock has time left',!s.fsR&&'Flame Shock is on cooldown'],'Flame Shock?'))return L}
  add(['auras'],'Are Ancestors up?',s.anc>0?`Yes, ${s.anc} s: they copy Earthquake.`:'No.','i');
  if(chk(canEQ&&(s.anc>0||s.targets>=5),'EQ',['mpBar'],s.anc>0?'Ancestors are up and you can afford it':'5+ enemies and you can afford it',[!canEQ&&`only ${s.ms} Maelstrom (needs ${EQC})`,canEQ&&s.targets<5&&!(s.anc>0)&&'fewer than 5 enemies and no Ancestors'],'Earthquake?'))return L;
  if(chk(canEB&&s.targets<=4&&!(s.anc>0),'EB',['mpBar'],'3 to 4 enemies, no Ancestors, and you can afford it',[!canEB&&`only ${s.ms} Maelstrom (needs ${EBC})`,s.anc>0&&'Ancestors are up',s.targets>4&&'5+ enemies'],'Elemental Blast?'))return L;
  if(chk(s.surge&&s.targets===3,'LVB',['sao'],'exactly 3 enemies and Lava Surge: instant Lava Burst',[!s.surge&&'no Lava Surge',s.surge&&s.targets!==3&&'Lava Burst on a Surge proc is only for exactly 3 enemies'],'Lava Surge?'))return L;
  chk(true,'CL',['tgtL'],'your AoE filler',[],'Otherwise?');return L;
 }
 if(chk(s.surge,'LVB',['sao'],'Lava Surge: instant Lava Burst',['no Lava Surge'],'Lava Surge?'))return L;
 if(V==='r'){if(chk(canEQ,'EQ',['mpBar'],'you can afford it',[`only ${s.ms} Maelstrom (needs ${EQC})`],'Earthquake?'))return L}
 else if(s.targets>=6){if(chk(canEQ,'EQ',['mpBar'],'6+ enemies and you can afford it',[`only ${s.ms} Maelstrom (needs ${EQC})`],'Earthquake?'))return L}
 else{add(['auras'],'Are Ancestors up?',s.anc>0?`Yes, ${s.anc} s: they copy Earthquake.`:'No.','i');
  if(s.anc>0){if(chk(canEQ,'EQ',['mpBar'],'Ancestors are up and you can afford it',[`only ${s.ms} Maelstrom`],'Earthquake?'))return L}
  else if(chk(canEB,'EB',['mpBar'],'no Ancestors, and you can afford it',[`only ${s.ms} Maelstrom (needs ${EBC})`],'Elemental Blast?'))return L}
 chk(true,'CL',['tgtL'],'your AoE filler',[],'Otherwise?');return L;
}
/* ---------- Elemental (retail) tab content ---------- */
const CLS={
 cls:'Shaman',col:'#0070DD',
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
/** Columns in the main action bar (0 = the stylesheet default). */
const BAR_COLS=0;

const ICONS = iconData.icons;
return { ICONS, BAR_COLS, NS, MSC, EBC, EQC, SP, COST, CAST, CDMAX, RULE, decide, NUDGE, hintsFor, VARS, BOOL, MX, MY, DEF_ST, newFight, onTargetDeath, onNewPack, view, INSTANT, simStep, genState, CAT, descState, ZAP, AGL, BAR1, BAR2, GLY, DEB, CDK, cdTimes, onCd, chargeOf, CASTS, blockOf, glowOf, ERR, NOGCD, spellFx, renderRes, tutorSteps, CLS, TUT, LAD, ROT, WINS, resPath, RESN, TAL, SPELLS, ST, STNOTE, BP, CONS, SRC, THEORY, CHART, TALENTS };
}
