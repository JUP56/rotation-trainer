import iconData from './icons.json';
import { gameIcon } from '../../core/gameIcons';
import { readWeapons, twoHanded, WEAPON_LABEL, type Weapons } from '../../core/weapons';
import { floatText, burst, bolt, drop, patch, power } from '../../render/domFx';
import { $, store, rnd, ch, pick, R, rr, RM } from '../../core/util';
import type { Fight, FightState, EnergyPath, SpecModule } from '../../engine/types';

/**
 * WoW Forever Retribution Paladin (Seal of Command + Unsealed Wrath): what the shared
 * engine needs to know about this spec (spells, priority rules, combat model,
 * HUD pieces and tab content).
 * The priority list comes from Warcraft Tavern's and wowtbc.gg's guides. Mana costs,
 * cooldown lengths, Unsealed Wrath's stacking and the talent point split are NOT
 * published anywhere I could read, so those are model assumptions and the page says so.
 * E is the engine API (see src/engine/trainer.js).
 */
export function definePaladin(V: string, E: any): SpecModule {
const { aura } = E;
const tag=k=>`<span class="tag" style="background:${SP[k].c};color:${SP[k].t}">${k}</span>`;
const NS='pl.';
// Main-hand speed decides the main Seal and the twist in WoWSims (docs/forever-paladin-research): without Unsealed Wrath, Seal of Righteousness beats
// Seal of Command below about 2.9 s and Command wins above it; with Unsealed Wrath, the Seal of Fury twist beats the Seal of Command twist on a
// 2.0 s weapon. The trainer teaches the Seal of Command twist (the sim's list for the build it is built on) and says when your weapon differs.
const WDEF: Weapons={mh:'twohand',oh:'none',speed:3.6};
const W=readWeapons('forever-paladin',WDEF);
const WEAPONS={key:'forever-paladin',def:WDEF,w:W,note:(w:Weapons):string|null=>
 !twoHanded(w)?`The trainer's rotation is WoWSims' list for a two-hander; you hold ${WEAPON_LABEL[w.mh].toLowerCase()}${w.oh==='none'?'':' and '+WEAPON_LABEL[w.oh].toLowerCase()}. The sim has no list for that, so the rotation here is not verified for your weapons.`
 :w.speed<=2.2?`On a ${w.speed.toFixed(1)} s two-hander WoWSims twists Seal of Righteousness with Seal of Fury instead of Seal of Command (about 3% more damage there). The trainer still teaches the Seal of Command twist; treat Judgement and Holy Strike timing as right but the seal swap as approximate for your weapon.`
 :w.speed<2.9?`On a ${w.speed.toFixed(1)} s two-hander the Seal of Command twist is still right with Unsealed Wrath. Without Unsealed Wrath, Seal of Righteousness would beat Seal of Command at this speed (WoWSims, 0.6 to 5%).`
 :null};

const SP={
 SOC:{n:'Seal of Command',k:'1',c:'#b45309',t:'#fff'}, SOR:{n:'Seal of Righteousness',k:'2',c:'#ca8a04',t:'#1b1428'},
 SOTC:{n:'Seal of the Crusader',k:'3',c:'#0e7490',t:'#fff'}, JUD:{n:'Judgement',k:'4',c:'#f59e0b',t:'#1b1428'},
 HS:{n:'Holy Strike',k:'5',c:'#dc2626',t:'#fff'}, CON:{n:'Consecration',k:'6',c:'#65a30d',t:'#fff'},
 HOW:{n:'Hammer of Wrath',k:'7',c:'#7c2d12',t:'#fff'}, EXO:{n:'Exorcism',k:'8',c:'#7c3aed',t:'#fff'},
 HOJ:{n:'Hammer of Justice',k:'9',c:'#0284c7',t:'#fff'}, HL:{n:'Holy Light',k:'0',c:'#fde68a',t:'#1b1428'},
 MP:{n:'Mana Potion',k:'Q',c:'#2563eb',t:'#fff'}, AA:{n:'Auto-attack (wait)',k:'W',c:'#64748b',t:'#fff'},
 DEF:{n:'Survive: Divine Shield',k:'E',c:'#94a3b8',t:'#1b1428'}, MOVE:{n:'Get back in range',k:'R',c:'#475569',t:'#fff'}
};
// Model costs in % of your mana pool. NOT from a source: only the order of magnitude is meant
// (Seals and Consecration are the expensive buttons, Judgement and Hammer of Wrath the cheap ones).
const COST={SOC:12,SOR:12,SOTC:8,JUD:6,HS:9,CON:18,HOW:6,EXO:9,HOJ:8,HL:20,MP:0,AA:0,DEF:0,MOVE:0};
const MELEE=['HS','HOW','HOJ'];
// WoWSims' list swaps seals only when Judgement will not be ready before the swing and the next global cooldown (3.6 s weapon and 1.5 s GCD there);
// this model's swing is about 2.5 s, so Judgement must be at least this many seconds from ready.
const SWAP_GAP=3;
const jwait=s=>s.jud?0:s.cdT?s.cdT.JUD:99; // seconds until Judgement is ready (the ability map gives no timer: far)
const RULE={
 def:'Health under 35% while you\'re being hit: survive first. Divine Shield is the priority defensive (Warcraft Tavern): Divine Protection and Blessing of Protection stop you attacking, and all three cause Forbearance. Then a Healthstone or potion.',
 defHL:'Health under 35% and you\'re being hit, but Divine Shield is on cooldown (it causes Forbearance and is long): heal through it with Holy Light while you still have mana.',
 heal:'Health under half and nothing is hitting you: Holy Light now. While leveling, mana is an extension of your health bar (Icy Veins), so spending it to stay alive beats resting. It isn\'t an option while you\'re still being hit hard: that\'s the Survive rule.',
 move:'You\'re out of melee range: Holy Strike and Hammer of Wrath won\'t work. Get back to the target; your swing timer and seals do nothing while you\'re away.',
 hoj:'The enemy is casting and Hammer of Justice is ready: stun it to stop the cast. A landed cast usually costs the group more than one global cooldown of damage.',
 mp:'Mana under 20% and a Mana Potion is ready: drink it now (off the GCD, and it shares nothing with your seals). Major Mana Potion is on the MythicSim cooldown list.',
 sotc:'Boss or elite that will live 40 s or more, and the pull hasn\'t started: Seal of the Crusader first. It\'s weak on its own; its Judgement raises your Holy damage to the target, and only one Judgement per Paladin can sit on an enemy (Warcraft Tavern).',
 judC:'Seal of the Crusader is up before the pull: open the fight with Judgement of the Crusader. In Forever, Judgement no longer consumes the Seal, so Command goes back up afterwards without losing the debuff.',
 socOpen:'Short fight (target lives under 40 s): skip Seal of the Crusader and put up Seal of Command, your main Seal, before the pull.',
 judOpen:'Seal of Command is up and the pull is about to start: open with Judgement. It no longer consumes the Seal in Forever, so it\'s free value.',
 soc:'Neither Seal of Command nor Seal of Righteousness is up (Seal of the Crusader doesn\'t count: its Judgement is on the target now): Seal of Command, your default (Warcraft Tavern, wowtbc.gg). It scales with Spell Power and weapon damage, and judging it deals a chunk of Holy damage. Judgement no longer consumes it, so you only recast when it has gone.',
 uw:'3 Unsealed Wrath stacks and Judgement, Holy Strike and Hammer of Wrath are all on cooldown: swap to Seal of Righteousness for your next swing (Warcraft Tavern; wowtbc.gg calls the same swap "twisting"). WoWSims\' list does the swap after those buttons and only when Judgement will not be ready before the swing, so Judgement unleashes the stored Seal of Command. Then put Seal of Command back up.',
 jud:'Judgement is ready: cast it on cooldown. It no longer consumes your Seal, and Sanctified Judgement can refund part of the Seal\'s mana cost, so it pays for itself.',
 conAoe:'Two or more enemies and no Consecration under them: Consecration first. It deals moderate damage to the first 4 enemies that enter it and very low damage to the rest (Blizzard\'s deep dive), so it\'s your AoE button.',
 how:'Hammer of Wrath is ready and the target is under 20% health: use it. Champion of the Light makes it usable in PvE (Warcraft Tavern); wowtbc.gg and the MythicSim list both cast it only in the last 20%.',
 hs:'Holy Strike is ready: instant Holy damage from 50% of weapon damage (Blizzard). Sacred Arbiter adds 20% to it and refreshes every Judgement on the target. It\'s your button between Judgements.',
 con:'Consecration has fallen off, the fight has a while to go: put it back down (WoWSims keeps casting it down to 10% mana, so only the cost stops it). Both guides list "maintain Consecration" in the single-target order, after Holy Strike.',
 exo:'The target is Undead (or a Demon, per wowtbc.gg) and Exorcism is ready: cast it. It\'s the last button on the list and only works on those creature types.',
 aa:'Nothing else is ready or worth the mana: let your swings work. A two-handed Retribution Paladin\'s auto-attacks, with the Seal riding on them, are most of the damage between buttons.'
};
const ruleTx=r=>{if(!r.startsWith('low:'))return RULE[r];const k=r.slice(4);
 return `The right press is ${SP[k].n}, but you don\'t have the mana for it. Retribution runs on mana rather than a resource it builds (Warcraft Tavern), so lean on auto-attacks while Benediction, Sanctified Judgement and Holy Conduit pay some back, instead of pressing something weaker that also costs mana.`};
function decide(o){
 const s={...o};
 const need=(a,r)=>s.mana>=COST[a]?[a,r]:['AA','low:'+a];
 if(s.hp<35&&s.hit){if(s.ds)return['DEF','def'];if(s.mana>=COST.HL)return['HL','defHL']}
 if(s.hp<50&&!s.hit&&s.mana>=COST.HL) return['HL','heal'];
 if(s.moving) return['MOVE','move'];
 if(s.cast&&s.hoj&&s.mana>=COST.HOJ) return['HOJ','hoj'];
 if(s.mp&&s.mana<20) return['MP','mp'];
 if(s.st){
  if(s.ttd>=40){return s.sotc?need('JUD','judC'):need('SOTC','sotc')}
  return s.soc?need('JUD','judOpen'):need('SOC','socOpen');
 }
 if(!s.soc&&!s.sor) return need('SOC','soc');
 if(s.jud) return need('JUD','jud');
 if(s.targets>=2&&s.con<=0&&s.ttd>=8) return need('CON','conAoe');
 if(s.how) return need('HOW','how');
 if(s.hs) return need('HS','hs');
 if(s.soc&&s.uw>=3&&jwait(s)>=SWAP_GAP) return need('SOR','uw');
 if(s.con<=0&&s.ttd>=10) return need('CON','con');
 if(s.exo) return need('EXO','exo');
 return['AA','aa'];
}
const NUDGE={
 def:'Your health is under 35% and you\'re being hit. Damage can wait.',
 defHL:'Your health is under 35% and you\'re being hit, but your bubble is on cooldown. Mana can still buy health.',
 heal:'Your health is under half and nothing is hitting you. What does mana buy you right now?',
 move:'Look at the Situation row. Can your melee buttons reach the target right now?',
 hoj:'The enemy is casting something, and you have a stun that stops a cast.',
 mp:'Your mana is nearly gone and a consumable that restores it is ready.',
 sotc:'The pull hasn\'t started and the target will live a long time. Which Seal carries a debuff worth having?',
 judC:'You have the debuff Seal up before the pull. What turns it into the debuff?',
 socOpen:'The pull hasn\'t started and the target won\'t live long. Which is your main Seal?',
 judOpen:'Your main Seal is up and the pull is about to start. What opens it?',
 soc:'Check your buff bar: is Seal of Command (or the Righteousness swap) up? Seal of the Crusader doesn\'t count.',
 uw:'Check the Unsealed Wrath stacks on your buff bar. What do they ask you to do with your Seal?',
 jud:'Look at the cooldowns: one button is ready that doesn\'t cost your Seal anymore.',
 conAoe:'There is more than one enemy and nothing burning under them.',
 how:'The target is almost dead and a ranged-looking Hammer is ready.',
 hs:'Nothing special is up, and your instant Holy melee strike is ready.',
 con:'Nothing is ready and the ground under the target is empty.',
 exo:'The target is Undead or a Demon and your demon-and-undead spell is ready.',
 aa:'Nothing is ready and nothing is worth the mana. What does the sword do on its own?'
};
const nudge=r=>r.startsWith('low:')?`The right ability costs mana (about ${COST[r.slice(4)]}% in this model) and you have less than that. Look at your mana bar.`:NUDGE[r];

const VARS={
 uw:{l:'Unsealed Wrath stacks',v:[0,1,2,3]},
 mana:{l:'Mana %',v:[100,90,80,70,60,50,40,30,20,10,0]},
 con:{l:'Consecration (s left)',v:[0,2,4,6,8]},
 targets:{l:'Enemies',v:[1,2,3,4,5]},
 ttd:{l:'Target lives (s)',v:[3,5,8,10,15,30,40,60,90]},
 hp:{l:'Health %',v:[100,80,60,40,30,20,10]}
};
const BOOL={ds:'Divine Shield ready',soc:'Seal of Command up',sor:'Seal of Righteousness up',sotc:'Seal of the Crusader up',jud:'Judgement ready',hs:'Holy Strike ready',how:'Hammer of Wrath usable',exo:'Exorcism usable',hoj:'Hammer of Justice ready',mp:'Mana Potion ready',st:'Before the pull',moving:'Out of range',hit:'Taking damage',cast:'Enemy casting'};
/* ---------- map ---------- */
const MX='uw',MY='mana',MAPN='ability map';
/* ---------- state ---------- */
const DEF_ST={mana:70,uw:0,con:0,ttd:90,hp:90,targets:1,st:false,soc:true,sor:false,sotc:false,jud:false,hs:false,how:false,exo:false,hoj:true,ds:true,mp:true,moving:false,hit:false,cast:false}; /* ---------- combat simulator: each state follows from the last ---------- */
// Cooldown lengths are model assumptions, except Judgement: 8 s (10 s less 2 for Improved Judgement 2/2, which the trainer's build holds), which is what WoWSims' Unsealed Wrath build casts (23 a fight). Imported builds don't change practice.
const CDMAX={JUD:8,HS:10,HOW:6,EXO:15,HOJ:60,MP:120,DEF:300};
const EV_RATE={raid:{mv:.04,hit:.06,cast:.03},dungeon:{mv:.05,hit:.1,cast:.1},world:{mv:.06,hit:.09,cast:.09}};
function newFight(focus){
 if(!EV_RATE[focus])focus='raid';
 const f: Fight={focus,t:0,n:0,adv:0,over:0,log:'You\'re at full mana before the pull, with no Seal up. The pull starts with you.'};
 const x: FightState={hp:Math.round(rr(65,100)),m:100,uw:0,uwf:0,con:0,seal:'none',st:true,moving:false,hit:false,cast:false,
  cd:{JUD:0,HS:0,HOW:0,EXO:R()<.5?0:rr(3,14),HOJ:0,DEF:R()<.15?rr(30,280):0,MP:R()<.25?rr(30,110):0}};
 f.id=Math.random();f.mid=0;f.kills=0;
 const mob=n=>({id:++f.mid,n,hp:n==='Boss'?100:rr(90,100),u:R()<.3});
 if(focus==='raid'){x.mobs=[{...mob('Boss'),boss:1,u:R()<.3}]}
 else if(focus==='dungeon'){f.packs=Math.floor(rr(2,4))-1;f.packN=1;f.packT=f.packs+1;x.mobs=[{...mob('Elite'),k:2.2},...Array.from({length:Math.floor(rr(1,4))},()=>mob('Pack mob'))]}
 else{f.pool=Math.floor(rr(3,5));const k=Math.min(f.pool,Math.floor(rr(1,3)));f.pool-=k;x.mobs=Array.from({length:k},()=>mob('Enemy'))}
 x.targets=x.mobs.length;f.x=x;return f;
}
// how fast the current target loses health (% per second), used for the "target lives" estimate
function rateOf(f,m){const fo=f.focus;if(m.boss)return 1.4;if(fo==='raid')return 9;if(fo==='dungeon')return 7/(m.k||1);return 5}
const sec=v=>Math.max(0,Math.ceil(v-.05));
function view(f){const x=f.x,T=x.mobs[0];
 return{mana:Math.floor(x.m),uw:x.uw,con:sec(x.con),soc:x.seal==='SOC',sor:x.seal==='SOR',sotc:x.seal==='SOTC',
 ttd:T?Math.max(1,Math.round(T.hp/rateOf(f,T))):0,hp:Math.round(x.hp),targets:x.targets,st:x.st,
 jud:x.cd.JUD<=0,hs:x.cd.HS<=0,how:x.cd.HOW<=0&&!!T&&T.hp<20,exo:x.cd.EXO<=0&&!!T&&!!T.u,hoj:x.cd.HOJ<=0,ds:x.cd.DEF<=0,mp:x.cd.MP<=0,moving:x.moving,hit:x.hit,cast:x.cast,
 cdT:Object.fromEntries(Object.entries(x.cd as Record<string, number>).map(([k,v])=>[k,Math.max(0,v)])),fid:f.id,mobs:x.mobs.map(m=>({...m,hp:Math.max(3,Math.round(m.hp))}))}}
const SC_B=.27,SC_D=1.1,SC_W=2.2;
const DMG=['JUD','HS','CON','HOW','EXO'];
function simStep(f,a,rule){
 const x=f.x,ev=E.ev(EV_RATE[f.focus]||EV_RATE.raid),notes=[],fo=f.focus;
 const T=x.mobs[0];
 const dt={MP:0,JUD:0,MOVE:2,AA:2}[a]??1;
 // Unsealed Wrath: the swing after a Righteousness swap spends the stacks and the Seal (model assumption)
 let burst=0;
 if(x.seal==='SOR'&&a!=='SOR'&&!x.st&&dt>0&&!x.moving&&a!=='DEF'&&a!=='MOVE'){burst=2.2;x.uw=0;x.uwf=0;x.seal='none';notes.push('Unsealed Wrath fired and the Seal is spent')}
 x.m-=COST[a]||0;
 if(CDMAX[a])x.cd[a]=CDMAX[a];
 let direct={JUD:.9,HS:1.2,HOW:1.6,EXO:T&&T.u?1.8:1.1}[a]||0;
 if(a==='SOC')x.seal='SOC';
 if(a==='SOR')x.seal='SOR';
 if(a==='SOTC')x.seal='SOTC';
 if(a==='JUD'){x.m+=5;notes.push('Sanctified Judgement refunded some mana')}
 if(a==='CON')x.con=8;
 if(a==='HOJ'){if(x.cast)notes.push('the cast was stopped');x.cast=false}
 if(a==='HL')x.hp=Math.min(100,x.hp+35);
 if(a==='MP')x.m+=30;
 if(a==='DEF'){x.hit=false;x.hp=Math.min(100,x.hp+20)}
 if(a==='MOVE')x.moving=false;
 if(DMG.includes(a)&&x.st)x.st=false;
 x.m=Math.max(0,Math.min(100,x.m));
 // time passes: swings, mana, Consecration, damage over time
 let dot=0,auto=0;
 if(dt>0&&T&&!x.st){const ticks=t=>Math.max(0,Math.min(dt,t));
  auto=(x.moving?0:.8*dt*({SOC:1.25,SOR:1.1,SOTC:1,none:.9}[x.seal]||.9));
  dot=.28*ticks(x.con)*(1+.5*(Math.min(4,x.targets)-1));
  if(x.seal==='SOC'&&!x.moving){x.uwf=Math.min(3,x.uwf+dt/2.5);x.uw=Math.floor(x.uwf+1e-6)}}
 if(dt>0){const before=x.m;x.m+=1.6*dt;if(x.m>100){if(before>=96)notes.push('mana full: some regen was wasted');x.m=100}
  if(x.con>0&&x.con-dt<=0&&!x.st)notes.push('Consecration ran out');
  x.con=Math.max(0,x.con-dt);for(const k in x.cd)x.cd[k]-=dt}
 const mine=direct+auto+dot+burst;
 const sc=m=>m.boss?SC_B:fo==='world'?SC_W:SC_D;
 if(T)T.hp-=mine*sc(T)/(T.k||1);
 if(dt>0){
  if(fo==='raid')x.mobs.forEach(m=>m.hp-=m.boss?rr(.45,.75)*dt:rr(5,8)*dt);
  if(fo==='dungeon')x.mobs.forEach(m=>m.hp-=rr(3,4.5)*dt/(m.k||1));
 }
 // the fight moves on
 if(dt>0&&!x.st){
  if(x.moving&&a!=='MOVE'){if(R()<.5)x.moving=false}else if(!x.moving&&R()<ev.mv*dt){x.moving=true;notes.push('the target moved out of melee range')}
  if(x.cast){if(R()<.6){x.cast=false;notes.push('the enemy\'s cast went off')}}else if(R()<ev.cast*dt){x.cast=true;notes.push('the enemy starts casting')}
  const hitP=ev.hit*dt*(fo==='world'?1+.25*(x.mobs.length-1):1);
  if(x.hit){if(R()<.4)x.hit=false}else if(a!=='DEF'&&R()<hitP){x.hit=true;notes.push('you\'re taking damage')}
  x.hp=Math.max(6,Math.min(100,x.hp+(x.hit?-rr(4,11):rr(1.5,4))*dt));
 }
 const dead=x.mobs.filter(m=>m.hp<=0);
 if(dead.length){const tgtDied=T&&T.hp<=0;x.mobs=x.mobs.filter(m=>m.hp>0);f.kills+=dead.length;
  notes.push(dead.some(m=>m.boss)?'the Boss is dead':dead.length>1?`${dead.length} enemies died`:`${dead[0].n==='Pack mob'?'a pack mob':dead[0].n==='Elite'?'the elite':dead[0].n==='Add'?'an add':'an enemy'} died`);
  if(tgtDied){x.cast=false}}
 // reinforcements
 if(fo==='raid'){const b=x.mobs.find(m=>m.boss);if(b&&x.mobs.length===1&&b.hp>15&&b.hp<85&&dt>0&&R()<.05){const k=R()<.7?1:2;for(let i=0;i<k;i++)x.mobs.push({id:++f.mid,n:'Add',hp:100,u:R()<.3});notes.push(k>1?`${k} adds join the fight`:'an add joins the fight')}}
 if(fo==='dungeon'&&!x.mobs.length&&f.packs>0){f.packs--;f.packN++;x.mobs=[{id:++f.mid,n:'Elite',hp:rr(95,100),k:2.2,u:R()<.3},...Array.from({length:Math.floor(rr(1,4))},()=>({id:++f.mid,n:'Pack mob',hp:rr(90,100),u:R()<.3}))];
  x.moving=x.hit=x.cast=false;x.m=Math.min(100,x.m+10);for(const k in x.cd)x.cd[k]-=12;notes.push('the tank pulls the next pack')}
 if(fo==='world'&&f.pool>0&&x.mobs.length<5&&(!x.mobs.length||(dt>0&&R()<.08))){const k=Math.min(f.pool,5-x.mobs.length,x.mobs.length?1:Math.floor(rr(1,3)));for(let i=0;i<k;i++)x.mobs.push({id:++f.mid,n:'Enemy',hp:rr(90,100),u:R()<.3});f.pool-=k;notes.push(k>1?`${k} more enemies join`:'another enemy joins')}
 x.targets=x.mobs.length;
 if(!x.mobs.length||f.n>=160){f.over=1;notes.push('all enemies are dead')}
 f.t+=dt;f.n++;
 const txt=a==='AA'?`Swung away (${dt} s)`:`${SP[a].n}${dt>0?` (${dt} s)`:' (off the GCD)'}`;
 f.log=`Last: ${txt}${notes.length?' · '+notes.join(' · '):''}`;
}
function genState(){
 const s={...DEF_ST};
 s.mana=pick([0,10,15,20,30,40,50,60,70,80,90,100]);
 const q=R();s.soc=q<.6;s.sor=!s.soc&&q<.7;s.sotc=!s.soc&&!s.sor&&q<.78;
 s.uw=s.soc?pick([0,0,1,2,3,3]):pick([0,0,1]);s.con=pick([0,0,0,3,6,8]);
 s.ttd=pick([4,6,8,10,15,30,45,60,90,90]);s.hp=ch(.15)?pick([15,25,30,45]):pick([50,70,85,100]);
 s.targets=ch(.6)?1:rnd(2,5);s.st=ch(.08);
 s.jud=ch(.35);s.hs=ch(.4);s.how=ch(.12);s.exo=ch(.12);s.hoj=ch(.5);s.ds=ch(.6);s.mp=ch(.3);
 s.moving=ch(.06);s.hit=ch(.25);s.cast=ch(.08);
 return s;
}
/* ---------- practice ---------- */
const CAT={
 safe:{n:'Survival, range and stuns',r:['def','defHL','heal','move','hoj'],f:'world',tip:'Check the Situation row and your health bar first. Under 35% while being hit: Divine Shield, or Holy Light if the bubble is down. Under half and not being hit: Holy Light. Out of range: just get back. Enemy casting with Hammer of Justice ready: stun it.'},
 open:{n:'Openers',r:['sotc','judC','socOpen','judOpen'],f:'raid',tip:'Before the pull: Seal of the Crusader then Judgement on a boss or elite that will live 40 s+, otherwise Seal of Command and open with Judgement.'},
 seals:{n:'Seals and Unsealed Wrath',r:['soc','uw'],f:'raid',tip:'Seal of Command whenever no Seal is up. At 3 Unsealed Wrath stacks swap to Seal of Righteousness for one swing, then Command again.'},
 cycle:{n:'Judgement, Holy Strike and the finishers',r:['jud','how','hs','exo'],f:'raid',tip:'Judgement on cooldown first, Hammer of Wrath under 20% health, Holy Strike when ready, Exorcism only on Undead and Demons.'},
 aoe:{n:'Consecration',r:['conAoe','con'],f:'dungeon',tip:'Two or more enemies and no Consecration burning: put it down before Holy Strike. On one target it\'s a filler after Holy Strike, with mana to spare.'},
 mana:{n:'Mana',r:['mp','aa'],f:'raid',tip:'Under 20% mana: potion if it\'s ready. If the right button costs more than you have, swing instead of pressing something weaker.'}
};
const catOf=r=>r.startsWith('low:')?'mana':Object.keys(CAT).find(k=>CAT[k].r.includes(r));
function descState(s){const a=[];
 a.push(`${s.targets} ${s.targets===1?'enemy':'enemies'} (target lives ~${s.ttd} s)`);a.push(`mana ${s.mana}%`);
 if(s.st)a.push('before the pull');
 a.push(s.soc?'Seal of Command':s.sor?'Seal of Righteousness':s.sotc?'Seal of the Crusader':'no Seal');
 a.push(`Unsealed Wrath ${s.uw}`,`Consecration ${s.con?s.con+' s':'off'}`);
 if(s.hp<50)a.push(`health ${s.hp}%`);if(s.moving)a.push('out of range');if(s.hit)a.push('taking damage');if(s.cast)a.push('enemy casting');
 const r=[['jud','Judgement'],['hs','Holy Strike'],['how','Hammer of Wrath'],['exo','Exorcism'],['hoj','Hammer of Justice'],['ds','Divine Shield'],['mp','Mana Potion']].filter(([k])=>s[k]).map(x=>x[1]);
 a.push(r.length?'ready: '+r.join(', '):'nothing off cooldown');return a.join(' · ');}
const hammer=(c='#fff')=>`<rect x="8" y="5" width="24" height="11" rx="2.5" fill="${c}"/><rect x="18" y="16" width="4.4" height="19" rx="1.6" fill="${c}"/>`;
const sword=(c='#fff')=>`<path d="M20 3l4.5 6.5V26h-9V9.5z" fill="${c}"/><rect x="11" y="26" width="18" height="3.4" rx="1.6" fill="${c}"/><rect x="18" y="29" width="4.4" height="8" rx="1.4" fill="${c}"/>`;
const rays=(cx,cy,r1,r2,n,c='#fff',w=2)=>Array.from({length:n},(_,i)=>{const a=i/n*Math.PI*2;return`<path d="M${(cx+Math.cos(a)*r1).toFixed(1)} ${(cy+Math.sin(a)*r1).toFixed(1)}L${(cx+Math.cos(a)*r2).toFixed(1)} ${(cy+Math.sin(a)*r2).toFixed(1)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`}).join('');
const cross=(c='#fff')=>`<path d="M17 5h6v10h10v6H23v14h-6V21H7v-6h10z" fill="${c}"/>`;
const AGL={
 SOC:sword()+rays(31,9,4,7.5,6,'#fde68a',1.8),
 SOR:sword()+`<circle cx="20" cy="20" r="16" fill="none" stroke="#fff" stroke-width="1.8" opacity=".6"/>`,
 SOTC:cross(),
 JUD:hammer()+rays(20,30,7,11,7,'#fde68a',2),
 HS:sword()+'<path d="M5 12l9 4M4 20l8 2M7 28l8-1" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/>',
 CON:'<ellipse cx="20" cy="29" rx="15" ry="7" fill="none" stroke="#fff" stroke-width="2.4"/><ellipse cx="20" cy="29" rx="8" ry="3.4" fill="#fff" opacity=".6"/>'+rays(20,19,5,12,8,'#fff',2.2),
 HOW:hammer()+'<path d="M10 5c-2-3 1-4 0-2M30 5c2-3-1-4 0-2M20 4c-2-3 1-3 0-2" stroke="#fed7aa" stroke-width="2" fill="none" stroke-linecap="round"/>',
 EXO:'<path d="M20 4l3.4 9 9.6.5-7.4 6 2.6 9.5L20 23.5 11.8 29l2.6-9.5-7.4-6 9.6-.5z" fill="#fff"/><circle cx="20" cy="17" r="3" fill="#5b21b6"/>',
 HOJ:hammer()+'<path d="M31 6l2-3M35 12h4M5 8l-2-3" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>',
 HL:cross('#78350f')+'<circle cx="20" cy="20" r="17" fill="none" stroke="#78350f" stroke-width="1.6" opacity=".5"/>',
 MP:'<path d="M16 5h8v8l7 14a5 5 0 0 1-4.5 7h-13A5 5 0 0 1 9 27l7-14z" fill="#fff"/><path d="M12 25h16l3 4a3 3 0 0 1-2.7 4H11.7A3 3 0 0 1 9 29z" fill="#60a5fa"/><path d="M14 5h12" stroke="#fff" stroke-width="3" stroke-linecap="round"/>',
 AA:'<g transform="rotate(35 20 20)">'+sword()+'</g><path d="M6 33c4 2 9 3 14 3" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none" opacity=".6"/>',
 DEF:'<circle cx="20" cy="20" r="15" fill="#fff" opacity=".9"/><circle cx="20" cy="20" r="15" fill="none" stroke="#475569" stroke-width="2" opacity=".6"/><path d="M13 22l5 5 9-12" stroke="#475569" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
 MOVE:'<g fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M14 20h20M26 12l8 8-8 8"/><path d="M5 14h7M3 20h6M5 26h7" opacity=".6"/></g>'
};
const BAR1=['SOC','SOR','SOTC','JUD','HS','CON','HOW','EXO','HOJ','HL','MP','AA'],BAR2=['DEF','MOVE'];
const GLY={
 soc:AGL.SOC,sor:AGL.SOR,sotc:AGL.SOTC,
 uw:'<path d="M20 4l5 10 11 1.4-8 7.6 2 11L20 28.6 10 34l2-11-8-7.6L15 14z" fill="#fff"/>',
 con:AGL.CON
};
const DEB=[['con','#86efac','#14532d','Consecration','con',{off:' (not under the target)'}]];
const CDK={JUD:'jud',HS:'hs',HOW:'how',EXO:'exo',HOJ:'hoj',DEF:'ds',MP:'mp'};
const FLAGCD=['JUD','HS','HOJ','DEF','MP'];
function cdTimes(){return{JUD:1+R()*9,HS:1+R()*9,HOW:1+R()*5,EXO:1+R()*14,HOJ:5+R()*55,DEF:20+R()*270,MP:20+R()*100}}
function blockOf(k,s){
 if(FLAGCD.includes(k)&&!s[CDK[k]])return'cd';
 if((k==='HOW'||k==='EXO')&&!s[CDK[k]])return s.cdT&&s.cdT[k]>0.05?'cd':'cond';
 if(s.moving&&MELEE.includes(k))return'range';
 if(s.mana<(COST[k]||0))return'mana';
 return'';}
const ERR={cd:'Ability is not ready yet',range:'Out of range',mana:'Not enough mana'};
const errOf=(why,a)=>why==='cond'?(a==='HOW'?'Target must be under 20% health':'Target must be Undead or a Demon'):ERR[why];
function spellFx(a){
 if(RM.matches)return;const plates=[...document.querySelectorAll('#pips .np:not(.dying)')];if(!plates.length)return;
 const t=plates[0];
 ({JUD:()=>drop('hammer',t,300,'holy',0,()=>burst(t,'b-hit')),
   HS:()=>{burst(t,'b-slash b-ev1');burst(t,'b-slash b-ev2',110);burst(t,'b-holy sm',110,false)},
   HOW:()=>bolt('hammer',t,380,0,()=>burst(t,'b-holy')),
   EXO:()=>{burst(t,'b-holy',0,false);burst(t,'b-holy big',140)},
   HOJ:()=>bolt('hammer',t,300,0,()=>burst(t,'b-kick')),
   CON:()=>plates.forEach((p,i)=>{patch(p,1600,'holy',i*40);burst(p,'b-holy sm',i*40,false)}),
   SOC:()=>power('holy'),SOR:()=>power('holy'),SOTC:()=>power('holy'),HL:()=>power('holy'),DEF:()=>power('holy',true)}[a]||(()=>{}))();
}
function renderRes(s,same){
 $('mpI').style.width=s.mana+'%';$('mpT').textContent=`${s.mana}%`;$('mpBar').title=`Mana ${s.mana}%`;
 E.renderSAO([{at:'inner',on:s.uw>=3,id:'uw',c1:'#fef08a',c2:'#d97706',label:'Unsealed Wrath ×3',n:0}]);
 const was=same?E.lastHud.uw:s.uw;
 $('cpRow').innerHTML=Array.from({length:3},(_,i)=>`<i class="${i<s.uw?'on':''}${i<s.uw&&i>=was?' gain':''}${i>=s.uw&&i<was?' spent':''}" style="animation-delay:${Math.max(0,i-was)*70}ms"></i>`).join('');
 $('cpRow').title=`${s.uw} Unsealed Wrath stack${s.uw===1?'':'s'}`;$('cpRow').classList.toggle('full',s.uw===3);
 $('auras').innerHTML=aura(s.soc,'soc','#fbbf24','#78350f','Seal of Command','')+
  aura(s.sor,'sor','#fde047','#854d0e','Seal of Righteousness','')+
  aura(s.sotc,'sotc','#67e8f9','#155e75','Seal of the Crusader','')+
  aura(s.uw>0,'uw','#fde68a','#92400e','Unsealed Wrath','',s.uw);
 const sit=(on,ic,c,yes,no)=>`<div class="sit${on?' on':''}" data-ic="${ic}" style="--sc:${c}">${E.SIT[ic]}<span>${on?yes:no}</span></div>`;
 $('chips').innerHTML=sit(s.moving,'move','#2563eb','OUT OF RANGE','In melee range')+sit(s.hit,'hit','#dc2626','TAKING DAMAGE','Not being hit')+sit(s.cast,'cast','#7c3aed','ENEMY CASTING','No cast to stop');
}
function tutorSteps(o){
 const s={...o},L=[];
 const add=(area,q,a,mk,act,sh?)=>L.push({area,q,a,mk,act,sh});
 const chk=(ok,act,area,need,miss,lab)=>{add(area,lab||`${SP[act].n}?`,ok?`Yes: ${need}.`:`Not this one: ${miss.filter(Boolean).join(', ')}.`,ok?'y':'n',ok?act:null);return ok};
 const afford=a=>{if(s.mana>=COST[a]){add(['mpBar'],'Can you afford it?',`Yes: about ${COST[a]}% of your mana in this model, and you have ${s.mana}%.`,'y',a);return L}
  add(['mpBar'],'Can you afford it?',`No: ${SP[a].n} costs about ${COST[a]}% of your mana in this model and you have ${s.mana}%. Swing instead of pressing something weaker that also costs mana.`,'n','AA');return L};
 const danger=s.hp<35&&s.hit,bubble=danger&&s.ds,healThru=danger&&!s.ds&&s.mana>=COST.HL;
 add(['hpBar','chips'],'Are you in danger?',`Health ${s.hp}%, ${s.hit?'taking damage':'not being hit'}. `+(bubble?'Under 35% while being hit: Divine Shield first.':healThru?'Under 35% while being hit, but Divine Shield is on cooldown: heal through it with Holy Light.':danger?'Under 35% and being hit, but the bubble is on cooldown and you have no mana for Holy Light, so keep attacking.':'Not under 35% while being hit, so keep going.'),danger?'y':'n',bubble?'DEF':healThru?'HL':null);if(bubble||healThru)return L;
 if(chk(s.hp<50&&!s.hit&&s.mana>=COST.HL,'HL',['hpBar','mpBar'],'under half health with nothing hitting you, and mana to spare',[s.hp>=50&&`health is ${s.hp}%`,s.hp<50&&s.hit&&'you\'re still being hit',s.hp<50&&!s.hit&&s.mana<COST.HL&&`only ${s.mana}% mana`],'Heal?'))return L;
 add(['chips'],'Are you in melee range?',s.moving?'No: the target is out of reach, so Holy Strike and your swings fail. Get back to it.':'Yes.',s.moving?'n':'y',s.moving?'MOVE':null,'in melee range');if(s.moving)return L;
 const stun=s.cast&&s.hoj&&s.mana>=COST.HOJ;
 add(['chips','slot-HOJ'],'Does anything need stopping?',!s.cast?'No: the enemy isn\'t casting.':stun?'Yes: the enemy is casting and Hammer of Justice is ready.':!s.hoj?'The enemy is casting, but Hammer of Justice is on cooldown. Carry on.':`The enemy is casting, but you only have ${s.mana}% mana. Carry on.`,stun?'y':s.cast?'n':'i',stun?'HOJ':null,!s.cast?'nothing to stop':!s.hoj?'enemy casting, Hammer of Justice on cooldown':'enemy casting, too little mana');if(stun)return L;
 if(chk(s.mp&&s.mana<20,'MP',['slot-MP','mpBar'],'mana is under 20% and a potion is ready',[!s.mp&&'no potion is ready',s.mp&&s.mana>=20&&`you still have ${s.mana}% mana`],'Mana Potion?'))return L;
 add(['auras'],'Has the pull started?',s.st?'No: this is the opener.':'Yes: you\'re in the fight.','i',null,s.st?null:'already in the fight');
 if(s.st){
  add(['ttdB'],'Will the target live 40 s or more?',s.ttd>=40?`Yes (~${s.ttd} s): worth a Seal of the Crusader debuff.`:`No (~${s.ttd} s): skip it and go straight to Seal of Command.`,'i',null,null);
  if(s.ttd>=40){
   if(!s.sotc)return afford('SOTC');
   add(['auras'],'Is Seal of the Crusader up?','Yes: open with Judgement.','y',null);return afford('JUD')}
  if(!s.soc)return afford('SOC');
  add(['auras'],'Is Seal of Command up?','Yes: open with Judgement.','y',null);return afford('JUD');
 }
 if(chk(!s.soc&&!s.sor,'SOC',['auras'],s.sotc?'only Seal of the Crusader is up, and its Judgement is already on the target':'no Seal is up',[s.soc&&'Seal of Command is up',s.sor&&'Seal of Righteousness is up'],'Seal of Command or Righteousness up?'))return afford('SOC');
 if(chk(s.jud,'JUD',['slot-JUD'],'it\'s ready; it no longer consumes your Seal',['Judgement is on cooldown'],'Judgement?'))return afford('JUD');
 if(chk(s.targets>=2&&s.con<=0&&s.ttd>=8,'CON',['pips','tgtDeb'],`${s.targets} enemies and nothing burning under them`,[s.targets<2&&'only one enemy',s.targets>=2&&s.con>0&&`Consecration has ${s.con} s left`,s.targets>=2&&s.con<=0&&s.ttd<8&&'the target dies too soon'],'Consecration for the pack?'))return afford('CON');
 if(chk(s.how,'HOW',['slot-HOW','pips'],'the target is under 20% health and it\'s ready',['Hammer of Wrath isn\'t usable right now (it needs a target under 20% health, off cooldown)'],'Hammer of Wrath?'))return afford('HOW');
 if(chk(s.hs,'HS',['slot-HS'],'it\'s ready',['Holy Strike is on cooldown'],'Holy Strike?'))return afford('HS');
 if(chk(s.soc&&s.uw>=3&&jwait(s)>=SWAP_GAP,'SOR',['auras','cpRow','slot-JUD'],'Seal of Command is up, Unsealed Wrath is at 3 stacks and Judgement will not be ready before the swing',[s.uw<3&&`Unsealed Wrath has ${s.uw} of 3 stacks`,!s.soc&&'Seal of Command isn\'t the active Seal',s.soc&&s.uw>=3&&jwait(s)<SWAP_GAP&&'Judgement is about to be ready: wait and judge under Seal of Command first'],'Swap to Righteousness?'))return afford('SOR');
 if(chk(s.con<=0&&s.ttd>=10,'CON',['tgtDeb','mpBar'],'nothing burning and the fight has a while to go',[s.con>0&&`Consecration has ${s.con} s left`,s.con<=0&&s.ttd<10&&'the target dies soon'],'Keep Consecration up?'))return afford('CON');
 if(chk(s.exo,'EXO',['slot-EXO','pips'],'the target is Undead or a Demon and it\'s ready',['Exorcism needs an Undead or Demon target and to be off cooldown'],'Exorcism?'))return afford('EXO');
 chk(true,'AA',['mpBar'],'nothing else is ready or worth the mana, so let your swings work',[],'Otherwise?');return L;
}
/* ---------- the seal loop timeline (illustrative: cooldown lengths are model assumptions) ---------- */
const WL=12;
const WIN={
 std:[['JUD',0,1,'Judgement on cooldown (8 s with Improved Judgement). It no longer consumes the Seal, and Sanctified Judgement can refund part of the Seal\'s cost.'],
  ['HS',1,2,'Holy Strike: instant Holy damage from 50% of weapon damage; Sacred Arbiter adds 20% and refreshes every Judgement on the target.'],
  ['CON',2,3,'Consecration, if it has fallen off (Warcraft Tavern: "maintain Consecration").'],
  ['AA',3,8,'Nothing is ready: swing. Seal of Command rides on the swings and, in this model, builds one Unsealed Wrath stack per swing (about every 2.5 s).'],
  ['JUD',8,9,'Judgement is ready again and Unsealed Wrath is at 3 stacks, but Judgement comes first: under Seal of Command it unleashes the Seal. The swap waits for it.'],
  ['SOR',9,10,'3 stacks, and Judgement is on cooldown until 16 s, longer than the swing: swap to Seal of Righteousness for the next swing (WoWSims\' rule).'],
  ['AA',10,11,'The swing fires Unsealed Wrath and spends the Seal. Holy Strike has come off cooldown.'],
  ['SOC',11,12,'No Seal up: Seal of Command goes first, then Holy Strike.']],
 aoe:[['CON',0,1,'Two or more enemies and nothing burning under them: Consecration first (moderate damage to the first 4 enemies, Blizzard).'],
  ['JUD',1,2,'Judgement on the target everyone is hitting.'],
  ['HS',2,3,'Holy Strike.'],
  ['AA',3,9,'Swing and build stacks. Consecration ran out at 8 s.'],
  ['JUD',9,10,'Judgement is ready again: it comes before the swap.'],
  ['SOR',10,11,'3 stacks, and Judgement is on cooldown: swap to Righteousness for one swing.'],
  ['AA',11,12,'The swing fires Unsealed Wrath. Then Seal of Command, then Consecration and Holy Strike.']]
};

function manaPath(L,m0){const P: EnergyPath=[[0,m0]];let m=m0,t=0;const go=t1=>{if(t1>t){m=Math.min(100,m+(t1-t)*1.6);t=t1;P.push([t,m])}};
 P.pre=[];L.forEach(([a,t0,t1],i)=>{go(t0);P.pre[i]=Math.round(m);m-=COST[a]||0;if(a==='JUD')m+=5;m=Math.max(0,m);P.push([t,m])});go(WL);return P}
function renderWin(){
 const L=WIN[E.wsel];
 $('tl').innerHTML=L.map(([a,t0,t1])=>`<div class="blk" style="left:${t0/WL*100}%;width:${(t1-t0)/WL*100}%;background:${SP[a].c};color:${SP[a].t}" title="${SP[a].n}">${a}</div>`).join('');
 const segs: [number, number, string, string][]=[[0,8,'Cooldowns, then swings','#475569'],[8,11,'Judgement, then the Righteousness swap','#b45309'],[11,WL,'Next cycle','#334155']];
 $('stk').innerHTML=segs.map(([a,b,n,c])=>`<div style="width:${(b-a)/WL*100}%;background:${c}">${n}</div>`).join('');
 $('ticks').innerHTML=[0,2,4,6,8,10,12].map(t=>`<span style="left:${t/WL*100}%">${t}s</span>`).join('');
 const P=manaPath(L,70);
 $('wtab').innerHTML=L.map(([a,t0,t1,n],i)=>`<tr><td class="n">${t0}–${t1} s</td><td><span style="display:inline-block;width:12px;height:12px;border-radius:3px;background:${SP[a].c}"></span> ${SP[a].n}</td><td class="n">${P.pre[i]}</td><td>${n}</td></tr>`).join('');
}
/* ---------- talents ---------- */
// Each talent's text is the game files' (thott.bot, build 1.60.1.71309, 2026-12-06); the trainer's build is the sim's Unsealed Wrath preset
// (also the #1 census build, 72% of Ret Paladins). No source gives a leveling order, so there is no level slider.
const EFF={
 'Spiritual Focus':'Your Flash of Light, Holy Light and Light\'s Vigil have a 70% chance not to lose casting time when you take damage.',
 'Divine Strength':'Increases your Strength by 10%.',
 'Healing Light':'Increases healing from Holy Light, Flash of Light and Holy Shock by 12%.',
 'Reverence':'30% of your mana regeneration continues while casting.',
 'Improved Seals':'Your Seals and Judgements deal 15% more damage.',
 'Purifying Power':'Cleanse and Purify cost 20% less mana; Exorcism and Holy Wrath cooldowns are 33% shorter.',
 'Divine Favor':'When activated, your next Flash of Light, Holy Light or Holy Shock is a guaranteed critical.',
 'Illumination':'A critical heal from Flash of Light, Holy Light, Light\'s Vigil or Holy Shock returns mana equal to 50% of its base cost.',
 'Holy Conduit':'Consecration, Holy Wrath, Exorcism and Hammer of Wrath cost 40% less mana.',
 'Divine Precision':'+8% chance to hit with Holy spells; Silence lasts 20% less.',
 'Infusion of Light':'Holy Shock and Flash of Light crits cut the cast time of your next Holy Light by 1 s.',
 'Oath of Light':'Swear an Oath to an ally for 1 hour, increasing the healing of your Holy Light, Flash of Light and Holy Shock on them.',
 'Consecrated Ground':'Your Holy spells deal 10% more damage to the first 4 enemies that enter your Consecration.',
 'Holy Shock':'Blasts the target with Holy energy: 129 to 139 Holy damage to an enemy, or 132 to 142 healing to an ally. A button of its own.',
 'Boundless Light':'Holy Shock has 30% more crit chance on allies not under your Oath of Light.',
 'Holy Power':'Increases the critical strike healing bonus of your Holy spells by 50%.',
 'Light\'s Vigil':'A friendly target\'s next Holy Shock has no cooldown and heals them and their party.',
 'Divine Intellect':'Increases your Intellect by 10%.',
 'Redoubt':'Damaging melee attacks against you have a 10% chance to raise your block chance by 30%.',
 'Precision':'+3% chance to hit.',
 'Guardian\'s Favor':'Blessing of Protection\'s cooldown is 2 min shorter; Blessing of Freedom lasts 6 s longer.',
 'Sacred Duty':'Divine Shield, Divine Protection and Templar\'s Bulwark cooldowns are 60 s shorter; Forbearance lasts 10 s less.',
 'Templar\'s Bulwark':'An absorb shield equal to 100% of your maximum health for 8 s. Applies Forbearance.',
 'Improved Hammer of Justice':'Hammer of Justice\'s cooldown is 15 s shorter.',
 'Shield Specialization':'Your shield absorbs 30% more; blocks restore 4% of your mana (once every 3 s).',
 'Toughness':'Increases the armor from your items by 10%.',
 'Swift Judgement':'Unleashes the energy of a Seal on an enemy without consuming it, on a cooldown of its own (a second Judgement).',
 'Improved Righteous Fury':'While Righteous Fury is active, damage taken is reduced by 12%.',
 'Anticipation':'Increases your Defense Skill by 20.',
 'Stoicism':'Stun and Charm effects on you last 20% shorter.',
 'Holy Shield':'+30% block chance for 10 s and 62 Holy damage per blocked attack, 4 charges.',
 'Reckoning':'A 40% chance after a block, or 100% after a non-periodic crit against you, to gain an extra attack.',
 'Iron Creed':'Holy Strike generates 30% more threat and, with Righteous Fury, reduces your damage taken by 6% for 6 s.',
 'Shieldsworn':'Holy Strike\'s cooldown is 4 s shorter and it strikes with your shield. The shield effects need a shield.',
 'Deflection':'Increases your Parry chance by 5%.',
 'Benediction':'Reduces the mana cost of all instant-cast spells and abilities by 10%.',
 'Improved Judgement':'Judgement\'s cooldown is 2 s shorter.',
 'Conviction':'+6% crit chance with all spells and attacks.',
 'Sanctified Judgement':'Judgement returns 60% of the judged Seal\'s mana cost.',
 'Vindication':'Your damaging melee attacks can lower the target\'s Attack Power by 6 for 30 s.',
 'Unyielding Faith':'Fear and Disorient effects on you last 30% shorter.',
 'Seal of Command':'A Seal that adds Holy damage equal to 70% of weapon damage; judging it deals extra Holy damage (more on stunned targets).',
 'Pursuit of Justice':'Increases movement speed by 15%.',
 'Eye for an Eye':'Critical strikes against you deal 10% of the damage taken back to the attacker.',
 'Sacred Arbiter':'Holy Strike deals 20% more damage and refreshes every Judgement effect on the target.',
 'Two-Handed Weapon Specialization':'+6% Physical and Holy damage with a two-hander (and 20% less threat).',
 'Turn Evil':'Turn Undead has a 1 s shorter cast and a 10 s shorter cooldown, and works on Demons.',
 'Repentance':'Incapacitates a Humanoid for up to 6 s; damage breaks it.',
 'Vengeance':'A non-periodic crit gives +3% Physical and Holy damage for 30 s, stacking 5 times. Needs Seal of Command.',
 'Champion of the Light':'Your spell damage rises by 60% of your Intellect, and Hammer of Wrath casts 1 s faster.',
 'Unsealed Wrath':'Your melee attacks store a copy of the active Seal (up to 3 stacks); landing an attack with a different Seal spends them, giving the stored Seal its chance to activate once per stack.',
};
const TREES=[
 {n:'Holy',c:'#eab308',t:[
  [['Spiritual Focus',0,5,'Not in the trainer\'s build; no effect on the key order.'],['Divine Strength',5,5,'Census: 95% take it.']],
  [['Healing Light',0,3,'Not in the trainer\'s build; no effect on the key order.'],['Reverence',0,2,'Not in the trainer\'s build; no effect on the key order.'],['Improved Seals',5,5,'Census: 95% take it.'],['Purifying Power',0,2,'Not in the trainer\'s build; no effect on the key order.']],
  [['Divine Favor',0,1,'Not in the trainer\'s build; no effect on the key order.'],['Illumination',0,5,'Not in the trainer\'s build; no effect on the key order.'],['Holy Conduit',2,2,'Census: 85% take it.']],
  [['Divine Precision',0,2,'Not in the trainer\'s build; no effect on the key order.'],['Infusion of Light',0,2,'Not in the trainer\'s build; no effect on the key order.'],['Oath of Light',0,1,'Not in the trainer\'s build; no effect on the key order.']],
  [['Consecrated Ground',0,2,'+6% in the sim as a free point, but needs 22 Holy points: not affordable with Unsealed Wrath.'],['Holy Shock',0,1,'Shockadin splits press it (the sim switches to its Holy Shock list). Not modelled here yet.'],['Boundless Light',0,2,'Not in the trainer\'s build; no effect on the key order.']],
  [['Holy Power',0,5,'Not in the trainer\'s build; no effect on the key order.']],
  [['Light\'s Vigil',0,1,'Not in the trainer\'s build; no effect on the key order.']]]},
 {n:'Protection',c:'#64748b',t:[
  [['Divine Intellect',5,5,'Census: 89% take it.'],['Redoubt',0,5,'Not in the trainer\'s build; no effect on the key order.']],
  [['Precision',3,3,'Census: 87% take it.'],['Guardian\'s Favor',0,2,'Not in the trainer\'s build; no effect on the key order.'],['Sacred Duty',0,2,'Not in the trainer\'s build; no effect on the key order.']],
  [['Templar\'s Bulwark',0,1,'Not in the trainer\'s build; no effect on the key order.'],['Improved Hammer of Justice',0,3,'Not in the trainer\'s build; no effect on the key order.'],['Shield Specialization',0,2,'Not in the trainer\'s build; no effect on the key order.'],['Toughness',0,5,'Not in the trainer\'s build; no effect on the key order.']],
  [['Swift Judgement',0,1,'No sim list uses it, so its value is unmeasured.'],['Improved Righteous Fury',0,3,'Not in the trainer\'s build; no effect on the key order.'],['Anticipation',0,5,'Not in the trainer\'s build; no effect on the key order.']],
  [['Stoicism',0,2,'Not in the trainer\'s build; no effect on the key order.'],['Holy Shield',0,1,'Not in the trainer\'s build; no effect on the key order.'],['Reckoning',0,5,'Not in the trainer\'s build; no effect on the key order.']],
  [['Iron Creed',0,3,'Not in the trainer\'s build; no effect on the key order.']],
  [['Shieldsworn',0,1,'Needs 30 Protection points; cannot sit beside Unsealed Wrath.']]]},
 {n:'Retribution',c:'#dc2626',t:[
  [['Deflection',0,5,'Not in the trainer\'s build; no effect on the key order.'],['Benediction',5,5,'Census: 92% take it.']],
  [['Improved Judgement',2,2,'In the trainer\'s build.'],['Conviction',3,3,'In the trainer\'s build.'],['Sanctified Judgement',3,3,'In the trainer\'s build.']],
  [['Vindication',0,3,'Not in the trainer\'s build; no effect on the key order.'],['Unyielding Faith',1,2,'In the trainer\'s build.'],['Seal of Command',1,1,'The main Seal; without it the sim loses 20%.'],['Pursuit of Justice',2,2,'In the trainer\'s build.']],
  [['Eye for an Eye',0,2,'Not in the trainer\'s build; no effect on the key order.'],['Sacred Arbiter',1,1,'Census: everyone takes it.'],['Two-Handed Weapon Specialization',3,3,'Census: 99% take it.']],
  [['Turn Evil',0,2,'Not in the trainer\'s build; no effect on the key order.'],['Repentance',1,1,'In the trainer\'s build.'],['Vengeance',3,3,'Census: everyone takes it.']],
  [['Champion of the Light',5,5,'Census: everyone takes it.']],
  [['Unsealed Wrath',1,1,'The twist the whole build is for: ignoring it costs about 12%.']]]}
];
const ORDER=[];
const LWHY={};

/* ---------- spellbook ---------- */
const PUR={rot:['Rotation','#dc2626'],seal:['Seals','#ca8a04'],surv:['Survival','#475569'],util:['Utility','#0284c7'],buff:['Blessings and auras','#16a34a']};
// Levels marked (CL) are the Classic levels, which Forever may change. Holy Strike (6), Seal of Fury (10) and
// Consecration (20) are from Blizzard's Forever deep dive.
const REQ=[
 [1,'Seal of Righteousness','seal','Your first Seal, and the one Unsealed Wrath swaps to. Buy every rank. (CL)'],
 [1,'Holy Light','surv','Your heal. While leveling, mana is an extension of your health bar (Icy Veins). (CL)'],
 [4,'Judgement','rot','Cast on cooldown. In Forever it no longer consumes the Seal.'],
 [6,'Holy Strike','rot','New in Forever (Blizzard): instant Holy damage from 50% of weapon damage, rising per rank. Buy every rank.'],
 [6,'Seal of the Crusader','seal','Weak alone; its Judgement raises your Holy damage to the target, so you open long fights with it. (CL)'],
 [6,'Divine Protection','surv','A defensive that stops you attacking. Divine Shield is the one to use (Warcraft Tavern). (CL)'],
 [8,'Hammer of Justice','util','The stun the trainer uses to stop casts. (CL)'],
 [10,'Lay on Hands','surv','Full heal, but costs all your mana. Cooldown is 20 minutes in Forever (Blizzard).'],
 [20,'Consecration','rot','Every Paladin learns it at 20 in Forever (Blizzard). Moderate damage to the first 4 enemies entering it.'],
 [20,'Exorcism','rot','Only on Undead and Demons. (CL)'],
 [20,'Seal of Command','seal','From your talent points in Mobalytics\' order (about level 20). The primary Seal of this build.',1],
 [40,'Divine Shield','surv','The priority defensive (Warcraft Tavern). Causes Forbearance. (CL)'],
 [44,'Hammer of Wrath','rot','Only usable under 20% health; Champion of the Light makes it worth casting. (CL)']
];
const OPT=[
 [1,'Devotion Aura','buff','Keep an aura up (Icy Veins). (CL)'],
 [4,'Blessing of Might','buff','Keep a Blessing on yourself and, in groups, on allies. (CL)'],
 [10,'Seal of Fury','seal','New in Forever (Blizzard): bonus Holy damage per swing, an absorb shield, and a Judgement that taunts at 10 yards. The MythicSim list uses it.'],
 [10,'Blessing of Protection','surv','Stops physical damage on an ally. Causes Forbearance. (CL)'],
 [14,'Redemption','util','Resurrect out of combat. (CL)'],
 [16,'Blessing of Freedom','util','Frees an ally from roots (Warcraft Tavern). (CL)'],
 [26,'Blessing of Sacrifice','util','Shares some damage taken with the target. Best against many small hits (Warcraft Tavern). (CL)'],
 [30,'Blessing of Kings','buff','Baseline in Forever (Blizzard). Wowtbc.gg\'s default.'],
 [30,'Divine Intervention','surv','Bubbles another player for 3 minutes and kills you; wipe protection only (Warcraft Tavern). (CL)']
];
/* ---------- stats (my own rough weights: no source gives a Forever Paladin stat priority yet) ---------- */

/* ---------- consumables (only what the sources mention) ---------- */

/* ---------- sources ---------- */
const SRC=[
 ['Blizzard and talent changes',[
  ['Blizzard: Forever class deep dive, Paladin','https://worldofwarcraft.blizzard.com/news/24302099','Holy Strike (level 6), Seal of Fury, Consecration at 20, Judgement no longer consuming the Seal, Twist of Light, the Retribution talent changes. Beta-era: Blizzard says details may change'],
  ['Warcraft Tavern: Seal Twisting & Shockadins deep dive','https://www.warcrafttavern.com/forever/news/seal-twisting-shockadins-paladin-deep-dive-for-wow-forever/','Secondary summary of the same changes; the Protection and Retribution sections are less reliable']]],
 ['Builds and rotation',[
  ['Warcraft Tavern: Retribution Paladin guide','https://www.warcrafttavern.com/forever/guides/retribution-paladin/','The Seal of Command + Unsealed Wrath build, the single-target order, Judgement and cooldown notes. The talent point split is only an image'],
  ['wowtbc.gg: Retribution Paladin PvE guide','https://wowtbc.gg/warcraftforever/class-guides/retribution-paladin/','Unsealed Wrath Shockadin priority: Holy Strike before Judgement, Hammer of Wrath under 20%, Exorcism on Undead or Demons'],
  ['Icy Veins: Retribution Paladin builds and talents','https://www.icy-veins.com/wow-forever/retribution-paladin-melee-dps-pve-spec-builds-talents','Seal Twisting and Shockadin archetypes, hit cap 8%'],
  ['Icy Veins: Retribution Paladin guide','https://www.icy-veins.com/wow-forever/retribution-paladin-melee-dps-pve-guide','Leveling build and level 20 notes'],
  ['Mobalytics: Retribution Paladin guide','https://mobalytics.gg/wow-forever/classes/retribution-paladin-guide','Leveling order to 30 and when to use Seal of the Crusader'],
  ['Kami Labs: Retribution Paladin build','https://kami-labs.fr/en/wow-forever/build-paladin-vindicte-wow-forever/','MythicSim "Basic Ret" priority with Seal of Righteousness and Seal of Fury, damage breakdown']]]
];

// runs after shared step 115

// runs after shared step 116

// runs after shared step 119

const ICONS = iconData.icons;
const NOGCD=['MP','JUD','AA','MOVE'],NORES=['mana'],NOUSE=['range','cond'],OKTXT={AA:'Swinging…'};
const onCd=(k,s)=>!!CDK[k]&&!s[CDK[k]]&&(FLAGCD.includes(k)||s.cdT[k]>0.05);
const glowOf=(k,s)=>(k==='SOR'&&s.soc&&s.uw>=3)||(k==='HOJ'&&s.cast&&s.hoj)||(k==='HOW'&&s.how)||(k==='EXO'&&s.exo);

const WP={ marks: false, inst: () => false, bar: (t, a, b) => Math.min(1, (t - a) / Math.min(1, b - a)), text: (k, t, a, b) => k === 'AA' ? `Swinging… ${Math.max(0, b - t).toFixed(1)}` : `${SP[k].n} · global cooldown`, end: 'The cycle repeats' };
// What the shared HUD reads: class frame, resource bar colour, simulated damage per press (K), enemy plates.
const CLS={cls:'Paladin',col:'#F58CBA'},RESCLS='en',PRESSDMG={SOC:0,SOR:0,SOTC:0,JUD:1.0,HS:1.0,CON:0.8,HOW:1.3,EXO:1.3,HOJ:0,HL:0,MP:0,AA:0.7,DEF:0,MOVE:0},DMGSRC='Damage per press is from WoWSims Forever level 60 sims, in thousands. A few spells the sims never cast are scaled estimates.',NOPICK=true;
/* cast times in seconds, from the game files via thott.bot (build 1.60.1, 2026-12-03); 0 = instant */
const CAST={SOC:0,SOR:0,SOTC:0,JUD:0,HS:0,CON:0,HOW:1,EXO:0,HOJ:0};
return { WEAPONS, CAST, CLS, RESCLS, PRESSDMG, DMGSRC, NOPICK, WP, WL, WIN, NOGCD, NORES, NOUSE, OKTXT, onCd, glowOf, errOf, renderRes, MAPSTEP: { mana: 5, hp: 5 }, ICONS, tag, NS, SP, COST, MELEE, RULE, ruleTx, decide, NUDGE, nudge, VARS, BOOL, MX, MY, DEF_ST, CDMAX, EV_RATE, newFight, rateOf, sec, view, SC_B, SC_D, SC_W, DMG, simStep, genState, CAT, catOf, descState, AGL, BAR1, BAR2, GLY, DEB, CDK, cdTimes, blockOf, ERR, spellFx, tutorSteps, MAPN, manaPath, renderWin, EFF, TREES, ORDER, LWHY, PUR, REQ, OPT, SRC };
}
