import iconData from './icons.json';
import { gameIcon } from '../../core/gameIcons';
import { $, store, rnd, ch, pick, R, rr, RM } from '../../core/util.js';
/**
 * WoW Forever Feral Druid, Cat Form (9/32/10: Shifting Power, Predatory Discipline, Shredding Attacks and
 * Rend and Tear): what the shared Forever engine needs to know about this spec (spells, priority rules,
 * combat model, HUD pieces and tab content).
 * Sourced: the priority list (Icy Veins' cat-only list, which matches this build's Predatory Discipline and
 * Shredding Attacks, and Warcraft Tavern), the talent trees and the popular level 60 builds (Blizzard's
 * character data, counted by thott.bot), and every energy cost, duration, cooldown and level the game files
 * give (Rake 9 s, Rip 12 s, Faerie Fire 40 s, Shifting Power 8 s cooldown and 55% of base mana, Omen of
 * Clarity at most once every 10 s, Faerie Fire free in Cat Form). NOT sourced, so model assumptions the page
 * says so: the energy Shifting Power gives (Warcraft Tavern's article says 40), the size of the mana bar and
 * its regeneration, the potions, Omen of Clarity's proc chance, crit chance, every damage number, and how
 * often the target moves, you lose your position behind it, or you get hit.
 * E is the engine API; HOOKS are this spec's page set-up steps (see src/engine/forever.js).
 */
export function defineDruid(V, E) {
const { tutorShow, tutSteps, spIcon, icon, aura, mapHTML, fightProg, tick, renderStats, syncNext, tutorPick, startAuto, stopPlay, sbList, itemHTML } = E;
const HOOKS = {};
const tag=k=>`<span class="tag" style="background:${SP[k].c};color:${SP[k].t}">${k}</span>`;
const tlv=n=>ORDER.indexOf(n)+10;
const NS='dr.';
const FIN=['RIP','BITE'];
const SP={
 FF:{n:'Faerie Fire',k:'1',c:'#a855f7',t:'#fff'}, RAKE:{n:'Rake',k:'2',c:'#b91c1c',t:'#fff'},
 RIP:{n:'Rip',k:'3',c:'#7f1d1d',t:'#fff'}, CLAW:{n:'Claw',k:'4',c:'#d97706',t:'#fff'},
 SHRED:{n:'Shred',k:'5',c:'#ea580c',t:'#fff'}, BITE:{n:'Ferocious Bite',k:'6',c:'#9a3412',t:'#fff'},
 POW:{n:'Shifting Power',k:'7',c:'#0891b2',t:'#fff'},
 MP:{n:'Mana Potion',k:'Q',c:'#2563eb',t:'#fff'}, DEF:{n:'Survive: Healing Potion',k:'W',c:'#94a3b8',t:'#1b1428'},
 AA:{n:'Pool energy (wait)',k:'E',c:'#64748b',t:'#fff'}, MOVE:{n:'Get back in range',k:'R',c:'#475569',t:'#fff'}
};
// Energy costs are the game files' numbers after this build's talents: Rake 40 and Claw 45 minus Ferocity's 5, Shred 60 minus Shredding
// Attacks' 18; Rip 30 and Ferocious Bite 35 are unchanged. Faerie Fire costs nothing in Cat Form (Blizzard, Oct 16).
const COST={FF:0,RAKE:35,RIP:30,CLAW:40,SHRED:42,BITE:35,POW:0,MP:0,DEF:0,AA:0,MOVE:0};
// Shifting Power: 55% of base mana (game files). The mana bar is my assumption (about 3,000 with gear Intellect against a base of
// roughly 1,200 at level 60), so it comes to about 22% of the model's bar.
const MANA={POW:22};
const OMEN=['RAKE','CLAW','SHRED','BITE','RIP'];
const MELEE=['RAKE','RIP','CLAW','SHRED','BITE'];
const RULE={
 def:'Health under 35% while you\'re being hit and a healing potion is ready: drink it. Blizzard made potions usable while shapeshifted without cancelling the form, and a potion is off the global cooldown.',
 moveFF:'You\'re out of melee range and Faerie Fire is missing: it\'s an instant with a 30 yard range and costs no resources in Cat Form, so put it on while you close the gap.',
 move:'You\'re out of melee range: every cat attack would fail. Get back to the target; your energy keeps coming while you run.',
 mp:'Mana is under 25% and a Mana Potion is ready: drink it (off the global cooldown). Shifting Power costs 55% of your base mana, and Icy Veins warns that you will run out without a plan. It lists Dark Runes and Major Mana Potions.',
 ffOpen:'Before the pull: put Faerie Fire on the target. It has a 30 yard range, costs nothing in Cat Form and no longer resets your swing timer (Blizzard, Oct 1). Neither guide gives a cat opener, so this is the one thing both agree on.',
 ff:'Faerie Fire isn\'t on the target and it will live 10 s or more: put it back (40 s long, armor -175 to -505 by rank). Both Icy Veins and Warcraft Tavern say to keep it up; it is free in Cat Form.',
 bite:'5 combo points, Rip has 3 s or more left, and you have 70+ energy (or 40+ with an Omen of Clarity free cast): Ferocious Bite. Predatory Discipline makes it deal extra damage for energy above its cost, so Icy Veins says to pool for it.',
 biteShort:'5 combo points on a target that dies in under 10 s: Ferocious Bite. Rip wouldn\'t finish, and combo points vanish with the target (Warcraft Tavern: skip debuffs on enemies that die quickly). This one is my own rule.',
 pow:'Energy is 50 or less and Shifting Power is ready: press it. It turns mana into energy, instantly, on an 8 s cooldown, and can\'t be used at full energy (Blizzard, Oct 8). Icy Veins says about 50 or less, Warcraft Tavern below 50.',
 oc:'Omen of Clarity gave you a free cast: spend it on Shred. Your next damaging ability costs no energy, and Omen can trigger at most once every 10 s, so don\'t sit on it. Not at 5 combo points: that part is my own rule.',
 ocClaw:'Omen of Clarity gave you a free cast but you\'re not behind the target, so Shred would fail: Claw. Warcraft Tavern uses Claw whenever you can\'t get behind. Not at 5 combo points: that part is my own rule.',
 rip:'5 combo points and Rip isn\'t on the target (and it lives 10 s or more): Rip. A 12 s bleed whose damage grows with combo points and attack power. Both guides say to apply it at 5 points unless it\'s active.',
 rake:'Rake isn\'t on the target (and it lives 6 s or more): Rake. A 9 s bleed that also gives a combo point. Both guides say to apply it unless it\'s active, and not to refresh it before it falls off.',
 shred:'Nothing above applies and you\'re behind the target: Shred builds a combo point. It costs 60 energy, 18 less with Shredding Attacks. Icy Veins\' cat-only list builds with Shred; Warcraft Tavern does too.',
 claw:'Nothing above applies but you\'re not behind the target, so Shred would fail: Claw builds the combo point instead (Warcraft Tavern: Claw if you can\'t get behind).',
 hold:'5 combo points and Rip has under 3 s left: hold them. Spending a builder now would waste the point, and Rip comes back when it falls off (Warcraft Tavern: don\'t reapply before they fall off). This one is my own rule.'
};
const ruleTx=r=>{if(!r.startsWith('pool:'))return RULE[r];const k=r.slice(5);
 return k==='BITE'?'You have 5 combo points and a healthy Rip, but not the 70 energy Ferocious Bite wants. Pool: Predatory Discipline turns the energy above its cost into extra damage, and Icy Veins says to pool for it. Energy comes back at about 10 per second (a Classic rate I assumed Forever kept).'
 :k==='SHRED'||k==='CLAW'?`The right press is ${SP[k].n} (${COST[k]} energy) and you don't have the energy yet. Pool: energy comes back at about 10 per second (Classic's rate, which I assumed Forever kept). Pressing something weaker would only delay it.`
 :`The right press is ${SP[k].n} (${COST[k]} energy) and you don't have the energy yet. Pool: wait for it instead of pressing something weaker.`};
function decide(o){
 const s={...o};
 const free=a=>s.oc&&OMEN.includes(a);
 const need=(a,r)=>free(a)||s.energy>=COST[a]?[a,r]:['AA','pool:'+a];
 if(s.hp<35&&s.hit&&s.pot) return['DEF','def'];
 if(s.moving) return!s.ff&&s.ttd>=10?['FF','moveFF']:['MOVE','move'];
 if(s.mp&&s.mana<25) return['MP','mp'];
 if(!s.ff&&s.ttd>=10) return['FF',s.st?'ffOpen':'ff'];
 if(s.cp>=5&&s.rip>=3&&(s.energy>=70||(s.oc&&s.energy>=40))) return['BITE','bite'];
 if(s.sp&&s.energy<=50&&s.mana>=MANA.POW) return['POW','pow'];
 if(s.oc&&s.cp<5) return s.behind?['SHRED','oc']:['CLAW','ocClaw'];
 if(s.cp>=5&&s.ttd<10) return need('BITE','biteShort');
 if(s.cp>=5&&s.rip<=0&&s.ttd>=10) return need('RIP','rip');
 if(s.rake<=0&&s.ttd>=6) return need('RAKE','rake');
 if(s.cp>=5) return s.rip>=3?['AA','pool:BITE']:['AA','hold'];
 return s.behind?need('SHRED','shred'):need('CLAW','claw');
}
const NUDGE={
 def:'Your health is under 35% and you\'re being hit. A potion is ready and doesn\'t cancel your form.',
 moveFF:'You\'re out of melee range. Check the target\'s debuffs: what can you cast from 30 yards that costs nothing in Cat Form?',
 move:'Look at the Situation row. Can a cat attack reach the target right now?',
 mp:'Look at your mana bar. Your energy refill spell costs over half of your base mana.',
 ffOpen:'The pull hasn\'t started. Check the target\'s debuff row: what\'s missing, and what can you cast from range?',
 ff:'Check the target\'s debuff row: your armor debuff has run out and the target will live a while.',
 bite:'5 combo points, Rip is healthy and your energy bar is nearly full. What finisher turns spare energy into damage?',
 biteShort:'5 combo points, but the target won\'t live long enough for a bleed to finish.',
 pow:'Your energy is low and an instant that converts mana into energy is ready.',
 oc:'Check your buff bar: a free cast is up. What\'s the best thing to spend it on from behind the target?',
 ocClaw:'A free cast is up, but you\'re in front of the target. Which builder works from there?',
 rip:'5 combo points. Check the target\'s debuffs: the 12 s bleed is missing.',
 rake:'Check the target\'s debuffs: the 9 s bleed is missing and the target will live a while.',
 shred:'Nothing special applies. You\'re behind the target and need combo points.',
 claw:'Nothing special applies, but you\'re not behind the target. Which builder works from the front?',
 hold:'5 combo points and the 12 s bleed is about to fall off. Should you spend another builder?'
};
const nudge=r=>r.startsWith('pool:')?(r==='pool:BITE'?'5 combo points and a healthy bleed. Look at your energy bar: what are you saving it for?':`The right ability costs ${COST[r.slice(5)]} energy. Look at your energy bar.`):NUDGE[r];
function hintsFor(s){
 const[,rule]=decide(s);const danger=s.hp<35&&s.hit&&s.pot;const H=[];
 H.push(danger?'Start with the Situation row and your health bar. Is it safe to keep attacking at all?':s.moving?'Look at the Situation row. Are you in melee range?':'You\'re not in danger and in range: this is a normal rotation decision.');
 if(!danger&&!s.moving)H.push(`Combo points: ${s.cp} of 5, energy ${s.energy}. At 5 points look at finishers; below that, at builders and bleeds.`);
 if(!danger&&!s.moving)H.push(`Target debuffs: Faerie Fire ${s.ff?s.ff+' s':'missing'}, Rake ${s.rake?s.rake+' s':'missing'}, Rip ${s.rip?s.rip+' s':'missing'}. Target lives about ${s.ttd} s.`);
 if(!danger&&!s.moving)H.push(`${s.oc?'You have a free cast (Omen of Clarity). ':''}${s.behind?'You\'re behind the target. ':'You\'re in front of the target. '}${s.sp?'Shifting Power is ready, and your mana is '+s.mana+'%.':'Shifting Power is on cooldown.'}`);
 H.push(nudge(rule));return H;
}
const VARS={
 cp:{l:'Combo points',v:[0,1,2,3,4,5]},
 energy:{l:'Energy',v:[100,90,80,70,60,50,40,30,20,10,0]},
 rake:{l:'Rake (s left)',v:[0,1,2,3,5,7,9]},
 rip:{l:'Rip (s left)',v:[0,1,2,3,4,6,9,12]},
 ff:{l:'Faerie Fire (s left)',v:[0,5,10,20,30,40]},
 mana:{l:'Mana %',v:[100,80,60,40,30,20,10,0]},
 ttd:{l:'Target lives (s)',v:[3,5,6,8,10,15,30,60,90]},
 hp:{l:'Health %',v:[100,80,60,40,30,20,10]}
};
const BOOL={oc:'Omen of Clarity (free cast)',sp:'Shifting Power ready',behind:'Behind the target',mp:'Mana Potion ready',pot:'Healing Potion ready',st:'Before the pull',moving:'Out of range',hit:'Taking damage'};
/* ---------- map ---------- */
const MX='cp',MY='energy',MAPN='ability map';
/* ---------- state ---------- */
const DEF_ST={cp:3,energy:60,rake:6,rip:8,ff:30,mana:80,ttd:90,hp:90,targets:1,st:false,oc:false,sp:true,behind:true,mp:true,pot:true,moving:false,hit:false}; let ax=store.get(NS+'ax',{x:MX,y:MY});
/* ---------- combat simulator: each state follows from the last ---------- */
// Shifting Power's 8 s cooldown is the game files'; the potion cooldowns are my assumption.
const CDMAX={POW:8,MP:120,DEF:120};
const EV_RATE={raid:{mv:.04,hit:.06,fr:.03},dungeon:{mv:.05,hit:.1,fr:.05},world:{mv:.06,hit:.09,fr:.05}};
function newFight(focus){
 if(!EV_RATE[focus])focus='raid';
 const f={focus,t:0,n:0,adv:0,over:0,log:'You\'re next to the target at full energy and mana. Nothing is on it yet.'};
 const x={hp:Math.round(rr(65,100)),e:100,m:100,cp:0,rake:0,rip:0,ripF:0,ff:0,oc:false,ocT:0,st:true,behind:true,moving:false,hit:false,
  cd:{POW:0,MP:R()<.2?rr(30,110):0,DEF:R()<.15?rr(20,110):0}};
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
 return{energy:Math.floor(x.e),mana:Math.floor(x.m),cp:x.cp,rake:sec(x.rake),rip:sec(x.rip),ff:sec(x.ff),oc:x.oc,
 ttd:T?Math.max(1,Math.round(T.hp/rateOf(f,T))):0,hp:Math.round(x.hp),targets:x.targets,st:x.st,behind:x.behind,
 sp:x.cd.POW<=0,mp:x.cd.MP<=0,pot:x.cd.DEF<=0,moving:x.moving,hit:x.hit,
 cdT:{POW:Math.max(0,x.cd.POW),MP:Math.max(0,x.cd.MP),DEF:Math.max(0,x.cd.DEF)},fid:f.id,mobs:x.mobs.map(m=>({...m,hp:Math.max(3,Math.round(m.hp))}))}}
const SC_B=.33,SC_D=1.1,SC_W=2.2;
const DMG=['RAKE','RIP','CLAW','SHRED','BITE'];
const CDKEY={POW:'POW',MP:'MP',DEF:'DEF'};
// Model numbers (mine): crit chance and Omen of Clarity's proc chance. Blood Frenzy gives a second combo point on a builder's crit.
const CRIT=.3,OMEN_P=.1;
function simStep(f,a,rule){
 const x=f.x,ev=EV_RATE[f.focus]||EV_RATE.raid,notes=[],fo=f.focus;
 const T=x.mobs[0];
 // a GCD is 1 s; pooling is a 2 s energy tick; potions are off the global cooldown
 const dt={MP:0,DEF:0,MOVE:2,AA:2}[a]??1;
 const freeCast=x.oc&&OMEN.includes(a);
 if(freeCast){x.oc=false;notes.push('the free cast was used')}else x.e-=COST[a]||0;
 if(a==='POW'){x.e=Math.min(100,x.e+40);x.m-=MANA.POW}
 if(CDKEY[a])x.cd[CDKEY[a]]=CDMAX[a];
 const n=x.cp,bleed=x.rake>0||x.rip>0?1.12:1;
 // direct damage (in "% of a boss" units before scaling)
 const crit=R()<CRIT;
 let direct={RAKE:2,CLAW:2.4,SHRED:4.2,BITE:2+n*1.8+Math.max(0,x.e-(freeCast?0:0))*.04}[a]||0;
 if(DMG.includes(a))direct*=bleed*(crit?1.7:1);
 if(['RAKE','CLAW','SHRED'].includes(a)){x.cp=Math.min(5,x.cp+1+(crit?1:0));if(crit&&x.cp<5||crit)notes.push('critical strike: Blood Frenzy added a combo point')}
 if(a==='RAKE')x.rake=9;
 if(a==='RIP'){x.rip=12;x.ripF=.35+.18*n;x.cp=0}
 if(a==='BITE')x.cp=0;
 if(a==='FF')x.ff=40;
 if(a==='MP')x.m+=40;
 if(a==='DEF'){x.hit=false;x.hp=Math.min(100,x.hp+35)}
 if(a==='MOVE')x.moving=false;
 if(MELEE.includes(a)&&x.st)x.st=false;
 if(a==='FF'&&x.st&&x.mobs.length&&false)x.st=false;
 x.e=Math.max(0,Math.min(100,x.e));x.m=Math.max(0,Math.min(100,x.m));
 // Omen of Clarity: my proc chance, and the game files' once-per-10-s limit
 if(MELEE.includes(a)&&!x.oc&&x.ocT<=0&&R()<OMEN_P){x.oc=true;x.ocT=10;notes.push('Omen of Clarity: your next ability is free')}
 // time passes: energy, mana, bleeds and white hits
 let dot=0,auto=0;
 if(dt>0&&T&&!x.st){const up=t=>Math.max(0,Math.min(dt,t));
  auto=x.moving?0:1.1*dt;
  dot=(.45*up(x.rake)+x.ripF*up(x.rip))*bleed}
 if(dt>0){const before=x.e;x.e+=10*dt;if(x.e>100){if(before>=95)notes.push('energy capped: some regeneration was wasted');x.e=100}
  x.m=Math.min(100,x.m+.5*dt);x.ocT=Math.max(0,x.ocT-dt);
  const fall=(k,name)=>{if(x[k]>0&&x[k]-dt<=0&&!x.st)notes.push(name)};
  fall('rake','Rake fell off');fall('rip','Rip fell off');fall('ff','Faerie Fire fell off');
  ['rake','rip','ff'].forEach(k=>x[k]=Math.max(0,x[k]-dt));for(const k in x.cd)x.cd[k]-=dt}
 const mine=direct+auto+dot;
 const sc=m=>m.boss?SC_B:fo==='world'?SC_W:SC_D;
 if(T)T.hp-=mine*sc(T)/(T.k||1);
 if(dt>0){
  if(fo==='raid')x.mobs.forEach(m=>m.hp-=m.boss?rr(.45,.75)*dt:rr(5,8)*dt);
  if(fo==='dungeon')x.mobs.forEach(m=>m.hp-=rr(3,4.5)*dt/(m.k||1));
 }
 // the fight moves on
 if(dt>0&&!x.st){
  if(x.moving&&a!=='MOVE'){if(R()<.5)x.moving=false}else if(!x.moving&&R()<ev.mv*dt){x.moving=true;notes.push('the target moved out of melee range')}
  if(!x.behind){if(R()<.5){x.behind=true}}else if(R()<ev.fr*dt){x.behind=false;notes.push('you\'re in front of the target')}
  const hitP=ev.hit*dt*(fo==='world'?1+.25*(x.mobs.length-1):1);
  if(x.hit){if(R()<.4)x.hit=false}else if(a!=='DEF'&&R()<hitP){x.hit=true;notes.push('you\'re taking damage')}
  x.hp=Math.max(6,Math.min(100,x.hp+(x.hit?-rr(4,11):rr(1.5,4))*dt));
 }
 const dead=x.mobs.filter(m=>m.hp<=0);
 if(dead.length){const tgtDied=T&&T.hp<=0;x.mobs=x.mobs.filter(m=>m.hp>0);f.kills+=dead.length;
  notes.push(dead.some(m=>m.boss)?'the Boss is dead':dead.length>1?`${dead.length} enemies died`:`${dead[0].n==='Pack mob'?'a pack mob':dead[0].n==='Elite'?'the elite':dead[0].n==='Add'?'an add':'an enemy'} died`);
  if(tgtDied){if(x.cp)notes.push(`${x.cp} combo point${x.cp>1?'s':''} lost with the target`);x.cp=0;x.rake=x.rip=x.ff=0}}
 // reinforcements
 if(fo==='raid'){const b=x.mobs.find(m=>m.boss);if(b&&x.mobs.length===1&&b.hp>15&&b.hp<85&&dt>0&&R()<.05){const k=R()<.7?1:2;for(let i=0;i<k;i++)x.mobs.push({id:++f.mid,n:'Add',hp:100});notes.push(k>1?`${k} adds join the fight`:'an add joins the fight')}}
 if(fo==='dungeon'&&!x.mobs.length&&f.packs>0){f.packs--;f.packN++;x.mobs=[{id:++f.mid,n:'Elite',hp:rr(95,100),k:2.2},...Array.from({length:Math.floor(rr(1,4))},()=>({id:++f.mid,n:'Pack mob',hp:rr(90,100)}))];
  x.st=true;x.cp=0;x.rake=x.rip=x.ff=0;x.e=Math.min(100,x.e+30);x.m=Math.min(100,x.m+10);x.moving=x.hit=false;x.behind=true;for(const k in x.cd)x.cd[k]-=12;notes.push('the tank pulls the next pack')}
 if(fo==='world'&&f.pool>0&&x.mobs.length<5&&(!x.mobs.length||(dt>0&&R()<.08))){const k=Math.min(f.pool,5-x.mobs.length,x.mobs.length?1:Math.floor(rr(1,3)));for(let i=0;i<k;i++)x.mobs.push({id:++f.mid,n:'Enemy',hp:rr(90,100)});f.pool-=k;notes.push(k>1?`${k} more enemies join`:'another enemy joins')}
 x.targets=x.mobs.length;
 if(!x.mobs.length||f.n>=160){f.over=1;notes.push('all enemies are dead')}
 f.t+=dt;f.n++;
 const txt=a==='AA'?`Pooled energy (${dt} s)`:`${SP[a].n}${dt>0?` (${dt} s)`:' (off the GCD)'}`;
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
 s.cp=rnd(0,5);s.energy=pick([0,10,20,30,40,50,60,70,80,90,100]);
 s.rake=ch(.35)?0:pick([1,2,3,5,7,9]);s.rip=ch(.35)?0:pick([1,2,3,4,6,9,12]);s.ff=ch(.2)?0:pick([5,10,20,30,40]);
 s.mana=pick([0,10,20,30,40,60,80,100]);s.ttd=pick([4,6,8,10,15,30,60,90,90]);s.hp=ch(.15)?pick([15,25,30]):pick([50,70,85,100]);
 s.targets=ch(.6)?1:rnd(2,5);s.st=ch(.06);s.oc=ch(.15);s.sp=ch(.5);s.behind=ch(.85);s.mp=ch(.3);s.pot=ch(.6);
 s.moving=ch(.06);s.hit=ch(.25);
 return s;
}
/* ---------- practice ---------- */
const CAT={
 safe:{n:'Survival, range and mana',r:['def','move','moveFF','mp'],f:'world',tip:'Check the Situation row and your health bar first. Under 35% health while being hit with a potion ready: drink it. Out of range: close the gap (Faerie Fire on the way if it is missing). Mana under 25%: Mana Potion.'},
 ff:{n:'Faerie Fire',r:['ffOpen','ff'],f:'raid',tip:'Faerie Fire is free in Cat Form and has a 30 yard range. Put it on before the pull, and again whenever it is missing and the target will live 10 s or more.'},
 bite:{n:'Ferocious Bite and Shifting Power',r:['bite','biteShort','pow','pool:BITE'],f:'raid',tip:'Bite only at 5 points with Rip healthy and 70+ energy (40+ with Omen). Shifting Power at 50 energy or less. Between those, pool: Predatory Discipline turns spare energy into Bite damage.'},
 omen:{n:'Builders, Omen of Clarity and position',r:['oc','ocClaw','shred','claw'],f:'raid',tip:'A free cast goes on Shred, not at 5 points. If you are not behind the target Shred fails: use Claw instead.'},
 bleeds:{n:'Rip, Rake and holding points',r:['rip','rake','hold'],f:'raid',tip:'Rip at 5 points when missing (target lives 10 s+), Rake when missing (6 s+). At 5 points with Rip about to fall off, hold: do not spend another builder.'}
};
const catOf=r=>r==='pool:BITE'?'bite':r==='pool:RIP'||r==='pool:RAKE'?'bleeds':r.startsWith('pool:')?'omen':Object.keys(CAT).find(k=>CAT[k].r.includes(r));
function descState(s){const a=[];
 a.push(`${s.targets} ${s.targets===1?'enemy':'enemies'} (target lives ~${s.ttd} s)`);a.push(`${s.cp} combo point${s.cp===1?'':'s'}`,`energy ${s.energy}`,`mana ${s.mana}%`);
 if(s.st)a.push('before the pull');a.push(`Faerie Fire ${s.ff?s.ff+' s':'off'}`,`Rake ${s.rake?s.rake+' s':'off'}`,`Rip ${s.rip?s.rip+' s':'off'}`);
 if(s.oc)a.push('Omen of Clarity free cast');a.push(s.behind?'behind the target':'in front of the target');
 if(s.hp<50)a.push(`health ${s.hp}%`);if(s.moving)a.push('out of range');if(s.hit)a.push('taking damage');
 const r=[['sp','Shifting Power'],['mp','Mana Potion'],['pot','Healing Potion']].filter(([k])=>s[k]).map(x=>x[1]);
 a.push(r.length?'ready: '+r.join(', '):'nothing off cooldown');return a.join(' · ');}
const drop=(x,y,s=1,c='#ffd0d6')=>`<path transform="translate(${x} ${y}) scale(${s})" d="M0 0c2 3 3 4.6 3 6a3 3 0 0 1-6 0c0-1.4 1-3 3-6z" fill="${c}"/>`;
const CLAWS=(c='#fff',w=3)=>`<path d="M9 6l9 26M17 4l9 24M25 5l7 20" stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
const AGL={
 FF:'<circle cx="20" cy="20" r="5" fill="#fff"/><path d="M20 4v8M20 28v8M4 20h8M28 20h8M9 9l5 5M26 26l5 5M31 9l-5 5M14 26l-5 5" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>',
 RAKE:CLAWS()+drop(30,27)+drop(12,31,.7),
 RIP:'<path d="M6 8c8 2 12 8 14 14M14 6c7 2 11 7 13 13M23 6c5 2 8 6 9 11" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none"/>'+drop(28,29)+drop(15,32,.8)+drop(33,22,.6),
 CLAW:CLAWS('#fff',3.4),
 SHRED:'<path d="M5 12l8 4-3 3 9 3-4 3 9 2M12 6l5 5M27 6l-4 6" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M6 32l10-5M20 33l14-9" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".6"/>',
 BITE:'<path d="M5 14c4-6 26-6 30 0l-3 4-3-3-3 4-3-4-3 4-3-4-3 4-3-3-3 3z" fill="#fff"/><path d="M5 26c4 6 26 6 30 0l-3-4-3 3-3-4-3 4-3-4-3 4-3-4-3 3-3-3z" fill="#fff" opacity=".9"/>',
 POW:'<path d="M23 3L9 22h9l-3 15 16-21h-9z" fill="#fff"/><path d="M4 12h6M2 20h5M4 28h6" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".6"/>',
 MP:'<path d="M16 4h8v8l8 16c1.4 3-.6 6-4 6H12c-3.400 0-5.400-3-4-6l8-16z" fill="#fff"/><path d="M10 26h20" stroke="#1d4ed8" stroke-width="2.4"/><circle cx="17" cy="29" r="1.6" fill="#1d4ed8"/><circle cx="23" cy="30" r="1.2" fill="#1d4ed8"/>',
 DEF:'<path d="M16 4h8v8l8 16c1.4 3-.6 6-4 6H12c-3.400 0-5.400-3-4-6l8-16z" fill="#fff" opacity=".95"/><path d="M20 20v9M15.500 24.500h9" stroke="#dc2626" stroke-width="3" stroke-linecap="round"/>',
 AA:'<rect x="13" y="5" width="14" height="30" rx="4" fill="none" stroke="#fff" stroke-width="2.6"/><rect x="16" y="21" width="8" height="11" rx="1.5" fill="#fde047"/><path d="M20 18v-8M16.500 13.500L20 10l3.500 3.500" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
 MOVE:'<g fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M14 20h20M26 12l8 8-8 8"/><path d="M5 14h7M3 20h6M5 26h7" opacity=".6"/></g>'
};
const slot=([k,s])=>`<button class="act slot" id="slot-${k}" data-a="${k}" title="${s.n} (${s.k})${COST[k]?' · '+COST[k]+' energy':k==='POW'?' · '+MANA.POW+'% of your mana (55% of base)':''}" aria-label="${s.n}, key ${s.k}"><span class="aic">${spIcon(k)}<span class="cdo"></span><span class="cdt"></span><span class="pg"></span><span class="bl"></span><kbd>${s.k}</kbd>${COST[k]?`<em class="cost">${COST[k]}</em>`:''}</span><span class="anm">${s.n}</span></button>`;
const BAR1=['FF','RAKE','RIP','CLAW','SHRED','BITE','POW','AA'],BAR2=['MP','DEF','MOVE'];
const GLY={
 oc:'<circle cx="20" cy="20" r="13" fill="none" stroke="#fff" stroke-width="2.6"/><circle cx="20" cy="20" r="5" fill="#fff"/><path d="M20 3v6M20 31v6M3 20h6M31 20h6" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>',
 cat:'<path d="M8 30c0-9 3-16 12-16s12 7 12 16z" fill="#fff"/><path d="M9 16l1-10 6 5M31 16l-1-10-6 5" fill="#fff"/><circle cx="15" cy="23" r="1.8" fill="#7c2d12"/><circle cx="25" cy="23" r="1.8" fill="#7c2d12"/>',
 ff:AGL.FF,rake:AGL.RAKE,rip:AGL.RIP
};
const DEB=[['ff','#d8b4fe','#581c87','Faerie Fire'],['rake','#fca5a5','#7f1d1d','Rake'],['rip','#fb7185','#881337','Rip']];
const debHTML=s=>`<span class="debs" id="tgtDeb">${DEB.map(([g,c1,c2,n])=>{const v=s[g]||0,fresh=E.lastHud&&E.lastHud.fid===s.fid&&!(E.lastHud[g]>0)&&v>0;return`<span class="db${v?'':' off'}${fresh?' fresh':''}" title="${n}${v?': '+v+' s left':' (not on the target)'}"><span class="ic">${icon(g,c1,c2)}${gameIcon(ICONS,n)}</span><b>${v?v:''}</b></span>`}).join('')}</span>`;
const CDK={POW:'sp',MP:'mp',DEF:'pot'};
function cdTimes(){return{POW:1+R()*7,MP:20+R()*100,DEF:20+R()*100}}
function blockOf(k,s){
 if(CDK[k]&&!s[CDK[k]])return'cd';
 if(s.moving&&MELEE.includes(k))return'range';
 if(k==='SHRED'&&!s.behind)return'behind';
 if((k==='RIP'||k==='BITE')&&!s.cp)return'cp';
 if(k==='POW'&&s.energy>=100)return'full';
 if(k==='POW'&&s.mana<MANA.POW)return'mana';
 if(COST[k]&&s.energy<COST[k]&&!(s.oc&&OMEN.includes(k)))return'energy';
 return'';}
function paintBars(s){
 document.querySelectorAll('.slot').forEach(b=>{const k=b.dataset.a,ck=CDK[k],on=ck&&!s[ck];b.classList.toggle('oncd',!!on);
  const t=on?s.cdT[k]:0,max=CDMAX[k]||1;
  b.querySelector('.cdo').style.background=on?`conic-gradient(transparent 0 ${(1-t/max)*360}deg,rgba(0,0,0,.68) ${(1-t/max)*360}deg 360deg)`:'';
  b.querySelector('.cdt').textContent=on?E.fmtCd(t):'';
  const why=blockOf(k,s);b.classList.toggle('nores',why==='energy'||why==='mana');b.classList.toggle('nouse',why==='range'||why==='behind'||why==='cp'||why==='full');
  b.classList.toggle('proc',E.GLOW&&s.oc&&OMEN.includes(k)&&!s.moving&&!(k==='SHRED'&&!s.behind));
  b.classList.remove('press','bling','cdready');
  if(ck&&!on&&E.lastHud&&s.fid&&E.lastHud.fid===s.fid&&!E.lastHud[ck]&&!RM.matches){void b.offsetWidth;b.classList.add('cdready')}});
}
function gcdSweep(){
 cancelAnimationFrame(E.gcdRaf);if(RM.matches)return;const st=performance.now(),D=1000;
 const els=[...document.querySelectorAll('.slot:not(.oncd)')].filter(b=>!['MP','DEF','AA','MOVE'].includes(b.dataset.a));
 const f=now=>{const p=Math.min(1,(now-st)/D);els.forEach(b=>{b.querySelector('.cdo').style.background=p<1?`conic-gradient(transparent 0 ${p*360}deg,rgba(0,0,0,.6) ${p*360}deg 360deg)`:''});
  if(p<1)E.gcdRaf=requestAnimationFrame(f);else els.forEach(b=>{b.classList.remove('bling');void b.offsetWidth;b.classList.add('bling')})};
 E.gcdRaf=requestAnimationFrame(f);
}
function floatText(txt,cls){$('fct').querySelectorAll('.'+cls).forEach(e=>e.remove());const hb=$('hudTop').getBoundingClientRect(),ab=$('auras').getBoundingClientRect();const el=document.createElement('div');el.className=cls;el.textContent=txt;if(cls==='ft')el.style.top=(ab.top-hb.top-30)+'px';$('fct').appendChild(el);setTimeout(()=>el.remove(),2100)}
const ERR={cd:'Ability is not ready yet',range:'Out of range',behind:'You must be behind your target',cp:'That ability requires combo points',energy:'Not enough energy',mana:'Not enough mana',full:'You are at full energy'};
function fxAnswer(a,right,ok){
 const b=a&&document.querySelector(`.slot[data-a="${a}"]`);
 if(b){b.classList.remove('press');void b.offsetWidth;b.classList.add('press')}
 const why=a?blockOf(a,E.cur):'';
 if(a&&!why&&!['MP','DEF','AA','MOVE'].includes(a))gcdSweep();
 if(!a)floatText('Too slow','err');
 else if(why)floatText(ERR[why],'err');
 else if(ok)floatText(a==='AA'?'Pooling energy…':SP[right].n,'ft');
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
 ({FF:()=>burst(t,'b-mark',0,false),
   RAKE:()=>{burst(t,'b-slash b-rup');burst(t,'b-blood',160,false)},
   RIP:()=>{burst(t,'b-slash b-rup');burst(t,'b-slash b-ev2',110);burst(t,'b-blood',200,false);burst(t,'b-blood b2',380,false)},
   CLAW:()=>{burst(t,'b-slash b-amb1');burst(t,'b-slash b-amb2',90)},
   SHRED:()=>{burst(t,'b-slash b-ev1');burst(t,'b-slash b-ev2',90);burst(t,'b-slash b-amb1',180)},
   BITE:()=>{burst(t,'b-stab');burst(t,'b-blood',120,false)}}[a]||(()=>{}))();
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
 behind:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19L17 7"/><path d="M15 3l1 2 2 1-2 1-1 2-1-2-2-1 2-1z"/><path d="M19 12l.7 1.3L21 14l-1.3.7L19 16l-.7-1.3L17 14l1.3-.7z"/></svg>'};
function renderHUD(s){
 if(!s.cdT)s.cdT=cdTimes();
 const same=E.lastHud&&s.fid&&E.lastHud.fid===s.fid;
 $('hpI').style.width=s.hp+'%';$('hpT').textContent=`${s.hp}%`;$('mpI').style.width=s.energy+'%';$('mpT').textContent=`${s.energy} / 100`;$('hpBar').title=`Health ${s.hp}%`;$('mpBar').title=`Energy ${s.energy} of 100`;
 $('manaI').style.width=s.mana+'%';$('manaT').textContent=`${s.mana}%`;$('manaBar').title=`Mana ${s.mana}%. Shifting Power costs ${MANA.POW}% of it.`;
 const was=same?E.lastHud.cp:s.cp;
 $('cpRow').innerHTML=Array.from({length:5},(_,i)=>`<i class="${i<s.cp?'on':''}${i<s.cp&&i>=was?' gain':''}${i>=s.cp&&i<was?' spent':''}" style="animation-delay:${Math.max(0,i-was)*70}ms"></i>`).join('');
 $('cpRow').title=`${s.cp} combo point${s.cp===1?'':'s'}`;$('cpRow').classList.toggle('full',s.cp===5);
 renderPlates(s);
 $('auras').innerHTML=aura(true,'cat','#fdba74','#7c2d12','Cat Form','')+
  aura(s.oc,'oc','#fde68a','#92400e','Omen of Clarity (free cast)','');
 const sit=(on,ic,c,yes,no)=>`<div class="sit${on?' on':''}" style="--sc:${c}">${SIT[ic]}<span>${on?yes:no}</span></div>`;
 $('chips').innerHTML=sit(s.moving,'move','#2563eb','OUT OF RANGE','In melee range')+sit(s.hit,'hit','#dc2626','TAKING DAMAGE','Not being hit')+sit(!s.behind,'behind','#7c3aed','IN FRONT OF TARGET','Behind the target');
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
 const free=a=>s.oc&&OMEN.includes(a);
 const afford=a=>{if(free(a)){add(['mpBar','auras'],'Can you afford it?',`Yes: the Omen of Clarity free cast makes it cost nothing.`,'y',a);return L}
  if(s.energy>=COST[a]){add(['mpBar'],'Can you afford it?',`Yes: ${COST[a]} energy, and you have ${s.energy}.`,'y',a);return L}
  add(['mpBar'],'Can you afford it?',`No: ${SP[a].n} costs ${COST[a]} energy and you have ${s.energy}. Pool energy instead of pressing something weaker; it comes back at about 10 per second.`,'n','AA');return L};
 const builder=()=>s.behind?'SHRED':'CLAW';
 const danger=s.hp<35&&s.hit&&s.pot;
 add(['hpBar','chips'],'Are you in danger?',`Health ${s.hp}%, ${s.hit?'taking damage':'not being hit'}, ${s.pot?'a healing potion is ready':'no potion ready'}. `+(danger?'Under 35% while being hit with a potion ready: drink it (it doesn\'t cancel your form).':'No need to drink one, so keep going.'),danger?'y':'n',danger?'DEF':null);if(danger)return L;
 add(['chips'],'Are you in melee range?',s.moving?'No: every cat attack would fail. Get back to the target.':'Yes.',s.moving?'n':'y',null,'in melee range');
 if(s.moving){const ffm=!s.ff&&s.ttd>=10;add(['tgtDeb'],'Is Faerie Fire on the target?',ffm?'No, and it will live a while: it\'s an instant, free in Cat Form, with a 30 yard range, so cast it while you close the gap.':'Nothing worth casting from here: just get back to the target.',ffm?'y':'n',ffm?'FF':'MOVE');return L}
 const mpOk=s.mp&&s.mana<25;
 add(['manaBar','slot-MP'],'Is your mana low?',s.mana>=25?`No: ${s.mana}%.`:mpOk?`Yes: ${s.mana}% and a Mana Potion is ready (off the global cooldown).`:`${s.mana}%, but no Mana Potion is ready. Carry on.`,mpOk?'y':s.mana<25?'n':'i',mpOk?'MP':null,s.mana>=25?'mana is fine':'low mana, no potion ready');if(mpOk)return L;
 const ffm=!s.ff&&s.ttd>=10;
 if(chk(ffm,'FF',['tgtDeb','ttdB'],s.st?'the pull hasn\'t started, so put it on first: free in Cat Form and 30 yards of range':'it\'s missing and the target lives 10 s or more',[s.ff&&`it has ${s.ff} s left`,!s.ff&&s.ttd<10&&'the target dies in under 10 s'],'Faerie Fire?'))return L;
 const biteOk=s.cp>=5&&s.rip>=3&&(s.energy>=70||(s.oc&&s.energy>=40));
 add(['cpRow','tgtDeb'],'Do you have 5 combo points?',s.cp>=5?'Yes: time for a finisher.':`No: ${s.cp} of 5.`,s.cp>=5?'y':'n');
 if(chk(biteOk,'BITE',['cpRow','tgtDeb','mpBar'],'5 points, Rip has 3 s or more and you have the energy (70, or 40 with a free cast)',[s.cp<5&&'you don\'t have 5 points',s.cp>=5&&s.rip<3&&`Rip has ${s.rip} s`,s.cp>=5&&s.rip>=3&&`you have ${s.energy} energy`],'Ferocious Bite?'))return L;
 const powOk=s.sp&&s.energy<=50&&s.mana>=MANA.POW;
 if(chk(powOk,'POW',['mpBar','manaBar','slot-POW'],'it\'s ready, you\'re at 50 energy or less and you have the mana',[!s.sp&&'Shifting Power is on cooldown',s.sp&&s.energy>50&&`you have ${s.energy} energy`,s.sp&&s.energy<=50&&s.mana<MANA.POW&&`you only have ${s.mana}% mana, it costs ${MANA.POW}%`],'Shifting Power?'))return L;
 if(s.oc&&s.cp<5){add(['auras'],'Do you have a free cast?','Yes: spend it before it\'s wasted (not at 5 points).','y');
  add(['chips'],'Are you behind the target?',s.behind?'Yes: Shred works.':'No: Shred would fail, so use Claw.','i');
  chk(true,builder(),['slot-'+builder()],s.behind?'the biggest builder, for free':'the builder that works from the front',[],'Spend it on?');return L}
 if(s.cp>=5){
  if(chk(s.ttd<10,'BITE',['ttdB','cpRow'],'the target dies in under 10 s, so Rip wouldn\'t finish and points die with it',[`the target lives ~${s.ttd} s`],'Short fight, Ferocious Bite?'))return afford('BITE');
  if(chk(s.rip<=0,'RIP',['tgtDeb'],'Rip is missing',[`Rip has ${s.rip} s left`],'Rip?'))return afford('RIP');
 }
 if(chk(s.rake<=0&&s.ttd>=6,'RAKE',['tgtDeb','ttdB'],'Rake is missing and the target lives 6 s or more',[s.rake>0&&`Rake has ${s.rake} s left`,s.rake<=0&&s.ttd<6&&'the target dies too soon'],'Rake?'))return afford('RAKE');
 if(s.cp>=5){add(['cpRow','mpBar'],'5 points, everything up: what now?',s.rip>=3?'Rip is healthy, so pool for Ferocious Bite: Predatory Discipline turns the extra energy into damage.':'Rip is about to fall off. Another builder would waste its point, so hold until it does.','n','AA');return L}
 add(['chips'],'Are you behind the target?',s.behind?'Yes: Shred.':'No: Shred would fail, so Claw.','i');
 chk(true,builder(),['cpRow','slot-'+builder()],'nothing else applies, so build a combo point',[],'Otherwise?');return afford(builder());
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
/* ---------- cat window timeline ---------- */
const WL=14;
const WIN={
 std:[['FF',0,1,'Faerie Fire: free in Cat Form, 30 yard range. Before the pull in real play; here it is the first press.'],
  ['RAKE',1,2,'Rake (35 with Ferocity): 9 s bleed and your first point.'],
  ['SHRED',2,3,'Shred (42 with Shredding Attacks) from behind: 2 points.'],
  ['POW',3,4,'Shifting Power: you are under 50 energy, so convert mana into energy (off the energy bar, 1 s GCD).'],
  ['SHRED',4,5,'Shred: 3 points.'],
  ['SHRED',5,6,'Shred: 4 points.'],
  ['AA',6,8,'29 energy: pool 2 s. Pressing something cheaper would only delay Shred.'],
  ['SHRED',8,9,'Shred: 5 points.'],
  ['AA',9,11,'5 points, Rip is missing and it costs 30. Pool for it.'],
  ['POW',11,12,'Shifting Power again (8 s cooldown) with energy under 50.'],
  ['RIP',12,13,'Rip at 5 points: a 12 s bleed.'],
  ['RAKE',13,14,'Rake has fallen off: reapply.']],
 burst:[['SHRED',0,1,'Shred with 70 energy: 4 points.'],
  ['POW',1,2,'38 energy: Shifting Power.'],
  ['SHRED',2,3,'Shred: 5 points.'],
  ['AA',3,5,'5 points, Rip has 9 s left, 56 energy. Pool: Bite wants 70, and Predatory Discipline turns the extra into damage.'],
  ['BITE',5,6,'Ferocious Bite at 76 energy (needs Rip at 3 s or more, and it has 7).'],
  ['SHRED',6,7,'Back to building.'],
  ['AA',7,9,'Rake has fallen off but you only have 19 energy: pool for its 35.'],
  ['POW',9,10,'Shifting Power: 39 energy.'],
  ['RAKE',10,11,'Rake again.'],
  ['SHRED',11,12,'Shred: 3 points.'],
  ['AA',12,14,'32 energy, Rip just fell off: pool for the next builder.']]
};
const WSEG={std:[[0,2,'Bleeds going on','#b91c1c'],[2,9,'Building 5 points','#ea580c'],[9,12,'Pooling for Rip','#475569'],[12,14,'Rip and Rake','#7f1d1d']],
 burst:[[0,5,'Building and pooling','#ea580c'],[5,6,'Bite','#9a3412'],[6,10,'Rebuilding','#334155'],[10,14,'Rake and build','#b91c1c']]};
const WE0={std:100,burst:70};
function energyPath(L,e0){const P=[[0,e0]];let e=e0,t=0;const go=t1=>{if(t1>t){const add=(t1-t)*10;const cap=Math.min(100,e+add);if(e+add>100){const tc=t+(100-e)/10;P.push([tc,100])}e=cap;t=t1;P.push([t,e])}};
 P.pre=[];L.forEach(([a,t0,t1],i)=>{go(t0);P.pre[i]=Math.round(e);if(a==='POW')e=Math.min(100,e+40);else if(a!=='AA')e-=COST[a]||0;P.push([t,Math.max(0,e)])});go(WL);return P}
function renderWin(){
 const L=WIN[E.wsel];
 $('tl').innerHTML=L.map(([a,t0,t1])=>`<div class="blk" style="left:${t0/WL*100}%;width:${(t1-t0)/WL*100}%;background:${SP[a].c};color:${SP[a].t}" title="${SP[a].n}">${a}</div>`).join('');
 $('stk').innerHTML=WSEG[E.wsel].map(([a,b,n,c])=>`<div style="width:${(b-a)/WL*100}%;background:${c}">${n}</div>`).join('');
 $('ticks').innerHTML=[0,2,4,6,8,10,12,14].map(t=>`<span style="left:${t/WL*100}%">${t}s</span>`).join('');
 const P=energyPath(L,WE0[E.wsel]);
 $('wtab').innerHTML=L.map(([a,t0,t1,n],i)=>`<tr><td class="n">${t0}–${t1} s</td><td><span style="display:inline-block;width:12px;height:12px;border-radius:3px;background:${SP[a].c}"></span> ${SP[a].n}</td><td class="n">${P.pre[i]}</td><td>${n}</td></tr>`).join('');
}
/* ---------- talent trees ---------- */
const EFF={
"Starlight Wrath":"Wrath and Starfire cast 0.5 s faster, and Wrath costs 50% less mana.",
"Genesis":"+10% to your periodic damage and healing (your bleeds, Moonfire and Rejuvenation).",
"Moonglow":"Your damaging spells cost 25% less mana.",
"Moon and Stars":"+10% damage and crit on Moonfire, and Starfire never loses cast time to damage.",
"Nature's Majesty":"+4% crit with spells and melee attacks.",
"Nature's Reach":"+20% range on offensive Balance spells and +4% hit.",
"Improved Entangling Roots":"Entangling Roots hits harder and survives more damage.",
"Nature's Splendor":"Moonfire, Rejuvenation, Regrowth and Insect Swarm last 2 to 6 s longer.",
"Insect Swarm":"A Nature damage over time that also lowers the target's chance to hit.",
"Vengeance":"+100% crit damage bonus on Arcane and Nature spells.",
"Improved Starfire":"Starfire has a 15% chance to stun for 3 s.",
"Overgrowth":"Entangling Roots can hold 2 more targets.",
"Nature's Grace":"Non-periodic spell crits speed your casting and shorten your global cooldown by 10% for 3 s.",
"Eclipse":"+20% crit on Wrath, and Wrath makes your next 2 Starfires cast 0.5 s faster.",
"Dreamstate":"Innervate on someone else also gives you its effect.",
"Moonkin Form":"A Balance shapeshift: +10% Arcane and Nature damage, +3% crit for your group.",
"Ferocity":"Maul, Primal Bite, Swipe, Claw and Rake cost 5 less Rage or Energy.",
"Furor":"Shapeshifting into Cat Form restores the Energy you had when you left it, plus 10 per second spent outside Bear Form (up to 100). The game files word this differently from the beta notes: check in game.",
"Feral Swiftness":"+30% movement speed in Cat Form and +4% dodge.",
"Feral Instinct":"+30% Swipe damage and harder to detect while Prowling.",
"Brutal Impact":"Bash and Pounce stun 1 s longer, and Bash has a 30 s shorter cooldown.",
"Thick Hide":"More armor while in your forms.",
"Shredding Attacks":"Shred costs 18 less Energy (and Lacerate 3 less Rage).",
"Savage Fury":"+10% damage on Claw, Rake, Shred, Maul and Swipe.",
"Feral Charge":"Bear Form only: charge an enemy, immobilizing it and interrupting its cast for 4 s.",
"Sharpened Claws":"+6% crit in Bear Form, Dire Bear Form and Cat Form.",
"Predatory Strikes":"+150% of your level in melee attack power in Cat and Bear forms.",
"Lacerate":"A stacking bleed (Bear's main threat tool). Up to 5 stacks.",
"Predatory Discipline":"Ferocious Bite stops converting extra Energy into damage by itself, but still deals extra damage for your excess Energy.",
"Blood Frenzy":"Crits from Cat Form combo point builders add an extra combo point. In Bear Form crits give 5 Rage.",
"Leader of the Pack":"+3% crit for your party or raid while you are in Cat or Bear Form.",
"Natural Instinct":"+20% crit damage on melee abilities and more healing from Intellect.",
"Rend and Tear":"+15% damage from your melee abilities on bleeding targets (3% per rank).",
"Natural Reaction":"+5% dodge, and 5 Rage whenever you dodge. A Bear talent.",
"Primal Bite":"A Bear Form strike for 100% damage plus 42 with a lot of threat.",
"Shifting Power":"Instantly converts Mana into Energy in Cat Form: 55% of base mana, 8 s cooldown, not usable at full Energy. Blizzard's beta notes and the Warcraft Tavern article say 40 Energy; the game files don't show the number.",
"Nature's Focus":"Your Arcane and Nature spells keep 70% of their cast time when you take damage.",
"Heart of the Wild":"+10% Intellect, +20% Stamina in Bear Form and +10% Strength in Cat Form.",
"Naturalist":"Healing Touch and Wild Growth cast 0.5 s faster, and all your damage rises 10%.",
"Reflection":"50% of your Mana regeneration continues while casting.",
"Natural Shapeshifter":"Shapeshifting costs 30% less mana.",
"Subtlety":"30% less threat from your Nature and Arcane spells.",
"Gift of Nature":"+10% to all healing.",
"Bloom":"Rejuvenation and Regrowth heal the target when they expire.",
"Tranquil Spirit":"Healing Touch and Tranquility cost 10% less mana.",
"Improved Rejuvenation":"+15% Rejuvenation healing.",
"Swiftmend":"Instantly heals using a Rejuvenation or Regrowth on the target.",
"Nature's Swiftness":"Your next Nature spell is instant.",
"Living Spirit":"+15% Spirit.",
"Improved Tranquility":"Tranquility has less threat and a shorter cooldown.",
"Improved Regrowth":"+50% crit chance on Regrowth.",
"Wild Growth":"A healing over time for the target and its party."
};
const TREES=[
 {n:'Balance',c:'#2563eb',t:[
  [['Starlight Wrath',0,5,'Ranged spells you never cast as a cat.'],['Genesis',5,5,'+10% to all periodic damage, which includes your bleeds. The cheapest damage in this tree and one of the three talents every popular feral build takes.']],
  [['Moonglow',0,3,'Mana saving on spells you don\'t cast.'],['Moon and Stars',0,2,'Moonfire and Starfire only.'],['Nature\'s Majesty',2,2,'+4% crit with melee attacks. Nearly everyone takes it as the step to Nature\'s Reach.'],['Nature\'s Reach',2,2,'+4% hit: Warcraft Tavern\'s guide names this talent. With 9% hit needed on a raid boss, gear only has to supply 5%.']],
  [['Improved Entangling Roots',0,3,'Crowd control.'],['Nature\'s Splendor',0,1,'Spell duration.']],
  [['Insect Swarm',0,1,'Ranged damage over time.'],['Vengeance',0,5,'Spell crits only.'],['Improved Starfire',0,2,'Spells.']],
  [['Overgrowth',0,2,'Crowd control.'],['Nature\'s Grace',0,1,'Spells.'],['Eclipse',0,3,'Wrath and Starfire only.']],
  [['Dreamstate',0,5,'Out of reach.']],
  [['Moonkin Form',0,1,'Balance capstone. Out of reach.']]]},
 {n:'Feral Combat',c:'#ea580c',t:[
  [['Ferocity',5,5,'Rake and Claw cost 5 less. Taken by 97% of feral druids: the cheapest builders in your kit.'],['Furor',3,5,'Cat Form restores your Energy when you shift back. The popular build #2 takes 3 points; build #1 skips it for Feral Instinct and Thick Hide.']],
  [['Feral Swiftness',2,2,'+30% speed in Cat Form and +4% dodge: close the gap, and the path to row 3. Everyone takes it.'],['Feral Instinct',0,3,'Swipe damage (Bear). Build #1 takes it instead of Furor and Shredding Attacks.'],['Brutal Impact',0,2,'Stun duration and Bash.'],['Thick Hide',0,3,'Armor. Build #1 takes it; build #2 spends those points on Furor and Shredding Attacks.']],
  [['Shredding Attacks',3,3,'Shred costs 42 instead of 60. That is what makes Shred your builder instead of Claw. Taken by 29% of feral druids at level 60, but it is in the build the Warcraft Tavern guide and the cat-only list assume.'],['Savage Fury',2,2,'+10% damage on Claw, Rake and Shred: all your builders and your bleed.'],['Feral Charge',1,1,'Needed to reach row 4. In the game it is a Bear Form charge, so you will not use it in Cat Form.'],['Sharpened Claws',2,2,'+6% crit in Cat Form, and the step to Blood Frenzy.']],
  [['Predatory Strikes',3,3,'+150% of your level in attack power: about 90 at level 60. The step to Rend and Tear.'],['Lacerate',0,1,'Bear threat. A Cat build does not need it.'],['Predatory Discipline',1,1,'Ferocious Bite deals extra damage for your excess Energy: it is why you pool to 70. Also the step to Shifting Power.'],['Blood Frenzy',2,2,'A crit on a builder adds a second combo point: shorter trips to 5 points.']],
  [['Leader of the Pack',1,1,'+3% crit for the group. Every build takes it.'],['Natural Instinct',2,2,'+20% crit damage on your melee abilities.']],
  [['Rend and Tear',4,5,'+3% damage per rank on bleeding targets. Rake and Rip are up almost all the time, so it is nearly +12% on everything. Build #2 stops at 4 to afford Shredding Attacks.'],['Natural Reaction',0,5,'Bear dodge and Rage.']],
  [['Primal Bite',0,1,'A Bear Form strike.'],['Shifting Power',1,1,'The new talent that makes the Energy refill work again: Mana into Energy every 8 s. Needs Predatory Discipline.']]]},
 {n:'Restoration',c:'#16a34a',t:[
  [['Nature\'s Focus',0,5,'Casting while taking damage.'],['Heart of the Wild',5,5,'+10% Strength in Cat Form: more attack power, and nearly every feral build takes it.']],
  [['Naturalist',5,5,'+10% to all damage you deal. The most efficient 5 points outside the Feral tree, and it feeds your mana pool with it.'],['Reflection',0,3,'Mana regeneration while casting.'],['Natural Shapeshifter',0,3,'30% cheaper shapeshifting would also make Shifting Power cheaper: Icy Veins names it for long fights. Build #2 skips it.']],
  [['Subtlety',0,3,'Spell threat.'],['Gift of Nature',0,5,'Healing.'],['Bloom',0,1,'Healing.']],
  [['Tranquil Spirit',0,5,'Out of reach.'],['Improved Rejuvenation',0,3,'Out of reach.'],['Swiftmend',0,1,'Out of reach.']],
  [['Nature\'s Swiftness',0,1,'Out of reach.'],['Living Spirit',0,3,'Out of reach.'],['Improved Tranquility',0,2,'Out of reach.']],
  [['Improved Regrowth',0,5,'Out of reach.']],
  [['Wild Growth',0,1,'Restoration capstone. Out of reach.']]]}
];
/* leveling order: one point per level, 10–60 (my own order: the popular builds at levels 20, 30, 40 and 50 fix the first points, the rest follows the row requirements) */
const ORDER=[...Array(5).fill('Ferocity'),...Array(3).fill('Furor'),...Array(2).fill('Feral Swiftness'),'Feral Charge',
 ...Array(2).fill('Savage Fury'),...Array(2).fill('Sharpened Claws'),...Array(3).fill('Predatory Strikes'),'Predatory Discipline','Blood Frenzy','Leader of the Pack',
 'Blood Frenzy',...Array(2).fill('Natural Instinct'),...Array(3).fill('Shredding Attacks'),...Array(4).fill('Rend and Tear'),
 'Shifting Power',...Array(5).fill('Heart of the Wild'),...Array(5).fill('Naturalist'),...Array(5).fill('Genesis'),...Array(2).fill('Nature\'s Majesty'),...Array(2).fill('Nature\'s Reach')];
const LWHY={
 'Ferocity':'Rake and Claw cost 5 less: the first thing 90% of feral druids take, and the whole kit until 20 is bear tanking and ranged Wrath.',
 'Furor':'Restores your Energy when you shift into Cat Form at level 20.',
 'Feral Swiftness':'Speed in Cat Form, and the step to row 3.',
 'Feral Charge':'Needed for row 4. A Bear Form charge, so most leveling feral druids take it for pulling.',
 'Savage Fury':'+10% damage on Claw and Rake.',
 'Sharpened Claws':'+6% crit, and the step to Blood Frenzy.',
 'Predatory Strikes':'More attack power on every hit, and the step to Rend and Tear.',
 'Predatory Discipline':'Makes Ferocious Bite worth pooling for. Also the step to Shifting Power.',
 'Blood Frenzy':'Crits on builders give an extra combo point.',
 'Leader of the Pack':'+3% crit for your group in dungeons.',
 'Natural Instinct':'+20% crit damage.',
 'Shredding Attacks':'Shred from 60 energy to 42: now your main builder.',
 'Rend and Tear':'More damage on bleeding targets: Rake and Rip are always up.',
 'Shifting Power':'The energy refill. Needs 30 points in the Feral tree.',
 'Heart of the Wild':'+10% Strength in Cat Form.',
 'Naturalist':'+10% damage.',
 'Genesis':'+10% to your bleeds.',
 'Nature\'s Majesty':'+4% crit, and the step to Nature\'s Reach.',
 'Nature\'s Reach':'+4% hit: the last piece to reach the hit cap.'
};
const whyOf=x=>x[3]||'Not part of this build.';
const LAD=[
 ['#94a3b8','Health under 35%, being hit, potion ready?',`${tag('DEF')} drink it (doesn't cancel the form)`],
 ['#2563eb','Out of melee range?',`${tag('FF')} if it is missing, else ${tag('MOVE')}`],
 ['#0369a1','Mana under 25% and a Mana Potion ready?',`${tag('MP')} (off the GCD)`],
 ['#a855f7','Faerie Fire missing and the target lives 10 s+?',`${tag('FF')} (free in Cat Form)`],
 ['#9a3412','5 points, Rip 3 s+ and 70+ energy (40+ with Omen)?',`${tag('BITE')} Ferocious Bite`],
 ['#0891b2','Energy 50 or less and Shifting Power ready?',`${tag('POW')} (needs mana)`],
 ['#ea580c','Omen of Clarity free cast?',`${tag('SHRED')} behind the target, ${tag('CLAW')} in front (not at 5 points)`],
 ['#7f1d1d','5 points?',`${tag('BITE')} if the target dies in under 10 s · ${tag('RIP')} if Rip is missing · else ${tag('AA')} pool for Bite, or hold if Rip is about to fall off`],
 ['#b91c1c','Rake missing and the target lives 6 s+?',`${tag('RAKE')}`],
 ['#d97706','Otherwise build',`${tag('SHRED')} from behind · ${tag('CLAW')} from the front · ${tag('AA')} when you can't afford the right press`]
];
/* ---------- spellbook ---------- */
const PUR={rot:['Rotation','#ea580c'],form:['Forms and survival','#16a34a'],util:['Utility','#64748b'],bal:['Mana and ranged','#2563eb']};
const REQ=[
 [1,'Mark of the Wild','util','Buff yourself before every pull. Buy every rank (levels 10, 20, 30, 40, 50 and 60).'],
 [1,'Wrath','bal','Your ranged pull and your only damage spell until level 10. Ranks stop mattering once you are a cat.'],
 [4,'Moonfire','bal','Instant ranged damage for pulling and for finishing a runner. Worth a rank or two while you level.'],
 [10,'Bear Form','form','Your first form and the one Feral Charge needs. Bear is how most feral druids level to 20.'],
 [10,'Maul','form','Bear Form\'s Rage attack for leveling. Buy every rank.'],
 [12,'Regrowth','util','Your fast heal between pulls, cast out of form.'],
 [18,'Faerie Fire','rot','In the rotation from the moment you are a cat: free in Cat and Bear forms, 30 yards, armor debuff. Ranks at 30, 42 and 54.'],
 [20,'Cat Form','form','The form this whole trainer is about. Quest at 20 (Moonglade).'],
 [20,'Claw','rot','Your builder when you cannot get behind the target. Buy every rank (28, 38, 48 and 58).'],
 [20,'Shred','rot','Your main builder from behind. In Forever it is learned at 20, two levels earlier than in Classic. Ranks at 30, 38, 46 and 54.'],
 [20,'Rip','rot','Your 12 s finisher bleed. Ranks at 28, 36, 44, 52 and 60.'],
 [20,'Omen of Clarity','rot','Trained in Forever (it was a Balance talent in Classic): a chance for a free cast. At most once every 10 s.'],
 [24,'Rake','rot','Your 9 s bleed and first point. Ranks at 34, 44 and 54.'],
 [24,'Ferocious Bite','rot','Your damage finisher, and in this build the one worth pooling for. Ranks at 32, 40, 48, 56 and 60.'],
 [tlv('Feral Charge'),'Feral Charge','form','Bear Form only: charges an enemy and interrupts its cast for 4 s.',1],
 [tlv('Predatory Discipline'),'Predatory Discipline','rot','Ferocious Bite deals extra damage for your excess Energy.',1],
 [tlv('Shifting Power'),'Shifting Power','rot','Mana into Energy, instantly, every 8 s. Needs Cat Form, and does not work at full Energy.',1]
];
const OPT=[
 [4,'Rejuvenation','util','A heal over time you can cast out of form between pulls.'],
 [6,'Thorns','util','Damage to melee attackers. Icy Veins says keep it on yourself; Warcraft Tavern says only when soloing.'],
 [8,'Entangling Roots','util','Holds a mob in place while you reposition or drink.'],
 [10,'Nature\'s Grasp','util','Roots attackers, and unlike most buffs it does not drop your form (Icy Veins).'],
 [10,'Demoralizing Roar','form','Bear threat tool. Not part of the cat rotation.'],
 [10,'Teleport: Moonglade','util','Back to the druid trainer for your cat quest and later ranks.'],
 [12,'Enrage','form','Bear Rage generator.'],
 [14,'Bash','form','A Bear stun and interrupt. Brutal Impact would improve it; this build does not take it.'],
 [14,'Cure Poison','util','Poison dispel, cast out of form.'],
 [16,'Swipe','form','Bear Form\'s multi-target hit. No cat equivalent exists in Forever (Icy Veins).'],
 [20,'Prowl','util','Stealth for cats. Opens Pounce and Ravage.'],
 [20,'Rebirth','util','Battle resurrection. Very long cooldown, drops your form.'],
 [20,'Starfire','bal','A Balance spell. Not part of the cat build.'],
 [24,'Remove Curse','util','Curse dispel, drops your form.'],
 [26,'Abolish Poison','util','Better poison dispel, drops your form.'],
 [28,'Cower','form','Cat\'s threat drop. For dungeons when you pull aggro.'],
 [28,'Challenging Roar','form','Bear taunt for all nearby enemies.'],
 [30,'Travel Form','util','Fast travel out of combat.'],
 [32,'Poised','util','New in Forever: the game files list it for druids at 32. I did not check what it does for them.'],
 [32,'Ravage','rot','An opener from Prowl, behind the target. A stealth opener is not part of the trainer.'],
 [36,'Pounce','rot','A stunning opener from Prowl.'],
 [36,'Frenzied Regeneration','form','Bear self heal.'],
 [40,'Dire Bear Form','form','The stronger Bear Form.'],
 [40,'Innervate','util','Big mana refill. It drops your form (Icy Veins: a last resort for Shifting Power).'],
 [44,'Barkskin','form','Damage reduction.'],
 [50,'Gift of the Wild','util','Group Mark of the Wild.']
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
/* ---------- stats ---------- */
// Every weight below is my estimate in attack power points: the sources give an order, not numbers.
const ST=[
 {k:'hit',n:'Hit (to 9%)',u:'%',c:'#dc2626',w:{raid:22,lvl:8},what:'Chance for your attacks to land. Warcraft Tavern: 9% against a raid boss, and Nature\'s Reach gives 4% of it.',why:'A missed Shred or Rip is a whole GCD and its energy lost. Gear only has to supply 5%. Past 9% it is worth nothing (my assumption).'},
 {k:'exp',n:'Expertise',u:'%',c:'#ea580c',w:{raid:16,lvl:6},what:'New in Forever: lowers the chance your attacks are dodged or parried. Shown on gear as a flat %.',why:'Warcraft Tavern puts it right after Hit. Staying behind the boss avoids parries, not dodges.'},
 {k:'crit',n:'Crit',u:'%',c:'#e0a800',w:{raid:20,lvl:18},what:'Chance for extra damage. Here it also makes extra combo points: Blood Frenzy gives a second point when a builder crits.',why:'Every builder gains, and so do Omen of Clarity procs (they come from your attacks). My weight is higher than a plain damage crit for that reason.'},
 {k:'str',n:'Strength',u:'',c:'#64748b',w:{raid:2.2,lvl:2.2},what:'About 2 attack power per point in Cat Form (Warcraft Tavern: twice Agility\'s attack power), and Heart of the Wild adds 10%.',why:'More attack power per point than Agility, which has no crit effect that matters as much. Treat the order below as the source\'s and the per-point weights as mine.'},
 {k:'agi',n:'Agility',u:'',c:'#16a34a',w:{raid:1.6,lvl:1.6},what:'1 attack power per point, a little crit and dodge.',why:'Good, but each point is worth less attack power than Strength for a cat.'},
 {k:'ap',n:'Attack Power',u:'',c:'#0d9488',w:{raid:1,lvl:1},what:'Adds damage to every hit and bleed.',why:'The yardstick everything here is measured against.'},
 {k:'haste',n:'Haste',u:'%',c:'#0891b2',w:{raid:4,lvl:3},what:'Faster white hits. Does not speed up energy regeneration or the global cooldown.',why:'Warcraft Tavern\'s summary says it may not matter much. Only your white hits gain.'},
 {k:'sta',n:'Stamina',u:'',c:'#475569',w:{raid:.05,lvl:.35},what:'10 health per point.',why:'Only as much as you need to survive raid damage.'}
];
const ORDTXT=[['hit','Hit to 9%'],['exp','Expertise'],['crit','Crit'],['haste','Haste'],['agi','Agility'],['str','Strength'],['ap','Attack Power'],['sta','Stamina']];
const RATE={hit:10,crit:14,haste:10,exp:10};
const ICOL=['#ea580c','#ca8a04','#0d9488','#7c3aed'];
const exItems=()=>[{n:'Ring A (Strength + Hit)',s:{str:10,hit:1}},{n:'Ring B (Attack Power + Crit)',s:{ap:30,crit:1}}];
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
 else if(b&&Math.abs(a.t-b.t)<0.05*Math.max(a.t,b.t)){$('cmpVerdict').textContent=`Too close to call: ${a.n} and ${b.n}`;$('cmpWhy').innerHTML=`<p>They're within 5% of each other (${a.t.toFixed(1)} vs ${b.t.toFixed(1)} attack power equivalent). Pick the one with more Hit if you're under 9%, more Expertise next, or more Stamina if you're dying.</p>`;}
 else{const diff=b?a.t-b.t:a.t;
  const edges=ST.map(x=>{const da=a.c.find(c=>c.k===x.k).v,db=b?b.c.find(c=>c.k===x.k).v:0;return{x,d:da-db}}).filter(e=>Math.abs(e.d)>=0.05).sort((p,q)=>q.d-p.d);
  const pro=edges.filter(e=>e.d>0).slice(0,3),con=edges.filter(e=>e.d<0).slice(-3).reverse();
  const capped=E.CMP.items.some(it=>(+it.s.hit||0)>0)&&E.CMP.hit>=E.CMP.cap;
  $('cmpVerdict').textContent=`${a.n} wins${b?` by ${diff.toFixed(1)} (${b.t>0?Math.round(diff/b.t*100)+'% more':'much more'} value)`:''}`;
  $('cmpWhy').innerHTML=(pro.length?`<p><b>Where it pulls ahead:</b> ${pro.map(e=>`${e.x.n} (+${e.d.toFixed(1)})`).join(', ')}.</p>`:'')+(con.length&&b?`<p><b>What ${b.n} does better:</b> ${con.map(e=>`${e.x.n} (+${(-e.d).toFixed(1)})`).join(', ')}.</p>`:'')+
   (capped?'<p class="lbl">You\'re already at the hit you need for abilities, so hit on these items counts for nothing.</p>':'')+
   `<p class="lbl">Numbers are attack power equivalents using the ${E.CMP.preset==='raid'?'raid boss':'leveling'} weights. Shared stats cancel out, so only the differences decide.</p>`;}
 store.set(NS+'cmp',E.CMP);
}
/* ---------- consumables ---------- */
const TIER={core:['Every raid','#0f7a4a'],prog:['Hard bosses','#7c3aed'],sit:['Situational','#64748b'],lvl:['Leveling','#0891b2']};
// Icy Veins names Dark Runes and Major Mana Potions for Shifting Power's mana. The rest is the same melee list as the Rogue page
// (RankedBoost's general raid consumables), worked out in attack power with this page's own cat weights.
const CONS=[
 ['Mana (for Shifting Power)',[
  ['Major Mana Potion','Restores mana. Off the global cooldown.','core','Icy Veins names it for Shifting Power: without a plan the mana runs out. The trainer asks for one under 25% mana.',null],
  ['Dark Rune','Restores mana and costs health.','core','The other consumable Icy Veins names. Cheap, and a separate cooldown from the potion.',null],
  ['Seal of Wisdom (from a paladin)','Mana on the paladin\'s Judgement.','sit','Named by Icy Veins as a group source of mana.',null],
  ['Innervate','Big mana refill.','sit','Drops your form, so Icy Veins calls it a last resort for Shifting Power.',null]]],
 ['Elixirs and stones',[
  ['Elixir of the Mongoose','+25 Agility and +2% crit.','core','The best damage elixir for agility users (RankedBoost, ConquestCapped).',73],
  ['Juju Power','+30 Strength.','core','Strength is worth about 2 attack power per point to a cat, so this is the strongest of the buffs on this list (my estimate).',66],
  ['R.O.I.D.S.','+25 Strength.','prog','Worth it on progression bosses.',55],
  ['Ground Scorpok Assay','+25 Agility.','prog','Check in game that it stacks with Mongoose.',40],
  ['Winterfall Firewater','+35 attack power.','sit','Weaker than Juju Power for a cat; only if you have no Juju.',35],
  ['Elemental Sharpening Stone','+2% crit for 30 min.','sit','Check in game that druids can use a weapon stone in Cat Form.',40]]],
 ['Food',[
  ['Smoked Desert Dumplings','Strength well fed buff.','core','The Strength food on the Rogue page. Fits a cat better than agility food.',null],
  ['Grilled Squid','Agility well fed buff.','sit','The alternative.',null]]],
 ['Potions and emergencies',[
  ['Major Healing Potion','Restores health.','core','Usable in Cat Form without cancelling it (Blizzard). The trainer asks for one under 35% health while you are being hit.',null],
  ['Free Action Potion','Immune to stuns and roots for a short time.','sit','For bosses that root or stun melee.',null],
  ['Nature\'s Grasp','Roots attackers.','sit','Does not drop your form (Icy Veins).',null]]]
];
function renderCons(){
 $('cnList').innerHTML=CONS.map(([cat,items])=>{const it=items.filter(x=>E.CNT==='all'||x[2]===E.CNT);if(!it.length)return'';
  return`<div class="cncat"><h3>${cat}</h3><div class="cngrid">${it.map(([n,e,t,why,ap])=>`<div class="cn" style="--tc:${TIER[t][1]}"><h4>${n}<span class="ptag" style="--pc:${TIER[t][1]}">${TIER[t][0]}</span></h4><p class="eff">${e}</p><p class="nt">${why}</p>${ap?`<p class="nt"><span class="sp">≈ ${ap} AP equivalent</span></p>`:''}</div>`).join('')}</div></div>`}).join('');
 document.querySelectorAll('#cnTier button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===E.CNT));
}
/* ---------- sources ---------- */
const SRC=[
 ['Rotation and talents',[
  ['Icy Veins: Feral Druid rotation (Forever)','https://www.icy-veins.com/wow-forever/feral-druid-melee-dps-and-tank-pve-rotation-cooldowns-abilities','The priority list: Bite at 70 energy (or 40 with Omen), Shifting Power at 50 energy or less, Rip at 5 points. The cat-only variant builds with Shred. Guide added 4 November 2026'],
  ['Warcraft Tavern: Feral Druid guide','https://www.warcrafttavern.com/forever/guides/feral-druid/','A second priority list (Thorns, Faerie Fire, Rip, Bite at 70, Rake, Shifting Power under 50, Shred or Claw), the 9/37/5 hybrid build and the stat order'],
  ['Warcraft Tavern: Powershifting is back (sort of)','https://www.warcrafttavern.com/forever/news/powershifting-is-back-sort-of-hunter-druid-deep-dive-for-wow-forever/','Why Furor no longer allows power shifting and what Shifting Power is. Dated 30 September 2026, with beta warnings'],
  ['Blizzard: Forever class deep dives, Hunter and Druid','https://worldofwarcraft.blizzard.com/en-us/news/24301515/world-of-warcraft-forever-class-deep-dives-hunter-and-druid','The beta-era Feral talent changes, quoted on thott.bot. 30 September 2026']]],
 ['Game files and popular builds',[
  ['thott.bot: WoW Forever game data','https://thott.bot/','Every talent, ability, level and cooldown on the Abilities and Talent build tabs, from game build 1.60.1.71139 with hotfixes as of 2 December 2026'],
  ['thott.bot: what level 60 druids run','https://thott.bot/','The 9/32/10 build and its alternatives, counted from Blizzard\'s character data over the 30 days before 2 December 2026. It is what players run, not a ranking by performance']]],
 ['Beta-era (may have changed)',[
  ['Blizzard hotfix notes, 1, 8 and 16 October and 3 November 2026','https://worldofwarcraft.blizzard.com/en-us/news','Faerie Fire no longer resets your swing timer and cannot trigger Omen of Clarity in Cat Form; Shifting Power cannot be used at full Energy; Predatory Discipline and Shifting Power moved to rows 4 and 7. Quoted on thott.bot']]]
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
  const idx=L.findIndex(([,a,b])=>t>=a&&t<b);
  blocks.forEach((b,i)=>b.classList.toggle('now',i===idx));rows.forEach((r,i)=>r.classList.toggle('now',i===idx));
  if(idx>=0){const[k,a,b]=L[idx];$('castbar').classList.remove('inst');$('cbI').style.width=(Math.min(1,(t-a)/Math.min(1,b-a))*100)+'%';
   $('cbT').textContent=k==='AA'?`Pooling energy… ${Math.max(0,b-t).toFixed(1)}`:`${SP[k].n} · global cooldown`}
  else{$('cbI').style.width='0';$('cbT').textContent=t>=WL?'Rip and Rake are back up: the loop starts again':'—'}
  if(t<WL)E.wRaf=requestAnimationFrame(f);else{E.wRaf=0;$('winPlay').textContent='▶ Play again';setTimeout(()=>{ph.remove();blocks.forEach(b=>b.classList.remove('now'))},1200)}};
 E.wRaf=requestAnimationFrame(f)};
};

// runs after shared step 103
HOOKS[103] = () => {
$('statCards').innerHTML=ST.map(x=>`<div class="stc" style="--sc:${x.c}"><h3>${x.n}<small>≈ ${x.w.raid}${x.u?' per 1'+x.u:x.k==='wdps'?' per 1 DPS':''} AP</small></h3><p>${x.what}</p><p class="why">${x.why}</p></div>`).join('');
};

// runs after shared step 104
HOOKS[104] = () => {
if(!E.CMP||!Array.isArray(E.CMP.items))E.CMP={preset:'raid',hit:4,cap:9,unit:'pct',w:Object.fromEntries(ST.map(x=>[x.k,x.w.raid])),rate:{...RATE},items:exItems()};
};

// runs after shared step 113
HOOKS[113] = () => {
$('cmpPreset').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;E.CMP.preset=b.dataset.p;E.CMP.w=Object.fromEntries(ST.map(x=>[x.k,x.w[E.CMP.preset]]));E.CMP.cap=E.CMP.preset==='raid'?9:5;renderCmp(1)});
};


// runs after shared step 115
HOOKS[115] = () => {
{const s=$('thSvg');const draw=()=>{const r=s.getBoundingClientRect(),W=Math.round(r.width),H=Math.round(r.height);if(!W||!H)return;s.setAttribute('viewBox',`0 0 ${W} ${H}`);const m={l:W<520?34:52,r:14,t:34,b:30},iw=W-m.l-m.r,ih=H-m.t-m.b;
 const x=t=>m.l+t/WL*iw,y=v=>m.t+ih-v/100*ih;
 const line=(P,c,w,dash)=>`<path d="${P.map(([t,v],i)=>(i?'L':'M')+x(t).toFixed(1)+','+y(v).toFixed(1)).join('')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"${dash?` stroke-dasharray="${dash}"`:''}/>`;
 const P1=energyPath(WIN.std,WE0.std),P2=energyPath(WIN.burst,WE0.burst);
 s.innerHTML=[0,25,50,75,100].map(n=>`<line x1="${m.l}" x2="${W-m.r}" y1="${y(n)}" y2="${y(n)}" stroke="currentColor" opacity="${n===50?.35:.12}"${n===50?' stroke-dasharray="4 4"':''}/><text x="${m.l-8}" y="${y(n)+4}" text-anchor="end" font-size="12" fill="currentColor" opacity=".7">${n}</text>`).join('')+
 [0,2,4,6,8,10,12,14].map(t=>`<text x="${x(t)}" y="${H-12}" text-anchor="middle" font-size="12" fill="currentColor" opacity=".7">${t}s</text>`).join('')+
 line(P2,'#0891b2',2.5,'6 4')+line(P1,'#ea580c',3)+
 `<text x="0" y="14" font-size="13" font-weight="700" fill="currentColor">${W<520?'Energy through the two windows':'Energy through the two windows on the Cat Window tab'}</text>`+
 `<text x="${m.l+6}" y="${y(50)-6}" font-size="12" font-weight="700" fill="currentColor" opacity=".7">${W<520?'50: Shifting Power':'50: Shifting Power at or below this'}</text>`+
 `<g font-size="12" font-weight="700"><text x="${W-m.r}" y="${m.t-8}" text-anchor="end" fill="#ea580c">— From the pull</text><text x="${W-m.r-(W<520?84:96)}" y="${m.t-8}" text-anchor="end" fill="#0891b2">- - Mid-fight with Bite</text></g>`;
 s.style.color=getComputedStyle(document.body).color};new ResizeObserver(draw).observe(s);draw();}
};

// runs after shared step 116
HOOKS[116] = () => {
$('cnSum').innerHTML=`<h3>The every-raid stack adds up to</h3><div><b>≈139</b>attack power equivalent (Mongoose, Juju Power)</div><div><b>+2%</b>crit (Mongoose)</div><div><b>2</b>mana sources Icy Veins names for Shifting Power (Major Mana Potion, Dark Rune)</div>`;
};

// runs after shared step 119
HOOKS[119] = () => {
/* ---------- rotation tab ---------- */
{const L=(id,rows)=>$(id).innerHTML=rows.map(([k,t,n])=>`<li>${k.split(' ').map(tag).join(' ')}<b>${t}</b>${n?`<small>${n}</small>`:''}</li>`).join('');
 L('rotPre',[['DEF','Healing Potion','Under 35% health, being hit, potion ready. It does not cancel your form.'],['FF MOVE','Out of range','Faerie Fire first if it is missing, then get back to the target.'],['MP','Mana Potion','Under 25% mana. Off the GCD.']]);
 L('rotAoe',[['FF','Faerie Fire','Missing and the target lives 10 s or more, or before the pull. Free in Cat Form.'],['BITE','Ferocious Bite','5 points, Rip with 3 s+ left and 70+ energy (40+ with Omen).'],['POW','Shifting Power','Energy 50 or less and you have the mana.']]);
 L('rotOpen',[['SHRED CLAW','Omen of Clarity','A free cast goes on Shred (or Claw from the front), unless you are at 5 points.'],['BITE','Bite on a dying target','5 points and the target lives under 10 s.'],['RIP','Rip','5 points and it is missing, target lives 10 s+.'],['RAKE','Rake','Missing and the target lives 6 s+.']]);
 L('rotWin',[['AA','Pool or hold','At 5 points: pool for Bite if Rip is healthy, hold if Rip is under 3 s.'],['SHRED','Shred','Your builder, from behind the target.'],['CLAW','Claw','When you cannot get behind.'],['AA','Pool energy','When the right press costs more than you have, wait.']]);
}
};


const ICONS = iconData.icons;
return { ICONS, HOOKS, tag, tlv, NS, SP, COST, FIN, MELEE, RULE, ruleTx, decide, NUDGE, nudge, hintsFor, VARS, BOOL, MX, MY, DEF_ST, get ax() { return ax; }, set ax(v) { ax = v; }, CDMAX, EV_RATE, newFight, rateOf, sec, view, SC_B, SC_D, SC_W, DMG, simStep, advance, simNext, genState, CAT, catOf, descState, drop, AGL, slot, BAR1, BAR2, GLY, DEB, debHTML, CDK, cdTimes, blockOf, paintBars, gcdSweep, floatText, ERR, fxAnswer, spellFx, renderPlates, SIT, renderHUD, renderHistory, showMini, tutorSteps, MAPN, showMiss, nextState, answer, showResults, renderMap, renderHints, WL, WIN, energyPath, renderWin, EFF, TREES, ORDER, LWHY, whyOf, LAD, PUR, REQ, OPT, get SBL() { return SBL; }, set SBL(v) { SBL = v; }, renderSB, ST, ORDTXT, RATE, ICOL, exItems, contrib, renderCmp, TIER, CONS, renderCons, SRC };
}
