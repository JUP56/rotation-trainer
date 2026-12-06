import iconData from './icons.json';
import { floatText, burst, bolt, drop } from '../../render/domFx';
import { $, rnd, ch, pick, R, rr, RM } from '../../core/util';
import type { Fight, FightState, EnergyPath, SpecModule } from '../../engine/types';
/**
 * WoW Forever Marksmanship Hunter (5/41/5: Sniper Shot, Improved Arcane Shot, Lone Wolf, no pet): what the
 * shared engine needs to know about this spec (spells, priority rules, combat model, HUD pieces and tab content).
 * The rotation is WoWSims Forever's `turret` list (stand still, Sniper Shot on, Aimed Shot on, Multi-Shot off for
 * one target), checked in docs/forever-marksmanship-research/README.md. Cast times, cooldowns and mana costs are
 * the game files' (thott.bot, build 1.60.1, hotfixes to 2026-12-05). NOT sourced, so model assumptions the page
 * says so: the size of the mana bar and regeneration, the potion, the damage numbers, and how often enemies make
 * you move or hit you.
 * E is the engine API (see src/engine/trainer.ts).
 */
export function defineMarksmanship(V: string, E: any): SpecModule {
const { aura } = E;
const tag=k=>`<span class="tag" style="background:${SP[k].c};color:${SP[k].t}">${k}</span>`;
const tlv=n=>ORDER.indexOf(n)+10;
const NS='hm.';
const SP={
 HM:{n:'Hunter\'s Mark',k:'1',c:'#b91c1c',t:'#fff'}, SS:{n:'Serpent Sting',k:'2',c:'#4d7c0f',t:'#fff'},
 ARC:{n:'Arcane Shot',k:'3',c:'#7c3aed',t:'#fff'}, AIM:{n:'Aimed Shot',k:'4',c:'#1d4ed8',t:'#fff'},
 SNP:{n:'Sniper Shot',k:'5',c:'#0e7490',t:'#fff'}, MUL:{n:'Multi-Shot',k:'6',c:'#0369a1',t:'#fff'},
 VOL:{n:'Volley',k:'7',c:'#6d28d9',t:'#fff'}, RF:{n:'Rapid Fire',k:'Q',c:'#ca8a04',t:'#1b1428'},
 MP:{n:'Mana Potion',k:'R',c:'#2563eb',t:'#fff'}, AA:{n:'Auto Shot (wait)',k:'T',c:'#64748b',t:'#fff'},
 DEF:{n:'Survive: Feign Death',k:'Y',c:'#94a3b8',t:'#1b1428'}, MOVE:{n:'Just move',k:'U',c:'#475569',t:'#fff'}
};
// Model costs in % of the mana bar: the game files' mana (Aimed Shot 310, Sniper Shot 365, Serpent Sting 250, Volley 490,
// Rapid Fire 100, Feign Death 80, Hunter's Mark 60) or % of base mana (Arcane Shot 11, Multi-Shot 13.9), all cut by 15%
// for Efficiency, divided by an ASSUMED 3,000-point bar (base mana is about 1,700 at level 60; gear Intellect adds the
// rest). The bar size is my guess, so only the order of magnitude is meant.
const COST={HM:2,SS:7,ARC:5,AIM:9,SNP:10,MUL:7,VOL:14,RF:3,MP:0,AA:0,DEF:3,MOVE:0};
const REGEN=1.8; // ASSUMED mana back per second, in % of the bar (Rapid Recuperation lets half of it run while casting)
const RANGED=['AIM','ARC','MUL','SS','VOL','SNP'];
const MOVEBLOCK=['AIM','SNP','VOL'];
const RULE={
 def:'Health under 35% while you\'re being hit and Feign Death is ready: Feign Death. It drops you out of combat. It has no global cooldown and a 30 s cooldown.',
 moveMul:'You have to move through a pack and Multi-Shot is ready: it\'s an instant, so keep firing it on the run. Auto Shot needs you standing still for 0.5 s before it fires (Blizzard).',
 moveSS:'You have to move and Serpent Sting has fallen off: it\'s an instant, so put it back on while you walk.',
 moveArc:'You have to move and Arcane Shot is ready: it\'s an instant (Aimed Shot has a 2 s cast and Sniper Shot a 4 s one, so neither works on the move). Then stop as soon as you can: standing still for Auto Shots is the goal.',
 move:'You have to move and no instant is ready or affordable: Aimed Shot and Sniper Shot are casts and Auto Shot needs you still for 0.5 s before it fires, so just finish the move and get back to standing still.',
 mp:'Mana under 20% and a Mana Potion is ready: drink it now (off the global cooldown). The guides name no hunter mana potion; the sim\'s list drinks a Major Mana Potion.',
 hm:'Hunter\'s Mark isn\'t on the target: put it up first. It\'s the first line of the sim\'s list, lasts 2 minutes, and a higher rank can no longer stack on top of a lower one (Blizzard, Nov 3).',
 snpOpen:'Mark is on and the pull hasn\'t started: start Sniper Shot now, one cast (4 s) before the pull, so it lands as the fight starts. The sim\'s list does exactly this.',
 hmRe:'Hunter\'s Mark isn\'t on this target and the fight has a while to go: put it up (the sim\'s list checks it before everything else).',
 rf:'Rapid Fire is ready and the target will live 15 s or more: use it so all 15 s of +40% ranged and melee attack speed land. Rapid Killing (2/2) cuts its cooldown by 2 minutes, to about 3. The sim uses it after the first 5 s of the fight; treat any on-use trinket as macroed into it.',
 vol:'Five or more enemies: Volley, a 6 s channel on the group. It is the first line of the sim\'s list for five or more targets.',
 mul:'Two or more enemies and Multi-Shot is ready: it hits 3 targets, and it shares its 6 s cooldown with Aimed Shot, so on a pack it replaces Aimed Shot. The sim\'s list presses it first from two targets.',
 ss:'Serpent Sting has fallen off: put it back (the sim re-applies it the moment it expires). Improved Stings adds 20% damage, and if the target dies while stung you get Rapid Killing.',
 arc:'Arcane Shot is ready: it is an instant with a 4.5 s cooldown (6 s, less 1.5 s from Improved Arcane Shot). It is the second-best shot in the list and the sim presses it before Aimed Shot every time both are ready.',
 aim:'Aimed Shot is ready and Arcane Shot isn\'t: cast it (2 s cast, 6 s cooldown shared with Multi-Shot). Auto Shot keeps firing while it casts (Blizzard\'s developer note), so it costs you nothing.',
 snp:'Nothing else is ready: cast Sniper Shot (4 s cast, 15 s cooldown). It has the least damage per second of casting, so the sim\'s list only starts it when no other shot is ready. Auto Shot keeps firing while it casts.',
 aa:'Nothing is ready or worth the mana: let Auto Shot work. Standing still and keeping Auto Shots going is the goal.'
};
const ruleTx=r=>{if(!r.startsWith('low:'))return RULE[r];const k=r.slice(4);
 return `The right press is ${SP[k].n}, but you don't have the mana for it (about ${COST[k]}% of your bar in this model). Auto Shot costs nothing and keeps working; Rapid Recuperation lets half your Spirit regeneration run while you cast, so mana comes back as you wait.`};
function decide(o){
 const s={...o};
 const need=(a,r)=>s.mana>=COST[a]?[a,r]:['AA','low:'+a];
 if(s.hp<35&&s.hit&&s.fd&&s.mana>=COST.DEF) return['DEF','def'];
 if(s.moving){
  if(s.targets>=2&&s.am) return need('MUL','moveMul');
  if(s.ss<=0&&s.ttd>=8&&s.mana>=COST.SS) return['SS','moveSS'];
  if(s.ar&&s.mana>=COST.ARC) return['ARC','moveArc'];
  return['MOVE','move'];
 }
 if(s.mp&&s.mana<20) return['MP','mp'];
 if(s.st){
  if(!s.hm) return need('HM','hm');
  if(s.sn) return need('SNP','snpOpen');
  return['AA','aa'];
 }
 if(!s.hm&&s.ttd>=15) return need('HM','hmRe');
 if(s.rf&&s.ttd>=15&&s.mana>=COST.RF) return['RF','rf'];
 if(s.targets>=5) return need('VOL','vol');
 if(s.targets>=2&&s.am) return need('MUL','mul');
 if(s.ss<=0&&s.ttd>=8) return need('SS','ss');
 if(s.ar) return need('ARC','arc');
 if(s.am) return need('AIM','aim');
 if(s.sn&&s.ttd>=5) return need('SNP','snp');
 return['AA','aa'];
}
const NUDGE={
 def:'Your health is under 35% and you\'re being hit. Damage can wait.',
 moveMul:'You have to move through a pack. Which of your shots is an instant that hits three targets?',
 moveSS:'You have to move, and your damage-over-time has run out. Is it an instant?',
 moveArc:'You have to move. Which of your shots needs no cast and is ready?',
 move:'You have to move and none of your instants is ready. What does standing still buy you that moving doesn\'t?',
 mp:'Your mana is nearly gone and a consumable that restores it is ready.',
 hm:'The pull hasn\'t started. Check the target\'s debuff row: what\'s missing?',
 snpOpen:'The mark is on and the pull hasn\'t started. Which cast is long enough that you start it before the pull?',
 hmRe:'Check the target\'s debuff row: the mark is gone and the fight has a while to go.',
 rf:'Your 3 minute attack-speed cooldown is ready and the target will live long enough to use all of it.',
 vol:'A big group, five or more. Which channel hits the whole group?',
 mul:'More than one enemy, and the shot that hits three targets is ready.',
 ss:'Check the target\'s debuff row: your damage-over-time has run out.',
 arc:'Your instant shot with the short cooldown is ready. Is anything above it on the list?',
 aim:'Arcane Shot is on cooldown and your two-second cast is ready.',
 snp:'Both shots are on cooldown. What is the longest cast you have, and why does it come last?',
 aa:'Nothing is ready and nothing is worth the mana. What keeps firing on its own?'
};
const nudge=r=>r.startsWith('low:')?`The right ability costs mana (about ${COST[r.slice(4)]}% in this model) and you have less than that. Look at your mana bar.`:NUDGE[r];

const VARS={
 ss:{l:'Serpent Sting (s left)',v:[0,3,6,9,12,15]},
 mana:{l:'Mana %',v:[100,90,80,70,60,50,40,30,20,10,0]},
 targets:{l:'Enemies',v:[1,2,3,4,5,6]},
 ttd:{l:'Target lives (s)',v:[3,5,8,10,15,30,40,60,90]},
 hp:{l:'Health %',v:[100,80,60,40,30,20,10]}
};
const BOOL={hm:'Hunter\'s Mark on target',am:'Aimed Shot / Multi-Shot ready',ar:'Arcane Shot ready',sn:'Sniper Shot ready',rf:'Rapid Fire ready',fd:'Feign Death ready',mp:'Mana Potion ready',st:'Before the pull',moving:'Have to move',hit:'Taking damage'};
/* ---------- map ---------- */
const MX='ss',MY='mana',MAPN='ability map';
/* ---------- state ---------- */
const DEF_ST={mana:70,ss:0,ttd:90,hp:90,targets:1,st:false,hm:true,am:true,ar:false,sn:true,rf:false,fd:true,mp:true,moving:false,hit:false}; /* ---------- combat simulator: each state follows from the last ---------- */
// Cooldown lengths are the game files' numbers (see the note at the top of this file), except the potion.
// Arcane Shot: 6 s less 1.5 s from Improved Arcane Shot (5/5). Rapid Fire: 5 minutes less 2 from Rapid Killing.
const CDMAX={AIM:6,MUL:6,ARC:4.5,SNP:15,RF:180,MP:120,DEF:30};
const EV_RATE={raid:{mv:.05,hit:.05},dungeon:{mv:.05,hit:.08},world:{mv:.06,hit:.09}};
const AUTO_P=2.9; // model: one Auto Shot about every 2.9 s (bow speed with quiver and haste)
function newFight(focus){
 if(!EV_RATE[focus])focus='raid';
 const f: Fight={focus,t:0,n:0,adv:0,over:0,log:'You\'re at full mana before the pull. The target isn\'t marked yet.'};
 const x: FightState={hp:Math.round(rr(65,100)),m:100,ss:0,hm:false,st:true,moving:false,hit:false,rfT:0,asT:rr(.3,AUTO_P),
  cd:{AM:R()<.5?0:rr(1,5),AR:R()<.5?0:rr(1,4),SN:R()<.6?0:rr(2,14),RF:R()<.6?0:rr(30,170),FD:R()<.15?rr(4,28):0,MP:R()<.25?rr(30,110):0}};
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
 return{mana:Math.floor(x.m),ss:sec(x.ss),
 ttd:T?Math.max(1,Math.round(T.hp/rateOf(f,T))):0,hp:Math.round(x.hp),targets:x.targets,st:x.st,hm:x.hm,
 am:x.cd.AM<=0,ar:x.cd.AR<=0,sn:x.cd.SN<=0,rf:x.cd.RF<=0,fd:x.cd.FD<=0,mp:x.cd.MP<=0,moving:x.moving,hit:x.hit,rfT:sec(x.rfT),
 cdT:{AIM:Math.max(0,x.cd.AM),MUL:Math.max(0,x.cd.AM),ARC:Math.max(0,x.cd.AR),SNP:Math.max(0,x.cd.SN),RF:Math.max(0,x.cd.RF),DEF:Math.max(0,x.cd.FD),MP:Math.max(0,x.cd.MP)},
 fid:f.id,mobs:x.mobs.map(m=>({...m,hp:Math.max(3,Math.round(m.hp))}))}}
const SC_B=.27,SC_D=1.1,SC_W=2.2;
const DMG=['SS','AIM','ARC','MUL','SNP','VOL'];
const CDKEY={AIM:'AM',MUL:'AM',ARC:'AR',SNP:'SN',RF:'RF',DEF:'FD',MP:'MP'};
function simStep(f,a,rule){
 const x=f.x,ev=E.ev(EV_RATE[f.focus]||EV_RATE.raid),notes=[],fo=f.focus;
 const T=x.mobs[0];
 // Aimed Shot is a 2 s cast, Sniper Shot a 4 s cast, a wait is one Auto Shot (about 2 s); Rapid Fire and the potion are off the GCD.
 // Auto Shot keeps firing while either cast runs (Blizzard's developer note).
 const dt={RF:0,MP:0,AIM:2,SNP:4,MOVE:2,AA:2}[a]??1;
 x.m-=COST[a]||0;
 if(CDKEY[a])x.cd[CDKEY[a]]=CDMAX[a];
 const tn=Math.min(3,x.targets);
 const direct={AIM:1.7,ARC:.9,SNP:2.0,SS:.2,MUL:.9+.45*(tn-1)}[a]||0;
 if(a==='HM')x.hm=true;
 if(a==='SS')x.ss=15;
 if(a==='VOL')x.volT=6;
 if(a==='RF')x.rfT=15;
 if(a==='MP')x.m+=30;
 if(a==='DEF'){x.hit=false;x.hp=Math.min(100,x.hp+20);notes.push('you\'re out of combat')}
 if(a==='MOVE')x.moving=false;
 if(DMG.includes(a)&&x.st)x.st=false;
 x.m=Math.max(0,Math.min(100,x.m));
 // time passes: Auto Shots and damage over time
 let dot=0,auto=0;
 const up=t=>Math.max(0,Math.min(dt,t));
 if(dt>0&&T&&!x.st){
  const tt=1+.5*(Math.min(4,x.targets)-1);
  auto=x.moving?0:.9*dt*(x.rfT>0?1.4:1);
  dot=.12*up(x.ss)+.28*up(x.volT||0)*tt;
  x.volT=Math.max(0,(x.volT||0)-dt);
 }
 if(dt>0){
  const before=x.m;x.m+=REGEN*dt;if(x.m>100){if(before>=96)notes.push('mana full: some regeneration was wasted');x.m=100}
  if(x.ss>0&&x.ss-dt<=0&&!x.st)notes.push('Serpent Sting ran out');
  x.ss=Math.max(0,x.ss-dt);x.rfT=Math.max(0,x.rfT-dt);
  for(const k in x.cd)x.cd[k]-=dt}
 const mine=direct+auto+dot;
 const sc=m=>m.boss?SC_B:fo==='world'?SC_W:SC_D;
 if(T)T.hp-=mine*sc(T)/(T.k||1);
 if(dt>0){
  if(fo==='raid')x.mobs.forEach(m=>m.hp-=m.boss?rr(.45,.75)*dt:rr(5,8)*dt);
  if(fo==='dungeon')x.mobs.forEach(m=>m.hp-=rr(3,4.5)*dt/(m.k||1));
 }
 // the fight moves on
 if(dt>0&&!x.st){
  if(x.moving&&a!=='MOVE'){if(R()<.5)x.moving=false}else if(!x.moving&&R()<ev.mv*dt){x.moving=true;notes.push('you have to move')}
  const hitP=ev.hit*dt*(fo==='world'?1+.25*(x.mobs.length-1):1)*1.5;
  if(x.hit){if(R()<.4)x.hit=false}else if(a!=='DEF'&&R()<hitP){x.hit=true;notes.push('you\'re taking damage')}
  x.hp=Math.max(6,Math.min(100,x.hp+(x.hit?-rr(4,11):rr(1.5,4))*dt));
 }
 const dead=x.mobs.filter(m=>m.hp<=0);
 if(dead.length){const tgtDied=T&&T.hp<=0;x.mobs=x.mobs.filter(m=>m.hp>0);f.kills+=dead.length;
  notes.push(dead.some(m=>m.boss)?'the Boss is dead':dead.length>1?`${dead.length} enemies died`:`${dead[0].n==='Pack mob'?'a pack mob':dead[0].n==='Elite'?'the elite':dead[0].n==='Add'?'an add':'an enemy'} died`);
  if(tgtDied){x.hm=false;x.ss=0;x.volT=0}}
 // reinforcements
 if(fo==='raid'){const b=x.mobs.find(m=>m.boss);if(b&&x.mobs.length===1&&b.hp>15&&b.hp<85&&dt>0&&R()<.05){const k=R()<.7?1:2;for(let i=0;i<k;i++)x.mobs.push({id:++f.mid,n:'Add',hp:100});notes.push(k>1?`${k} adds join the fight`:'an add joins the fight')}}
 if(fo==='dungeon'&&!x.mobs.length&&f.packs>0){f.packs--;f.packN++;x.mobs=[{id:++f.mid,n:'Elite',hp:rr(95,100),k:2.2},...Array.from({length:Math.floor(rr(1,4))},()=>({id:++f.mid,n:'Pack mob',hp:rr(90,100)}))];
  x.moving=x.hit=false;x.hm=false;x.ss=0;x.m=Math.min(100,x.m+10);for(const k in x.cd)x.cd[k]-=12;notes.push('the tank pulls the next pack')}
 if(fo==='world'&&f.pool>0&&x.mobs.length<5&&(!x.mobs.length||(dt>0&&R()<.08))){const k=Math.min(f.pool,5-x.mobs.length,x.mobs.length?1:Math.floor(rr(1,3)));for(let i=0;i<k;i++)x.mobs.push({id:++f.mid,n:'Enemy',hp:rr(90,100)});f.pool-=k;notes.push(k>1?`${k} more enemies join`:'another enemy joins')}
 x.targets=x.mobs.length;
 if(!x.mobs.length||f.n>=160){f.over=1;notes.push('all enemies are dead')}
 f.t+=dt;f.n++;
 const txt=a==='AA'?`Fired away (${dt} s)`:`${SP[a].n}${dt>0?` (${dt} s)`:' (off the GCD)'}`;
 f.log=`Last: ${txt}${notes.length?' · '+notes.join(' · '):''}`;
}
function genState(){
 const s={...DEF_ST};
 s.mana=pick([0,10,15,20,30,40,50,60,70,80,90,100]);
 s.hm=ch(.75);s.ss=ch(.4)?0:pick([3,6,9,12,15]);
 s.ttd=pick([4,6,8,10,15,30,45,60,90,90]);s.hp=ch(.15)?pick([15,25,30,45]):pick([50,70,85,100]);
 s.targets=ch(.6)?1:rnd(2,6);s.st=ch(.08);
 s.am=ch(.5);s.ar=ch(.5);s.sn=ch(.4);s.rf=ch(.2);s.fd=ch(.6);s.mp=ch(.3);
 s.moving=ch(.07);s.hit=ch(.25);
 return s;
}
/* ---------- practice ---------- */
const CAT: Record<string, {n:string;r:string[];f:string;tip:string}>={
 safe:{n:'Survival and moving',r:['def','move','moveMul','moveSS','moveArc'],f:'world',tip:'Check the Situation row first. Under 35% while being hit with Feign Death ready: Feign Death. Have to move: only instants work (Multi-Shot on a pack, Serpent Sting, Arcane Shot), otherwise just move.'},
 open:{n:'Openers',r:['hm','snpOpen','hmRe'],f:'raid',tip:'Before the pull: Hunter\'s Mark, then start Sniper Shot one cast before the pull so it lands as the fight starts.'},
 upkeep:{n:'Serpent Sting',r:['ss'],f:'raid',tip:'Put Serpent Sting back the moment it expires: it lasts 15 s and the sim does not refresh it early.'},
 shots:{n:'Arcane, Aimed and Sniper Shot',r:['arc','aim','snp','mul','vol'],f:'dungeon',tip:'Arcane Shot first (4.5 s cooldown), then Aimed Shot (6 s), then Sniper Shot when nothing else is ready. On two or more enemies Multi-Shot comes first, and Volley from five.'},
 cds:{n:'Rapid Fire',r:['rf'],f:'raid',tip:'Rapid Fire on a target that lives 15 s or more. It is off the global cooldown.'},
 mana:{n:'Mana',r:['mp','aa'],f:'raid',tip:'Under 20% mana: potion if it\'s ready. If the right button costs more than you have, let Auto Shot work instead of pressing something weaker.'}
};
const catOf=r=>r.startsWith('low:')?'mana':Object.keys(CAT).find(k=>CAT[k].r.includes(r));
function descState(s){const a=[];
 a.push(`${s.targets} ${s.targets===1?'enemy':'enemies'} (target lives ~${s.ttd} s)`);a.push(`mana ${s.mana}%`);
 if(s.st)a.push('before the pull');
 a.push(s.hm?'Mark on':'no Mark',`Sting ${s.ss?s.ss+' s':'off'}`);
 if(s.hp<50)a.push(`health ${s.hp}%`);if(s.moving)a.push('have to move');if(s.hit)a.push('taking damage');
 const r=[['am','Aimed Shot/Multi-Shot'],['ar','Arcane Shot'],['sn','Sniper Shot'],['rf','Rapid Fire'],['fd','Feign Death'],['mp','Mana Potion']].filter(([k])=>s[k]).map(x=>x[1]);
 a.push(r.length?'ready: '+r.join(', '):'nothing off cooldown');return a.join(' · ');}
const arrow=(x1,y1,x2,y2,c='#fff',w=2.6)=>{const a=Math.atan2(y2-y1,x2-x1),h=6.5,p=t=>`${(x2-Math.cos(a+t)*h).toFixed(1)},${(y2-Math.sin(a+t)*h).toFixed(1)}`;return`<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/><path d="M${x2} ${y2}L${p(.5)}L${p(-.5)}z" fill="${c}"/>`};
const rays=(cx,cy,r1,r2,n,c='#fff',w=2)=>Array.from({length:n},(_,i)=>{const a=i/n*Math.PI*2;return`<path d="M${(cx+Math.cos(a)*r1).toFixed(1)} ${(cy+Math.sin(a)*r1).toFixed(1)}L${(cx+Math.cos(a)*r2).toFixed(1)} ${(cy+Math.sin(a)*r2).toFixed(1)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`}).join('');
const target=(c='#fff')=>`<circle cx="20" cy="20" r="13" fill="none" stroke="${c}" stroke-width="2.4"/><circle cx="20" cy="20" r="7" fill="none" stroke="${c}" stroke-width="2.4"/><circle cx="20" cy="20" r="2.4" fill="${c}"/>`;
const bow=(c='#fff')=>`<path d="M13 4Q31 20 13 36" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"/><path d="M13 4V36" stroke="${c}" stroke-width="1.2" opacity=".7"/>`+arrow(8,20,35,20,c,2.4);
const AGL={
 HM:target()+'<path d="M20 2v6M20 32v6M2 20h6M32 20h6" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>',
 SS:'<path d="M27 8c-9-3-18 2-15 9 2 5 14 3 13 9-1 5-9 5-13 3" fill="none" stroke="#fff" stroke-width="4.2" stroke-linecap="round"/><circle cx="28.5" cy="9" r="2.4" fill="#fff"/>',
 AIM:target()+arrow(3,37,19,21,'#fff',2.6),
 ARC:arrow(4,33,33,9,'#fff',3)+rays(31,11,5,9,6,'#e9d5ff',1.8),
 SNP:arrow(2,36,36,4,'#fff',2.6)+'<circle cx="31" cy="9" r="6.5" fill="none" stroke="#a5f3fc" stroke-width="2"/><path d="M31 1v4M31 13v4M23 9h4M35 9h4" stroke="#a5f3fc" stroke-width="1.8" stroke-linecap="round"/>',
 MUL:arrow(5,10,35,7,'#fff',2.4)+arrow(5,20,35,20,'#fff',2.4)+arrow(5,30,35,33,'#fff',2.4),
 VOL:arrow(9,2,12,17,'#fff',2.4)+arrow(21,2,24,17,'#fff',2.4)+arrow(33,2,36,17,'#fff',2.4)+'<ellipse cx="22" cy="31" rx="16" ry="4.4" fill="none" stroke="#fff" stroke-width="2.2"/>',
 RF:'<path d="M24 2L8 23h10l-3 15 17-22H22z" fill="#fff"/>',
 MP:'<path d="M16 5h8v8l7 14a5 5 0 0 1-4.5 7h-13A5 5 0 0 1 9 27l7-14z" fill="#fff"/><path d="M12 25h16l3 4a3 3 0 0 1-2.7 4H11.7A3 3 0 0 1 9 29z" fill="#60a5fa"/><path d="M14 5h12" stroke="#fff" stroke-width="3" stroke-linecap="round"/>',
 AA:bow(),
 DEF:'<path d="M9 35V17a11 11 0 0 1 22 0v18l-4.5-3-4 3-2.5-3-2.5 3-4-3z" fill="#fff"/><circle cx="16" cy="17" r="2.4" fill="#475569"/><circle cx="24" cy="17" r="2.4" fill="#475569"/>',
 MOVE:'<g fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M14 20h20M26 12l8 8-8 8"/><path d="M5 14h7M3 20h6M5 26h7" opacity=".6"/></g>'
};
const BAR1=['HM','SS','ARC','AIM','SNP','MUL','VOL','RF'],BAR2=['MP','AA','DEF','MOVE'];
const GLY={asp:AGL.AA,rf:AGL.RF,hm:AGL.HM,ss:AGL.SS};
const DEB=[['hm','#fca5a5','#7f1d1d','Hunter\'s Mark','hm',{v:h=>h.hm?1:0,noT:true}],['ss','#bef264','#365314','Serpent Sting']];
const CDK={AIM:'am',MUL:'am',ARC:'ar',SNP:'sn',RF:'rf',DEF:'fd',MP:'mp'};
const FLAGCD=Object.keys(CDK);
function cdTimes(){const am=1+R()*5;return{AIM:am,MUL:am,ARC:1+R()*3.5,SNP:2+R()*13,RF:20+R()*160,DEF:2+R()*28,MP:20+R()*100}}
function blockOf(k,s){
 if(FLAGCD.includes(k)&&!s[CDK[k]])return'cd';
 if(s.moving&&MOVEBLOCK.includes(k))return'range';
 if(s.mana<(COST[k]||0))return'mana';
 return'';}
const ERR={cd:'Ability is not ready yet',range:'Can\'t do that while moving',mana:'Not enough mana'};
const errOf=(why,a)=>ERR[why];
function spellFx(a){
 if(RM.matches)return;const plates=[...document.querySelectorAll('#pips .np:not(.dying)')];if(!plates.length)return;
 const t=plates[0];
 ({AIM:()=>bolt('aimed',t,300,0,()=>burst(t,'b-pierce big')),
   SNP:()=>bolt('aimed',t,420,0,()=>burst(t,'b-pierce big')),
   ARC:()=>bolt('arcarrow',t,260,0,()=>burst(t,'b-arc sm')),
   SS:()=>bolt('serpent',t,300,0,()=>burst(t,'b-poison',0,false)),
   MUL:()=>plates.slice(0,3).forEach((p,i)=>bolt('arrow',p,280,i*40,()=>burst(p,'b-pierce'))),
   VOL:()=>plates.forEach((p,i)=>[0,70,140,210,280,350].forEach(d=>drop('arrow',p,320,'pierce',i*90+d,()=>burst(p,'b-hit',0,false)))),
   RF:()=>[0,130,260,390].forEach(d=>bolt('arrow',t,220,d,()=>burst(t,'b-pierce',0,d===390)))}[a]||(()=>{}))();
}
function renderRes(s,same){
 $('mpI').style.width=s.mana+'%';$('mpT').textContent=`${s.mana}%`;$('mpBar').title=`Mana ${s.mana}%`;
 E.renderSAO([{at:'outer',on:s.rfT>0,id:'rf',c1:'#fde68a',c2:'#ca8a04',label:`Rapid Fire ${s.rfT}s`}]);
 $('cpRow').innerHTML='';
 $('auras').innerHTML=aura(true,'asp','#fbbf24','#78350f','Aspect of the Hawk','')+
  aura(s.rfT>0,'rf','#fde047','#854d0e','Rapid Fire',s.rfT||'');
 const sit=(on,ic,c,yes,no)=>`<div class="sit${on?' on':''}" data-ic="${ic}" style="--sc:${c}">${E.SIT[ic]}<span>${on?yes:no}</span></div>`;
 $('chips').innerHTML=sit(s.moving,'move','#2563eb','HAVE TO MOVE','Standing still')+sit(s.hit,'hit','#dc2626','TAKING DAMAGE','Not being hit');
}
function tutorSteps(o){
 const s={...o},L=[];
 const add=(area,q,a,mk,act,sh?)=>L.push({area,q,a,mk,act,sh});
 const chk=(ok,act,area,need,miss,lab)=>{add(area,lab||`${SP[act].n}?`,ok?`Yes: ${need}.`:`Not this one: ${miss.filter(Boolean).join(', ')}.`,ok?'y':'n',ok?act:null);return ok};
 const afford=a=>{if(s.mana>=COST[a]){add(['mpBar'],'Can you afford it?',`Yes: about ${COST[a]}% of your bar in this model, and you have ${s.mana}%.`,'y',a);return L}
  add(['mpBar'],'Can you afford it?',`No: ${SP[a].n} costs about ${COST[a]}% of your bar in this model and you have ${s.mana}%. Let Auto Shot work instead of pressing something weaker.`,'n','AA');return L};
 const danger=s.hp<35&&s.hit,feign=danger&&s.fd&&s.mana>=COST.DEF;
 add(['hpBar','chips'],'Are you in danger?',`Health ${s.hp}%, ${s.hit?'taking damage':'not being hit'}. `+(feign?'Under 35% while being hit: Feign Death first. It drops you out of combat.':danger?'Under 35% and being hit, but Feign Death isn\'t ready, so keep going.':'Not under 35% while being hit, so keep going.'),danger?'y':'n',feign?'DEF':null);if(feign)return L;
 add(['chips'],'Do you have to move?',s.moving?'Yes: Auto Shot needs you standing still for 0.5 s and Aimed Shot and Sniper Shot are casts, so only your instants work.':'No: you\'re standing still.',s.moving?'n':'y',null,'standing still');
 if(s.moving){
  if(chk(s.targets>=2&&s.am,'MUL',['slot-MUL','pips'],`${s.targets} enemies and Multi-Shot is an instant`,[s.targets<2&&'only one enemy',!s.am&&'Multi-Shot is on cooldown'],'Multi-Shot on the move?'))return afford('MUL');
  if(chk(s.ss<=0&&s.ttd>=8&&s.mana>=COST.SS,'SS',['tgtDeb'],'Serpent Sting has run out and it\'s an instant',[s.ss>0&&`Serpent Sting has ${s.ss} s left`,s.ttd<8&&'the target dies too soon',s.mana<COST.SS&&'not enough mana'],'Serpent Sting on the move?'))return L;
  if(chk(s.ar&&s.mana>=COST.ARC,'ARC',['slot-ARC'],'Arcane Shot is an instant and it is ready',[!s.ar&&'Arcane Shot is on cooldown',s.ar&&s.mana<COST.ARC&&'not enough mana'],'Arcane Shot on the move?'))return L;
  chk(true,'MOVE',['chips'],'nothing instant is ready or affordable, so just finish the move',[],'Anything else?');return L;
 }
 if(chk(s.mp&&s.mana<20,'MP',['slot-MP','mpBar'],'mana is under 20% and a potion is ready',[!s.mp&&'no potion is ready',s.mp&&s.mana>=20&&`you still have ${s.mana}% mana`],'Mana Potion?'))return L;
 add(['auras'],'Has the pull started?',s.st?'No: this is the opener.':'Yes: you\'re in the fight.','i',null,s.st?null:'already in the fight');
 if(s.st){
  if(chk(!s.hm,'HM',['tgtDeb'],'the target isn\'t marked',['Hunter\'s Mark is already on it'],'Hunter\'s Mark?'))return afford('HM');
  if(chk(s.sn,'SNP',['slot-SNP'],'start the 4 s cast one cast before the pull so it lands as the fight starts',['Sniper Shot is on cooldown'],'Pre-cast Sniper Shot?'))return afford('SNP');
  chk(true,'AA',['mpBar'],'nothing else to prepare: let Auto Shot work',[],'Otherwise?');return L;
 }
 if(chk(!s.hm&&s.ttd>=15,'HM',['tgtDeb'],'the mark has gone and the target will live a while',[s.hm&&'Hunter\'s Mark is on',!s.hm&&s.ttd<15&&'the target dies too soon'],'Hunter\'s Mark?'))return afford('HM');
 if(chk(s.rf&&s.ttd>=15&&s.mana>=COST.RF,'RF',['slot-RF'],'it\'s ready and the target will live 15 s+',[!s.rf&&'Rapid Fire is on cooldown',s.rf&&s.ttd<15&&'the target dies too soon',s.rf&&s.mana<COST.RF&&'not enough mana'],'Rapid Fire?'))return L;
 add(['pips'],'How many enemies?',s.targets>=2?`${s.targets} enemies, so use the multi-target rows first.`:'One enemy, so use the single-target list.','i',null,s.targets>=2?`${s.targets} enemies`:'one enemy');
 if(s.targets>=5&&chk(true,'VOL',['slot-VOL'],'five or more enemies: Volley hits the group',[],'Volley?'))return afford('VOL');
 if(s.targets>=2&&chk(s.am,'MUL',['slot-MUL'],'it\'s ready and hits three targets',['Multi-Shot is on cooldown'],'Multi-Shot?'))return afford('MUL');
 if(chk(s.ss<=0&&s.ttd>=8,'SS',['tgtDeb'],'Serpent Sting has run out and the target will live 8 s+',[s.ss>0&&`Serpent Sting has ${s.ss} s left`,s.ss<=0&&s.ttd<8&&'the target dies too soon'],'Serpent Sting?'))return afford('SS');
 if(chk(s.ar,'ARC',['slot-ARC'],'it\'s ready: it is the shot the list presses first',['Arcane Shot is on cooldown'],'Arcane Shot?'))return afford('ARC');
 if(chk(s.am,'AIM',['slot-AIM'],'it\'s ready and Arcane Shot isn\'t',['Aimed Shot is on cooldown'],'Aimed Shot?'))return afford('AIM');
 if(chk(s.sn&&s.ttd>=5,'SNP',['slot-SNP'],'nothing else is ready: the 4 s cast fills the gap',[!s.sn&&'Sniper Shot is on cooldown',s.sn&&s.ttd<5&&'the target dies before the cast would land'],'Sniper Shot?'))return afford('SNP');
 chk(true,'AA',['mpBar'],'nothing else is ready, so let Auto Shot work',[],'Otherwise?');return L;
}
/* ---------- the shot cycle timeline (illustrative: costs and the Auto Shot waits are model numbers) ---------- */
const WL=18;
const STAND=[['SS',0,1,'Serpent Sting first: it lasts 15 s, so it comes back at 16 s.'],
  ['ARC',1,2,'Arcane Shot: instant, 4.5 s cooldown, the first shot in the list.'],
  ['AIM',2,4,'Aimed Shot: a 2 s cast, and Auto Shot keeps firing while it casts. 6 s cooldown, shared with Multi-Shot.'],
  ['SNP',4,8,'Nothing else is ready (Arcane Shot at 5.5 s, Aimed Shot at 8 s): Sniper Shot, a 4 s cast with a 15 s cooldown.'],
  ['ARC',8,9,'Arcane Shot is ready again (and has been since 5.5 s): first in the list.'],
  ['AIM',9,11,'Aimed Shot, ready again since 8 s.'],
  ['AA',11,13,'Nothing is ready (Arcane Shot at 12.5 s, Aimed Shot at 15 s): let Auto Shot work.'],
  ['ARC',13,14,'Arcane Shot.'],
  ['AA',14,15,'Waiting for Aimed Shot.'],
  ['AIM',15,17,'Aimed Shot. Serpent Sting runs out at 16 s while the cast is going.'],
  ['SS',17,18,'Serpent Sting back on. Sniper Shot comes back at 19 s, so the next cycle starts with Arcane Shot.']];
const WIN={
 std:STAND,
 aoe:[['VOL',0,6,'Five or more enemies: Volley, a 6 s channel on the group. It is the first line of the list for five or more targets.'],
  ['MUL',6,7,'Multi-Shot: hits 3 targets and shares its cooldown with Aimed Shot.'],
  ['SS',7,8,'Serpent Sting on the main target.'],
  ['VOL',8,14,'Nothing else is ready: Volley again.'],
  ['MUL',14,15,'Multi-Shot, ready again.'],
  ['ARC',15,16,'Arcane Shot.'],
  ['VOL',16,18,'Volley is a channel: the next one starts the cycle again.']]
};
function manaPath(L,m0){const P: EnergyPath=[[0,m0]];let m=m0,t=0;const go=t1=>{if(t1>t){m=Math.min(100,m+(t1-t)*REGEN);t=t1;P.push([t,m])}};
 P.pre=[];L.forEach(([a,t0,t1],i)=>{go(t0);P.pre[i]=Math.round(m);m-=COST[a]||0;m=Math.max(0,m);P.push([t,m])});go(WL);return P}
function renderWin(){
 const L=WIN[E.wsel];
 $('tl').innerHTML=L.map(([a,t0,t1])=>`<div class="blk" style="left:${t0/WL*100}%;width:${(t1-t0)/WL*100}%;background:${SP[a].c};color:${SP[a].t}" title="${SP[a].n}">${a}</div>`).join('');
 const segs: [number, number, string, string][]=E.wsel==='aoe'?[[0,6,'Volley','#6d28d9'],[6,8,'Multi-Shot, Sting','#475569'],[8,14,'Volley','#6d28d9'],[14,WL,'Multi-Shot, Arcane Shot, Volley','#334155']]:[[0,4,'Sting, Arcane Shot, Aimed Shot','#475569'],[4,8,'Sniper Shot','#0e7490'],[8,15,'Arcane Shot, Aimed Shot, waits','#7c3aed'],[15,WL,'Aimed Shot, Sting','#334155']];
 $('stk').innerHTML=segs.map(([a,b,n,c])=>`<div style="width:${(b-a)/WL*100}%;background:${c}">${n}</div>`).join('');
 $('ticks').innerHTML=[0,3,6,9,12,15,18].map(t=>`<span style="left:${t/WL*100}%">${t}s</span>`).join('');
 const P=manaPath(L,70);
 $('wtab').innerHTML=L.map(([a,t0,t1,n],i)=>`<tr><td class="n">${t0}–${t1} s</td><td><span style="display:inline-block;width:12px;height:12px;border-radius:3px;background:${SP[a].c}"></span> ${SP[a].n}</td><td class="n">${P.pre[i]}</td><td>${n}</td></tr>`).join('');
}
/* ---------- talents ---------- */
// The ranks in the build are the level 60 Marksmanship Hunters' most popular build (Blizzard's character data, counted by
// thott.bot on 2026-12-05: 5/41/5, 37% of Marksmanship Hunters). The leveling order is my own, built to fit that build
// and the row unlock rules (every prefix of it is a valid build in WoWSims' talent trees).
const EFF={
'Deadly Aspects':'While Aspect of the Hawk is active, Auto Shot has up to a 10% chance of raising ranged attack speed by 30% for 12 s (the same for melee under Aspect of the Beast). Formerly Improved Aspect of the Hawk. The first talent almost every Hunter takes.',
'Endurance Training':'Pet Health and Armor up to +15% (now merged with Thick Hide).',
'Focused Fire':'New. Your damage and your pet\'s damage +2% per rank while your pet is active.',
'Improved Aspect of the Monkey':'More Dodge from Aspect of the Monkey, and your pet gets half of it.',
'Improved Revive Pet':'Revive Pet casts 6 s faster, costs 40% less and your pet returns with more health.',
'Pathfinding':'Aspect of the Cheetah and Aspect of the Pack +6% speed. Moved from row 3 to row 2.',
'Bestial Swiftness':'Pet movement speed +30%. The prerequisite for Intimidation.',
'Unleashed Fury':'Pet and hawk damage up to +15% (hawks are new in Forever).',
'Improved Mend Pet':'Mend Pet can cleanse a curse, disease, magic or poison effect from your pet and costs 20% less.',
'Ferocity':'Pet and hawk critical strike chance up to +10%. The prerequisite for Frenzy.',
'Summon Hawk':'New 16-point talent. Instant: deals 32 plus 5% of ranged attack power, then the hawk keeps attacking for 18 s. Up to 2 hawks at once. 6 s cooldown, shared with Arcane Shot; costs 11% of base mana.',
'Spirit Bond':'You and your pet regenerate 1% of health every 5 s while your pet is active.',
'Intimidation':'Stuns the target for 3 s on your pet\'s next successful attack, which also gets +100% crit chance. 1 minute cooldown, 8% of base mana.',
'Bestial Discipline':'Pet Focus regeneration +20% and 50% of your mana regeneration continues while you cast (new in Forever).',
'Frenzy':'After your pet crits it gains +30% attack speed for 8 s (100% chance at 5 ranks).',
'Bestial Wrath':'Your pet deals +50% damage for 18 s and can\'t be stopped. 2 minute cooldown, off the global cooldown, 12% of base mana.',
'Hawk Eye':'Range +6 yards. Moved from row 3 to row 1.',
'Improved Concussive Shot':'Concussive Shot has a 20% chance to stun for 3 s.',
'Lethal Attacks':'Critical strike chance with all attacks +5% (formerly Lethal Shots).',
'Improved Stings':'Serpent Sting damage +20%, Viper Sting cooldown 6 s shorter, Scorpid Sting 45 s longer. Moved from row 4 to row 2.',
'Efficiency':'Shots, Stings and melee abilities cost 15% less mana.',
'Careful Aim':'New. Attack Power equal to 100% of your Intellect.',
'Rapid Killing':'Rapid Fire\'s cooldown 2 minutes shorter (to about 3). Killing an enemy, or it dying while Serpent Sting is on it, gives +20% damage on your next Shot within 20 s.',
'Improved Arcane Shot':'Arcane Shot\'s cooldown 1.5 s shorter. It doesn\'t shorten Summon Hawk\'s shared cooldown.',
'Lone Wolf':'New 11-point talent: +20% damage with all attacks while you have no active pet.',
'Trueshot Aura':'Party and raid members within 45 yards get +20 Ranged Attack Power (rank 5 is the Classic aura).',
'Mortal Shots':'Ranged critical strike damage bonus +30%.',
'Rapid Recuperation':'New. Hitting with Serpent Sting lets 50% of mana regeneration continue while casting for 15 s (100% right after Rapid Killing).',
'Barrage':'Multi-Shot, Aimed Shot and Volley deal 15% more damage.',
'Scatter Shot':'Short-range shot, 50% weapon damage and a 4 s disorient.',
'Ranged Weapon Specialization':'Ranged weapon damage +5%.',
'Sniper Shot':'New 31-point talent: a 4 s cast, 15 s cooldown shot that hits harder than Aimed Shot and adds 10 yards of range to your next 3 Shots. Needs 30 points in Marksmanship.',
'Improved Tracking':'Tracked creature types take 5% more damage (merges Monster and Humanoid Slaying).',
'Deflection':'Parry chance +5%.',
'Entrapment':'Traps root everything they hit for 5 s.',
'Savage Strikes':'All melee damage +4% (redesigned).',
'Survivalist':'Total health +10%.',
'Improved Wing Clip':'Wing Clip has a 20% chance to root for 5 s.',
'Clever Traps':'Freezing and Frost trap effects 30% longer, Immolation and Explosive trap damage +30%.',
'Surefooted':'Hit +3% and movement-impairing effects 30% shorter.',
'Deterrence':'Dodge and Parry +25% for 10 s.',
'Survival Tactics':'Traps and Feign Death 10% more likely to hit (formerly Trap Mastery).',
'Predator\'s Edge':'New. Melee crit damage +30% and off-hand damage +50%.',
'Counterattack':'A strike that becomes active after a parry: 50% weapon damage plus 26, root for 5 s.',
'Resourcefulness':'Trap and melee abilities cost 60% less mana; crits let mana regeneration continue while casting.',
'Expose Prey':'New. Attacks on a Hunter\'s Marked target have a 10% chance to activate Mongoose Bite.',
'Survivalist\'s Discipline':'New. Trap and Deterrence cooldowns 40% shorter.',
'Strider Kick':'New. A kick for 100% melee weapon damage and +30% movement speed for 3 s.',
'Lightning Reflexes':'Agility +15%.',
'Lacerating Strikes':'New 31-point talent: Mongoose Bite also causes a bleed for 40% of its damage over 21 s.'
};
const TREES=[
 {n:'Beast Mastery',c:'#b45309',t:[
  [['Deadly Aspects',5,5,'The haste proc rides on every Auto Shot, and Auto Shot is about 40% of this build\'s damage in the sims.'],['Endurance Training',0,5,'Pet health. This build has no pet, so it is skipped.']],
  [['Focused Fire',0,2,'Needs a pet; skipped.'],['Improved Aspect of the Monkey',0,3,'Not in this build.'],['Improved Revive Pet',0,2,'Not in this build.']],
  [['Pathfinding',0,2,'Not in this build.'],['Bestial Swiftness',0,1,'Not in this build.'],['Unleashed Fury',0,5,'Not in this build.']],
  [['Improved Mend Pet',0,2,'Not in this build.'],['Ferocity',0,5,'Not in this build.'],['Summon Hawk',0,1,'Not in this build.']],
  [['Spirit Bond',0,2,'Not in this build.'],['Intimidation',0,1,'Not in this build.'],['Bestial Discipline',0,2,'Not in this build.']],
  [['Frenzy',0,5,'Not in this build.']],
  [['Bestial Wrath',0,1,'Not in this build.']]]},
 {n:'Marksmanship',c:'#1d4ed8',t:[
  [['Hawk Eye',0,3,'Not in this build.'],['Improved Concussive Shot',0,5,'Not in this build.'],['Lethal Attacks',5,5,'+5% crit with every attack.']],
  [['Improved Stings',3,3,'Serpent Sting +20% damage; the popular build takes all three ranks.'],['Efficiency',5,5,'15% cheaper shots and stings: Sniper Shot and Aimed Shot are the big mana costs.'],['Careful Aim',5,5,'Intellect becomes Attack Power one for one, and the prerequisite for Mortal Shots.']],
  [['Rapid Killing',2,2,'Rapid Fire comes back every 3 minutes, plus +20% on the shot after a kill.'],['Improved Arcane Shot',5,5,'Arcane Shot every 4.5 s instead of 6 s: about 37 casts in a 3 minute fight.'],['Lone Wolf',1,1,'+20% damage with no pet. In the sim a pet is worth about 1% to this build, which is why the popular build goes without one.']],
  [['Trueshot Aura',1,1,'+20 Ranged Attack Power for the group, and the prerequisite for Sniper Shot.'],['Mortal Shots',5,5,'+30% ranged crit damage at 5/5.']],
  [['Rapid Recuperation',2,2,'Half your mana regeneration keeps running while you cast, and it needs Rapid Killing maxed.'],['Barrage',1,3,'Multi-Shot, Aimed Shot and Volley +5% per rank; the popular build takes one rank.'],['Scatter Shot',0,1,'Not in this build.']],
  [['Ranged Weapon Specialization',5,5,'+5% ranged weapon damage.']],
  [['Sniper Shot',1,1,'The 31-point talent: a 4 s cast that fills the gaps between your shots, about 10% of your damage. Switching it off loses 6.5% in the sim.']]]},
 {n:'Survival',c:'#15803d',t:[
  [['Improved Tracking',5,5,'5% more damage against the creature type you track. The sim\'s list tracks the target before the pull.'],['Deflection',0,5,'Not in this build.']],
  [['Entrapment',0,5,'Not in this build.'],['Savage Strikes',0,2,'Not in this build.'],['Survivalist',0,5,'Not in this build.'],['Improved Wing Clip',0,3,'Not in this build.']],
  [['Clever Traps',0,2,'Not in this build.'],['Surefooted',0,3,'Not in this build.'],['Deterrence',0,1,'Not in this build.']],
  [['Survival Tactics',0,2,'Not in this build.'],['Predator\'s Edge',0,5,'Not in this build.'],['Counterattack',0,1,'Not in this build.']],
  [['Resourcefulness',0,2,'Not in this build.'],['Expose Prey',0,2,'Not in this build.'],['Survivalist\'s Discipline',0,2,'Not in this build.'],['Strider Kick',0,1,'Not in this build.']],
  [['Lightning Reflexes',0,5,'Not in this build.']],
  [['Lacerating Strikes',0,1,'Not in this build.']]]}
];
const ORDER=[...Array(5).fill('Deadly Aspects'),...Array(5).fill('Lethal Attacks'),...Array(5).fill('Careful Aim'),...Array(3).fill('Improved Stings'),...Array(5).fill('Efficiency'),...Array(5).fill('Improved Arcane Shot'),...Array(2).fill('Rapid Killing'),'Trueshot Aura',...Array(5).fill('Mortal Shots'),'Sniper Shot',...Array(2).fill('Rapid Recuperation'),...Array(5).fill('Ranged Weapon Specialization'),'Lone Wolf','Barrage',...Array(5).fill('Improved Tracking')];
const LWHY={
 'Deadly Aspects':'Level 10 to 14: five points that turn Auto Shot into a haste source, and Auto Shot is about 40% of your damage in the sims.',
 'Lethal Attacks':'Levels 15 to 19: +5% crit with every attack. It also opens the second Marksmanship row.',
 'Careful Aim':'Levels 20 to 24: Intellect becomes Attack Power. It is the prerequisite for Mortal Shots.',
 'Improved Stings':'Levels 25 to 27: Serpent Sting +20% damage.',
 'Efficiency':'Levels 28 to 32: shots and stings cost 15% less mana, which matters because Sniper Shot and Aimed Shot are expensive.',
 'Improved Arcane Shot':'Levels 33 to 37: Arcane Shot comes back every 4.5 s instead of 6 s, which is why it is pressed about 37 times in a 3 minute fight.',
 'Rapid Killing':'Levels 38 and 39: Rapid Fire every 3 minutes, and +20% on the shot after a kill.',
 'Trueshot Aura':'Level 40: the prerequisite for Sniper Shot, plus 20 Ranged Attack Power for the group.',
 'Mortal Shots':'Levels 41 to 45: +30% ranged crit damage. These five points are what open the row Sniper Shot sits on.',
 'Sniper Shot':'Level 46: the 31st Marksmanship point. A 4 s cast that hits harder than Aimed Shot and fills the gaps, about 10% of your damage.',
 'Rapid Recuperation':'Levels 47 and 48: half your mana regeneration keeps running while you cast.',
 'Ranged Weapon Specialization':'Levels 49 to 53: +5% ranged weapon damage.',
 'Lone Wolf':'Level 54: +20% damage with no pet. It is why this build does not summon one.',
 'Barrage':'Level 55: Multi-Shot, Aimed Shot and Volley deal 15% more damage per rank; the popular build takes one rank.',
 'Improved Tracking':'Levels 56 to 60: the last five points go into Survival, for 5% more damage against the creature type you track.'
};

/* ---------- spellbook ---------- */
const PUR={rot:['Rotation','#1d4ed8'],surv:['Survival','#475569'],util:['Utility','#0284c7'],aspect:['Aspects and tracking','#4d7c0f']};
// Levels are from the game files (progression:hunter); the first rank of Sniper Shot comes from its talent.
const REQ=[
 [4,'Serpent Sting','rot','Put it back the moment it expires. Buy every rank.'],
 [6,'Arcane Shot','rot','Instant, 11% of base mana, 6 s cooldown (4.5 s with Improved Arcane Shot). The first shot in the list.'],
 [6,'Hunter\'s Mark','rot','First line of the list. 2 minutes. Rank 4 at 58.'],
 [10,'Aspect of the Hawk','aspect','The default aspect in combat; Deadly Aspects needs it.'],
 [18,'Multi-Shot','rot','Hits 3 targets, 6 s cooldown, shared with Aimed Shot. Off for one target, first in the list for two or more.'],
 [20,'Aimed Shot','rot','Trained in Forever from level 20 (it was a talent in Classic). 2 s cast, shared cooldown with Multi-Shot. Rank 6 at 60.'],
 [26,'Rapid Fire','rot','Your 15 s attack-speed cooldown. 5 minutes, or about 3 with Rapid Killing.'],
 [30,'Feign Death','surv','Your emergency button: drops you out of combat. 30 s cooldown.'],
 [40,'Volley','rot','A 6 s channel on a group of five or more.'],
 [46,'Sniper Shot','rot','From the Marksmanship talent of that name (31 points in the tree). 4 s cast, 15 s cooldown. Ranks 2 and 3 at 48 and 58.',1]
];
const OPT=[
 [1,'Raptor Strike','util','Melee strike; not part of this build.'],
 [8,'Concussive Shot','util','Slows the target; 8% of base mana.'],
 [12,'Distracting Shot','util','Pulls the target off an ally.'],
 [14,'Eyes of the Beast','util','Now baseline (Improved Eyes of the Beast was removed).'],
 [20,'Aspect of the Cheetah','aspect','Up out of combat; it dazes you if you are hit.'],
 [20,'Freezing Trap','util','Single-target crowd control. 20 s.'],
 [20,'Disengage','surv','Reduces threat. Its effect is doubled in Forever (Blizzard).'],
 [10,'Revive Pet','util','Not needed: Lone Wolf is for a hunter with no pet. Pick it up only if you change builds.'],
 [36,'Viper Sting','util','Drains mana from a target that has some.'],
 [40,'Aspect of the Beast','aspect','Now also grants melee Attack Power (Blizzard).'],
 [46,'Aspect of the Wild','aspect','Nature resistance for the party and raid.'],
 [60,'Tranquilizing Shot','util','Dispels an enrage.']
];
const SRC=[
 ['Blizzard and the game files',[
  ['Blizzard: Forever class deep dive, Hunter and Druid','https://worldofwarcraft.blizzard.com/en-us/news/24301515/world-of-warcraft-forever-class-deep-dives-hunter-and-druid','Aimed Shot baseline at 20, Multi-Shot sharing Aimed Shot\'s cooldown, the Marksmanship talent changes (Sniper Shot, Rapid Recuperation, Improved Stings). Beta-era: Blizzard says details may change'],
  ['Blizzard: Forever hotfixes, December 1 and 5, 2026','https://worldofwarcraft.blizzard.com/en-us/news/24315281/wow-forever-hotfixes-december-1-2026','Arcane Shot costs 11% of base mana; the December 5 notes cut Arcane Shot damage by about 30% and make Strider Kick share a cooldown with Aimed Shot and Multi-Shot'],
  ['thott.bot: Hunter abilities and talents (Forever game files, build 1.60.1)','https://thott.bot','Every cooldown, cast time, mana cost and talent text on this page, and the level each ability comes at']]],
 ['Builds and rotation',[
  ['thott.bot: Marksmanship Hunter popular builds','https://thott.bot','Blizzard\'s character data counted on 2026-12-05: at level 60, 37% of Marksmanship Hunters run the 5/41/5 build on the Talent build tab. Popular, not a ranking by performance'],
  ['WoWSims Forever: Hunter rotations (turret list)','https://github.com/wowsims/forever','The priority list this trainer follows: Hunter\'s Mark, Volley on five or more, Multi-Shot on two or more, Serpent Sting, Arcane Shot, Aimed Shot, then Sniper Shot, standing still. SimulationCraft does not support Forever']]]
];

const ICONS = iconData.icons;
const NOGCD=['MP','AA','MOVE','RF','DEF'],NORES=['mana'],NOUSE=['range'],OKTXT={AA:'Firing…'};
const glowOf=(k,s)=>k==='RF'&&s.rf;

const WP={ marks: false, inst: () => false, bar: (t, a, b) => Math.min(1, (t - a) / Math.min(1, b - a)), text: (k, t, a, b) => k === 'AA' ? `Swinging… ${Math.max(0, b - t).toFixed(1)}` : `${SP[k].n} · global cooldown`, end: 'The cycle repeats' };
// What the shared HUD reads: class frame, resource bar colour, simulated damage per press (K), enemy plates.
const CLS={cls:'Hunter',col:'#ABD473'},RESCLS='en',PRESSDMG={HM:0,SS:1.9,ARC:0.7,AIM:1.3,SNP:1.5,MUL:0.9,VOL:2.0,RF:0,MP:0,AA:0.9,DEF:0,MOVE:0},DMGSRC='Damage per press is from WoWSims Forever level 60 sims of this build, in thousands (Serpent Sting is the whole 15 s). Volley and Multi-Shot on a group are scaled estimates.',NOPICK=true;
/* cast times in seconds, from the game files via thott.bot (build 1.60.1, hotfixes to 2026-12-05); 0 = instant */
const CAST={HM:0,SS:0,ARC:0,AIM:2,SNP:4,MUL:0,VOL:0,RF:0};
return { CAST, CLS, RESCLS, PRESSDMG, DMGSRC, NOPICK, WP, WL, WIN, NOGCD, NORES, NOUSE, OKTXT, glowOf, errOf, renderRes, MAPSTEP: { mana: 5, hp: 5 }, ICONS, tag, NS, SP, COST, MELEE: [], RULE, ruleTx, decide, NUDGE, nudge, VARS, BOOL, MX, MY, DEF_ST, CDMAX, EV_RATE, newFight, rateOf, sec, view, SC_B, SC_D, SC_W, DMG, simStep, genState, CAT, catOf, descState, AGL, BAR1, BAR2, GLY, DEB, CDK, cdTimes, blockOf, ERR, spellFx, tutorSteps, MAPN, manaPath, renderWin, EFF, TREES, ORDER, LWHY, PUR, REQ, OPT, SRC };
}
