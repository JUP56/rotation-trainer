import iconData from './icons.json';
import { gameIcon } from '../../core/gameIcons';
import { $, store, rnd, ch, pick, R, rr, RM } from '../../core/util.js';

/**
 * WoW Forever Retribution Paladin (Seal of Command + Unsealed Wrath): what the shared
 * Forever engine needs to know about this spec (spells, priority rules, combat model,
 * HUD pieces and tab content).
 * The priority list comes from Warcraft Tavern's and wowtbc.gg's guides. Mana costs,
 * cooldown lengths, Unsealed Wrath's stacking and the talent point split are NOT
 * published anywhere I could read, so those are model assumptions and the page says so.
 * E is the engine API; HOOKS are this spec's page set-up steps (see src/engine/forever.js).
 */
export function definePaladin(V, E) {
const { tutorShow, tutSteps, spIcon, icon, aura, mapHTML, fightProg, tick, renderStats, syncNext, tutorPick, startAuto, stopPlay, sbList, itemHTML } = E;
const HOOKS = {};
const tag=k=>`<span class="tag" style="background:${SP[k].c};color:${SP[k].t}">${k}</span>`;
const NS='pl.';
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
 uw:'3 Unsealed Wrath stacks: swap to Seal of Righteousness for your next swing (Warcraft Tavern; wowtbc.gg calls the same swap "twisting"). Then put Seal of Command back up.',
 jud:'Judgement is ready: cast it on cooldown. It no longer consumes your Seal, and Sanctified Judgement can refund part of the Seal\'s mana cost, so it pays for itself.',
 conAoe:'Two or more enemies and no Consecration under them: Consecration first. It deals moderate damage to the first 4 enemies that enter it and very low damage to the rest (Blizzard\'s deep dive), so it\'s your AoE button.',
 how:'Hammer of Wrath is ready and the target is under 20% health: use it. Champion of the Light makes it usable in PvE (Warcraft Tavern); wowtbc.gg and the MythicSim list both cast it only in the last 20%.',
 hs:'Holy Strike is ready: instant Holy damage from 50% of weapon damage (Blizzard). Sacred Arbiter adds 20% to it and refreshes every Judgement on the target. It\'s your button between Judgements.',
 con:'Consecration has fallen off, the fight has a while to go and mana is fine: put it back down. Both guides list "maintain Consecration" in the single-target order, after Holy Strike.',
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
 if(s.soc&&s.uw>=3) return need('SOR','uw');
 if(s.jud) return need('JUD','jud');
 if(s.targets>=2&&s.con<=0&&s.ttd>=8) return need('CON','conAoe');
 if(s.how) return need('HOW','how');
 if(s.hs) return need('HS','hs');
 if(s.con<=0&&s.ttd>=10&&s.mana>=40) return need('CON','con');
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
 con:'Nothing is ready, the ground under the target is empty and mana is healthy.',
 exo:'The target is Undead or a Demon and your demon-and-undead spell is ready.',
 aa:'Nothing is ready and nothing is worth the mana. What does the sword do on its own?'
};
const nudge=r=>r.startsWith('low:')?`The right ability costs mana (about ${COST[r.slice(4)]}% in this model) and you have less than that. Look at your mana bar.`:NUDGE[r];
function hintsFor(s){
 const[,rule]=decide(s);const danger=s.hp<35&&s.hit;const H=[];
 H.push(danger?'Start with the Situation row and your health bar. Is it safe to keep attacking at all?':s.moving?'Look at the Situation row. Are you in melee range?':s.cast?'Look at the Situation row: the enemy is casting.':'You\'re not in danger, in range, and nothing needs stopping: this is a normal rotation decision.');
 if(!danger&&!s.moving)H.push(s.st?'The pull hasn\'t started (check the buff bar), so this is an opener decision.':`Your Seal: ${s.soc?'Command':s.sor?'Righteousness':s.sotc?'the Crusader':'none'}. Unsealed Wrath stacks: ${s.uw} of 3.`);
 if(!danger&&!s.moving&&!s.st)H.push(`Mana is ${s.mana}%. A button you can't afford is dimmed blue on the bar.`);
 if(!danger&&!s.moving&&!s.st)H.push(`Consecration ${s.con?s.con+' s left':'is not burning'}. ${s.targets} ${s.targets===1?'enemy':'enemies'}, target lives about ${s.ttd} s.`);
 H.push(nudge(rule));return H;
}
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
const DEF_ST={mana:70,uw:0,con:0,ttd:90,hp:90,targets:1,st:false,soc:true,sor:false,sotc:false,jud:false,hs:false,how:false,exo:false,hoj:true,ds:true,mp:true,moving:false,hit:false,cast:false}; let ax=store.get(NS+'ax',{x:MX,y:MY});
/* ---------- combat simulator: each state follows from the last ---------- */
// Cooldown lengths are model assumptions, not sourced (see the note at the top of this file).
const CDMAX={JUD:10,HS:10,HOW:6,EXO:15,HOJ:60,MP:120,DEF:300};
const EV_RATE={raid:{mv:.04,hit:.06,cast:.03},dungeon:{mv:.05,hit:.1,cast:.1},world:{mv:.06,hit:.09,cast:.09}};
function newFight(focus){
 if(!EV_RATE[focus])focus='raid';
 const f={focus,t:0,n:0,adv:0,over:0,log:'You\'re at full mana before the pull, with no Seal up. The pull starts with you.'};
 const x={hp:Math.round(rr(65,100)),m:100,uw:0,uwf:0,con:0,seal:'none',st:true,moving:false,hit:false,cast:false,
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
 cdT:Object.fromEntries(Object.entries(x.cd).map(([k,v])=>[k,Math.max(0,v)])),fid:f.id,mobs:x.mobs.map(m=>({...m,hp:Math.max(3,Math.round(m.hp))}))}}
const SC_B=.27,SC_D=1.1,SC_W=2.2;
const DMG=['JUD','HS','CON','HOW','EXO'];
function simStep(f,a,rule){
 const x=f.x,ev=EV_RATE[f.focus]||EV_RATE.raid,notes=[],fo=f.focus;
 const T=x.mobs[0];
 const dt={MP:0,MOVE:2,AA:2}[a]??1;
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
function advance(){if(E.FIGHT&&E.cur&&!E.FIGHT.adv&&!E.FIGHT.over){const[a,r]=decide(E.cur);simStep(E.FIGHT,a,r);E.FIGHT.adv=1;if(E.MODE==='practice')store.set(NS+'fight',E.FIGHT)}}
function simNext(){
 const fo=$('focus').value;let won='';
 if(E.FIGHT&&E.FIGHT.over&&E.MODE==='tutor'){won=`${E.FTN[E.FIGHT.focus]} cleared in ${Math.round(E.FIGHT.t)} s. `;E.FIGHT=null}
 if(!E.FIGHT||E.FIGHT.focus!==fo){E.FIGHT=newFight(fo);if(won)E.FIGHT.log=won+'A new fight begins.'}
 else if(!E.FIGHT.adv){const[a,r]=decide(E.cur);simStep(E.FIGHT,a,r)}
 E.FIGHT.adv=0;if(E.MODE==='practice')store.set(NS+'fight',E.FIGHT);
 $('clog').textContent=`${E.FIGHT.n?Math.round(E.FIGHT.t)+' s into the fight · ':''}${E.FIGHT.log}`;
 return view(E.FIGHT);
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
const slot=([k,s])=>`<button class="act slot" id="slot-${k}" data-a="${k}" title="${s.n} (${s.k})" aria-label="${s.n}, key ${s.k}"><span class="aic">${spIcon(k)}<span class="cdo"></span><span class="cdt"></span><span class="pg"></span><span class="bl"></span><kbd>${s.k}</kbd></span><span class="anm">${s.n}</span></button>`;
const BAR1=['SOC','SOR','SOTC','JUD','HS','CON','HOW','EXO','HOJ','HL','MP','AA'],BAR2=['DEF','MOVE'];
const GLY={
 soc:AGL.SOC,sor:AGL.SOR,sotc:AGL.SOTC,
 uw:'<path d="M20 4l5 10 11 1.4-8 7.6 2 11L20 28.6 10 34l2-11-8-7.6L15 14z" fill="#fff"/>',
 con:AGL.CON
};
const DEB=[['con','#86efac','#14532d','Consecration']];
const debHTML=s=>`<span class="debs" id="tgtDeb">${DEB.map(([g,c1,c2,n])=>{const k=g,v=s[k]||0,fresh=E.lastHud&&E.lastHud.fid===s.fid&&!(E.lastHud[k]>0)&&v>0;return`<span class="db${v?'':' off'}${fresh?' fresh':''}" title="${n}${v?': '+v+' s left':' (not under the target)'}"><span class="ic">${icon(g,c1,c2)}${gameIcon(ICONS,n)}</span><b>${v?v:''}</b></span>`}).join('')}</span>`;
const CDK={JUD:'jud',HS:'hs',HOW:'how',EXO:'exo',HOJ:'hoj',DEF:'ds',MP:'mp'};
const FLAGCD=['JUD','HS','HOJ','DEF','MP'];
function cdTimes(){return{JUD:1+R()*9,HS:1+R()*9,HOW:1+R()*5,EXO:1+R()*14,HOJ:5+R()*55,DEF:20+R()*270,MP:20+R()*100}}
function blockOf(k,s){
 if(FLAGCD.includes(k)&&!s[CDK[k]])return'cd';
 if((k==='HOW'||k==='EXO')&&!s[CDK[k]])return s.cdT&&s.cdT[k]>0.05?'cd':'cond';
 if(s.moving&&MELEE.includes(k))return'range';
 if(s.mana<(COST[k]||0))return'mana';
 return'';}
function paintBars(s){
 document.querySelectorAll('.slot').forEach(b=>{const k=b.dataset.a,ck=CDK[k],on=!!ck&&!s[ck]&&(FLAGCD.includes(k)||s.cdT[k]>0.05);b.classList.toggle('oncd',on);
  const t=on?s.cdT[k]:0,max=CDMAX[k]||1;
  b.querySelector('.cdo').style.background=on?`conic-gradient(transparent 0 ${(1-t/max)*360}deg,rgba(0,0,0,.68) ${(1-t/max)*360}deg 360deg)`:'';
  b.querySelector('.cdt').textContent=on?E.fmtCd(t):'';
  const why=blockOf(k,s);b.classList.toggle('nores',why==='mana');b.classList.toggle('nouse',why==='range'||why==='cond');
  b.classList.toggle('proc',E.GLOW&&((k==='SOR'&&s.soc&&s.uw>=3)||(k==='HOJ'&&s.cast&&s.hoj)||(k==='HOW'&&s.how)||(k==='EXO'&&s.exo)));
  b.classList.remove('press','bling','cdready');
  if(ck&&!on&&E.lastHud&&s.fid&&E.lastHud.fid===s.fid&&!E.lastHud[ck]&&!RM.matches){void b.offsetWidth;b.classList.add('cdready')}});
}
function gcdSweep(){
 cancelAnimationFrame(E.gcdRaf);if(RM.matches)return;const st=performance.now(),D=1000;
 const els=[...document.querySelectorAll('.slot:not(.oncd)')].filter(b=>!['MP','AA','MOVE'].includes(b.dataset.a));
 const f=now=>{const p=Math.min(1,(now-st)/D);els.forEach(b=>{b.querySelector('.cdo').style.background=p<1?`conic-gradient(transparent 0 ${p*360}deg,rgba(0,0,0,.6) ${p*360}deg 360deg)`:''});
  if(p<1)E.gcdRaf=requestAnimationFrame(f);else els.forEach(b=>{b.classList.remove('bling');void b.offsetWidth;b.classList.add('bling')})};
 E.gcdRaf=requestAnimationFrame(f);
}
function floatText(txt,cls){$('fct').querySelectorAll('.'+cls).forEach(e=>e.remove());const hb=$('hudTop').getBoundingClientRect(),ab=$('auras').getBoundingClientRect();const el=document.createElement('div');el.className=cls;el.textContent=txt;if(cls==='ft')el.style.top=(ab.top-hb.top-30)+'px';$('fct').appendChild(el);setTimeout(()=>el.remove(),2100)}
const ERR={cd:'Ability is not ready yet',range:'Out of range',mana:'Not enough mana'};
const errOf=(why,a)=>why==='cond'?(a==='HOW'?'Target must be under 20% health':'Target must be Undead or a Demon'):ERR[why];
function fxAnswer(a,right,ok){
 const b=a&&document.querySelector(`.slot[data-a="${a}"]`);
 if(b){b.classList.remove('press');void b.offsetWidth;b.classList.add('press')}
 const why=a?blockOf(a,E.cur):'';
 if(a&&!why&&!['MP','AA','MOVE'].includes(a))gcdSweep();
 if(!a)floatText('Too slow','err');
 else if(why)floatText(errOf(why,a),'err');
 else if(ok)floatText(a==='AA'?'Swinging…':SP[right].n,'ft');
 else floatText('Not the best choice','err');
 if(a&&!why)spellFx(a);
}
function spellFx(a){
 if(RM.matches)return;const plates=[...document.querySelectorAll('#pips .np:not(.dying)')];if(!plates.length)return;
 const layer=$('fct'),box=$('hudTop').getBoundingClientRect(),o=$('auras').getBoundingClientRect(),ox=o.left+o.width/2-box.left,oy=o.top-box.top;
 const ctr=np=>{const r=np.querySelector('.sprw').getBoundingClientRect();return[r.left+r.width/2-box.left,r.top+r.height/2-box.top]};
 const burst=(np,cls,delay=0,shake=true)=>setTimeout(()=>{const w=np.querySelector('.sprw');if(!w)return;const e=document.createElement('span');e.className='fxb '+cls;w.appendChild(e);setTimeout(()=>e.remove(),1200);
  if(shake){np.classList.remove('hit');void np.offsetWidth;np.classList.add('hit')}},delay);
 const bolt=(cls,np,dur,delay,then)=>setTimeout(()=>{const[x,y]=ctr(np),p=document.createElement('div');p.className='proj '+cls;layer.appendChild(p);
  const an=p.animate([{transform:`translate(${ox}px,${oy}px) scale(.5)`,opacity:.6},{transform:`translate(${x}px,${y}px) scale(1)`,opacity:1}],{duration:dur,easing:'cubic-bezier(.45,0,.9,.6)'});
  an.onfinish=()=>{p.remove();then&&then()}},delay);
 const t=plates[0];
 ({JUD:()=>bolt('mark',t,320,0,()=>burst(t,'b-mark',0,false)),
   HS:()=>{burst(t,'b-slash b-ev1');burst(t,'b-slash b-ev2',110)},
   HOW:()=>bolt('mark',t,380,0,()=>burst(t,'b-boom',0)),
   EXO:()=>{burst(t,'b-shadow',0,false);burst(t,'b-mark',120,false)},
   HOJ:()=>burst(t,'b-kick'),
   CON:()=>plates.forEach(p=>burst(p,'b-boom',0,false))}[a]||(()=>{}))();
}
function renderPlates(s){
 const mobs=s.mobs||Array.from({length:s.targets},(_,i)=>({id:'r'+i,n:s.targets===1?'Boss':'Enemy',hp:Math.round(40+Math.random()*60),boss:s.targets===1,u:i===0&&!!s.exo}));
 const prev=(E.lastHud&&E.lastHud.fid===s.fid&&E.lastHud.mobs)||[],prevIds=new Set(prev.map(m=>m.id)),nowIds=new Set(mobs.map(m=>m.id));
 const gone=prev.filter(m=>!nowIds.has(m.id));
 const plate=(m,i,cls)=>`<div class="np${m.boss?' boss':''}${m.n==='Add'?' add':''}${i===0&&!cls?' tgt':''}${cls||''}${i===0&&!cls&&s.cast?' casting':''}" style="--dy:${E.DY[i%8]}px"><span class="nm">${m.n}${m.u?' · Undead':''}</span><span class="hb"><i style="width:${m.hp}%"></i></span>${i===0&&!cls?debHTML(s)+(s.cast?'<span class="castb"><i></i><b>Casting…</b></span>':''):''}<span class="sprw">${E.SPRITE}</span></div>`;
 $('pips').innerHTML=mobs.map((m,i)=>plate(m,i,prev.length&&!prevIds.has(m.id)?' enter':'')).join('')+gone.map((m,i)=>plate(m,mobs.length+i,' dying')).join('');
 const L=$('tgtL');L.textContent=`${s.targets} ${s.targets===1?'enemy':'enemies'}`;
 L.classList.remove('chg');if(E.lastHud&&E.lastHud.fid===s.fid&&E.lastHud.targets!==s.targets){void L.offsetWidth;L.classList.add('chg')}
 const tb=$('ttdB');tb.innerHTML=s.targets?`Target lives <b>~${s.ttd} s</b>`:'';tb.className='ttdb'+(s.ttd<6?' t1':s.ttd<12?' t2':'');
 setTimeout(()=>document.querySelectorAll('.np.dying').forEach(e=>e.remove()),800);
}
const SIT={move:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="14" cy="4" r="2"/><path d="M8 21l3-6 3 2v5M6 12l3-4 4 1 3 4 3 1M11 15l-1-4"/></svg>',
 hit:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l2.5 6 6.5.5-5 4 1.8 6.5L12 15l-5.8 4 1.8-6.5-5-4 6.5-.5z"/></svg>',
 cast:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19L17 7"/><path d="M15 3l1 2 2 1-2 1-1 2-1-2-2-1 2-1z"/><path d="M19 12l.7 1.3L21 14l-1.3.7L19 16l-.7-1.3L17 14l1.3-.7z"/></svg>'};
function renderHUD(s){
 if(!s.cdT)s.cdT=cdTimes();
 const same=E.lastHud&&s.fid&&E.lastHud.fid===s.fid;
 $('hpI').style.width=s.hp+'%';$('hpT').textContent=`${s.hp}%`;$('mpI').style.width=s.mana+'%';$('mpT').textContent=`${s.mana}%`;$('hpBar').title=`Health ${s.hp}%`;$('mpBar').title=`Mana ${s.mana}%`;
 const was=same?E.lastHud.uw:s.uw;
 $('cpRow').innerHTML=Array.from({length:3},(_,i)=>`<i class="${i<s.uw?'on':''}${i<s.uw&&i>=was?' gain':''}${i>=s.uw&&i<was?' spent':''}" style="animation-delay:${Math.max(0,i-was)*70}ms"></i>`).join('');
 $('cpRow').title=`${s.uw} Unsealed Wrath stack${s.uw===1?'':'s'}`;$('cpRow').classList.toggle('full',s.uw===3);
 renderPlates(s);
 $('auras').innerHTML=aura(s.soc,'soc','#fbbf24','#78350f','Seal of Command','')+
  aura(s.sor,'sor','#fde047','#854d0e','Seal of Righteousness','')+
  aura(s.sotc,'sotc','#67e8f9','#155e75','Seal of the Crusader','')+
  aura(s.uw>0,'uw','#fde68a','#92400e','Unsealed Wrath','',s.uw);
 const sit=(on,ic,c,yes,no)=>`<div class="sit${on?' on':''}" style="--sc:${c}">${SIT[ic]}<span>${on?yes:no}</span></div>`;
 $('chips').innerHTML=sit(s.moving,'move','#2563eb','OUT OF RANGE','In melee range')+sit(s.hit,'hit','#dc2626','TAKING DAMAGE','Not being hit')+sit(s.cast,'cast','#7c3aed','ENEMY CASTING','No cast to stop');
 document.querySelectorAll('#auras .buff:not(.off)').forEach((e,i)=>{e.classList.add('pop');e.querySelector('.ic').style.animationDelay=(i*60)+'ms'});
 cancelAnimationFrame(E.gcdRaf);paintBars(s);
 E.lastHud={...s};
}
function renderHistory(){
 const L=E.sess.log,el=$('hist');if(!el)return;
 if(L.length<E.histN||!L.length){el.innerHTML='';E.histN=0}
 for(let i=E.histN;i<L.length;i++){const x=L[i],li=document.createElement('li');li.className=(x.ok?(x.hints?'hint':'ok'):'no')+(i===L.length-1&&E.histN?' new':'');li.dataset.i=i;
  li.innerHTML=`<span class="hm">${x.ok?'✓':'✗'}</span><span class="ht"><span class="hn">State ${i+1}</span> · ${x.ok?'':'<b style="color:var(--bad)">'+(x.pick?'Not quite':'Too slow')+'</b> · '}<span class="tag" style="background:${SP[x.right].c};color:${SP[x.right].t}">${x.right}</span> <b>${SP[x.right].n}</b>${!x.ok&&x.pick?` <span class="hn">(you picked ${SP[x.pick].n})</span>`:''}${x.hints?` <span class="hn">· ${x.hints} hint${x.hints>1?'s':''}</span>`:''}<span class="hr">${ruleTx(x.rule)}</span></span>`;
  el.appendChild(li)}
 if(L.length>E.histN)el.scrollTop=el.scrollHeight;E.histN=L.length;
}
function showMini(i){const x=E.sess.log[i];if(!x)return;$('mini').innerHTML=mapHTML(x.s,MX,MY,true);$('mini').hidden=false;$('miniCap').hidden=true;$('miniTitle').textContent=`State ${i+1} on the map`;
 document.querySelectorAll('#hist li').forEach(l=>l.classList.toggle('sel',+l.dataset.i===i))}
function tutorSteps(o){
 const s={...o},L=[];
 const add=(area,q,a,mk,act,sh)=>L.push({area,q,a,mk,act,sh});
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
 if(chk(s.soc&&s.uw>=3,'SOR',['auras','cpRow'],'Seal of Command is up and Unsealed Wrath is at 3 stacks',[s.uw<3&&`Unsealed Wrath has ${s.uw} of 3 stacks`,!s.soc&&'Seal of Command isn\'t the active Seal'],'Swap to Righteousness?'))return afford('SOR');
 if(chk(s.jud,'JUD',['slot-JUD'],'it\'s ready; it no longer consumes your Seal',['Judgement is on cooldown'],'Judgement?'))return afford('JUD');
 if(chk(s.targets>=2&&s.con<=0&&s.ttd>=8,'CON',['pips','tgtDeb'],`${s.targets} enemies and nothing burning under them`,[s.targets<2&&'only one enemy',s.targets>=2&&s.con>0&&`Consecration has ${s.con} s left`,s.targets>=2&&s.con<=0&&s.ttd<8&&'the target dies too soon'],'Consecration for the pack?'))return afford('CON');
 if(chk(s.how,'HOW',['slot-HOW','pips'],'the target is under 20% health and it\'s ready',['Hammer of Wrath isn\'t usable right now (it needs a target under 20% health, off cooldown)'],'Hammer of Wrath?'))return afford('HOW');
 if(chk(s.hs,'HS',['slot-HS'],'it\'s ready',['Holy Strike is on cooldown'],'Holy Strike?'))return afford('HS');
 if(chk(s.con<=0&&s.ttd>=10&&s.mana>=40,'CON',['tgtDeb','mpBar'],'nothing burning, the fight has a while to go and mana is healthy',[s.con>0&&`Consecration has ${s.con} s left`,s.con<=0&&s.ttd<10&&'the target dies soon',s.con<=0&&s.ttd>=10&&s.mana<40&&`only ${s.mana}% mana`],'Keep Consecration up?'))return afford('CON');
 if(chk(s.exo,'EXO',['slot-EXO','pips'],'the target is Undead or a Demon and it\'s ready',['Exorcism needs an Undead or Demon target and to be off cooldown'],'Exorcism?'))return afford('EXO');
 chk(true,'AA',['mpBar'],'nothing else is ready or worth the mana, so let your swings work',[],'Otherwise?');return L;
}
function showMiss(a,right,rule){
 clearTimeout(E.autoT);E.autoT=0;cancelAnimationFrame(E.gcdRaf);E.missOpen=true;
 const ic=k=>`<span class="aic">${spIcon(k)}</span>`;
 $('missPop').innerHTML=`<div class="tip"><h4 id="missT">${a?'Not the best choice':'Too slow'}</h4>${a?`<div class="row2 bad">${ic(a)}<span><small>You picked</small><b>${SP[a].n}</b></span></div>`:''}<div class="row2">${ic(right)}<span><small>Cast instead</small><b>${SP[right].n}</b></span></div><p>${ruleTx(rule)}</p><button class="btn" id="missOk">OK</button> <span style="font-size:12px;color:#a9a6c4">or press Enter</span></div>`;
 $('missPop').hidden=false;$('hudTop').scrollIntoView({block:'nearest',behavior:RM.matches?'auto':'smooth'});setTimeout(()=>$('missOk')&&$('missOk').focus({preventScroll:true}),30);
}
function nextState(){
 document.querySelectorAll('.focus').forEach(e=>e.classList.remove('focus'));
 if(E.MODE==='tutor'){E.cur=simNext();E.answered=false;renderHUD(E.cur);document.querySelectorAll('.act').forEach(b=>b.classList.remove('good','bad'));
  $('mini').hidden=true;$('miniCap').hidden=false;$('miniCard').hidden=true;$('progT').textContent='Tutor mode · not scored';E.TS=tutSteps();E.TI=0;tutorShow();return}
 if(E.sess.log.length&&E.FIGHT&&E.FIGHT.over){showResults();return}
 if(E.sess.log.length===0&&!(E.FIGHT&&E.FIGHT.adv))E.FIGHT=null;E.cur=simNext();
 if(E.FIGHT.over&&E.sess.log.length){showResults();return}
 E.progCache=fightProg(E.FIGHT);E.answered=false;E.tShown=performance.now();E.hintMode=false;E.hintN=0;E.hintUsed=0;renderHUD(E.cur);
 document.querySelectorAll('.act').forEach(b=>b.classList.remove('good','bad'));
 clearTimeout(E.autoT);$('autoWrap').innerHTML='';E.missOpen=false;$('missPop').hidden=true;
 if(E.lastRes){const r=E.lastRes;$('fb').className='fb prev '+(r.ok?'ok':'no');$('fb').innerHTML=`<p class="lbl" style="margin:0 0 2px">Last state</p><h3>${r.ok?'<span class="ok">Correct.</span>':`<span class="no">${r.a?'Not quite.':'Too slow.'}</span>`} ${SP[r.right].n}${!r.ok&&r.a?` <span class="lbl" style="font:400 14px 'IBM Plex Sans'">(you picked ${SP[r.a].n})</span>`:''}</h3><p>${ruleTx(r.rule)}</p>`}
 else{$('fb').className='fb';$('fb').innerHTML='<h3>Read the state, then pick an ability</h3><p class="lbl">Click a button or press its key. Stuck? Press H or Give me a hint. With auto-advance on, the next state loads by itself after you answer.</p>'}
 if(E.sess.log.length)showMini(E.sess.log.length-1);else{$('mini').hidden=true;$('miniCap').hidden=false;$('miniTitle').textContent='Where this state sits'}$('hintBox').hidden=true;$('toMap').textContent='Give me a hint';$('toMap').disabled=false;
 cancelAnimationFrame(E.tRaf);if(E.gcdOn){E.tStart=performance.now();$('timerW').hidden=false;tick()}else $('timerW').hidden=true;
 $('next').textContent='Next state';E.autoPaused=false;renderStats();syncNext();
}
function answer(a){
 if(E.MODE==='tutor'){if(E.cur&&a)tutorPick(a);return}
 if(E.answered||!E.cur)return;E.answered=true;cancelAnimationFrame(E.tRaf);
 const[right,rule]=decide(E.cur);const ok=a===right;
 E.sess.log.push({s:{...E.cur},right,rule,pick:a,ok,hints:E.hintUsed,ms:Math.round(performance.now()-E.tShown)});
 E.life.best=Math.max(E.life.best,E.sStreak());store.set(NS+'sess',E.sess);store.set(NS+'life',E.life);renderStats();if(ok)fxAnswer(a,right,ok);
 advance();renderStats();if(E.FIGHT&&E.FIGHT.over)$('next').textContent='See my results';
 E.lastRes={ok,a,right,rule};
 document.querySelectorAll('.act').forEach(b=>{if(b.dataset.a===right)b.classList.add('good');else if(b.dataset.a===a)b.classList.add('bad')});
 $('fb').className='fb '+(ok?'ok':'no');
 $('fb').innerHTML=`<h3>${ok?'<span class="ok">Correct.</span>':`<span class="no">${a?'Not quite.':'Too slow.'}</span>`} ${SP[right].n}</h3><p>${ruleTx(rule)}</p>${!ok&&a?`<p class="lbl">You picked ${SP[a].n}.</p>`:''}${E.hintUsed?`<p class="lbl">Answered with ${E.hintUsed} hint${E.hintUsed>1?'s':''}.</p>`:''}`;
 showMini(E.sess.log.length-1);
 $('toMap').textContent='Open this state on the ability map';$('toMap').disabled=false;
 if(ok){if(E.AUTO)startAuto(1000)}else showMiss(a,right,rule);
 syncNext();
 if(E.hintMode){E.hintMode=false;E.mapSt={...E.cur};renderMap();
  $('why').className='fb '+(ok?'ok':'no');
  $('why').innerHTML=`<h3>${ok?'<span class="ok">Correct.</span>':`<span class="no">${a?'Not quite.':'Too slow.'}</span>`} ${SP[right].n}</h3><p>${ruleTx(rule)}</p>${!ok&&a?`<p class="lbl">You picked ${SP[a].n}.</p>`:''}<p class="lbl">Your state is now revealed and outlined on the map.</p><div class="row"><button class="btn pri" id="backNext">Back to practice: next state</button></div>`;}
}
function showResults(){
 clearTimeout(E.autoT);E.autoT=0;
 const L=E.sess.log,ok=L.filter(x=>x.ok).length,pct=Math.round(ok/L.length*100),hinted=L.filter(x=>x.hints).length,slow=L.filter(x=>!x.pick).length;
 const avg=(L.reduce((a,x)=>a+x.ms,0)/L.length/1000).toFixed(1);
 if(!E.sess.done){E.sess.done=1;E.life.sessions++;E.life.top=Math.max(E.life.top,ok);store.set(NS+'life',E.life);store.set(NS+'sess',E.sess)}
 const V=pct>=90?['Raid ready','You read almost every state correctly. Turn on the GCD timer or switch fight type to keep it sharp.']:pct>=75?['Solid','The core loop is there. Clean up the categories below and you\'re raid ready.']:pct>=50?['Getting there','You know the basics. The categories in red are costing you the most; drill them next.']:['Keep drilling','Use hints freely next session, and read the tips below before you start.'];
 const C=Object.entries(CAT).map(([k,c])=>{const xs=L.filter(x=>catOf(x.rule)===k);return{k,c,n:xs.length,ok:xs.filter(x=>x.ok&&!x.hints).length,h:xs.filter(x=>x.ok&&x.hints).length,miss:xs.filter(x=>!x.ok)}}).filter(x=>x.n);
 const good=C.filter(x=>!x.miss.length);const bad=C.filter(x=>x.miss.length).sort((a,b)=>b.miss.length/b.n-a.miss.length/a.n||b.miss.length-a.miss.length);
 const needHints=C.filter(x=>!x.miss.length&&x.h);
 const strip=L.map((x,i)=>`<i style="animation-delay:${i*45}ms;background:${x.ok?(x.hints?'#d4a106':'var(--ok)'):'var(--bad)'}" title="State ${i+1}: ${x.ok?'correct':'missed'}">${i+1}</i>`).join('');
 const top=bad[0];
 $('results').innerHTML=`<div class="card">
  <div class="res-top"><div class="score">${ok}<small>/${L.length}</small></div>
  <div><div class="verdict">${V[0]} · ${pct}%</div><p>${V[1]}</p><p class="lbl">${E.FIGHT?`${E.FTN[E.FIGHT.focus]} cleared in ${Math.round(E.FIGHT.t)} s over ${L.length} states · `:''}${hinted?`${hinted} answered with hints · `:''}${slow?`${slow} too slow · `:''}${avg} s average per answer · best streak ever ${E.life.best}</p></div></div>
  <div class="res-strip">${strip}</div>
  <div class="legend"><span><i style="background:var(--ok)"></i>Correct</span><span><i style="background:#d4a106"></i>Correct with hints</span><span><i style="background:var(--bad)"></i>Missed</span></div>
  <div class="row" style="margin-top:14px"><button class="btn pri" id="again">Start a new session</button>${top?`<button class="btn" id="drillWeak" data-f="${top.c.f}">Drill my weakest area (${E.FOCUSN[top.c.f]})</button>`:''}</div></div>
 <div class="resgrid">
  <div class="card"><h3>How you did in each area</h3><div class="cats">${C.map(x=>`<div class="catrow"><span>${x.c.n}</span><span class="catbar"><b style="width:${x.ok/x.n*100}%"></b><em style="width:${x.h/x.n*100}%"></em></span><span class="n" style="text-align:right;font-variant-numeric:tabular-nums">${x.ok+x.h}/${x.n}</span></div>`).join('')}</div>
   <h3 style="margin-top:18px">What you did right</h3>${good.length?`<ul class="tight">${good.map(x=>`<li><b>${x.c.n}</b>: ${x.n}/${x.n}${x.h?` (${x.h} with hints)`:''}</li>`).join('')}</ul>`:'<p class="lbl">No area was perfect this time. Each one below has a tip.</p>'}
   ${needHints.length?`<p class="lbl">You got ${needHints.map(x=>x.c.n.toLowerCase()).join(' and ')} right but leaned on hints. Try those without hints next time.</p>`:''}</div>
  <div class="card"><h3>What to work on</h3>${bad.length?bad.slice(0,3).map(x=>`<div class="work" style="margin-top:10px"><b>${x.c.n}</b> <span class="lbl">· missed ${x.miss.length} of ${x.n}</span><p style="margin:6px 0">${x.c.tip}</p><button class="btn" data-f="${x.c.f}">Drill this (${E.FOCUSN[x.c.f]})</button></div>`).join(''):'<p>Nothing! Every state was correct. Raise the difficulty: another fight type with the GCD timer on.</p>'}</div>
 </div>
 ${L.some(x=>!x.ok)?`<div class="card" style="margin-top:16px"><h3>Every miss, explained</h3><div class="cats">${L.map((x,i)=>x.ok?'':`<div class="miss"><div class="st">State ${i+1} · ${descState(x.s)}</div><div class="pk">${x.pick?`You picked <b>${SP[x.pick].n}</b>`:'<b>Too slow</b>'} → the answer was <span style="display:inline-block;width:12px;height:12px;border-radius:3px;vertical-align:-1px;background:${SP[x.right].c}"></span> <b>${SP[x.right].n}</b></div><div style="font-size:15px">${ruleTx(x.rule)}</div></div>`).join('')}</div></div>`:''}`;
 $('drill').hidden=true;$('results').hidden=false;
 {const sc=$('results').querySelector('.score');if(sc&&!RM.matches){const tgt=ok,st=performance.now(),D=900,sm=sc.querySelector('small').outerHTML;const f=n=>{const p=Math.min(1,(n-st)/D),v=Math.round(tgt*(1-(1-p)**3));sc.innerHTML=v+sm;if(p<1)requestAnimationFrame(f)};requestAnimationFrame(f)}}cancelAnimationFrame(E.tRaf);scrollTo({top:0});
}
function renderMap(){
 if(ax.x===ax.y)ax.y=ax.x===MY?MX:MY;
 $('xv').value=ax.x;$('yv').value=ax.y;
 if(E.hintMode)E.mapSt={...E.cur};
 $('bigmap').innerHTML=mapHTML(E.mapSt,ax.x,ax.y,false,E.hintMode);
 $('sliders').innerHTML=Object.entries(VARS).filter(([k])=>k!==ax.x&&k!==ax.y).map(([k,v])=>{const lo=Math.min(...v.v),hi=Math.max(...v.v),stp=k==='mana'||k==='hp'?5:1;
  return`<label>${v.l}: <b id="v-${k}" style="color:var(--ink)">${E.mapSt[k]}</b><input type="range" id="r-${k}" min="${lo}" max="${hi}" step="${stp}" value="${E.mapSt[k]}"${E.hintMode?' disabled':''}></label>`}).join('');
 $('toggles').innerHTML=Object.entries(BOOL).map(([k,l])=>`<button data-b="${k}" aria-pressed="${!!E.mapSt[k]}"${E.hintMode?' disabled':''}>${l}</button>`).join('');
 $('randMap').disabled=E.hintMode;$('lockNote').hidden=!E.hintMode;
 if(E.hintMode)renderHints();else{$('cellPeek').hidden=true;if($('why').querySelector('.hintflag')){$('why').className='fb';$('why').innerHTML='<h3>Tap a cell</h3><p class="lbl">The rule that decides it shows here.</p>'}}
 store.set(NS+'map',E.mapSt);store.set(NS+'ax',ax);
}
function renderHints(){
 const H=hintsFor(E.cur);
 $('why').className='fb';
 $('why').innerHTML=`<span class="hintflag">Hint mode</span><h3>Work out your practice state</h3><p class="lbl">The striped <b>?</b> cell is your state. The cells around it show what you'd cast if just that one condition were different, so compare them. Pick an ability below (or use the same keys) when you're ready.</p>`+
  (E.hintN?`<ol class="hints">${H.slice(0,E.hintN).map(h=>`<li>${h}</li>`).join('')}</ol>`:'')+
  `<div class="row">${E.hintN<H.length?`<button class="btn" id="moreHint">${E.hintN?'Another hint':'Give me a hint'} (${E.hintN}/${H.length})</button>`:'<span class="lbl">That\'s every hint.</span>'}<a href="#practice" class="lbl">Back to the practice page</a></div>`+
  `<div class="hintbar">${Object.entries(SP).map(([k,x])=>`<button class="act" data-a="${k}" style="background:${x.c};color:${x.t}"><kbd>${x.k}</kbd><b>${k}</b>${x.n}</button>`).join('')}</div>`;
}
/* ---------- the seal loop timeline (illustrative: cooldown lengths are model assumptions) ---------- */
const WL=12;
const WIN={
 std:[['JUD',0,1,'Judgement on cooldown. It no longer consumes the Seal, and Sanctified Judgement can refund part of the Seal\'s cost.'],
  ['HS',1,2,'Holy Strike: instant Holy damage from 50% of weapon damage; Sacred Arbiter adds 20% and refreshes every Judgement on the target.'],
  ['CON',2,3,'Consecration, if it has fallen off and mana is healthy (Warcraft Tavern: "maintain Consecration").'],
  ['AA',3,7,'Nothing is ready: swing. Seal of Command rides on the swings and, in this model, builds one Unsealed Wrath stack per swing (about every 2.5 s).'],
  ['SOR',7,8,'3 Unsealed Wrath stacks: swap to Seal of Righteousness for the next swing.'],
  ['AA',8,10,'The swing fires Unsealed Wrath and spends the Seal. Judgement and Holy Strike come off cooldown at 10 s.'],
  ['SOC',10,11,'No Seal up: Seal of Command goes first, even though Judgement is ready.'],
  ['JUD',11,12,'Judgement, one second late because the Seal came first.']],
 aoe:[['CON',0,1,'Two or more enemies and nothing burning under them: Consecration first (moderate damage to the first 4 enemies, Blizzard).'],
  ['JUD',1,2,'Judgement on the target everyone is hitting.'],
  ['HS',2,3,'Holy Strike.'],
  ['AA',3,7,'Swing and build stacks.'],
  ['SOR',7,8,'3 stacks: swap to Righteousness for one swing.'],
  ['AA',8,10,'The swing fires Unsealed Wrath. Consecration ran out at 8 s.'],
  ['SOC',10,11,'No Seal up: Seal of Command first.'],
  ['JUD',11,12,'Judgement again, then Consecration, then Holy Strike.']]
};
function manaPath(L,m0){const P=[[0,m0]];let m=m0,t=0;const go=t1=>{if(t1>t){m=Math.min(100,m+(t1-t)*1.6);t=t1;P.push([t,m])}};
 P.pre=[];L.forEach(([a,t0,t1],i)=>{go(t0);P.pre[i]=Math.round(m);m-=COST[a]||0;if(a==='JUD')m+=5;m=Math.max(0,m);P.push([t,m])});go(WL);return P}
function renderWin(){
 const L=WIN[E.wsel];
 $('tl').innerHTML=L.map(([a,t0,t1])=>`<div class="blk" style="left:${t0/WL*100}%;width:${(t1-t0)/WL*100}%;background:${SP[a].c};color:${SP[a].t}" title="${SP[a].n}">${a}</div>`).join('');
 const segs=[[0,7,'Cooldowns, then swings','#475569'],[7,10,'The Righteousness swap','#b45309'],[10,WL,'Next cycle','#334155']];
 $('stk').innerHTML=segs.map(([a,b,n,c])=>`<div style="width:${(b-a)/WL*100}%;background:${c}">${n}</div>`).join('');
 $('ticks').innerHTML=[0,2,4,6,8,10,12].map(t=>`<span style="left:${t/WL*100}%">${t}s</span>`).join('');
 const P=manaPath(L,70);
 $('wtab').innerHTML=L.map(([a,t0,t1,n],i)=>`<tr><td class="n">${t0}–${t1} s</td><td><span style="display:inline-block;width:12px;height:12px;border-radius:3px;background:${SP[a].c}"></span> ${SP[a].n}</td><td class="n">${P.pre[i]}</td><td>${n}</td></tr>`).join('');
}
/* ---------- talents ---------- */
// What Blizzard's Forever deep dive and the guides say about each talent. The exact point split and
// the ranks are not readable from any source, so the page lists talents without ranks or a leveling order.
const EFF={
'Benediction':'Reduces the mana cost of all instant-cast spells and abilities by up to 10% (it was Seals and Judgement only, up to 15%, before Forever). Warcraft Tavern lists it for mana sustain.',
'Sanctified Judgement':'New. Judgement has up to a 100% chance to refund up to 60% of the judged Seal\'s mana cost.',
'Holy Conduit':'New. Consecration, Holy Wrath and Exorcism cost up to 40% less mana.',
'Conviction':'More melee crit chance (the tooltip is melee only in Forever). Moved from row 3 to row 2.',
'Two-Handed Weapon Specialization':'More damage with a two-handed weapon. Warcraft Tavern lists it as passive damage.',
'Vengeance':'Crits give a damage stack: up to 3% per stack, 3 stacks (9%), lasting 30 s. Needs Sanctified Judgement.',
'Sacred Arbiter':'16-point gold talent: Holy Strike damage +20%, and it refreshes every Judgement effect on the target, including other Paladins\'.',
'Champion of the Light':'New, row 6: spell damage up to 30% of your Intellect (the beta value was 100%, then 60%). It makes Hammer of Wrath a usable PvE spell and is a reliable Spell Power source.',
'Instrument of the Law':'New, row 6: Hammer of Wrath cast time down by up to 1 s (instant at max rank); 20% less threat while Righteous Fury is off.',
'Pursuit of Justice':'Movement speed up to 15% (it was 8%): mobility mitigation.',
'Improved Judgement':'Judgement is available more often.',
'Twist of Light':'31-point gold. The Forever replacement for seal twisting: Seal mana costs down 20%, and a damage Seal leaves an Echo when replaced, so your next melee attack gets the replaced Seal plus the active one. Not part of the Warcraft Tavern build.',
'Seal of Command':'Your primary Seal here: scales with Spell Power and weapon damage, and judging it deals a chunk of Holy damage.',
'Unsealed Wrath':'Burst damage, tied to swapping Seals. The sources use it as "3 stacks, swap to Seal of Righteousness for a swing". They don\'t explain the stacking, so the trainer\'s version of it is an assumption.',
'Divine Strength':'More Strength. Strength gives 2 attack power per point.',
'Divine Intellect':'More Intellect, which raises Champion of the Light\'s Spell Power.',
'Improved Seals':'Now covers every Seal and Judgement; costs 3 points (was 5).',
'Holy Shock':'Moved to the 21-point tier with a 10 s cooldown (was 30 s). The centre of the Shockadin build.',
'Consecrated Ground':'Holy spells deal up to 10% more damage to the first 4 enemies entering your Consecration.',
'Light\'s Vigil':'New 31-point gold: 1.5 s cast, usable on allies or enemies. On an enemy the next Holy Shock skips its cooldown, deals extra Holy damage and refunds 75% of its mana.',
'Repentance':'Incapacitates a target. Now a 21-point gold talent.',
'Eye for an Eye':'Reflects up to 10% of damage taken on crits (it was 30%).',
'Vindication':'Redesigned: melee hits can lower the target\'s attack power and raise yours by up to 3% for 30 s.',
'Deflection':'Parry chance. Moved to row 1.'
};
const TREES=[
 {n:'Retribution',c:'#dc2626',labels:['Mana sustain','Passive damage and Seals','Spell Power, mobility and gold medals'],t:[
  [['Benediction',1,1,'Warcraft Tavern lists it first for mana sustain.'],['Sanctified Judgement',1,1,'Refunds mana every Judgement. It\'s also the requirement for Vengeance.'],['Holy Conduit',1,1,'Consecration and Exorcism are cheaper, so the filler buttons stay affordable.']],
  [['Conviction',1,1,'Passive crit.'],['Two-Handed Weapon Specialization',1,1,'Passive damage with a two-hander.'],['Vengeance',1,1,'Passive damage that rises with crits.'],['Improved Judgement',1,1,'Warcraft Tavern: you reach Judgement more often.'],['Seal of Command',1,1,'The primary Seal.'],['Unsealed Wrath',1,1,'The burst-damage swap that gives the build its name.']],
  [['Sacred Arbiter',1,1,'Keeps every Judgement effect on the target and adds 20% to Holy Strike.'],['Champion of the Light',1,1,'Spell Power from Intellect, and a usable Hammer of Wrath.'],['Pursuit of Justice',1,1,'Mobility mitigation.'],['Twist of Light',0,1,'The gold talent behind seal twisting. Warcraft Tavern\'s build uses Unsealed Wrath instead.'],['Instrument of the Law',0,1,'Needs Hammer of Wrath to matter, which is only usable in the last 20%.'],['Vindication',0,1,'A group buff that only matters when the raid has no other attack power reduction.'],['Eye for an Eye',0,1,'Reflect damage; not a damage talent.'],['Repentance',0,1,'Crowd control.'],['Deflection',0,1,'Parry, not damage.']]]},
 {n:'Holy',c:'#eab308',labels:['In the build','Shockadin option (not in this build)'],t:[
  [['Divine Strength',1,1,'Strength is attack power for this build.'],['Divine Intellect',1,1,'Intellect feeds Champion of the Light.'],['Improved Seals',1,1,'Cheaper and stronger Seals and Judgements.']],
  [['Holy Shock',0,1,'The Shockadin build\'s core; this build never casts it.'],['Consecrated Ground',0,1,'Holy damage on the first 4 enemies in Consecration.'],['Light\'s Vigil',0,1,'Holy/Ret hybrid utility.']]]}
];
const ORDER=[];
const LWHY={};
const whyOf=x=>x[3]||'Not part of this build.';
const LAD=[
 ['#94a3b8','Health under 35% and taking damage?',`${tag('DEF')} survive first`],
 ['#fde68a','Health under half and not being hit?',`${tag('HL')} Holy Light`],
 ['#2563eb','Out of melee range?',`${tag('MOVE')} get back to the target`],
 ['#0284c7','Enemy casting and Hammer of Justice ready?',`${tag('HOJ')} stun it`],
 ['#b45309','Before the pull?',`${tag('SOTC')} then ${tag('JUD')} on a target living 40 s+ · otherwise ${tag('SOC')} then ${tag('JUD')}`],
 ['#ca8a04','No Seal up, or 3 Unsealed Wrath stacks?',`${tag('SOC')} if no Seal · ${tag('SOR')} at 3 stacks`],
 ['#f59e0b','Judgement ready?',`${tag('JUD')} on cooldown`],
 ['#65a30d','Two or more enemies and no Consecration?',`${tag('CON')} first`],
 ['#dc2626','Everything else, in order',`${tag('HOW')} under 20% health · ${tag('HS')} · ${tag('CON')} · ${tag('EXO')} on Undead and Demons · ${tag('AA')} when nothing is ready or affordable`]
];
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
let SBL=Math.min(60,Math.max(1,+store.get(NS+'sbl',60)||60));
function renderSB(){
 const nR=sbList(REQ,'sbReq');sbList(OPT,'sbOpt');
 $('sbLv').value=SBL;$('sbLvT').textContent=`Level ${SBL}`;
 const now=REQ.filter(x=>x[0]===SBL).map(x=>x[1]);
 const nxt=nR?REQ.filter(x=>x[0]===nR).map(x=>x[1]):[];
 $('sbNext').innerHTML=(now.length?`<b>New at ${SBL}:</b> ${now.join(', ')}. `:'')+(nR?`<b>Next required at ${nR}:</b> ${nxt.join(', ')}.`:'<b>You have every required ability.</b>')+(SBL%2===0||now.length?' Don\'t forget new ranks of the abilities you already use.':'');
 store.set(NS+'sbl',SBL);
}
/* ---------- stats (my own rough weights: no source gives a Forever Paladin stat priority yet) ---------- */
const ST=[
 {k:'hit',n:'Hit (to 8%)',u:'%',c:'#dc2626',w:{raid:20,lvl:10},what:'Chance for your attacks to land. Icy Veins puts the melee hit cap at 8%.',why:'A missed Holy Strike or swing is a whole GCD lost. Precision (Protection) can supply some of it. Past the cap it\'s still worth something, about a third as much.'},
 {k:'str',n:'Strength',u:'',c:'#7c2d12',w:{raid:2,lvl:2},what:'2 attack power per point (Warcraft Tavern, Mobalytics).',why:'The main primary stat for white hits and Seal damage.'},
 {k:'int',n:'Intellect',u:'',c:'#2563eb',w:{raid:.4,lvl:.5},what:'More mana, and with Champion of the Light up to 30% of it becomes Spell Power (Blizzard).',why:'Worth less than Strength per point, but it also lifts your mana pool and Spell Power for Seal of Command and your Holy spells.'},
 {k:'crit',n:'Crit',u:'%',c:'#e0a800',w:{raid:14,lvl:12},what:'Chance for double damage. Warcraft Tavern says crit synergizes with burst.',why:'Every swing and Holy hit gains. The exact weight waits for level 60 data.'},
 {k:'ap',n:'Attack Power',u:'',c:'#0d9488',w:{raid:1,lvl:1},what:'Adds damage to your swings, Holy Strike and Seals that use weapon damage.',why:'The yardstick everything here is measured against.'},
 {k:'agi',n:'Agility',u:'',c:'#16a34a',w:{raid:.7,lvl:.8},what:'Some crit and dodge; no attack power for a Paladin.',why:'A small bonus: Warcraft Tavern notes Agility gives some crit.'},
 {k:'sta',n:'Stamina',u:'',c:'#475569',w:{raid:.05,lvl:.35},what:'10 health per point.',why:'Only as much as you need to survive.'}
];
const ORDTXT=[['hit','Hit to 8%'],['str','Strength'],['crit','Crit'],['int','Intellect'],['ap','Attack Power'],['agi','Agility'],['sta','Stamina']];
const RATE={hit:10,crit:14};
const ICOL=['#dc2626','#ca8a04','#0d9488','#7c3aed'];
const exItems=()=>[{n:'Ring A (Strength + Hit)',s:{str:12,hit:1}},{n:'Ring B (Attack Power + Crit)',s:{ap:30,crit:1}}];
function contrib(it){ // attack power equivalents; hit past the cap still counts a third
 const hitRoom=Math.max(0,E.CMP.cap-E.CMP.hit);
 return ST.map(x=>{let a=+it.s[x.k]||0;if(!a)return{k:x.k,v:0,a:0};
  if(x.u&&E.CMP.unit==='rat'&&E.CMP.rate[x.k])a=a/E.CMP.rate[x.k];
  const w=+E.CMP.w[x.k]||0;
  if(x.k==='hit'){const eff=Math.min(a,hitRoom);return{k:x.k,v:eff*w+(a-eff)*w/3,a,eff}}
  return{k:x.k,v:a*w,a,eff:a}});
}
function renderCmp(full){
 if(full){$('cmpItems').innerHTML=E.CMP.items.map(itemHTML).join('');
  $('wGrid').innerHTML=ST.map(x=>`<label>${x.n}${x.u?' (per 1%)':''}<input type="number" step="any" data-w="${x.k}" value="${E.CMP.w[x.k]}"></label>`).join('')+Object.keys(RATE).map(k=>`<label>${E.SC[k].n} rating per 1%<input type="number" step="any" data-r="${k}" value="${E.CMP.rate[k]}"></label>`).join('');
  $('cmpHit').value=E.CMP.hit;$('cmpCap').value=E.CMP.cap;$('cmpUnit').value=E.CMP.unit;
  document.querySelectorAll('#cmpPreset button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.p===E.CMP.preset));}
 const R=E.CMP.items.map((it,i)=>{const c=contrib(it);return{i,n:it.n||`Item ${i+1}`,c,t:c.reduce((a,x)=>a+x.v,0)}});
 const max=Math.max(1,...R.map(r=>r.t)),best=[...R].sort((a,b)=>b.t-a.t);
 $('cmpBars').innerHTML=R.map(r=>`<div class="cbar${r===best[0]&&best[0].t>0?' win':''}"><span>${r.n}</span><span class="trk">${r.c.filter(x=>x.v>0).map(x=>`<i style="width:${x.v/max*100}%;background:${E.SC[x.k].c}" title="${E.SC[x.k].n}: ${x.v.toFixed(1)}"></i>`).join('')}</span><span class="n">${r.t.toFixed(1)}</span></div>`).join('')+
  `<div class="legend">${ST.filter(x=>R.some(r=>r.c.find(c=>c.k===x.k).v>0)).map(x=>`<span><i style="background:${x.c}"></i>${x.n}</span>`).join('')}</div>`;
 const[a,b]=best;
 if(!a||a.t===0){$('cmpVerdict').textContent='Enter some stats to compare';$('cmpWhy').innerHTML='';}
 else if(b&&Math.abs(a.t-b.t)<0.05*Math.max(a.t,b.t)){$('cmpVerdict').textContent=`Too close to call: ${a.n} and ${b.n}`;$('cmpWhy').innerHTML=`<p>They're within 5% of each other (${a.t.toFixed(1)} vs ${b.t.toFixed(1)} attack power equivalent). Pick the one with more Hit if you're under 8%, or more Stamina if you're dying.</p>`;}
 else{const diff=b?a.t-b.t:a.t;
  const edges=ST.map(x=>{const da=a.c.find(c=>c.k===x.k).v,db=b?b.c.find(c=>c.k===x.k).v:0;return{x,d:da-db}}).filter(e=>Math.abs(e.d)>=0.05).sort((p,q)=>q.d-p.d);
  const pro=edges.filter(e=>e.d>0).slice(0,3),con=edges.filter(e=>e.d<0).slice(-3).reverse();
  const capped=E.CMP.items.some(it=>(+it.s.hit||0)>0)&&E.CMP.hit>=E.CMP.cap;
  $('cmpVerdict').textContent=`${a.n} wins${b?` by ${diff.toFixed(1)} (${b.t>0?Math.round(diff/b.t*100)+'% more':'much more'} value)`:''}`;
  $('cmpWhy').innerHTML=(pro.length?`<p><b>Where it pulls ahead:</b> ${pro.map(e=>`${e.x.n} (+${e.d.toFixed(1)})`).join(', ')}.</p>`:'')+(con.length&&b?`<p><b>What ${b.n} does better:</b> ${con.map(e=>`${e.x.n} (+${(-e.d).toFixed(1)})`).join(', ')}.</p>`:'')+
   (capped?'<p class="lbl">You\'re already at the hit you need for abilities, so hit on these items only counts a third (white hits).</p>':'')+
   `<p class="lbl">Numbers are attack power equivalents using the ${E.CMP.preset==='raid'?'raid boss':'leveling'} weights. Shared stats cancel out, so only the differences decide.</p>`;}
 store.set(NS+'cmp',E.CMP);
}
/* ---------- consumables (only what the sources mention) ---------- */
const TIER={core:['Every raid','#0f7a4a'],prog:['Hard bosses','#7c3aed'],sit:['Situational','#64748b'],lvl:['Leveling','#0891b2']};
const CONS=[
 ['Mana',[
  ['Major Mana Potion','Restores mana; the trainer drinks it under 20%.','core','On the MythicSim cooldown list (Kami Labs). Mana is the real limit on long Retribution fights (Warcraft Tavern).',null],
  ['Demonic Rune','Restores mana at a health cost.','sit','On the MythicSim cooldown list (Kami Labs); shares a cooldown with other runes in Classic.',null],
  ['Lesser Mana Potion','A cheap mana potion for leveling.','lvl','Icy Veins suggests Herbalism and Alchemy so you can make your own.',null]]],
 ['Food and damage',[
  ['Well Fed food','A stat buff from Cooking.','core','Warcraft Tavern recommends Cooking for the buff. Pick the Strength option when you have one.',null],
  ['Goblin Sapper Charge','Burst damage to nearby enemies.','sit','On the MythicSim cooldown list (Kami Labs). Check it\'s allowed where you use it.',null],
  ['Minor Healing Potion','Heals you while leveling.','lvl','Icy Veins: a leveling safety net.',null]]]
];
function renderCons(){
 $('cnList').innerHTML=CONS.map(([cat,items])=>{const it=items.filter(x=>E.CNT==='all'||x[2]===E.CNT);if(!it.length)return'';
  return`<div class="cncat"><h3>${cat}</h3><div class="cngrid">${it.map(([n,e,t,why,ap])=>`<div class="cn" style="--tc:${TIER[t][1]}"><h4>${n}<span class="ptag" style="--pc:${TIER[t][1]}">${TIER[t][0]}</span></h4><p class="eff">${e}</p><p class="nt">${why}</p>${ap?`<p class="nt"><span class="sp">≈ ${ap} AP equivalent</span></p>`:''}</div>`).join('')}</div></div>`}).join('');
 document.querySelectorAll('#cnTier button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===E.CNT));
}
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

// runs after shared step 5
HOOKS[5] = () => {
if(!VARS[ax.x]||!VARS[ax.y])ax={x:MX,y:MY};
};

// runs after shared step 27
HOOKS[27] = () => {
$('glowBtn').textContent='Ability glows: '+(E.GLOW?'on':'off');$('glowBtn').setAttribute('aria-pressed',E.GLOW);
$('glowBtn').onclick=()=>{E.GLOW=!E.GLOW;store.set(NS+'glow',E.GLOW);$('glowBtn').textContent='Ability glows: '+(E.GLOW?'on':'off');$('glowBtn').setAttribute('aria-pressed',E.GLOW);if(E.cur)paintBars(E.cur)};
};

// runs after shared step 72
HOOKS[72] = () => {
$('bigmap').addEventListener('click',e=>{const c=e.target.closest('.cell');if(!c)return;
 if(E.hintMode){if(c.dataset.me){c.animate?.([{transform:'scale(1)'},{transform:'scale(1.12)'},{transform:'scale(1)'}],250);return}
  const s={...E.mapSt,[ax.x]:+c.dataset.x,[ax.y]:+c.dataset.y};const[a,r]=decide(s);$('cellPeek').innerHTML=`<b>${VARS[ax.x].l} ${c.dataset.x}, ${VARS[ax.y].l} ${c.dataset.y}:</b> ${SP[a].n}. ${ruleTx(r)}`;$('cellPeek').hidden=false;return}
 const s={...E.mapSt,[ax.x]:+c.dataset.x,[ax.y]:+c.dataset.y};const[a,r]=decide(s);
 $('why').className='fb';$('why').innerHTML=`<h3><span style="display:inline-block;width:14px;height:14px;border-radius:3px;background:${SP[a].c}"></span> ${SP[a].n}</h3><p class="lbl">${VARS[ax.x].l}: ${c.dataset.x} · ${VARS[ax.y].l}: ${c.dataset.y}</p><p>${ruleTx(r)}</p>`;});
$('randMap').onclick=()=>{E.mapSt=genState();renderMap()};
};

// runs after shared step 103
HOOKS[103] = () => {
$('statCards').innerHTML=ST.map(x=>`<div class="stc" style="--sc:${x.c}"><h3>${x.n}<small>≈ ${x.w.raid}${x.u?' per 1'+x.u:''} AP</small></h3><p>${x.what}</p><p class="why">${x.why}</p></div>`).join('');
};

// runs after shared step 104
HOOKS[104] = () => {
if(!E.CMP||!Array.isArray(E.CMP.items))E.CMP={preset:'raid',hit:3,cap:8,unit:'pct',w:Object.fromEntries(ST.map(x=>[x.k,x.w.raid])),rate:{...RATE},items:exItems()};
};

// runs after shared step 113
HOOKS[113] = () => {
$('cmpPreset').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;E.CMP.preset=b.dataset.p;E.CMP.w=Object.fromEntries(ST.map(x=>[x.k,x.w[E.CMP.preset]]));E.CMP.cap=E.CMP.preset==='raid'?8:5;renderCmp(1)});
};

// runs after shared step 75
HOOKS[75] = () => {
$('winPlay').onclick=()=>{if(E.wRaf){stopPlay();return}
 const L=WIN[E.wsel],blocks=[...$('tl').children],rows=[...$('wtab').rows],ph=document.createElement('div');ph.className='playhead';$('tl').appendChild(ph);
 $('winPlay').textContent='■ Stop';const st=performance.now(),SPD=RM.matches?6:1;
 const f=n=>{const t=Math.min(WL,(n-st)/1000*SPD);ph.style.left=(t/WL*100)+'%';
  const idx=L.findIndex(([,a,b])=>t>=a&&t<b);
  blocks.forEach((b,i)=>b.classList.toggle('now',i===idx));rows.forEach((r,i)=>r.classList.toggle('now',i===idx));
  if(idx>=0){const[k,a,b]=L[idx];$('castbar').classList.remove('inst');$('cbI').style.width=(Math.min(1,(t-a)/Math.min(1,b-a))*100)+'%';
   $('cbT').textContent=k==='AA'?`Swinging… ${Math.max(0,b-t).toFixed(1)}`:`${SP[k].n} · global cooldown`}
  else{$('cbI').style.width='0';$('cbT').textContent=t>=WL?'The cycle repeats':'—'}
  if(t<WL)E.wRaf=requestAnimationFrame(f);else{E.wRaf=0;$('winPlay').textContent='▶ Play again';setTimeout(()=>{ph.remove();blocks.forEach(b=>b.classList.remove('now'))},1200)}};
 E.wRaf=requestAnimationFrame(f)};
};

// runs after shared step 115
HOOKS[115] = () => {
{const s=$('thSvg');const draw=()=>{const r=s.getBoundingClientRect(),W=Math.round(r.width),H=Math.round(r.height);if(!W||!H)return;s.setAttribute('viewBox',`0 0 ${W} ${H}`);const m={l:W<520?34:52,r:14,t:34,b:30},iw=W-m.l-m.r,ih=H-m.t-m.b;
 const x=t=>m.l+t/WL*iw,y=v=>m.t+ih-v/100*ih;
 const line=(P,c,w,dash)=>`<path d="${P.map(([t,v],i)=>(i?'L':'M')+x(t).toFixed(1)+','+y(v).toFixed(1)).join('')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"${dash?` stroke-dasharray="${dash}"`:''}/>`;
 const P1=manaPath(WIN.std,70),P2=manaPath(WIN.aoe,70);
 s.innerHTML=[0,25,50,75,100].map(n=>`<line x1="${m.l}" x2="${W-m.r}" y1="${y(n)}" y2="${y(n)}" stroke="currentColor" opacity=".12"/><text x="${m.l-8}" y="${y(n)+4}" text-anchor="end" font-size="12" fill="currentColor" opacity=".7">${n}</text>`).join('')+
 [0,2,4,6,8,10,12].map(t=>`<text x="${x(t)}" y="${H-12}" text-anchor="middle" font-size="12" fill="currentColor" opacity=".7">${t}s</text>`).join('')+
 line(P2,'#65a30d',2.5,'6 4')+line(P1,'#b45309',3)+
 `<text x="0" y="14" font-size="13" font-weight="700" fill="currentColor">${W<520?'Mana through one cycle':'Mana through one seal cycle (model numbers, from the Seal Loop tab)'}</text>`+
 `<g font-size="12" font-weight="700"><text x="${W-m.r}" y="${m.t-8}" text-anchor="end" fill="#b45309">— One target</text><text x="${W-m.r-(W<520?72:84)}" y="${m.t-8}" text-anchor="end" fill="#65a30d">- - 3+ enemies</text></g>`;
 s.style.color=getComputedStyle(document.body).color};new ResizeObserver(draw).observe(s);draw();}
};

// runs after shared step 116
HOOKS[116] = () => {
$('cnSum').innerHTML=`<h3>What the sources agree on</h3><div><b>Mana</b>is the limit: a Mana Potion on cooldown, Benediction, Sanctified Judgement and Holy Conduit</div><div><b>Cooking</b>for a Well Fed buff</div><div><b>Blacksmithing and Engineering</b>as professions (Warcraft Tavern)</div>`;
};

// runs after shared step 119
HOOKS[119] = () => {
/* ---------- rotation tab ---------- */
{const L=(id,rows)=>$(id).innerHTML=rows.map(([k,t,n])=>`<li>${k.split(' ').map(tag).join(' ')}<b>${t}</b>${n?`<small>${n}</small>`:''}</li>`).join('');
 L('rotPre',[['DEF','Survive','Under 35% health and being hit: Divine Shield, then a Healthstone.'],['HL','Heal','Under half health and not being hit.'],['MOVE','Out of range','Get back to the target.'],['HOJ','Hammer of Justice','The enemy is casting and it\'s ready.'],['MP','Mana Potion','Under 20% mana and it\'s ready. Off the GCD.']]);
 L('rotAoe',[['SOTC','Seal of the Crusader','Target lives 40 s or more.'],['JUD','Judgement','Opens the fight with either Seal.'],['SOC','Seal of Command','Shorter fights: skip the Crusader.']]);
 L('rotOpen',[['SOC','Seal of Command','No Seal is up.'],['SOR','Seal of Righteousness','3 Unsealed Wrath stacks: swap for one swing.'],['JUD','Judgement','Ready. It doesn\'t consume the Seal.']]);
 L('rotWin',[['CON','Consecration','Two or more enemies and none burning.'],['HOW','Hammer of Wrath','Target under 20% health.'],['HS','Holy Strike','Ready.'],['CON','Consecration','Fallen off, target lives 10 s+, mana 40%+.'],['EXO','Exorcism','Undead or Demon target.'],['AA','Auto-attack','Nothing ready, or you can\'t afford it.']]);
}
};

const ICONS = iconData.icons;
return { ICONS, HOOKS, tag, NS, SP, COST, MELEE, RULE, ruleTx, decide, NUDGE, nudge, hintsFor, VARS, BOOL, MX, MY, DEF_ST, get ax() { return ax; }, set ax(v) { ax = v; }, CDMAX, EV_RATE, newFight, rateOf, sec, view, SC_B, SC_D, SC_W, DMG, simStep, advance, simNext, genState, CAT, catOf, descState, AGL, slot, BAR1, BAR2, GLY, DEB, debHTML, CDK, cdTimes, blockOf, paintBars, gcdSweep, floatText, ERR, fxAnswer, spellFx, renderPlates, SIT, renderHUD, renderHistory, showMini, tutorSteps, MAPN, showMiss, nextState, answer, showResults, renderMap, renderHints, WL, WIN, manaPath, renderWin, EFF, TREES, ORDER, LWHY, whyOf, LAD, PUR, REQ, OPT, get SBL() { return SBL; }, set SBL(v) { SBL = v; }, renderSB, ST, ORDTXT, RATE, ICOL, exItems, contrib, renderCmp, TIER, CONS, renderCons, SRC };
}
