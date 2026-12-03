import iconData from './icons.json';
import { gameIcon } from '../../core/gameIcons';
import { $, store, rnd, ch, pick, R, rr, RM } from '../../core/util.js';

/**
 * WoW Forever Assassination Rogue (31/19/1, Mutilate with daggers): what the shared Forever engine
 * needs to know about this spec (spells, priority rules, combat model, HUD pieces and tab content).
 * E is the engine API; HOOKS are this spec's page set-up steps, which the
 * engine runs at fixed points (see src/engine/forever.js).
 */
export function defineAssassination(V, E) {
const { tutorShow, tutSteps, spIcon, icon, aura, mapHTML, fightProg, tick, renderStats, syncNext, tutorPick, startAuto, stopPlay, sbList, itemHTML } = E;
const HOOKS = {};
const tag=k=>`<span class="tag" style="background:${SP[k].c};color:${SP[k].t}">${k}</span>`;
const tlv=n=>ORDER.indexOf(n)+10;
const NS='sa.';
const EMAX=105; // 100 plus 5 from the one point in Vigor
const SP={
 MUT:{n:'Mutilate',k:'1',c:'#15803d',t:'#fff'}, SS:{n:'Sinister Strike',k:'2',c:'#ca8a04',t:'#1b1428'},
 SHK:{n:'Shank',k:'3',c:'#b45309',t:'#fff'}, GAR:{n:'Garrote',k:'4',c:'#7f1d1d',t:'#fff'},
 AMB:{n:'Ambush',k:'5',c:'#312e81',t:'#fff'}, SND:{n:'Slice and Dice',k:'6',c:'#facc15',t:'#1b1428'},
 RUP:{n:'Rupture',k:'7',c:'#b91c1c',t:'#fff'}, EVI:{n:'Eviscerate',k:'8',c:'#fb923c',t:'#1b1428'},
 EXP:{n:'Expose Armor',k:'9',c:'#0e7490',t:'#fff'}, CB:{n:'Cold Blood',k:'0',c:'#2563eb',t:'#fff'},
 TEA:{n:'Thistle Tea',k:'Q',c:'#65a30d',t:'#fff'}, POOL:{n:'Pool energy (wait)',k:'W',c:'#64748b',t:'#fff'},
 KICK:{n:'Kick',k:'E',c:'#0284c7',t:'#fff'}, DEF:{n:'Survive: Evasion + Feint',k:'R',c:'#94a3b8',t:'#1b1428'},
 MOVE:{n:'Get back in range',k:'T',c:'#475569',t:'#fff'}
};
const COST={MUT:60,SS:40,SHK:5,GAR:50,AMB:60,SND:25,RUP:25,EVI:20,EXP:25,CB:0,TEA:0,POOL:0,KICK:25,DEF:0,MOVE:0};
const FIN=['SND','RUP','EVI','EXP'],MELEE=['MUT','SS','SHK','GAR','AMB','RUP','EVI','EXP','KICK'];
const RULE={
 def:'Health under 35% while you\'re being hit: survive first. Evasion (+50% dodge), Feint to drop threat, then a Healthstone or potion off the GCD. Damage can wait two seconds.',
 move:'You\'re out of melee range: every ability you\'d press fails. Get back to the target (Sprint if it\'s far) and keep pooling energy on the way; it regenerates while you run.',
 kick:'The enemy is casting and Kick is ready: interrupt it (off the GCD, 25 energy). A landed cast usually costs the group more than one global cooldown of damage.',
 opener:'In Stealth on a target that will live a while: open with Garrote (50 energy, from behind). 1 combo point and a bleed that lasts 27 s with Blood Splatter. Icy Veins and wowtbc both open this way.',
 ambSt:'In Stealth on a target that will die within about 9 s: a bleed won\'t finish ticking, so open with Ambush (60 energy, needs a dagger) for the big upfront hit. Warcraft Tavern opens with Ambush.',
 tea:'Thistle Tea is ready and you\'re under 30 energy: drink it now (off the GCD, +100 energy). Assassination spends energy faster than it regenerates, and a full bar is nearly two more Mutilates.',
 snd:'Slice and Dice is down or about to fall off and you have a combo point: put it back up. Every guide keeps it on at all times, and Method says to do it with as few as 1 point.',
 shank:'Shank is ready and you\'re under 70 energy: press it. It costs 5 and gives 25 back, and Venom makes your poisons hit 30% harder for 6 s. It does not give a combo point in this build, so it\'s an energy button.',
 exp:'5 combo points, nothing else is lowering the target\'s armor and it will live 15 s+: Expose Armor (25 energy, 30 s). It\'s about as strong as 5 Sunder Armors, so skip it when a Warrior already has the armor down.',
 snd5:'5 combo points with Slice and Dice under 5 s: refresh it now at full length (about 30 s) rather than letting it drop and rebuilding it later at fewer points.',
 rup:'5 combo points and Rupture is missing or under 4 s, on a target that will live 12 s+: Rupture now. 22 s with Blood Splatter. Icy Veins keeps it up if the target will survive its duration.',
 cb:'5 combo points and Cold Blood is ready with an Eviscerate next: Cold Blood first (off the GCD). Your next Eviscerate is a guaranteed crit. Icy Veins, Method and wowtbc all pair them.',
 evi:'5 combo points with Slice and Dice and Rupture healthy: Eviscerate (20 energy with Flawless Execution). Relentless Strikes gives 25 energy back at 5 points, so it\'s nearly free.',
 eviShort:'5 combo points on a target that dies in under 12 s: Rupture wouldn\'t finish, so Eviscerate. Spend points before the target dies; combo points vanish with it.',
 ss4:'4 combo points: Mutilate gives 2 and one would be wasted. Sinister Strike (40 energy with Efficient Strikes) gives exactly 1 and takes you to 5. Warcraft Tavern\'s advice, and what Efficient Strikes and Aggression are for.',
 build:'Nothing else applies: Mutilate (60 energy, 2 combo points, a third on a crit with Seal Fate, +20% against a poisoned target). Every guide uses it as the builder; it needs daggers.'
};
const ruleTx=r=>{if(!r.startsWith('pool:'))return RULE[r];const k=r.slice(5);
 return `The right press is ${SP[k].n} (${COST[k]} energy) and you don't have the energy yet. Pool: wait for it to come back (10 per second) instead of pressing something weaker that would delay it.`};
function decide(o){
 const s={...o};
 const need=(a,r)=>s.energy>=COST[a]?[a,r]:['POOL','pool:'+a];
 if(s.hp<35&&s.hit) return['DEF','def'];
 if(s.moving) return['MOVE','move'];
 if(s.cast&&s.kick&&s.energy>=25) return['KICK','kick'];
 if(s.st) return s.ttd>=9?need('GAR','opener'):need('AMB','ambSt');
 if(s.tea&&s.energy<30) return['TEA','tea'];
 if(s.snd<2&&s.cp>=1) return need('SND','snd');
 if(s.shk&&s.energy<70) return need('SHK','shank');
 if(s.cp>=5){
  if(!s.arm&&s.ea<3&&s.ttd>=15) return need('EXP','exp');
  if(s.snd<5) return need('SND','snd5');
  if(s.rup<4&&s.ttd>=12) return need('RUP','rup');
  if(s.cb&&!s.cbA&&s.energy>=COST.EVI) return['CB','cb'];
  return need('EVI',s.ttd<12?'eviShort':'evi');
 }
 if(s.cp===4) return need('SS','ss4');
 return need('MUT','build');
}
const NUDGE={
 def:'Your health is under 35% and you\'re being hit. Damage can wait.',
 move:'Look at the Situation row. Can any of your abilities reach the target right now?',
 kick:'The enemy is casting something, and you have an interrupt that\'s off the GCD.',
 opener:'You\'re in Stealth on a target that will live a while. Which opener leaves a long bleed behind?',
 ambSt:'You\'re in Stealth on a target that won\'t live long enough for a bleed to finish. Which opener hits hardest up front?',
 tea:'You\'re low on energy and something off the GCD refills it.',
 snd:'Check your buff bar: your attack speed buff is down or about to fall off, and you have a combo point.',
 shank:'Your cheap energy button is ready and you\'re not near the cap.',
 exp:'5 combo points. Check the target\'s debuffs: is anything lowering its armor? Will it live long enough to matter?',
 snd5:'5 combo points, and your attack speed buff has under 5 s left.',
 rup:'5 combo points. Check the target\'s debuffs: the bleed you apply with a finisher is missing or almost gone.',
 cb:'5 combo points and a cooldown that guarantees your next crit is ready. What do you press before the finisher?',
 evi:'5 combo points and your finisher-applied effects are healthy.',
 eviShort:'5 combo points, but the target won\'t live long enough for a bleed to finish.',
 ss4:'You have 4 combo points. Which builder gives exactly 1?',
 build:'Nothing special applies. Build combo points.'
};
const nudge=r=>r.startsWith('pool:')?`The right ability costs ${COST[r.slice(5)]} energy. Look at your energy bar.`:NUDGE[r];
function hintsFor(s){
 const[,rule]=decide(s);const danger=s.hp<35&&s.hit;const H=[];
 H.push(danger?'Start with the Situation row and your health bar. Is it safe to keep attacking at all?':s.moving?'Look at the Situation row. Are you in melee range?':s.cast?'Look at the Situation row: the enemy is casting.':'You\'re not in danger, in range, and nothing needs interrupting: this is a normal rotation decision.');
 if(!danger&&!s.moving)H.push(s.st?'You\'re still in Stealth (check the buff bar), so this is an opener decision.':`Combo points: ${s.cp} of 5. At 5, look at finishers; at 4, mind which builder wastes nothing.`);
 if(!danger&&!s.moving&&!s.st)H.push(`Energy is ${s.energy}. Every ability shows its cost: an ability that's dimmed blue on the bar can't be afforded yet.`);
 if(!danger&&!s.moving&&!s.st)H.push(`Target debuffs: Rupture ${s.rup?s.rup+' s':'missing'}, Expose Armor ${s.arm?'from someone else':s.ea?s.ea+' s':'missing'}. Slice and Dice ${s.snd?s.snd+' s':'down'}. Target lives about ${s.ttd} s.`);
 H.push(nudge(rule));return H;
}
const VARS={
 cp:{l:'Combo points',v:[0,1,2,3,4,5]},
 energy:{l:'Energy',v:[105,100,90,80,70,60,50,40,30,20,10,0]},
 snd:{l:'Slice and Dice (s)',v:[0,1,2,3,4,5,6,10,15,20,30]},
 rup:{l:'Rupture (s)',v:[0,1,2,3,4,5,6,10,15,22]},
 ea:{l:'Expose Armor (s)',v:[0,1,2,3,5,10,20,30]},
 ttd:{l:'Target lives (s)',v:[3,5,6,8,9,11,12,15,20,40,90]},
 hp:{l:'Health %',v:[100,80,60,40,30,20,10]}
};
const BOOL={cb:'Cold Blood ready',cbA:'Cold Blood active',shk:'Shank ready',tea:'Thistle Tea ready',kick:'Kick ready',st:'In Stealth',arm:'Armor already lowered',moving:'Out of range',hit:'Taking damage',cast:'Enemy casting'};
/* ---------- map ---------- */
const MX='cp',MY='energy',MAPN='ability map';
/* ---------- state ---------- */
const DEF_ST={cp:3,energy:60,snd:12,rup:10,gar:0,ea:20,venom:0,ttd:90,hp:90,targets:1,st:false,cb:true,cbA:false,shk:false,tea:true,kick:true,arm:false,moving:false,hit:false,cast:false}; let ax=store.get(NS+'ax',{x:MX,y:MY});
/* ---------- combat simulator: each state follows from the last ---------- */
const CDMAX={SHK:10,CB:180,TEA:300,KICK:10};
const EV_RATE={raid:{mv:.04,hit:.06,cast:.03},dungeon:{mv:.05,hit:.1,cast:.1},world:{mv:.06,hit:.09,cast:.09}};
function newFight(focus){
 if(!EV_RATE[focus])focus='raid';
 const f={focus,t:0,n:0,adv:0,over:0,log:'You\'re in Stealth next to the target, at full energy. The pull starts with you.'};
 const x={hp:Math.round(rr(65,100)),e:EMAX,cp:0,snd:0,rup:0,gar:0,ea:0,venom:0,cbA:false,st:true,moving:false,hit:false,cast:false,arm:focus!=='world'&&R()<.3,
  cd:{SHK:0,CB:R()<.2?rr(20,170):0,TEA:R()<.25?rr(30,280):0,KICK:0}};
 f.id=Math.random();f.mid=0;f.kills=0;
 const mob=n=>({id:++f.mid,n,hp:n==='Boss'?100:rr(90,100)});
 if(focus==='raid'){x.mobs=[{...mob('Boss'),boss:1}]}
 else if(focus==='dungeon'){f.packs=Math.floor(rr(2,4))-1;f.packN=1;f.packT=f.packs+1;x.mobs=[{...mob('Elite'),k:2.2},...Array.from({length:Math.floor(rr(1,4))},()=>mob('Pack mob'))]}
 else{f.pool=Math.floor(rr(3,5));const k=Math.min(f.pool,Math.floor(rr(1,3)));f.pool-=k;x.mobs=Array.from({length:k},()=>mob('Enemy'))}
 x.targets=x.mobs.length;f.x=x;return f;
}
// how fast the current target loses health (% per second), used for the "target lives" estimate
function rateOf(f,m){const fo=f.focus;if(m.boss)return 1.4;if(fo==='raid')return 9;if(fo==='dungeon')return 7/(m.k||1);return 5}
const sec=v=>Math.max(0,Math.ceil(v-.05));
function view(f){const x=f.x,T=x.mobs[0];
 return{energy:Math.floor(x.e),cp:x.cp,snd:sec(x.snd),rup:sec(x.rup),gar:sec(x.gar),ea:sec(x.ea),venom:sec(x.venom),
 ttd:T?Math.max(1,Math.round(T.hp/rateOf(f,T))):0,hp:Math.round(x.hp),targets:x.targets,st:x.st,
 cb:x.cd.CB<=0&&!x.cbA,cbA:x.cbA,shk:x.cd.SHK<=0,tea:x.cd.TEA<=0,kick:x.cd.KICK<=0,arm:x.arm,moving:x.moving,hit:x.hit,cast:x.cast,
 cdT:Object.fromEntries(Object.entries(x.cd).map(([k,v])=>[k,Math.max(0,v)])),fid:f.id,mobs:x.mobs.map(m=>({...m,hp:Math.max(3,Math.round(m.hp))}))}}
const SC_B=.27,SC_D=1.1,SC_W=2.2;
const DMG=['MUT','SS','SHK','GAR','AMB','RUP','EVI','EXP','KICK'];
function simStep(f,a,rule){
 const x=f.x,ev=EV_RATE[f.focus]||EV_RATE.raid,notes=[],fo=f.focus;
 const T=x.mobs[0];
 let dt={CB:0,TEA:0,KICK:0,MOVE:2}[a]??1;
 if(a==='POOL'){const need=COST[(rule||'').slice(5)]||40;dt=Math.min(3,Math.max(1,Math.ceil((need-x.e)/10)))}
 const n=x.cp;
 x.e-=COST[a]||0;
 if(CDMAX[a])x.cd[a]=CDMAX[a];
 // direct damage (in "% of a boss" units before scaling); Cold Blood makes the next crit-able hit crit
 const cbHit=x.cbA&&['MUT','SS','AMB','EVI'].includes(a);
 let direct={MUT:1.9,SS:1,SHK:.5,GAR:.5,AMB:3.6,EVI:.8*n,KICK:.15}[a]||0;
 if(cbHit){direct*=1.45;x.cbA=false}
 if(DMG.includes(a)&&a!=='KICK'&&(x.ea>0||x.arm))direct*=1.08;
 // what the press does
 const ruth=()=>{x.cp=R()<.6?1:0;if(x.cp)notes.push('Ruthlessness gave a combo point');
  if(n>0&&R()<Math.min(1,.2*n)){x.e+=25;notes.push('Relentless Strikes restored 25 energy')}};
 if(a==='MUT'){const crit=cbHit||R()<.38;x.cp=Math.min(5,x.cp+2+(crit?1:0));if(crit&&x.cp<5)notes.push('Seal Fate added a combo point')}
 if(a==='SS'){x.cp=Math.min(5,x.cp+1)}
 if(a==='SHK'){x.e+=25;x.venom=6;notes.push('Venom: poisons hit harder for 6 s')}
 if(a==='GAR'){x.cp=Math.min(5,x.cp+1);x.gar=27}
 if(a==='AMB'){x.cp=Math.min(5,x.cp+1)}
 if(a==='SND'){x.snd=(6+3*n)*1.45;ruth()}
 if(a==='RUP'){x.rup=12+2*n;ruth()}
 if(a==='EXP'){x.ea=30;ruth()}
 if(a==='EVI'){ruth()}
 if(a==='CB'){x.cbA=true;notes.push('your next Eviscerate is a guaranteed crit')}
 if(a==='TEA'){x.e=EMAX}
 if(a==='KICK'){if(x.cast)notes.push('interrupted');x.cast=false}
 if(a==='DEF'){x.hit=false}
 if(a==='MOVE'){x.moving=false}
 if(DMG.includes(a)&&x.st){x.st=false}
 x.e=Math.max(0,Math.min(EMAX,x.e));
 // time passes: energy, buffs, bleeds, poisons, damage over time
 let dot=0,auto=0,pois=0;
 if(dt>0&&T&&!x.st){const ticks=t=>Math.max(0,Math.min(dt,t));
  auto=(x.moving?0:.9*dt*(x.snd>0?1.3:1));
  pois=(x.moving?0:.35*dt*(x.venom>0?1.3:1));
  dot=.55*ticks(x.rup)+.45*ticks(x.gar)}
 if(dt>0){const before=x.e;x.e+=10*dt;if(x.e>EMAX){if(before>=EMAX-5)notes.push('energy capped: some regen was wasted');x.e=EMAX}
  const fall=(k,name)=>{if(x[k]>0&&x[k]-dt<=0&&!x.st)notes.push(name)};
  fall('snd','Slice and Dice fell off');fall('rup','Rupture fell off');fall('ea','Expose Armor fell off');
  ['snd','rup','gar','ea','venom'].forEach(k=>x[k]=Math.max(0,x[k]-dt));for(const k in x.cd)x.cd[k]-=dt}
 const armX=(x.ea>0||x.arm)?1.08:1;
 const mine=direct+(auto+pois+dot)*armX;
 // damage to the enemies (bosses take your share; trash takes more per hit)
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
  if(tgtDied){if(x.cp)notes.push(`${x.cp} combo point${x.cp>1?'s':''} lost with the target`);x.cp=0;x.rup=x.gar=x.ea=0;x.cast=false}}
 // reinforcements
 if(fo==='raid'){const b=x.mobs.find(m=>m.boss);if(b&&x.mobs.length===1&&b.hp>15&&b.hp<85&&dt>0&&R()<.05){const k=R()<.7?1:2;for(let i=0;i<k;i++)x.mobs.push({id:++f.mid,n:'Add',hp:100});notes.push(k>1?`${k} adds join the fight`:'an add joins the fight')}}
 if(fo==='dungeon'&&!x.mobs.length&&f.packs>0){f.packs--;f.packN++;x.mobs=[{id:++f.mid,n:'Elite',hp:rr(95,100),k:2.2},...Array.from({length:Math.floor(rr(1,4))},()=>({id:++f.mid,n:'Pack mob',hp:rr(90,100)}))];
  x.st=true;x.e=EMAX;x.cp=0;x.moving=x.hit=x.cast=false;x.venom=0;x.snd=Math.max(0,x.snd-12);for(const k in x.cd)x.cd[k]-=12;notes.push('you restealth and the tank pulls the next pack')}
 if(fo==='world'&&f.pool>0&&x.mobs.length<5&&(!x.mobs.length||(dt>0&&R()<.08))){const k=Math.min(f.pool,5-x.mobs.length,x.mobs.length?1:Math.floor(rr(1,3)));for(let i=0;i<k;i++)x.mobs.push({id:++f.mid,n:'Enemy',hp:rr(90,100)});f.pool-=k;notes.push(k>1?`${k} more enemies join`:'another enemy joins')}
 x.targets=x.mobs.length;
 if(!x.mobs.length||f.n>=160){f.over=1;notes.push('all enemies are dead')}
 f.t+=dt;f.n++;
 const txt=a==='POOL'?`Pooled energy (${dt} s)`:`${SP[a].n}${dt>0?` (${dt} s)`:' (off the GCD)'}`;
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
 s.cp=rnd(0,5);s.energy=pick([0,10,20,25,30,40,50,60,70,80,90,100,105]);
 s.snd=pick([0,0,1,3,4,6,10,18,28]);s.rup=pick([0,0,2,3,5,9,15,22]);s.gar=pick([0,0,4,12,20]);s.ea=pick([0,0,2,8,20,30]);s.venom=ch(.3)?rnd(1,6):0;
 s.ttd=pick([4,6,8,10,15,30,60,90,90]);s.hp=ch(.15)?pick([15,25,30]):pick([50,70,85,100]);
 s.targets=ch(.6)?1:rnd(2,5);s.st=ch(.08);s.cb=ch(.45);s.cbA=!s.cb&&ch(.1);s.shk=ch(.4);s.tea=ch(.3);s.kick=ch(.6);s.arm=ch(.25);
 s.moving=ch(.06);s.hit=ch(.25);s.cast=ch(.08);
 return s;
}
/* ---------- practice ---------- */
const CAT={
 safe:{n:'Survival, range and interrupts',r:['def','move','kick'],f:'world',tip:'Check the Situation row and your health bar first. Under 35% health while being hit: Evasion and Feint. Out of range: just get back. Enemy casting with Kick ready: Kick, it\'s off the GCD.'},
 open:{n:'Stealth openers',r:['opener','ambSt'],f:'dungeon',tip:'In Stealth: Garrote on anything that will live 9 s or more, Ambush on anything that won\'t. Both need you behind the target; Ambush needs a dagger.'},
 upkeep:{n:'Slice and Dice, Expose Armor and Rupture',r:['snd','snd5','exp','rup'],f:'raid',tip:'Slice and Dice comes first: any points when it\'s down, a full 5-point refresh when it has under 5 s. At 5 points: Expose Armor if nobody else has the armor down and the target lives 15 s+, then Rupture on targets living 12 s+.'},
 cb:{n:'Cold Blood and Eviscerate',r:['cb','evi','eviShort'],f:'raid',tip:'At 5 points with everything above healthy: Cold Blood (off the GCD) when it\'s ready, then Eviscerate. Spend 5 points right away; sitting at 5 wastes every point you build after.'},
 eco:{n:'Energy and combo points',r:['shank','tea','ss4','build'],f:'raid',tip:'Shank whenever it\'s ready and you\'re under 70 energy. Thistle Tea under 30. Mutilate to build, but Sinister Strike at 4 points so none is wasted. If the right ability costs more than you have, pool instead of pressing a weaker one.'}
};
const catOf=r=>r.startsWith('pool:')?'eco':Object.keys(CAT).find(k=>CAT[k].r.includes(r));
function descState(s){const a=[];
 a.push(`${s.targets} ${s.targets===1?'enemy':'enemies'} (target lives ~${s.ttd} s)`);a.push(`${s.cp} combo point${s.cp===1?'':'s'}`,`energy ${s.energy}`);
 if(s.st)a.push('in Stealth');a.push(s.snd?`Slice and Dice ${s.snd} s`:'no Slice and Dice');
 a.push(`Rupture ${s.rup?s.rup+' s':'off'}`,s.arm?'armor lowered by someone else':`Expose Armor ${s.ea?s.ea+' s':'off'}`);
 if(s.venom)a.push(`Venom ${s.venom} s`);if(s.cbA)a.push('Cold Blood active');
 if(s.hp<50)a.push(`health ${s.hp}%`);if(s.moving)a.push('out of range');if(s.hit)a.push('taking damage');if(s.cast)a.push('enemy casting');
 const r=[['cb','Cold Blood'],['shk','Shank'],['tea','Thistle Tea'],['kick','Kick']].filter(([k])=>s[k]).map(x=>x[1]);
 a.push(r.length?'ready: '+r.join(', '):'nothing off cooldown');return a.join(' · ');}
const dag=(c='#fff')=>`<path d="M34 6l-3 9-11 9-4-4 9-11z" fill="${c}"/><path d="M13 19l8 8" stroke="${c}" stroke-width="3" stroke-linecap="round"/><path d="M16 24l-8 8" stroke="${c}" stroke-width="4" stroke-linecap="round"/><circle cx="7" cy="33" r="2.6" fill="${c}"/>`;
const drop=(x,y,s=1,c='#ffd0d6')=>`<path transform="translate(${x} ${y}) scale(${s})" d="M0 0c2 3 3 4.6 3 6a3 3 0 0 1-6 0c0-1.4 1-3 3-6z" fill="${c}"/>`;
const HOOD='<path d="M20 5c-8 0-12 7-12 14v15h24V19c0-7-4-14-12-14z" fill="#fff" opacity=".92"/><path d="M13.5 22c2.5-3.5 10.5-3.5 13 0v7h-13z" fill="#1e1b4b"/><circle cx="17" cy="24.5" r="1.4" fill="#fde68a"/><circle cx="23" cy="24.5" r="1.4" fill="#fde68a"/>';
const SKULL=c=>`<path d="M20 6c-7.5 0-12 5-12 11 0 4 2 6.5 4 8v5h16v-5c2-1.5 4-4 4-8 0-6-4.5-11-12-11z" fill="#fff"/><circle cx="15" cy="18" r="3.2" fill="${c}"/><circle cx="25" cy="18" r="3.2" fill="${c}"/><path d="M18.5 24.5l1.5-3 1.5 3z" fill="${c}"/><path d="M16 30v4M20 30v4M24 30v4" stroke="${c}" stroke-width="1.8"/>`;
const AGL={
 MUT:'<g transform="translate(-3 0)">'+dag()+'</g><g transform="translate(43 0) scale(-1 1)">'+dag()+'</g>'+drop(20,24,.9,'#bbf7d0'),
 SS:dag()+'<path d="M5 9c3 2 3 5 0 7M9 4c2 2 2 4 0 6" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round" opacity=".7"/>',
 EXP:'<path d="M20 4l13 5v9c0 9-6 15-13 18C13 33 7 27 7 18V9z" fill="#fff" opacity=".95"/><path d="M20 4v31M11 15l18 12" stroke="#0e7490" stroke-width="2.4" stroke-linecap="round" opacity=".75"/>',
 CB:drop(20,6,2.6,'#fff')+'<path d="M8 31h24M12 25l16 10M28 25L12 35" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".85"/>',
 SHK:'<g transform="rotate(45 20 20)">'+dag()+'</g><path d="M5 9h9M5 31h9" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".6"/><path d="M31 5v6M28 8h6" stroke="#fde68a" stroke-width="2.2" stroke-linecap="round"/>',
 GAR:'<circle cx="20" cy="15" r="9" fill="none" stroke="#fff" stroke-width="2.6"/><path d="M14 22L6 32M26 22l8 10" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><rect x="2" y="30" width="8" height="4" rx="1.5" fill="#fff" transform="rotate(-50 6 32)"/><rect x="30" y="30" width="8" height="4" rx="1.5" fill="#fff" transform="rotate(50 34 32)"/>'+drop(20,25,.8),
 AMB:HOOD+'<g transform="translate(14 8) scale(.62)">'+dag('#fde68a')+'</g>',
 SND:dag('#3f2d00')+'<g transform="translate(40 0) scale(-1 1)">'+dag('#3f2d00')+'</g>',
 RUP:'<path d="M8 7l11 24M16 5l10 22M24 5l8 17" stroke="#fff" stroke-width="3" stroke-linecap="round"/>'+drop(30,27)+drop(13,31,.7),
 EVI:'<path d="M7 31L31 7M13 35L35 13" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M5 25L25 5" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".55"/>',
 TEA:'<path d="M8 18h20v6a8 8 0 0 1-8 8h-4a8 8 0 0 1-8-8z" fill="#fff"/><path d="M28 20h3a3 3 0 0 1 0 6h-3" fill="none" stroke="#fff" stroke-width="2.4"/><path d="M14 14c-2-2 2-4 0-7M20 14c-2-2 2-4 0-7" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none" opacity=".8"/><path d="M6 35h26" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>',
 POOL:'<rect x="13" y="5" width="14" height="30" rx="4" fill="none" stroke="#fff" stroke-width="2.6"/><rect x="16" y="21" width="8" height="11" rx="1.5" fill="#fde047"/><path d="M20 18v-8M16.5 13.5L20 10l3.5 3.5" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
 KICK:'<path d="M10 6h10v14l12 6c3 1.5 3 5 0 6H8z" fill="#fff"/><path d="M8 28.5h26" stroke="#0c4a6e" stroke-width="2"/><path d="M33 12l3-3M35 18h4M29 8l1-4" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>',
 DEF:'<path d="M20 4l13 5v9c0 9-6 15-13 18C13 33 7 27 7 18V9z" fill="#fff" opacity=".95"/><path d="M14 16c3-3 9-3 12 1M14 22c3-3 9-3 12 1" fill="none" stroke="#475569" stroke-width="2" stroke-linecap="round" opacity=".7"/>',
 MOVE:'<g fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M14 20h20M26 12l8 8-8 8"/><path d="M5 14h7M3 20h6M5 26h7" opacity=".6"/></g>'
};
const slot=([k,s])=>`<button class="act slot" id="slot-${k}" data-a="${k}" title="${s.n} (${s.k})${COST[k]?' · '+COST[k]+' energy':''}" aria-label="${s.n}, key ${s.k}"><span class="aic">${spIcon(k)}<span class="cdo"></span><span class="cdt"></span><span class="pg"></span><span class="bl"></span><kbd>${s.k}</kbd>${COST[k]?`<em class="cost">${COST[k]}</em>`:''}</span><span class="anm">${s.n}</span></button>`;
const BAR1=['MUT','SS','SHK','GAR','AMB','SND','RUP','EVI','EXP','CB','TEA','POOL'],BAR2=['KICK','DEF','MOVE'];
const GLY={
 snd:dag()+'<g transform="translate(40 0) scale(-1 1)">'+dag()+'</g>',
 st:HOOD,
 venom:drop(20,6,2.4,'#bbf7d0')+drop(9,24,1.1,'#bbf7d0')+drop(31,24,1.1,'#bbf7d0'),
 cb:drop(20,6,2.6,'#bfdbfe')+'<path d="M8 30h24M12 25l16 10M28 25L12 35" stroke="#bfdbfe" stroke-width="2" stroke-linecap="round" opacity=".8"/>',
 rup:AGL.RUP,gar:AGL.GAR,
 ea:'<path d="M20 4l13 5v9c0 9-6 15-13 18C13 33 7 27 7 18V9z" fill="#fff" opacity=".95"/><path d="M20 4v31M11 15l18 12" stroke="#0e7490" stroke-width="2.4" stroke-linecap="round" opacity=".75"/>'
};
const DEB=[['rup','#ff6b6b','#7f1d1d','Rupture'],['gar','#fca5a5','#450a0a','Garrote'],['ea','#67e8f9','#164e63','Expose Armor']];
const debHTML=s=>`<span class="debs" id="tgtDeb">${DEB.map(([g,c1,c2,n])=>{const ext=g==='ea'&&s.arm,v=ext?1:(s[g]||0),fresh=E.lastHud&&E.lastHud.fid===s.fid&&!(E.lastHud[g]>0)&&v>0&&!ext;return`<span class="db${v?'':' off'}${fresh?' fresh':''}" title="${n}${ext?': already on the target from another player':v?': '+v+' s left':' (not on the target)'}"><span class="ic">${icon(g,c1,c2)}${gameIcon(ICONS,n)}</span><b>${ext?'raid':v?v:''}</b></span>`}).join('')}</span>`;
const CDK={SHK:'shk',CB:'cb',TEA:'tea',KICK:'kick'};
function cdTimes(){return{SHK:1+R()*8,CB:5+R()*170,TEA:20+R()*270,KICK:1+R()*8}}
function blockOf(k,s){
 if(CDK[k]&&!s[CDK[k]])return'cd';
 if(s.moving&&MELEE.includes(k))return'range';
 if((k==='GAR'||k==='AMB')&&!s.st)return'stealth';
 if(FIN.includes(k)&&!s.cp)return'cp';
 if(s.energy<(COST[k]||0))return'energy';
 return'';}
function paintBars(s){
 document.querySelectorAll('.slot').forEach(b=>{const k=b.dataset.a,ck=CDK[k],on=ck&&!s[ck];b.classList.toggle('oncd',!!on);
  const t=on?s.cdT[k]:0,max=CDMAX[k]||1;
  b.querySelector('.cdo').style.background=on?`conic-gradient(transparent 0 ${(1-t/max)*360}deg,rgba(0,0,0,.68) ${(1-t/max)*360}deg 360deg)`:'';
  b.querySelector('.cdt').textContent=on?E.fmtCd(t):'';
  const why=blockOf(k,s);b.classList.toggle('nores',why==='energy');b.classList.toggle('nouse',why==='range'||why==='stealth'||why==='cp');
  b.classList.toggle('proc',E.GLOW&&(((k==='AMB'||k==='GAR')&&s.st&&!s.moving)||(k==='KICK'&&s.cast&&s.kick)||(k==='EVI'&&s.cbA)));
  b.classList.remove('press','bling','cdready');
  if(ck&&!on&&E.lastHud&&s.fid&&E.lastHud.fid===s.fid&&!E.lastHud[ck]&&!RM.matches){void b.offsetWidth;b.classList.add('cdready')}});
}
function gcdSweep(){
 cancelAnimationFrame(E.gcdRaf);if(RM.matches)return;const st=performance.now(),D=1000;
 const els=[...document.querySelectorAll('.slot:not(.oncd)')].filter(b=>!['TEA','CB','KICK','POOL','MOVE'].includes(b.dataset.a));
 const f=now=>{const p=Math.min(1,(now-st)/D);els.forEach(b=>{b.querySelector('.cdo').style.background=p<1?`conic-gradient(transparent 0 ${p*360}deg,rgba(0,0,0,.6) ${p*360}deg 360deg)`:''});
  if(p<1)E.gcdRaf=requestAnimationFrame(f);else els.forEach(b=>{b.classList.remove('bling');void b.offsetWidth;b.classList.add('bling')})};
 E.gcdRaf=requestAnimationFrame(f);
}
function floatText(txt,cls){$('fct').querySelectorAll('.'+cls).forEach(e=>e.remove());const hb=$('hudTop').getBoundingClientRect(),ab=$('auras').getBoundingClientRect();const el=document.createElement('div');el.className=cls;el.textContent=txt;if(cls==='ft')el.style.top=(ab.top-hb.top-30)+'px';$('fct').appendChild(el);setTimeout(()=>el.remove(),2100)}
const ERR={cd:'Ability is not ready yet',range:'Out of range',stealth:'You must be in Stealth',cp:'That ability requires combo points',energy:'Not enough energy'};
function fxAnswer(a,right,ok){
 const b=a&&document.querySelector(`.slot[data-a="${a}"]`);
 if(b){b.classList.remove('press');void b.offsetWidth;b.classList.add('press')}
 const why=a?blockOf(a,E.cur):'';
 if(a&&!why&&!['TEA','CB','KICK','POOL','MOVE'].includes(a))gcdSweep();
 if(!a)floatText('Too slow','err');
 else if(why)floatText(ERR[why],'err');
 else if(ok)floatText(a==='POOL'?'Pooling energy…':SP[right].n,'ft');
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
 ({MUT:()=>{burst(t,'b-stab');burst(t,'b-stab',110);burst(t,'b-blood',170,false)},
   SS:()=>burst(t,'b-slash b-hemo'),
   SHK:()=>burst(t,'b-stab'),
   GAR:()=>{burst(t,'b-garrote');burst(t,'b-blood',300,false)},
   AMB:()=>{burst(t,'b-shadow',0,false);burst(t,'b-slash b-amb1',90);burst(t,'b-slash b-amb2',190)},
   RUP:()=>{burst(t,'b-slash b-rup');burst(t,'b-blood',150,false);burst(t,'b-blood b2',350,false)},
   EXP:()=>burst(t,'b-slash b-ghost'),
   EVI:()=>{burst(t,'b-slash b-ev1');burst(t,'b-slash b-ev2',110)},
   KICK:()=>burst(t,'b-kick')}[a]||(()=>{}))();
}
function renderPlates(s){
 const mobs=s.mobs||Array.from({length:s.targets},(_,i)=>({id:'r'+i,n:s.targets===1?'Boss':'Enemy',hp:Math.round(40+Math.random()*60),boss:s.targets===1}));
 const prev=(E.lastHud&&E.lastHud.fid===s.fid&&E.lastHud.mobs)||[],prevIds=new Set(prev.map(m=>m.id)),nowIds=new Set(mobs.map(m=>m.id));
 const gone=prev.filter(m=>!nowIds.has(m.id));
 const plate=(m,i,cls)=>`<div class="np${m.boss?' boss':''}${m.n==='Add'?' add':''}${i===0&&!cls?' tgt':''}${cls||''}${i===0&&!cls&&s.cast?' casting':''}" style="--dy:${E.DY[i%8]}px"><span class="nm">${m.n}</span><span class="hb"><i style="width:${m.hp}%"></i></span>${i===0&&!cls?debHTML(s)+(s.cast?'<span class="castb"><i></i><b>Casting…</b></span>':''):''}<span class="sprw">${E.SPRITE}</span></div>`;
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
 $('hpI').style.width=s.hp+'%';$('hpT').textContent=`${s.hp}%`;$('mpI').style.width=(s.energy/EMAX*100)+'%';$('mpT').textContent=`${s.energy} / ${EMAX}`;$('hpBar').title=`Health ${s.hp}%`;$('mpBar').title=`Energy ${s.energy} of ${EMAX}`;
 const was=same?E.lastHud.cp:s.cp;
 $('cpRow').innerHTML=Array.from({length:5},(_,i)=>`<i class="${i<s.cp?'on':''}${i<s.cp&&i>=was?' gain':''}${i>=s.cp&&i<was?' spent':''}" style="animation-delay:${Math.max(0,i-was)*70}ms"></i>`).join('');
 $('cpRow').title=`${s.cp} combo point${s.cp===1?'':'s'}`;$('cpRow').classList.toggle('full',s.cp===5);
 renderPlates(s);
 $('auras').innerHTML=aura(s.snd>0,'snd','#fde047','#854d0e','Slice and Dice',s.snd?`${s.snd}s`:'')+
  aura(s.st,'st','#a5b4fc','#1e1b4b','Stealth','')+
  aura(s.venom>0,'venom','#86efac','#14532d','Venom',s.venom?`${s.venom}s`:'')+
  aura(s.cbA,'cb','#93c5fd','#1e3a8a','Cold Blood','');
 const sit=(on,ic,c,yes,no)=>`<div class="sit${on?' on':''}" style="--sc:${c}">${SIT[ic]}<span>${on?yes:no}</span></div>`;
 $('chips').innerHTML=sit(s.moving,'move','#2563eb','OUT OF RANGE','In melee range')+sit(s.hit,'hit','#dc2626','TAKING DAMAGE','Not being hit')+sit(s.cast,'cast','#7c3aed','ENEMY CASTING','No cast to interrupt');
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
 const afford=a=>{if(s.energy>=COST[a]){add(['mpBar'],'Can you afford it?',`Yes: ${COST[a]} energy, and you have ${s.energy}.`,'y',a);return L}
  add(['mpBar'],'Can you afford it?',`No: ${SP[a].n} costs ${COST[a]} energy and you have ${s.energy}. Pool energy instead of pressing something weaker; it comes back at 10 per second.`,'n','POOL');return L};
 const danger=s.hp<35&&s.hit;
 add(['hpBar','chips'],'Are you in danger?',`Health ${s.hp}%, ${s.hit?'taking damage':'not being hit'}. `+(danger?'Under 35% while being hit: Evasion and Feint first.':'Not under 35% while being hit, so keep going.'),danger?'y':'n',danger?'DEF':null);if(danger)return L;
 add(['chips'],'Are you in melee range?',s.moving?'No: the target is out of reach, so every melee ability would fail. Get back to it.':'Yes.',s.moving?'n':'y',s.moving?'MOVE':null,'in melee range');if(s.moving)return L;
 const kick=s.cast&&s.kick&&s.energy>=25;
 add(['chips','slot-KICK'],'Does anything need interrupting?',!s.cast?'No: the enemy isn\'t casting.':kick?'Yes: the enemy is casting and Kick is ready (off the GCD, 25 energy).':!s.kick?'The enemy is casting, but Kick is on cooldown. Carry on.':`The enemy is casting, but you only have ${s.energy} energy; Kick needs 25. Carry on.`,kick?'y':s.cast?'n':'i',kick?'KICK':null,!s.cast?'nothing to interrupt':!s.kick?'enemy casting, Kick on cooldown':'enemy casting, too little energy for Kick');if(kick)return L;
 add(['auras'],'Are you still in Stealth?',s.st?'Yes: this is the opener.':'No: you\'re in the fight.','i',null,s.st?null:'out of Stealth');
 if(s.st){
  add(['ttdB'],'Will the target live 9 s or more?',s.ttd>=9?`Yes (~${s.ttd} s): a bleed will finish ticking, so Garrote.`:`No (~${s.ttd} s): a bleed wouldn't finish, so Ambush for the upfront hit.`,'i',null,null);
  return afford(s.ttd>=9?'GAR':'AMB');
 }
 if(chk(s.tea&&s.energy<30,'TEA',['slot-TEA','mpBar'],'you\'re under 30 energy and Tea is ready',[!s.tea&&'Thistle Tea is on cooldown',s.tea&&s.energy>=30&&`you still have ${s.energy} energy`],'Thistle Tea?'))return L;
 if(chk(s.snd<2&&s.cp>=1,'SND',['auras','cpRow'],'it\'s down or under 2 s and you have points to spend',[s.snd>=2&&`it has ${s.snd} s left`,s.snd<2&&s.cp<1&&'no combo points to spend'],'Slice and Dice down?'))return afford('SND');
 if(chk(s.shk&&s.energy<70,'SHK',['slot-SHK','mpBar'],'it\'s ready and you\'re under 70 energy, so its 25 energy won\'t be wasted',[!s.shk&&'Shank is on cooldown',s.shk&&s.energy>=70&&`you have ${s.energy} energy, so most of its refund would be lost`],'Shank?'))return afford('SHK');
 add(['cpRow'],'Do you have 5 combo points?',s.cp>=5?'Yes: time for a finisher.':`No: ${s.cp} of 5.`,s.cp>=5?'y':'n');
 if(s.cp>=5){
  if(chk(!s.arm&&s.ea<3&&s.ttd>=15,'EXP',['tgtDeb','ttdB'],'nothing else is lowering its armor, Expose Armor is missing and the target lives 15 s+',[s.arm&&'someone else already lowered its armor',!s.arm&&s.ea>=3&&`Expose Armor has ${s.ea} s`,!s.arm&&s.ea<3&&s.ttd<15&&`the target dies in ~${s.ttd} s`],'Expose Armor?'))return afford('EXP');
  if(chk(s.snd<5,'SND',['auras'],'Slice and Dice has under 5 s, so refresh it at full length',[`Slice and Dice has ${s.snd} s`],'Refresh Slice and Dice?'))return afford('SND');
  if(chk(s.rup<4&&s.ttd>=12,'RUP',['tgtDeb','ttdB'],'Rupture is missing or under 4 s and the target lives 12 s+',[s.rup>=4&&`Rupture has ${s.rup} s`,s.rup<4&&s.ttd<12&&`the target dies in ~${s.ttd} s, before Rupture would pay off`],'Rupture?'))return afford('RUP');
  if(chk(s.cb&&!s.cbA&&s.energy>=COST.EVI,'CB',['slot-CB','mpBar'],'it\'s ready and Eviscerate is next, so make it a guaranteed crit',[!s.cb&&!s.cbA&&'Cold Blood is on cooldown',s.cbA&&'Cold Blood is already active',s.cb&&s.energy<COST.EVI&&`you only have ${s.energy} energy for the Eviscerate`],'Cold Blood first?'))return L;
  chk(true,'EVI',['cpRow','ttdB'],s.ttd<12?'the target dies soon, so spend the points on direct damage':'everything else is healthy, so spend the points',[],'Otherwise?');return afford('EVI');
 }
 if(chk(s.cp===4,'SS',['cpRow','slot-SS'],'4 points: Mutilate would waste one, Sinister Strike gives exactly the 1 you need',[`you have ${s.cp} points, so Mutilate's 2 all count`],'Sinister Strike?'))return afford('SS');
 chk(true,'MUT',['cpRow','mpBar'],'your builder: 2 combo points, and more with a crit',[],'Otherwise?');return afford('MUT');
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
 $('sliders').innerHTML=Object.entries(VARS).filter(([k])=>k!==ax.x&&k!==ax.y).map(([k,v])=>{const lo=Math.min(...v.v),hi=Math.max(...v.v),stp=k==='energy'||k==='hp'?5:1;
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
/* ---------- the cycle timeline ---------- */
const WL=12;
const WIN={
 std:[['MUT',0,1,'Mutilate (60): 2 combo points, and +20% against a poisoned target.'],
  ['SHK',1,2,'Shank (5, +25 back): the best energy deal you have, and Venom makes your poisons hit 30% harder for 6 s.'],
  ['MUT',2,3,'Mutilate again, inside the Venom window: 4 points.'],
  ['POOL',3,4,'Sinister Strike costs 40 and you have less. Pool for it instead of Mutilating past 5 points.'],
  ['SS',4,5,'Sinister Strike (40) at 4 points: exactly the 1 point you need.'],
  ['POOL',5,6,'Eviscerate costs 20: one second of pooling.'],
  ['CB',6,6,'Cold Blood (off the GCD): your next Eviscerate is a guaranteed crit.'],
  ['EVI',6,7,'Eviscerate (20) at 5 points. Relentless Strikes gives 25 energy back at 5 points.'],
  ['POOL',7,10,'Mutilate costs 60 and you have about 35. Pool rather than press something weaker.'],
  ['MUT',10,11,'Mutilate: the first builder of the next cycle.'],
  ['SHK',11,12,'Shank is ready again 10 s after the first one.']],
 burst:[['MUT',0,1,'Mutilate (60): 2 combo points.'],
  ['SHK',1,2,'Shank (5, +25 back): energy and Venom.'],
  ['MUT',2,3,'Mutilate: 4 points. You\'re down to about 20 energy.'],
  ['TEA',3,3,'Thistle Tea (off the GCD): under 30 energy, so drink it. Back to the 105 cap.'],
  ['SS',3,4,'Sinister Strike (40) at 4 points: the 5th point.'],
  ['CB',4,4,'Cold Blood (off the GCD).'],
  ['EVI',4,5,'Eviscerate (20): a guaranteed crit, and 25 energy back.'],
  ['MUT',5,6,'Mutilate: the next cycle starts with energy to spare.'],
  ['POOL',6,8,'Mutilate costs 60 and you have about 40. Pool.'],
  ['MUT',8,9,'Mutilate.'],
  ['POOL',9,11,'Pool for the next press.'],
  ['SHK',11,12,'Shank is ready again.']],
 open:[['GAR',0,1,'Garrote from Stealth (50), from behind: a 27 s bleed and 1 point.'],
  ['MUT',1,2,'Mutilate (60): 2 points, so 3.'],
  ['SHK',2,3,'Shank (5, +25 back) and Venom.'],
  ['SND',3,4,'Slice and Dice (25) at 3 points: about 22 s of +30% attack speed. Method does it with as few as 1 point.'],
  ['POOL',4,7,'Mutilate costs 60 and you have about 30. Pool for it.'],
  ['MUT',7,8,'Mutilate: back to building.'],
  ['POOL',8,12,'Energy is empty again. This spec runs out of energy faster than it regenerates, which is why Shank, Relentless Strikes and Thistle Tea matter.']]
};
const WSTART={std:100,burst:90,open:105};
const WSEG={std:[[0,6,'Build to 5 points','#15803d'],[6,7,'Cold Blood + Eviscerate','#2563eb'],[7,WL,'Pool and rebuild','#334155']],
 burst:[[0,3,'Build','#15803d'],[3,5,'Tea, Cold Blood + Eviscerate','#2563eb'],[5,WL,'Rebuild','#334155']],
 open:[[0,4,'Opener','#4338ca'],[4,WL,'Pool and build','#334155']]};
function energyPath(L,e0){const P=[[0,e0]];let e=e0,t=0;const go=t1=>{if(t1>t){const add=(t1-t)*10;const cap=Math.min(EMAX,e+add);if(e+add>EMAX){const tc=t+(EMAX-e)/10;P.push([tc,EMAX])}e=cap;t=t1;P.push([t,e])}};
 P.pre=[];L.forEach(([a,t0,t1],i)=>{go(t0);P.pre[i]=Math.round(e);if(a==='TEA'){e=EMAX}else if(a!=='POOL'&&a!=='CB'){e-=COST[a]||0;if(a==='SHK')e+=25;if(a==='EVI')e+=25}P.push([t,Math.max(0,e)])});go(WL);return P}
function renderWin(){
 const L=WIN[E.wsel]||WIN.std;
 $('tl').innerHTML=L.map(([a,t0,t1])=>t1===t0?`<div class="mark" style="left:${t0/WL*100}%;background:${SP[a].c}"><span style="color:${SP[a].c}">${a}</span></div>`:`<div class="blk" style="left:${t0/WL*100}%;width:${(t1-t0)/WL*100}%;background:${SP[a].c};color:${SP[a].t}" title="${SP[a].n}">${a}</div>`).join('');
 const segs=WSEG[E.wsel]||WSEG.std;
 $('stk').innerHTML=segs.map(([a,b,n,c])=>`<div style="width:${(b-a)/WL*100}%;background:${c}">${n}</div>`).join('');
 $('ticks').innerHTML=[0,2,4,6,8,10,12].map(t=>`<span style="left:${t/WL*100}%">${t}s</span>`).join('');
 const P=energyPath(L,WSTART[E.wsel]||100);
 $('wtab').innerHTML=L.map(([a,t0,t1,n],i)=>`<tr><td class="n">${t1===t0?t0.toFixed(0):t0+'–'+t1} s</td><td><span style="display:inline-block;width:12px;height:12px;border-radius:3px;background:${SP[a].c}"></span> ${SP[a].n}</td><td class="n">${P.pre[i]}</td><td>${n}</td></tr>`).join('');
}
/* ---------- talent trees ---------- */
const EFF={
'Improved Gouge':'Gouge\'s incapacitate lasts longer.',
'Remorseless Attacks':'After a kill that gives experience or honor, your next Sinister Strike, Backstab, Ambush, Mutilate or Ghostly Strike gets +20% / +40% crit.',
'Malice':'+1% to +5% crit with attacks and poisons.',
'Ruthlessness':'Your finishers have a 20% / 40% / 60% chance to give a combo point back.',
'Improved Expose Armor':'Expose Armor is stronger.',
'Improved Slice and Dice':'Slice and Dice lasts 15% / 30% / 45% longer.',
'Vigor':'+5 / +10 maximum energy.',
'Blood Splatter':'Rupture lasts 6 s longer and Garrote 9 s longer.',
'Lethality':'+10% / +20% crit damage on Sinister Strike, Gouge, Backstab, Mutilate, Ghostly Strike and Hemorrhage.',
'Vile Poisons':'Your poisons deal 4% to 20% more damage and are harder to dispel.',
'Cold Blood':'Your next Sinister Strike, Backstab, Ambush, Eviscerate or Mutilate is a guaranteed crit. 3 min cooldown.',
'Improved Poisons':'+2% to +10% chance to apply your poisons, and a 10% to 50% chance that an application doesn\'t use a charge.',
'Relentless Strikes':'Finishers have a 4% to 20% chance per combo point to restore 25 energy.',
'Venom':'Shank gives +30% poison damage and +20% chance to apply poisons for 6 s. It started as a finisher in the beta and became this passive on 3 November.',
'Improved Kidney Shot':'Targets in your Kidney Shot take more damage.',
'Seal Fate':'A crit from an ability that adds combo points adds one more (33% / 66% / 100%). A Mutilate that crits with both hands adds only one.',
'Mutilate':'Needs daggers. An instant attack with both weapons for 90% weapon damage plus a flat amount each, +20% against poisoned targets, and 2 combo points. 60 energy.',
'Coup de Grace':'Eviscerate deals 7% / 13% / 20% more damage, and Death Mark\'s damage and storage are 7% / 13% / 20% higher.',
'Efficient Strikes':'Sinister Strike and Hemorrhage cost 3 / 5 less energy.',
'Lightning Reflexes':'+1% to +5% dodge.',
'Puncturing Wounds':'+6% to +30% Backstab crit and +3% to +15% Mutilate crit; Backstab can add a combo point.',
'Deflection':'+1% to +3% parry.',
'Precision':'+1% / +2% / +3% hit with melee attacks.',
'Improved Sprint':'Sprint also breaks movement-impairing effects.',
'Endurance':'Shorter Sprint and Evasion cooldowns.',
'Riposte':'A counterattack after you parry.',
'Composure':'Poised cuts the cost of your next ability by 5 / 10 more energy.',
'Improved Kick':'Kick also silences.',
'Flawless Execution':'Eviscerate costs 15 less energy.',
'Weapon Expertise':'Enemies dodge and parry your attacks 1% / 2% less often. Expertise stops counting at 6.5%.',
'Aggression':'Sinister Strike and Eviscerate deal 5% / 10% / 15% more damage.',
'Dual Wield Specialization':'More off-hand damage.',
'Blade Flurry':'Your attacks also hit a nearby enemy for a short time. Combat\'s cleave.',
'Hack and Slash':'+1% to +5% crit with daggers.',
'Flash of Steel':'Shank restores 3 to 15 more energy and its cooldown is 0.4 to 2 s shorter.',
'Adrenaline Rush':'Combat capstone: much faster energy regeneration for a short time.',
'Setup':'A chance to gain a combo point when you dodge, parry or resist.',
'Master of Deception':'Enemies are less likely to spot you in Stealth.',
'Opportunity':'Backstab, Garrote, Ambush and Mutilate deal 4% to 20% more damage.',
'Dirty Deeds':'Cheap Shot and Garrote cost 10 / 20 less energy, and Garrote can be used from the front.',
'Camouflage':'Faster movement in Stealth and a shorter Stealth cooldown.',
'Improved Ambush':'+15% / +30% / +45% crit on Ambush.',
'Dirty Tricks':'Longer range and lower cost on Sap and Blind.',
'Initiative':'Ambush, Garrote and Cheap Shot have a 33% / 67% / 100% chance to add an extra combo point.',
'Premeditation':'2 combo points on the target for no energy, kept for 20 s. 2 min cooldown.',
'Serrated Blades':'Your attacks ignore 3% / 6% / 9% of armor, and Rupture deals 10% / 20% / 30% more damage.',
'Elusiveness':'Vanish and Blind cooldowns 45 / 90 s shorter.',
'Ghostly Strike':'125% weapon damage (180% with a dagger), +15% dodge for 7 s, and your next Ambush or Garrote within 7 s works without Stealth. 1 combo point, 40 energy, 20 s cooldown.',
'Quick Getaway':'A Subtlety escape and mobility talent. No damage.',
'Heightened Senses':'Better Stealth detection and harder to hit with spells.',
'Preparation':'Resets the cooldowns of your other rogue abilities. 10 min cooldown.',
'Hemorrhage':'100% weapon damage (145% with a dagger), and your Rupture and Garrote deal 15% more damage to the target for 15 s. 1 combo point.',
'Boot Knife':'Shank has a 20% to 100% chance to add 2 extra combo points.',
'Death Mark':'Finisher (25 energy, 10 s cooldown, 20 yd). Marks the target for 6 s and stores 12% of your damage per combo point (60% at 5); Garrote and Rupture damage is stored twice. When it ends it deals everything stored, up to a cap that scales with attack power and crit.'
};
const TREES=[
 {n:'Assassination',c:'#16a34a',t:[
  [['Improved Gouge',0,3,''],['Remorseless Attacks',0,2,''],['Malice',5,5,'+5% crit on everything, including poisons. Every popular build takes all 5 (100% of Assassination rogues).']],
  [['Ruthlessness',3,3,'60% chance of a combo point back after every finisher. 99% of Assassination rogues take it.'],['Improved Expose Armor',0,2,''],['Improved Slice and Dice',3,3,'Slice and Dice lasts about 30 s at 5 points instead of 21 s. 94% take it.']],
  [['Vigor',1,2,'+5 maximum energy with the one point (105). The popular 31/19/1 takes 1 point and the third build takes 2. Energy is what this spec runs short of.'],['Blood Splatter',1,1,'Rupture +6 s and Garrote +9 s. The two biggest builds take it; 72% overall.'],['Lethality',2,2,'+20% crit damage on Mutilate and Sinister Strike. All three builds take both points.']],
  [['Vile Poisons',3,5,'+20% poison damage at 5 points. The popular build puts 3 here and the second build 5; the third skips it.'],['Cold Blood',1,1,'A guaranteed crit on your next Eviscerate or Mutilate. Every guide pairs it with a 5-point Eviscerate. 95% take it.'],['Improved Poisons',2,5,'+10% poison application chance and a 50% chance not to use a charge at 5 points. The popular build takes 2, the third build 5.']],
  [['Relentless Strikes',5,5,'20% chance per combo point to restore 25 energy at 5 points: a 5-point finisher always returns 25. 99% take it.'],['Venom',1,1,'Shank gives +30% poison damage and +20% poison application chance for 6 s. 99% take it.'],['Improved Kidney Shot',0,2,'']],
  [['Seal Fate',3,3,'A Mutilate crit adds an extra combo point (100% at 3 points). 99% take it.']],[['Mutilate',1,1,'The capstone: both daggers for 90% weapon damage plus a flat amount, +20% on poisoned targets, 2 combo points. Needs daggers. 91% take it.']]]},
 {n:'Combat',c:'#ca8a04',t:[
  [['Coup de Grace',3,3,'+20% Eviscerate damage (and Death Mark, which this build doesn\'t have). 90% take it.'],['Efficient Strikes',2,2,'Sinister Strike costs 5 less: 40 energy, your 4-point builder. Only the popular build takes it.'],['Lightning Reflexes',0,5,'Dodge. The second and third builds take 2 points.']],
  [['Puncturing Wounds',3,3,'+15% Mutilate crit chance (and +30% Backstab), which means more Seal Fate points. 86% take it.'],['Deflection',0,3,''],['Precision',3,3,'+3% hit. Raid bosses need 8% for abilities. 85% take it.'],['Improved Sprint',0,2,'']],
  [['Endurance',2,2,'Sprint and Evasion cooldowns 60% shorter. 74% take it.'],['Riposte',0,1,''],['Composure',2,2,'Poised: your first ability after a full-energy start costs 10 more less. 72% take it.']],
  [['Improved Kick',0,2,''],['Flawless Execution',1,1,'Eviscerate costs 15 less: 20 energy. 74% take it.'],['Weapon Expertise',0,2,'Less dodging and parrying (1% a point). The two other popular builds take it instead of Efficient Strikes and Aggression; expertise caps at 6.5%.'],['Aggression',3,3,'+15% Sinister Strike and Eviscerate damage. The popular build and the second build take it.']],
  [['Dual Wield Specialization',0,2,''],['Blade Flurry',0,1,''],['Hack and Slash',0,5,'']],
  [['Flash of Steel',0,5,'']],[['Adrenaline Rush',0,1,'']]]},
 {n:'Subtlety',c:'#7c3aed',t:[
  [['Setup',0,3,''],['Master of Deception',0,3,''],['Opportunity',1,5,'+4% Mutilate, Ambush and Garrote damage at 1 point (20% at 5). The one Subtlety point the popular build takes (74% do).']],
  [['Dirty Deeds',0,2,''],['Camouflage',0,3,''],['Improved Ambush',0,3,''],['Dirty Tricks',0,2,'']],
  [['Initiative',0,3,''],['Premeditation',0,1,''],['Serrated Blades',0,3,'']],
  [['Elusiveness',0,2,''],['Ghostly Strike',0,1,''],['Quick Getaway',0,2,'']],
  [['Heightened Senses',0,2,''],['Preparation',0,1,''],['Hemorrhage',0,1,'']],
  [['Boot Knife',0,5,'']],
  [['Death Mark',0,1,'']]]}
];
/* leveling order: one point per level, 10–60 */
const ORDER=[...Array(5).fill('Malice'),...Array(3).fill('Ruthlessness'),...Array(3).fill('Improved Slice and Dice'),'Blood Splatter','Lethality','Lethality','Vigor','Cold Blood',...Array(3).fill('Vile Poisons'),'Improved Poisons','Improved Poisons',...Array(5).fill('Relentless Strikes'),'Venom',...Array(3).fill('Seal Fate'),'Mutilate',
 ...Array(3).fill('Coup de Grace'),'Efficient Strikes','Efficient Strikes',...Array(3).fill('Puncturing Wounds'),...Array(3).fill('Precision'),'Endurance','Endurance','Composure','Composure','Flawless Execution',...Array(3).fill('Aggression'),'Opportunity'];
const LWHY={
 'Malice':'+5% crit on everything, including poisons: the best damage point in tier 1.',
 'Ruthlessness':'A combo point back after finishers: faster kills and a smoother rotation. It also opens tier 3.',
 'Improved Slice and Dice':'Slice and Dice lasts much longer, so fewer finishers go on upkeep. Opens tier 3.',
 'Blood Splatter':'Longer Rupture and Garrote.',
 'Lethality':'+20% crit damage on Sinister Strike, Backstab and, later, Mutilate.',
 'Vigor':'+5 maximum energy. Opens tier 4 with the points above.',
 'Cold Blood':'A guaranteed crit on your next Sinister Strike, Backstab, Ambush or Eviscerate: a big opener on any quest elite.',
 'Vile Poisons':'Stronger poisons, which is a large share of your damage while you level.',
 'Improved Poisons':'More poison procs and fewer wasted charges.',
 'Relentless Strikes':'Finishers give energy back: at 5 points, every time.',
 'Venom':'Shank makes your poisons hit harder for 6 s.',
 'Seal Fate':'Crits from your builders add a combo point.',
 'Mutilate':'Level 40: the capstone and your rotation\'s builder from here on. Needs daggers in both hands.',
 'Coup de Grace':'+20% Eviscerate damage.',
 'Efficient Strikes':'Cheaper Sinister Strike, your 4-point builder.',
 'Puncturing Wounds':'+15% Mutilate crit chance, which feeds Seal Fate.',
 'Precision':'+3% hit for raids. Leveling mobs barely dodge or miss, so it waits.',
 'Endurance':'Shorter Sprint and Evasion cooldowns. Fills the tier.',
 'Composure':'Cheaper opener after a full-energy start. Fills the tier.',
 'Flawless Execution':'Eviscerate costs 20 energy instead of 35.',
 'Aggression':'+15% Sinister Strike and Eviscerate damage.',
 'Opportunity':'The last point: +4% Mutilate, Ambush and Garrote damage.'
};
const whyOf=x=>x[3]||'Not part of this build.';
const LAD=[
 ['#94a3b8','Health under 35% and taking damage?',`${tag('DEF')} survive first`],
 ['#2563eb','Out of melee range?',`${tag('MOVE')} get back to the target`],
 ['#0284c7','Enemy casting and Kick ready?',`${tag('KICK')} interrupt (off the GCD)`],
 ['#4338ca','Still in Stealth?',`${tag('GAR')} (target lives 9 s+) or ${tag('AMB')}`],
 ['#65a30d','Energy and upkeep',`${tag('TEA')} under 30 energy · ${tag('SND')} if down · ${tag('SHK')} under 70 energy`],
 ['#0e7490','5 combo points: pick a finisher',`${tag('EXP')} if nobody has lowered the armor · ${tag('SND')} if under 5 s · ${tag('RUP')} if under 4 s · ${tag('CB')} then ${tag('EVI')}`],
 ['#ca8a04','4 combo points',`${tag('SS')} so no point is wasted`],
 ['#15803d','Otherwise build',`${tag('MUT')} · ${tag('POOL')} when you can't afford the right press`]
];
/* ---------- spellbook ---------- */
const PUR={rot:['Rotation','#e11d48'],open:['Stealth & openers','#4338ca'],surv:['Survival','#dc2626'],util:['Utility','#64748b'],pois:['Poisons','#16a34a']};
const REQ=[
 [1,'Sinister Strike','rot','Your builder until Mutilate at 40, and your 4-point builder after that. Buy every rank (rank 8 at 54).'],
 [1,'Eviscerate','rot','Your damage finisher all the way to 60. Buy every rank.'],
 [1,'Stealth','open','Every pull starts here: openers need it, and Poised rewards a full-energy start.'],
 [4,'Backstab','rot','Strongest builder from behind until Mutilate. Needs a dagger; Puncturing Wounds adds crit later.'],
 [8,'Evasion','surv','+50% dodge for 15 s. Your "Survive" button in the trainer, with Feint.'],
 [10,'Slice and Dice','rot','+30% attack speed (rank 2 at 42). Keep it up in every fight from now on.'],
 [10,'Dual Wield','rot','Passive. A second dagger for the off hand, where your Deadly Poison goes. Mutilate hits with both.'],
 [10,'Sprint','surv','Get back into melee range fast, or get away.'],
 [12,'Kick','util','Interrupt, 25 energy. Off the global cooldown. Ranks at 12, 26, 42 and 58.'],
 [14,'Expose Armor','rot','Finisher: 30 s of armor reduction, about 5 Sunder Armors at 5 points (rank 5 at 56). Skip it when a Warrior has the armor down.'],
 [14,'Garrote','open','Your Stealth opener: a bleed that lasts 27 s with Blood Splatter. Needs you behind the target. Buy every rank.'],
 [16,'Feint','surv','Drops threat. Forever doubled its threat reduction: use it early on big dungeon pulls.'],
 [18,'Ambush','open','Big opener for short-lived targets. Needs a dagger and you behind the target.'],
 [18,'Poised','open','Passive: out of combat at full energy, your next ability costs 10 less (20 with Composure).'],
 [20,'Rupture','rot','Finisher bleed, 22 s at 5 points with Blood Splatter. Buy every rank (ranks at 20, 28, 36, 44, 52, 60).'],
 [20,'Poisons','pois','Quest at 20 (Klaven\'s Tower / Mission: Possible But Not Probable). Unlocks Instant and Crippling Poison.'],
 [20,'Instant Poison','pois','Main hand. Buy every rank (II at 28, III at 36, IV at 44, V at 52, VI at 60).'],
 [22,'Vanish','surv','Drops combat and puts you back in Stealth: an escape, or a second Garrote on a boss. Method opens with Vanish into Garrote.'],
 [24,'Shank','rot','New in Forever: 5 energy for 15 back, 25 from rank 2 at 44, every 10 s. With Venom it also boosts your poisons for 6 s.'],
 [30,'Deadly Poison','pois','Off hand. Poisons stack with sharpening stones in Forever, can crit and scale with attack power. Ranks at 38, 46 and 54.'],
 [tlv('Cold Blood'),'Cold Blood','rot','Press it before a 5-point Eviscerate. Off the GCD, 3 min cooldown.',1],
 [tlv('Mutilate'),'Mutilate','rot','Your builder from here to 60: rank 2 at 50 and rank 3 at 60. Needs daggers in both hands.',1]
];
const OPT=[
 [4,'Pick Pocket','util','Gold and quest items from humanoids while you sneak through.'],
 [6,'Gouge','util','Short incapacitate. Good for interrupting when Kick is down, and for getting behind a mob.'],
 [10,'Sap','util','Takes a mob out of a pull. In Forever, Sap no longer breaks Stealth.'],
 [16,'Pick Lock','util','Lockboxes and doors. Level it as you go.'],
 [20,'Crippling Poison','pois','Slows. For kiting adds or PvP, not damage.'],
 [22,'Distract','util','Turns mobs away so you can sneak past or get behind.'],
 [24,'Detect Traps','util','Shows traps in dungeons.'],
 [24,'Mind-numbing Poison','pois','Slows casting. PvP and caster mobs.'],
 [26,'Cheap Shot','open','Stun opener. Better than Garrote when you need control rather than damage.'],
 [30,'Kidney Shot','util','Finisher stun. Interrupts and saves lives in dungeons.'],
 [30,'Disarm Trap','util','For dungeon traps.'],
 [32,'Wound Poison','pois','Healing reduction. PvP.'],
 [34,'Blind','util','Takes one mob out of a fight. Needs Blinding Powder.'],
 [40,'Safe Fall','util','Less falling damage.']
];
let SBL=Math.min(60,Math.max(1,+store.get(NS+'sbl',60)||60));
function renderSB(){
 const nR=sbList(REQ,'sbReq');sbList(OPT,'sbOpt');
 $('sbLv').value=SBL;$('sbLvT').textContent=`Level ${SBL}`;
 const now=REQ.filter(x=>x[0]===SBL).map(x=>x[1]);
 const nxt=nR?REQ.filter(x=>x[0]===nR).map(x=>x[1]):[];
 $('sbNext').innerHTML=(now.length?`<b>New at ${SBL}:</b> ${now.join(', ')}. `:'')+(nR?`<b>Next required at ${nR}:</b> ${nxt.join(', ')}.`:'<b>You have every required ability.</b>')+(SBL%2===0||now.length?' Don\'t forget new ranks of the abilities and poisons you already use.':'');
 store.set(NS+'sbl',SBL);
}
/* ---------- stats ---------- */
// Raid weights are WoWSims Forever's for its "Asn Muti" 31/19/1 simulation (thott.bot, 2 December 2026), per rating point
// scaled to the per-1% units this page uses (hit and expertise 10 rating per 1%, crit 14, haste 10). Leveling weights are my own estimate.
const ST=[
 {k:'wdps',n:'Main-hand dagger DPS',u:'',c:'#7c2d12',w:{raid:8.44,lvl:12},what:'The damage per second printed on your main-hand dagger.',why:'Mutilate, Ambush, Sinister Strike and your white hits all scale with it. WoWSims weighs one point of main-hand DPS at about 8.4 attack power.'},
 {k:'odps',n:'Off-hand dagger DPS',u:'',c:'#9a3412',w:{raid:4.16,lvl:6},what:'The damage per second printed on your off-hand dagger.',why:'Mutilate hits with both daggers and Shank strikes with the off hand, but WoWSims puts it at about half the main hand: 4.2 attack power per point.'},
 {k:'bwd',n:'Flat weapon damage',u:'',c:'#b45309',w:{raid:10.55,lvl:10},what:'Bonus damage added to every weapon hit, for example from a Dense Sharpening Stone (+8).',why:'WoWSims weighs bonus weapon damage at about 10.5 attack power a point, the highest of any stat. If that is what a stone adds (my reading), +8 is worth about 84 attack power, which fits wowtbc.gg listing Dense Sharpening Stones first.'},
 {k:'hit',n:'Hit',u:'%',c:'#dc2626',w:{raid:28,lvl:10},what:'Chance for your attacks to land. New caps in Forever: abilities need 8% against a raid boss, and WoWSims keeps counting hit up to 27%, for white hits and poisons.',why:'WoWSims puts hit at about 2.8 attack power a rating point, 28 per 1%, and its cap data (from its Combat build) says 8% for abilities, then still valuable to 27%. Precision gives 3%.'},
 {k:'exp',n:'Expertise',u:'%',c:'#ea580c',w:{raid:27.7,lvl:8},what:'New in Forever: lowers the chance your attacks are dodged or parried. Shown on gear as a flat %.',why:'About 2.8 attack power a rating point (27.7 per 1%) up to a cap of 6.5%, and nothing past it (WoWSims).'},
 {k:'agi',n:'Agility',u:'',c:'#16a34a',w:{raid:2.06,lvl:1.8},what:'1 attack power per point, 1% crit per 29 Agility, and dodge (Warcraft Tavern).',why:'Attack power plus crit in one stat. WoWSims puts it at 2.06, the best of the primary stats.'},
 {k:'crit',n:'Crit',u:'%',c:'#e0a800',w:{raid:28.3,lvl:18},what:'Chance for double damage. Poisons can crit in Forever, and Seal Fate turns a Mutilate crit into an extra combo point.',why:'About 2 attack power a rating point, 28 per 1% at 14 rating per 1%.'},
 {k:'haste',n:'Haste',u:'%',c:'#0891b2',w:{raid:19.3,lvl:6},what:'Faster white hits. It doesn\'t speed up energy regeneration or the global cooldown.',why:'WoWSims weighs it at 1.9 a rating point, a little under crit and Agility; a point of Slice and Dice haste stacks with it.'},
 {k:'str',n:'Strength',u:'',c:'#64748b',w:{raid:1.1,lvl:1},what:'1 attack power per point for a rogue.',why:'WoWSims weighs it at 1.1: a touch above attack power.'},
 {k:'ap',n:'Attack Power',u:'',c:'#0d9488',w:{raid:1,lvl:1},what:'Adds damage to every hit, poison and bleed.',why:'The yardstick everything here is measured against.'},
 {k:'sta',n:'Stamina',u:'',c:'#475569',w:{raid:.01,lvl:.35},what:'10 health per point.',why:'WoWSims gives it almost nothing (0.01). Only as much as you need to survive raid damage.'}
];
const ORDTXT=[['bwd','Flat weapon damage'],['wdps','Main-hand dagger'],['odps','Off-hand dagger'],['hit','Hit'],['exp','Expertise'],['agi','Agility'],['crit','Crit'],['haste','Haste'],['str','Strength'],['ap','Attack Power'],['sta','Stamina']];
const RATE={hit:10,crit:14,haste:10,exp:10};
const ICOL=['#e11d48','#ca8a04','#0d9488','#7c3aed'];
const exItems=()=>[{n:'Ring A (Agility + Hit)',s:{agi:12,hit:1}},{n:'Ring B (Attack Power + Crit)',s:{ap:30,crit:1}}];
function contrib(it){ // attack power equivalents; hit past the cap counts for nothing
 const hitRoom=Math.max(0,E.CMP.cap-E.CMP.hit);
 return ST.map(x=>{let a=+it.s[x.k]||0;if(!a)return{k:x.k,v:0,a:0};
  if(x.u&&E.CMP.unit==='rat'&&E.CMP.rate[x.k])a=a/E.CMP.rate[x.k];
  const w=+E.CMP.w[x.k]||0;
  if(x.k==='hit'){const eff=Math.min(a,hitRoom);return{k:x.k,v:eff*w,a,eff}}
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
 else if(b&&Math.abs(a.t-b.t)<0.05*Math.max(a.t,b.t)){$('cmpVerdict').textContent=`Too close to call: ${a.n} and ${b.n}`;$('cmpWhy').innerHTML=`<p>They're within 5% of each other (${a.t.toFixed(1)} vs ${b.t.toFixed(1)} attack power equivalent). Pick the one with more Hit if you're under 8%, more Expertise next, or more Stamina if you're dying.</p>`;}
 else{const diff=b?a.t-b.t:a.t;
  const edges=ST.map(x=>{const da=a.c.find(c=>c.k===x.k).v,db=b?b.c.find(c=>c.k===x.k).v:0;return{x,d:da-db}}).filter(e=>Math.abs(e.d)>=0.05).sort((p,q)=>q.d-p.d);
  const pro=edges.filter(e=>e.d>0).slice(0,3),con=edges.filter(e=>e.d<0).slice(-3).reverse();
  const capped=E.CMP.items.some(it=>(+it.s.hit||0)>0)&&E.CMP.hit>=E.CMP.cap;
  $('cmpVerdict').textContent=`${a.n} wins${b?` by ${diff.toFixed(1)} (${b.t>0?Math.round(diff/b.t*100)+'% more':'much more'} value)`:''}`;
  $('cmpWhy').innerHTML=(pro.length?`<p><b>Where it pulls ahead:</b> ${pro.map(e=>`${e.x.n} (+${e.d.toFixed(1)})`).join(', ')}.</p>`:'')+(con.length&&b?`<p><b>What ${b.n} does better:</b> ${con.map(e=>`${e.x.n} (+${(-e.d).toFixed(1)})`).join(', ')}.</p>`:'')+
   (capped?'<p class="lbl">You\'re already at the hit cap you entered, so hit on these items scores nothing.</p>':'')+
   `<p class="lbl">Numbers are attack power equivalents using the ${E.CMP.preset==='raid'?'raid boss':'leveling'} weights. Shared stats cancel out, so only the differences decide.</p>`;}
 store.set(NS+'cmp',E.CMP);
}
/* ---------- consumables ---------- */
const TIER={core:['Every raid','#0f7a4a'],prog:['Hard bosses','#7c3aed'],sit:['Situational','#64748b'],lvl:['Leveling','#0891b2']};
const CONS=[
 ['Poisons and weapon',[
  ['Instant Poison VI (main hand)','Chance on hit to deal Nature damage. Level 60 rank.','core','Icy Veins, Method and wowtbc.gg all put Instant Poison on the main hand.',null],
  ['Deadly Poison (off hand)','Stacking Nature damage over time. Icy Veins wants 5 stacks on the target.','core','The off-hand pick in all three guides. wowtbc.gg lists rank V; the Rogue ranks here are at 30, 38, 46 and 54, so check which you can buy.',null],
  ['Dense Sharpening Stone (both hands)','+8 weapon damage.','core','wowtbc.gg\'s pick for both hands. Poisons stack with stones in Forever, and WoWSims weighs flat weapon damage above every other stat (about 84 attack power at +8, on my reading of that stat).',84],
  ['Elemental Sharpening Stone','+2% crit.','sit','wowtbc.gg\'s alternative. About 57 attack power at the sim\'s crit weight, so the Dense Stone comes out ahead.',57],
  ['Crippling Poison','Slows the target.','sit','Kiting adds or chasing runners. No damage.',null]]],
 ['Elixirs and buffs',[
  ['Elixir of the Mongoose','+25 Agility and +2% crit.','core','wowtbc.gg\'s best elixir.',108],
  ['Juju Power or Elixir of Greater Strength','Strength.','core','wowtbc.gg\'s other pick. Strength is 1.1 attack power a point in the sim, so it is worth less than Agility.',null],
  ['Juju Might or Winterfall Firewater','+40 or +35 attack power.','core','They don\'t stack with each other: use one. Listed by wowtbc.gg.',40],
  ['Ground Scorpok Assay','+25 Agility.','core','Listed by wowtbc.gg. Check in game that it stacks with Mongoose before relying on both.',52],
  ['Flask of Natural Aggression','Named by wowtbc.gg as the best flask.','prog','I did not check what this flask does in the game files. Its alternative there is Flask of Natural Precision.',null],
  ['Elixir of Ferocity','Named by wowtbc.gg as the alternative elixir.','sit','Effect not checked.',null]]],
 ['Food',[
  ['Flank au Poivre or Swiftstrike Steak','wowtbc.gg\'s best food.','core','Effects not checked against the game files.',null],
  ['Poached Sunscale Salmon or Mightfish Steak','wowtbc.gg\'s alternatives.','sit','Effects not checked.',null]]],
 ['Potions and on-use',[
  ['Thistle Tea','Restores 100 energy. 5 min cooldown (Mobalytics).','core','Drink it when you are under 30 energy: this spec spends energy faster than it regenerates.',null],
  ['Major Frenzy Potion','+80 attack power for 30 s.','prog','wowtbc.gg\'s best potion. Pair it with Cold Blood and Eviscerate.',80],
  ['Caustic Smog Potion','wowtbc.gg\'s alternative potion.','sit','Effect not checked.',null],
  ['Major Healing Potion','Restores health.','sit','With Evasion and Feint when things go wrong.',null]]]
];
function renderCons(){
 $('cnList').innerHTML=CONS.map(([cat,items])=>{const it=items.filter(x=>E.CNT==='all'||x[2]===E.CNT);if(!it.length)return'';
  return`<div class="cncat"><h3>${cat}</h3><div class="cngrid">${it.map(([n,e,t,why,ap])=>`<div class="cn" style="--tc:${TIER[t][1]}"><h4>${n}<span class="ptag" style="--pc:${TIER[t][1]}">${TIER[t][0]}</span></h4><p class="eff">${e}</p><p class="nt">${why}</p>${ap?`<p class="nt"><span class="sp">≈ ${ap} AP equivalent</span></p>`:''}</div>`).join('')}</div></div>`}).join('');
 document.querySelectorAll('#cnTier button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===E.CNT));
}
/* ---------- sources ---------- */
const SRC=[
 ['Rotation and playstyle',[
  ['Icy Veins: Assassination Rogue rotation','https://www.icy-veins.com/wow-forever/assassination-rogue-melee-dps-pve-rotation-cooldowns-abilities','A priority list without numbers: Slice and Dice always up, Rupture if the target survives, Garrote from Stealth, Shank on cooldown, Mutilate to build, Cold Blood with a 5-point Eviscerate. Dated 4 November 2026'],
  ['Method: Assassination Rogue rotation and playstyle','https://www.method.gg/wow-forever/class-guides/assassination-rogue/rotation-and-playstyle','Mutilate as the builder, Shank when it won\'t waste energy, Slice and Dice with as little as 1 point, Cold Blood into Eviscerate in the opener. Patch 1.60.1, 1 December 2026. Its talents, stats and consumables pages were not read'],
  ['wowtbc.gg: Assassination Rogue rotation','https://wowtbc.gg/warcraftforever/class-guides/assassination-rogue/','The only numbered list: Slice and Dice, Shank below 70 energy, Cold Blood with Eviscerate at 5 points, Garrote in Stealth, Mutilate. Undated, and its talent tree is blank'],
  ['Warcraft Tavern: Assassination Rogue guide','https://www.warcrafttavern.com/forever/guides/assassination-rogue/','Ambush opener, Sinister Strike at 4 points, Expose Armor at 5. Written for the beta with level 30 builds; I read only the first part of it'],
  ['Mobalytics: Assassination Rogue guide','https://mobalytics.gg/wow-forever/classes/assassination-rogue-guide','Leveling advice from September 2026; Thistle Tea restores 100 energy on a 5 minute cooldown']]],
 ['Builds, talents and abilities',[
  ['thott.bot: what level 60 Assassination rogues run','https://thott.bot/','The 31/19/1 build (44% of the 4,307 Assassination rogues counted from Blizzard\'s character data over the 30 days before 2 December 2026), its two close alternatives, and how often each talent is picked. It is what players run, not a ranking by performance'],
  ['thott.bot: WoW Forever game data','https://thott.bot/','Every talent, ability, cost, cooldown and level on the Abilities and Talent build tabs, from game build 1.60.1.71139 with hotfixes as of 3 December 2026'],
  ['Blizzard beta notes, 3 November 2026','https://us.forums.blizzard.com/en/wow/t/wow-forever-beta-development-notes-%E2%80%93-updated-november-2/2360696/9','Venom became a Shank passive, Seal Fate a 3-point talent, Lethality 2 points, Relentless Strikes 5 points, Mutilate row 7 and 90% weapon damage, and Blood Splatter was added'],
  ['Blizzard: Forever class deep dives, Rogue and Warlock','https://worldofwarcraft.blizzard.com/en-us/news/24310968/world-of-warcraft-forever-class-deep-dives-rogue-and-warlock','The 7 October design intent: Venom as a finisher and damaging finishers a lower priority. Venom was changed on 3 November, so that part is out of date']]],
 ['Stats and consumables',[
  ['WoWSims Forever stat weights, via thott.bot','https://thott.bot/','The Raid boss weights, hit and expertise caps (65 expertise rating, 80 hit rating then to 270), taken from its "Asn Muti" 31/19/1 and Combat simulations, updated 2 December 2026'],
  ['wowtbc.gg: Assassination Rogue consumables','https://wowtbc.gg/warcraftforever/class-guides/assassination-rogue/','Flasks, elixirs, food, potions, stones and poisons by name; I did not check most of their effects'],
  ['Warcraft Tavern: Rogue guide','https://www.warcrafttavern.com/forever/guides/rogue/','Agility to attack power and crit conversions']]],
 ['Beta-era (superseded)',[
  ['Warcraft Tavern: Rogue and Warlock deep dive','https://www.warcrafttavern.com/forever/news/poison-pets-rogue-warlock-deep-dive-for-wow-forever/','Beta talents such as Venom as a finisher that were changed before launch']]]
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

// runs after shared step 75
HOOKS[75] = () => {
$('winPlay').onclick=()=>{if(E.wRaf){stopPlay();return}
 const L=WIN[E.wsel],blocks=[...$('tl').children],rows=[...$('wtab').rows],ph=document.createElement('div');ph.className='playhead';$('tl').appendChild(ph);
 $('winPlay').textContent='■ Stop';const st=performance.now(),SPD=RM.matches?6:1;
 const f=n=>{const t=Math.min(WL,(n-st)/1000*SPD);ph.style.left=(t/WL*100)+'%';
  let idx=L.findIndex(([,a,b])=>t>=a&&t<b);
  const inst=L.findIndex(([,a,b])=>a===b&&t>=a&&t<a+.6);if(inst>=0)idx=inst;
  blocks.forEach((b,i)=>b.classList.toggle('now',i===idx));rows.forEach((r,i)=>r.classList.toggle('now',i===idx));
  if(idx>=0){const[k,a,b]=L[idx],z=b===a;$('castbar').classList.toggle('inst',z);$('cbI').style.width=(z?100:Math.min(1,(t-a)/Math.min(1,b-a))*100)+'%';
   $('cbT').textContent=z?(SP[k].n+' (off the GCD)'):k==='POOL'?`Pooling energy… ${Math.max(0,b-t).toFixed(1)}`:`${SP[k].n} · global cooldown`}
  else{$('cbI').style.width='0';$('cbT').textContent=t>=WL?'The cycle starts again':'—'}
  if(t<WL)E.wRaf=requestAnimationFrame(f);else{E.wRaf=0;$('winPlay').textContent='▶ Play again';setTimeout(()=>{ph.remove();blocks.forEach(b=>b.classList.remove('now'))},1200)}};
 E.wRaf=requestAnimationFrame(f)};
};

// runs after shared step 103
HOOKS[103] = () => {
$('statCards').innerHTML=ST.map(x=>`<div class="stc" style="--sc:${x.c}"><h3>${x.n}<small>≈ ${x.w.raid}${x.u?' per 1'+x.u:x.k==='wdps'||x.k==='odps'?' per 1 DPS':x.k==='bwd'?' per point':''} AP</small></h3><p>${x.what}</p><p class="why">${x.why}</p></div>`).join('');
};

// runs after shared step 104
HOOKS[104] = () => {
if(!E.CMP||!Array.isArray(E.CMP.items))E.CMP={preset:'raid',hit:3,cap:27,unit:'pct',w:Object.fromEntries(ST.map(x=>[x.k,x.w.raid])),rate:{...RATE},items:exItems()};
};

// runs after shared step 113
HOOKS[113] = () => {
$('cmpPreset').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;E.CMP.preset=b.dataset.p;E.CMP.w=Object.fromEntries(ST.map(x=>[x.k,x.w[E.CMP.preset]]));E.CMP.cap=E.CMP.preset==='raid'?27:5;renderCmp(1)});
};

// runs after shared step 115
HOOKS[115] = () => {
{const s=$('thSvg');const draw=()=>{const r=s.getBoundingClientRect(),W=Math.round(r.width),H=Math.round(r.height);if(!W||!H)return;s.setAttribute('viewBox',`0 0 ${W} ${H}`);const m={l:W<520?34:52,r:14,t:34,b:30},iw=W-m.l-m.r,ih=H-m.t-m.b;
 const x=t=>m.l+t/WL*iw,y=v=>m.t+ih-v/EMAX*ih;
 const line=(P,c,w,dash)=>`<path d="${P.map(([t,v],i)=>(i?'L':'M')+x(t).toFixed(1)+','+y(v).toFixed(1)).join('')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"${dash?` stroke-dasharray="${dash}"`:''}/>`;
 const P1=energyPath(WIN.std,WSTART.std),P2=energyPath(WIN.burst,WSTART.burst);
 s.innerHTML=`<rect x="${x(6)}" y="${m.t}" width="${x(7)-x(6)}" height="${ih}" fill="#2563eb" opacity=".12"/>`+
 [0,25,50,75,100].map(n=>`<line x1="${m.l}" x2="${W-m.r}" y1="${y(n)}" y2="${y(n)}" stroke="currentColor" opacity=".12"/><text x="${m.l-8}" y="${y(n)+4}" text-anchor="end" font-size="12" fill="currentColor" opacity=".7">${n}</text>`).join('')+
 [0,2,4,6,8,10,12].map(t=>`<text x="${x(t)}" y="${H-12}" text-anchor="middle" font-size="12" fill="currentColor" opacity=".7">${t}s</text>`).join('')+
 line(P2,'#65a30d',2.5,'6 4')+line(P1,'#15803d',3)+
 `<text x="0" y="14" font-size="13" font-weight="700" fill="currentColor">${W<520?'Energy through one cycle':'Energy through one 12 s cycle (from the Cycle tab)'}</text>`+
 `<text x="${x(6)+6}" y="${m.t+16}" font-size="12" font-weight="700" fill="#2563eb">${W<520?'Cold Blood':'Cold Blood + Eviscerate'}</text>`+
 `<g font-size="12" font-weight="700"><text x="${W-m.r}" y="${m.t-8}" text-anchor="end" fill="#15803d">— Standard</text><text x="${W-m.r-(W<520?72:84)}" y="${m.t-8}" text-anchor="end" fill="#65a30d">- - With Thistle Tea</text></g>`;
 s.style.color=getComputedStyle(document.body).color};new ResizeObserver(draw).observe(s);draw();}
};

// runs after shared step 116
HOOKS[116] = () => {
$('cnSum').innerHTML=`<h3>The every-raid stack adds up to</h3><div><b>≈168</b>attack power equivalent from two Dense Sharpening Stones (+8 weapon damage each, at WoWSims' weight)</div><div><b>≈108</b>Elixir of the Mongoose (25 Agility and 2% crit)</div><div><b>+40</b>attack power from Juju Might (or +35 from Firewater)</div><div><b>+100</b>energy every 5 min (Thistle Tea)</div>`;
};

// runs after shared step 119
HOOKS[119] = () => {
/* ---------- rotation tab ---------- */
{const L=(id,rows)=>$(id).innerHTML=rows.map(([k,t,n])=>`<li>${k.split(' ').map(tag).join(' ')}<b>${t}</b>${n?`<small>${n}</small>`:''}</li>`).join('');
 L('rotPre',[['DEF','Survive','Under 35% health and being hit: Evasion, Feint, Healthstone.'],['MOVE','Out of range','Get back to the target; energy keeps coming while you run.'],['KICK','Kick','The enemy is casting and Kick is ready. Off the GCD.']]);
 L('rotAoe',[['GAR','Garrote','In Stealth, target will live 9 s or more. From behind.'],['AMB','Ambush','Target dies sooner than that. Needs a dagger.']]);
 L('rotOpen',[['EXP','Expose Armor','Nobody else has lowered the armor, it\'s missing, and the target lives 15 s+.'],['SND','Slice and Dice','Under 5 s: refresh at full length.'],['RUP','Rupture','Missing or under 4 s, and the target lives 12 s+.'],['CB','Cold Blood','Ready: press it first (off the GCD).'],['EVI','Eviscerate','Everything else is healthy, or the target is about to die.']]);
 L('rotWin',[['TEA','Thistle Tea','Under 30 energy and Tea ready. Off the GCD.'],['SND','Slice and Dice','Down (or under 2 s) and you have at least 1 point.'],['SHK','Shank','Ready and under 70 energy: 5 energy for 25, and Venom.'],['SS','Sinister Strike','At 4 points, so no point is wasted.'],['MUT','Mutilate','Your builder: 2 points, more on a crit.'],['POOL','Pool energy','When the right press costs more than you have, wait. Don\'t fill with something weaker.']]);}
};

const ICONS = iconData.icons;
return { ICONS, HOOKS, tag, tlv, NS, SP, COST, FIN, MELEE, RULE, ruleTx, decide, NUDGE, nudge, hintsFor, VARS, BOOL, MX, MY, DEF_ST, get ax() { return ax; }, set ax(v) { ax = v; }, CDMAX, EV_RATE, newFight, rateOf, sec, view, SC_B, SC_D, SC_W, DMG, simStep, advance, simNext, genState, CAT, catOf, descState, dag, drop, HOOD, SKULL, AGL, slot, BAR1, BAR2, GLY, DEB, debHTML, CDK, cdTimes, blockOf, paintBars, gcdSweep, floatText, ERR, fxAnswer, spellFx, renderPlates, SIT, renderHUD, renderHistory, showMini, tutorSteps, MAPN, showMiss, nextState, answer, showResults, renderMap, renderHints, WL, WIN, energyPath, renderWin, EFF, TREES, ORDER, LWHY, whyOf, LAD, PUR, REQ, OPT, get SBL() { return SBL; }, set SBL(v) { SBL = v; }, renderSB, ST, ORDTXT, RATE, ICOL, exItems, contrib, renderCmp, TIER, CONS, renderCons, SRC };
}
