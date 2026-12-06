import iconData from './icons.json';
import { floatText, burst, bolt, nova, patch, power } from '../../render/domFx';
import { $, store, rnd, ch, pick, R, rr, RM } from '../../core/util';
import { buildGate } from '../../core/foreverGate';
import { TIER_RULES } from './tiers';
import type { Fight, FightState, SpecModule } from '../../engine/types';

/**
 * WoW Forever Frost Mage (18 / 0 / 33 build, the most common Frost build in thott.bot's 2026-12-05 count):
 * what the shared engine needs to know about this spec (spells, priority rules, combat model, HUD pieces
 * and tab content). The rotation is the WoWSims Forever Frost list; docs/forever-mage-frost/README.md shows
 * how it was checked against 120 census-weighted Frost builds. E is the engine API (see src/engine/trainer.ts).
 */
export function defineFrost(V: string, E: any): SpecModule {
const { aura } = E;
const tag=k=>`<span class="tag" style="background:${SP[k].c};color:${SP[k].t}">${k}</span>`;
const tlv=n=>ORDER.indexOf(n)+10;
const NS='mfr.';
const MX='wc',MY='mana',MAPN='spell map';
const SP={
 FB:{n:'Frostbolt',k:'1',c:'#38bdf8',t:'#1b1428'}, IL:{n:'Ice Lance',k:'2',c:'#7dd3fc',t:'#1b1428'},
 CC:{n:'Cone of Cold',k:'3',c:'#2563eb',t:'#fff'}, IB:{n:'Ice Barrier',k:'4',c:'#0ea5e9',t:'#fff'},
 CS:{n:'Cold Snap',k:'5',c:'#a5f3fc',t:'#1b1428'}, BZ:{n:'Blizzard',k:'6',c:'#0369a1',t:'#fff'},
 EV:{n:'Evocation',k:'Q',c:'#0d9488',t:'#fff'}, GEM:{n:'Mana Gem',k:'W',c:'#34d399',t:'#1b1428'},
 DEF:{n:'Survive: Nova + Blink',k:'R',c:'#94a3b8',t:'#1b1428'}, MOVE:{n:'Just move',k:'T',c:'#475569',t:'#fff'}
};
const RULE={
 def:'Health under 35% while you\'re being hit: survive first. Frost Nova, Blink out, Mana Shield if still targeted, Healthstone or potion off the GCD.',
 moveIL:'Moving with Fingers of Frost up: Ice Lance is instant, so it is your move-and-shoot button.',
 moveCC:'Moving with Winter\'s Chill at 5 stacks and Cone of Cold ready: it is instant too, so spend the stacks on the move. (The trainer\'s own rule; below 5 stacks it is better to wait.)',
 moveNone:'Moving with nothing instant worth pressing: finish the move (Blink if it saves time) and get back to Frostbolt.',
 evo:'Mana nearly empty: channel Evocation now so you are not casting on fumes.',
 gem:'Under 60% mana with a Mana Gem ready: use it now (off the GCD) so its cooldown starts rolling.',
 aoeCC:'3+ enemies and Winter\'s Chill is up: Cone of Cold hits every target for more per stack.',
 aoeIL:'3+ enemies and a Fingers of Frost charge: spend it on an Ice Lance.',
 aoeCS:'3+ enemies, Cone of Cold on cooldown for 5+ s and Cold Snap ready: reset it and cast Cone again.',
 aoeIB:'3+ enemies and Ice Barrier is down: it is your shield and a Frost damage buff, so keep it up.',
 aoeBZ:'3+ enemies and nothing else is ready: Blizzard is the filler.',
 cs:'Cone of Cold has 7+ s left and Cold Snap is ready: Cold Snap resets it so you can cast Cone again right away.',
 cone:'Winter\'s Chill is at 5 stacks: Cone of Cold now. Each stack adds damage to this Cone, and 5 is the cap.',
 il:'Fingers of Frost is up while a Frostbolt is casting: Ice Lance now, off the GCD, so the lance hits as if the target were frozen (3x damage).',
 ib:'Ice Barrier has 3 s or less left (or is down): recast it. It keeps +15% Frost damage up for a minute.',
 fb:'Nothing else is up: Frostbolt. It builds Winter\'s Chill and rolls for Fingers of Frost.'
};
function decide(o){
 const s={...o};
 const aoe=s.targets>=3;
 if(s.hp<35&&s.hit) return['DEF','def'];
 if(s.moving){ if(s.fof>0&&s.il) return['IL','moveIL']; if(s.wc===5&&s.coneT<=0&&G.has("Winter's Chill",5)) return['CC','moveCC']; return['MOVE','moveNone']; }
 if(s.mana<20&&s.evo) return['EV','evo'];
 if(s.mana<60&&s.gem) return['GEM','gem'];
 if(aoe){
  if(s.wc>=1&&s.coneT<=0&&G.has("Winter's Chill")) return['CC','aoeCC'];
  if(s.fof>=1&&s.il) return['IL','aoeIL'];
  if(s.cs&&s.coneT>=5) return['CS','aoeCS'];
  if(s.ib<=0&&G.has('Ice Barrier')) return['IB','aoeIB'];
  return['BZ','aoeBZ'];
 }
 if(s.cs&&s.coneT>=7) return['CS','cs'];
 if(s.wc===5&&s.coneT<=0&&G.has("Winter's Chill",5)) return['CC','cone'];
 if(s.fof>=1&&s.fbc&&s.il) return['IL','il'];
 if(s.ib<=3&&G.has('Ice Barrier')) return['IB','ib'];
 return['FB','fb'];
}
const NUDGE={
 def:'Your health is under 35% and you\'re being hit. Damage can wait.',
 moveIL:'You\'re moving, and a proc has made one of your spells instant and strong.',
 moveCC:'You\'re moving, and the debuff on the target is at its 5-stack cap. Which instant spends it?',
 moveNone:'You\'re moving and no instant is worth casting. Is anything?',
 evo:'Mana is nearly empty. Which long cooldown refills it?',
 gem:'You\'re under 60% mana and a consumable that restores mana is ready. It\'s off the GCD.',
 aoeCC:'3+ enemies and the target debuff is up. Which AoE spends it?',
 aoeIL:'3+ enemies and a proc is up that makes one instant spell hit as if frozen.',
 aoeCS:'3+ enemies, your AoE spell is on cooldown and a reset is ready.',
 aoeIB:'3+ enemies and your shield is down.',
 aoeBZ:'3+ enemies and nothing is ready. What is your AoE filler?',
 cs:'Your big AoE spell has a long cooldown left, and you hold a spell that resets it.',
 cone:'The target debuff is at its 5-stack cap and your stack-spender is ready.',
 il:'A proc is up and a Frostbolt is casting. What instant adds a frozen hit right now?',
 ib:'Your shield and damage buff are about to run out.',
 fb:'Nothing special is up. What is your main nuke?'
};

const VARS={
 wc:{l:'Winter\'s Chill stacks',v:[0,1,2,3,4,5],f:x=>x},
 fof:{l:'Fingers of Frost charges',v:[0,1,2],f:x=>x},
 coneT:{l:'Cone of Cold cooldown left (s)',v:[0,3,5,7,10],f:x=>x},
 ib:{l:'Ice Barrier time left (s)',v:[0,3,10,30,60],f:x=>x},
 mana:{l:'Mana %',v:[100,90,80,70,60,50,40,30,20,10,5],f:x=>x},
 hp:{l:'Health %',v:[100,80,60,40,30,20,10],f:x=>x},
 targets:{l:'Enemies',v:[1,2,3,4,5,6,8],f:x=>x}
};
const BOOL={fbc:'Frostbolt in progress',il:'Ice Lance ready',cs:'Cold Snap ready',evo:'Evocation ready',gem:'Mana Gem ready',moving:'Moving',hit:'Taking damage'};
/* ---------- state ---------- */
const DEF_ST={wc:3,fof:0,coneT:0,ib:30,mana:70,hp:90,targets:1,fbc:false,il:true,cs:true,evo:true,gem:false,moving:false,hit:false};
/* ---------- combat simulator: each state follows from the last ---------- */
const CDMAX={CC:10,IL:8,CS:600,EV:480,GEM:120};
const EV_RATE={raid:{mv:.08,hit:.09},dungeon:{mv:.05,hit:.13},world:{mv:.05,hit:.16}};
function newFight(focus){
 if(!EV_RATE[focus])focus='raid';
 const f: Fight={focus,t:0,n:0,adv:0,over:0,log:'Combat starts. Everything is fresh.'};
 const x: FightState={hp:Math.round(rr(55,100)),mana:rr(55,100),wc:0,wcT:0,fof:0,fofT:0,fbc:false,ib:R()<.5?0:rr(5,55),moving:false,hit:false,
  cd:{CC:R()<.2?rr(1,10):0,IL:R()<.2?rr(1,8):0,CS:R()<.1?rr(20,590):0,EV:R()<.2?rr(60,470):0,GEM:R()<.15?rr(10,110):0}};
 f.id=Math.random();f.mid=0;f.kills=0;
 const mob=n=>({id:++f.mid,n,hp:n==='Boss'?100:rr(90,100)});
 if(focus==='raid'){x.mobs=[{...mob('Boss'),boss:1}]}
 else if(focus==='dungeon'){f.packs=Math.floor(rr(2,4))-1;f.packN=1;f.packT=f.packs+1;x.mobs=Array.from({length:Math.floor(rr(3,8))},()=>mob('Pack mob'))}
 else{f.pool=Math.floor(rr(5,11));const k=Math.min(f.pool,Math.floor(rr(1,6)));f.pool-=k;x.mobs=Array.from({length:k},()=>mob('Enemy'))}
 x.targets=x.mobs.length;f.x=x;return f;
}
function view(f){const x=f.x;return{wc:x.wc,fof:x.fof,coneT:Math.max(0,Math.round(x.cd.CC)),ib:Math.max(0,Math.round(x.ib)),mana:Math.max(0,Math.round(x.mana)),hp:Math.round(x.hp),targets:x.targets,
 fbc:x.fbc,il:x.cd.IL<=0&&G.has('Ice Lance'),cs:x.cd.CS<=0&&G.has('Cold Snap'),evo:x.cd.EV<=0,gem:x.cd.GEM<=0,moving:x.moving,hit:x.hit,
 cdT:Object.fromEntries(Object.entries(x.cd as Record<string, number>).map(([k,v])=>[k,Math.max(0,v)])),fid:f.id,mobs:x.mobs.map(m=>({...m,hp:Math.max(3,Math.round(m.hp))}))}}
const DMG=['FB','IL','CC','BZ'];
/* Winter's Chill lands 20% per rank on a Frostbolt or a frozen Ice Lance (WoWSims Forever); at 5 ranks it always lands and takes no roll. */
/* With fewer than 5 ranks the debuff tops out at 4 stacks (none with 0 ranks), so Cone of Cold's 5-stack line stays closed, as the rules file says. */
const wcMax=()=>{const r=G.rank("Winter's Chill");return r>=5?5:r>0?4:0};
const wcLands=()=>{const r=G.rank("Winter's Chill");return r>=5||R()<.2*r};
function simStep(f,a){
 const x=f.x,ev=E.ev(EV_RATE[f.focus]||EV_RATE.raid),notes=[];
 const lance=a==='IL'&&x.fbc;
 let dt={FB:2.5,IL:lance?0:1.5,CC:1.5,IB:1.5,CS:0,BZ:8,GEM:0,EV:8,DEF:3,MOVE:2}[a]??1.5;
 const cost={FB:3.2,IL:2,CC:5,IB:4,BZ:9,DEF:3}[a]||0;
 x.mana-=cost;
 const wcBefore=x.wc,fofBefore=x.fof;
 // time passes while casting
 const tick=d=>{if(d<=0)return;x.wcT-=d;x.fofT-=d;x.ib-=d;for(const k in x.cd)x.cd[k]-=d;
  x.mana=Math.min(100,x.mana+.6*d);
  if(x.wc&&x.wcT<=0){x.wc=0;notes.push('Winter\'s Chill fell off')}
  if(x.fof&&x.fofT<=0){x.fof=0;notes.push('Fingers of Frost faded')}
  if(x.ib<0)x.ib=0};
 if(CDMAX[a])x.cd[a]=CDMAX[a];
 if(a==='EV'){tick(dt);x.mana=Math.min(100,x.mana+60);x.cd.EV=CDMAX.EV}else tick(dt);
 // effects on landing
 if(a==='FB'){
  if(wcLands()){x.wc=Math.min(wcMax(),x.wc+1);x.wcT=15}
  if(x.fof>0)x.fof--;                       // the cast uses one charge: the target counts as frozen
  if(R()<.075*G.rank('Fingers of Frost')){x.fof=2;x.fofT=15;notes.push('Fingers of Frost procced')}
  x.fbc=x.fof>0;                           // Ice Lance can go in while this Frostbolt is casting
 }else if(a==='IL'){
  if(lance||fofBefore>0){x.fof=Math.max(0,x.fof-1);if(wcLands()){x.wc=Math.min(wcMax(),x.wc+1);x.wcT=15}notes.push('Ice Lance hit a "frozen" target')}
  x.fbc=false;
 }else x.fbc=false;
 if(a==='CC'){x.wc=0;x.wcT=0}
 if(a==='CS'){x.cd.CC=0;notes.push('Cone of Cold is ready again')}
 if(a==='IB'){x.ib=60;notes.push('Ice Barrier is up for a minute')}
 if(a==='GEM'){x.mana=Math.min(100,x.mana+17);x.cd.GEM=CDMAX.GEM}
 if(a==='DEF'){x.hit=false}
 if(a==='MOVE'){x.moving=false}
 x.mana=Math.max(0,x.mana);
 // the fight moves on
 if(dt>0){
  if(x.moving&&a!=='MOVE'){if(R()<.6)x.moving=false}else if(!x.moving&&R()<ev.mv){x.moving=true;notes.push('you need to move')}
  const hitP=ev.hit*(f.focus==='world'?1+.25*(x.mobs.length-1):1);
  if(x.hit){if(R()<.4)x.hit=false}else if(a!=='DEF'&&R()<hitP){x.hit=true;notes.push('you\'re taking damage')}
  x.hp=Math.max(6,Math.min(100,x.hp+(x.hit?-rr(5,14):rr(2,6))*dt/1.5));
 }
 // damage to the enemies: only when the action actually damages them
 const hurts=DMG.includes(a);
 const W={FB:1,IL:lance||fofBefore>0?2.2:.7,CC:.6+.5*wcBefore}[a]||0,T=x.mobs[0],fo=f.focus,g=dt/1.5;
 if(a==='CC')x.mobs.forEach(m=>{if(m!==T)m.hp-=m.boss?rr(1,2):fo==='world'?rr(5,8):rr(4,7)});
 if(a==='BZ')x.mobs.forEach(m=>m.hp-=m.boss?rr(1,2):fo==='world'?rr(6,9):rr(5,8));
 if(T&&W)T.hp-=T.boss?W*rr(2,3):W*(fo==='world'?rr(9,13):rr(6,9));
 if(hurts&&fo==='raid')x.mobs.forEach(m=>m.hp-=m.boss?rr(.4,.8)*dt:rr(7,12)*g);
 if(hurts&&fo==='dungeon')x.mobs.forEach(m=>m.hp-=rr(1.5,3)*g);
 const dead=x.mobs.filter(m=>m.hp<=0);
 if(dead.length){x.mobs=x.mobs.filter(m=>m.hp>0);f.kills+=dead.length;
  notes.push(dead.some(m=>m.boss)?'the Boss is dead':dead.length>1?`${dead.length} enemies died`:`${dead[0].n==='Pack mob'?'a pack mob':dead[0].n==='Add'?'an add':'an enemy'} died`)}
 // reinforcements
 if(fo==='raid'){const b=x.mobs.find(m=>m.boss);if(b&&x.mobs.length===1&&b.hp>15&&b.hp<85&&dt>0&&R()<.06){const k=R()<.7?1:Math.floor(rr(2,4));for(let i=0;i<k;i++)x.mobs.push({id:++f.mid,n:'Add',hp:100});notes.push(k>1?`${k} adds join the fight`:'an add joins the fight')}}
 if(fo==='dungeon'&&!x.mobs.length&&f.packs>0){f.packs--;f.packN++;x.mobs=Array.from({length:Math.floor(rr(3,8))},()=>({id:++f.mid,n:'Pack mob',hp:rr(90,100)}));notes.push('the next pack is pulled')}
 if(fo==='world'&&f.pool>0&&x.mobs.length<5&&(!x.mobs.length||(dt>0&&R()<.12))){const k=Math.min(f.pool,5-x.mobs.length,x.mobs.length?1:Math.floor(rr(1,4)));for(let i=0;i<k;i++)x.mobs.push({id:++f.mid,n:'Enemy',hp:rr(90,100)});f.pool-=k;notes.push(k>1?`${k} more enemies join`:'another enemy joins')}
 x.targets=x.mobs.length;
 if(!x.mobs.length||f.n>=150){f.over=1;notes.push('all enemies are dead')}
 f.t+=dt;f.n++;
 const txt=`${SP[a].n}${dt>0?` (${dt%1?dt.toFixed(1):dt} s)`:' (off the GCD)'}`;
 f.log=`Last: ${txt}${notes.length?' · '+notes.join(' · '):''}`;
}
function genState(focus){
 const s={...DEF_ST};
 s.wc=Math.min(pick([0,1,2,3,4,5,5,5]),wcMax()); s.fof=pick([0,0,0,1,2]); s.fbc=s.fof>0&&ch(.6);
 s.coneT=pick([0,0,0,3,5,7,10]); s.ib=ch(.2)?0:pick([2,3,10,30,60]);
 s.mana=pick([8,15,25,35,45,55,65,75,85,95]); s.hp=ch(.15)?pick([15,25,30]):pick([50,70,85,100]);
 s.targets=ch(.78)?pick([1,1,1,2]):rnd(3,8);
 s.il=ch(.8)&&G.has('Ice Lance');s.cs=ch(.35)&&G.has('Cold Snap');s.evo=ch(.5);s.gem=ch(.3);
 s.moving=ch(.1);s.hit=ch(.3);
 if(focus==='st'){s.targets=pick([1,1,2]);s.moving=false;s.hp=Math.max(s.hp,60);if(s.mana<40)s.gem=false}
 if(focus==='aoe'){s.targets=rnd(3,8);s.hp=Math.max(s.hp,40)}
 if(focus==='trouble'){const t=pick(['mana','hp','move']);if(t==='mana'){s.mana=pick([5,10,15,20,25]);}if(t==='hp'){s.hp=pick([15,25,30]);s.hit=ch(.75)}if(t==='move')s.moving=true}
 return s;
}
/* ---------- practice ---------- */
const SESSION_N=20;
const CAT={
 safe:{n:'Survival and movement',r:['def','moveIL','moveCC','moveNone'],f:'world',tip:'Check the Situation row and your health bar before anything else. Under 35% health while taking damage: survive. Moving: only instants (Ice Lance with Fingers of Frost, Cone of Cold on a stacked target).'},
 mana:{n:'Mana management',r:['evo','gem'],f:'raid',tip:'Read the mana bar early. Under 60% with the Gem ready: Gem. Nearly empty: Evocation.'},
 aoe:{n:'AoE packs',r:['aoeCC','aoeIL','aoeCS','aoeIB','aoeBZ'],f:'dungeon',tip:'3 or more enemies: Cone of Cold on any Winter\'s Chill, Ice Lance on Fingers of Frost, Cold Snap to reset Cone, keep Ice Barrier up, Blizzard as the filler.'},
 procs:{n:'Spending Winter\'s Chill and Fingers of Frost',r:['cone','il','cs'],f:'raid',tip:'Cone of Cold only at 5 stacks. Ice Lance only while a Frostbolt is casting with a Fingers of Frost charge. Cold Snap right after Cone, when Cone has 7+ s left.'},
 upkeep:{n:'Ice Barrier and filler',r:['ib','fb'],f:'raid',tip:'Ice Barrier when it has 3 s or less left (about once a minute). Everything else is Frostbolt.'}
};
const catOf=r=>Object.keys(CAT).find(k=>CAT[k].r.includes(r));
function descState(s){const a=[];
 a.push(`${s.targets} ${s.targets===1?'enemy':'enemies'}`);a.push(`Winter's Chill ${s.wc}/5`);if(s.fof)a.push(`Fingers of Frost ${s.fof}${s.fbc?' (Frostbolt casting)':''}`);
 a.push(s.coneT?`Cone ready in ${s.coneT}s`:'Cone ready');a.push(s.ib?`Ice Barrier ${s.ib}s`:'no Ice Barrier');
 a.push(`mana ${s.mana}%`);if(s.hp<50)a.push(`health ${s.hp}%`);if(s.moving)a.push('moving');if(s.hit)a.push('taking damage');
 const r=[['il','Ice Lance'],['cs','Cold Snap'],['gem','Gem'],['evo','Evocation']].filter(([k])=>s[k]).map(x=>x[1]);
 a.push(r.length?'ready: '+r.join(', '):'nothing off cooldown');return a.join(' · ');}
const AGL={
 FB:'<g stroke="#fff" stroke-width="2.6" stroke-linecap="round"><path d="M20 5v30M7 12.5l26 15M7 27.5l26-15"/><path d="M16 7l4 4 4-4M16 33l4-4 4 4M7 17l5 1-2-5M33 23l-5-1 2 5M7 23l5-1-2 5M33 17l-5 1 2-5" fill="none"/></g>',
 IL:'<path d="M6 34L30 10" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/><path d="M26 6l8 0 0 8z" fill="#fff"/><path d="M10 30l-4 4" stroke="#7dd3fc" stroke-width="3" stroke-linecap="round"/><path d="M14 14l3 3M22 24l3 3" stroke="#fff" stroke-width="1.8" opacity=".6" stroke-linecap="round"/>',
 CC:'<path d="M5 20L35 7v26z" fill="#fff" opacity=".92"/><path d="M12 20l22-9M12 20l22 0M12 20l22 9" stroke="#2563eb" stroke-width="1.6" opacity=".6" fill="none"/>',
 IB:'<path d="M20 4l13 5v9c0 9-6 15-13 18C13 33 7 27 7 18V9z" fill="#fff" opacity=".95"/><g stroke="#0ea5e9" stroke-width="1.8" stroke-linecap="round" opacity=".7"><path d="M20 10v18M12 16l16 6M12 22l16-6"/></g>',
 CS:'<g fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round"><path d="M20 6v28M8 13l24 14M8 27l24-14"/><path d="M30 6a14 14 0 0 1 0 28" opacity=".6"/></g><path d="M30 34l-4-4 6-1z" fill="#fff"/>',
 BZ:'<g stroke="#fff" stroke-width="2.6" stroke-linecap="round"><path d="M9 6l4 10M18 4l4 12M27 6l4 10" opacity=".9"/><path d="M6 24l3 10M15 22l3 12M24 24l3 10M32 22l3 12" opacity=".6"/></g><ellipse cx="20" cy="36" rx="14" ry="3" fill="none" stroke="#fff" stroke-width="2"/>',
 EV:'<path d="M20 9c4 6 7 9.5 7 13.5a7 7 0 0 1-14 0C13 18.5 16 15 20 9z" fill="#fff"/><path d="M8 14a13 13 0 0 1 22-6M32 26a13 13 0 0 1-22 6" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".8"/><path d="M30 3v6h-6M10 37v-6h6" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" opacity=".8"/>',
 GEM:'<path d="M12 8h16l7 9-15 17L5 17z" fill="#fff" opacity=".95"/><path d="M5 17h30M12 8l4 9 4-9 4 9 4-9M16 17l4 17 4-17" fill="none" stroke="#0d7a5a" stroke-width="1.4" stroke-linejoin="round" opacity=".7"/>',
 DEF:'<path d="M20 4l13 5v9c0 9-6 15-13 18C13 33 7 27 7 18V9z" fill="#fff" opacity=".95"/><path d="M20 9l8 3v6c0 6-4 10-8 12" fill="none" stroke="#475569" stroke-width="2" opacity=".6"/>',
 MOVE:'<g fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M14 20h20M26 12l8 8-8 8"/><path d="M5 14h7M3 20h6M5 26h7" opacity=".6"/></g>'
};
const BAR1=['FB','IL','CC','IB','CS','BZ','EV'],BAR2=['GEM','DEF','MOVE'];
const GLY={
 wc:'<g stroke="#fff" stroke-width="2.6" stroke-linecap="round"><path d="M20 5v30M7 12.5l26 15M7 27.5l26-15"/></g><circle cx="20" cy="20" r="4" fill="#fff"/>',
 fof:'<path d="M12 36V16a3 3 0 0 1 6 0v-6a3 3 0 0 1 6 0v6a3 3 0 0 1 6 0v10c0 6-4 10-9 10z" fill="#fff"/><path d="M29 7l2 4 4 1-4 1-2 4-1-4-4-1 4-1z" fill="#bae6fd"/>',
 ib:'<path d="M20 4l13 5v9c0 9-6 15-13 18C13 33 7 27 7 18V9z" fill="#fff" opacity=".95"/><g stroke="#0ea5e9" stroke-width="1.8" stroke-linecap="round" opacity=".7"><path d="M20 10v18M12 16l16 6M12 22l16-6"/></g>'
};
const CDK={IL:'il',CS:'cs',EV:'evo',GEM:'gem'};
function cdTimes(){return{CC:1+Math.random()*9,IL:1+Math.random()*7,CS:20+Math.random()*450,EV:20+Math.random()*450,GEM:5+Math.random()*110}}
function spellFx(a){
 if(RM.matches)return;const plates=[...document.querySelectorAll('#pips .np:not(.dying)')];if(!plates.length)return;
 const t=plates[0];
 ({FB:()=>bolt('frost',t,300,0,()=>burst(t,'b-frost')),
   IL:()=>bolt('frost',t,160,0,()=>burst(t,'b-frost')),
   CC:()=>{nova('nova frostnova');plates.forEach((np,i)=>burst(np,'b-nova',i*30,false))},
   BZ:()=>plates.forEach((np,i)=>{burst(np,'b-frost',i*50);patch(np,1600,'frost',i*50)}),
   IB:()=>power('arcane'),CS:()=>power('arcane',true),EV:()=>power('arcane'),
   DEF:()=>{nova('nova frostnova');plates.forEach(np=>burst(np,'b-nova',0,false))}}[a]||(()=>{}))();
}
function renderRes(s,same){
 $('mpI').style.width=s.mana+'%';$('mpT').textContent=`${s.mana}%`;$('mpBar').title=`Mana ${s.mana}%`;
 E.renderSAO([{at:'inner',on:s.fof>0,id:'fof',c1:'#bae6fd',c2:'#0284c7',label:`Fingers of Frost ${s.fof}/2`},{at:'outer',on:s.wc>0,id:'wc',c1:'#a5f3fc',c2:'#0e7490',label:`Winter's Chill ${s.wc}/5`}]);
 $('auras').innerHTML=aura(s.wc>0,'wc','#a5f3fc','#0e7490','Winter\'s Chill','',s.wc)+
  aura(s.fof>0,'fof','#bae6fd','#0284c7','Fingers of Frost','',s.fof)+
  aura(s.ib>0,'ib','#7dd3fc','#075985','Ice Barrier',s.ib?`${Math.ceil(s.ib)}s`:'');
 const cd=(r,n,k)=>`<span class="cd ${r?'r':'n'}${r&&same&&!E.lastHud[k]?' justready':''}">${n}</span>`;
 $('cds').innerHTML=cd(s.coneT<=0,'Cone of Cold','cone')+cd(s.il,'Ice Lance','il')+cd(s.cs,'Cold Snap','cs')+cd(s.evo,'Evocation','evo')+cd(s.gem,'Mana Gem','gem');
 const IC={move:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="14" cy="4" r="2"/><path d="M8 21l3-6 3 2v5M6 12l3-4 4 1 3 4 3 1M11 15l-1-4"/></svg>',
  hit:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l2.5 6 6.5.5-5 4 1.8 6.5L12 15l-5.8 4 1.8-6.5-5-4 6.5-.5z"/></svg>',
  cast:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18M4 7.5l16 9M4 16.5l16-9"/></svg>'};
 const sit=(on,ic,c,yes,no)=>`<div class="sit${on?' on':''}" data-ic="${ic}" style="--sc:${c}">${IC[ic]}<span>${on?yes:no}</span></div>`;
 $('chips').innerHTML=sit(s.moving,'move','#2563eb','MOVING','Standing still')+sit(s.hit,'hit','#dc2626','TAKING DAMAGE','Not being hit')+
  sit(s.fbc,'cast','#0284c7','FROSTBOLT IN PROGRESS','No Frostbolt in progress');
}
function tutorSteps(o){
 const s={...o},aoe=s.targets>=3,L=[];
 const add=(area,q,a,mk,act?,sh?)=>L.push({area,q,a,mk,act,sh});
 const chk=(ok,act,area,need,miss,lab?)=>{add(area,lab||`${SP[act].n}?`,ok?`Yes: ${need}.`:`Not this one: ${miss.filter(Boolean).join(', ')}.`,ok?'y':'n',ok?act:null);return ok};
 const done=()=>L;
 const danger=s.hp<35&&s.hit;
 add(['hpBar','chips'],'Are you in danger?',`Health ${s.hp}%, ${s.hit?'taking damage':'not being hit'}. `+(danger?'Under 35% while being hit: survive first.':'Not under 35% while being hit, so keep going.'),danger?'y':'n',danger?'DEF':null);if(danger)return done();
 const mIL=s.fof>0&&s.il,mCC=s.wc===5&&s.coneT<=0;
 add(['chips'],'Are you moving?',s.moving?(mIL?'Yes: Ice Lance is instant and you have a Fingers of Frost charge.':mCC?'Yes: Cone of Cold is instant and ready with Winter\'s Chill at 5.':'Yes, and no instant is worth pressing.'):'No, so you can cast normally.',s.moving?'y':'n',s.moving?(mIL?'IL':mCC?'CC':'MOVE'):null);if(s.moving)return done();
 const evo=s.mana<20&&s.evo,gem=!evo&&s.mana<60&&s.gem;
 add(['mpBar','slot-EV','slot-GEM'],'Is mana an emergency?',evo?`Mana ${s.mana}% and Evocation ready: channel it.`:gem?`Mana ${s.mana}% is under 60% and the Mana Gem is ready: use it (off the GCD).`:`Mana ${s.mana}%. `+(s.mana<20?'Nearly empty, but Evocation isn\'t ready.':s.mana<60?'Under 60%, but the Mana Gem is on cooldown.':'No emergency.'),evo||gem?'y':'n',evo?'EV':gem?'GEM':null,s.mana<20?`mana ${s.mana}%, Evocation not ready`:s.mana<60?`mana ${s.mana}%, Mana Gem on cooldown`:`mana ${s.mana}%`);if(evo||gem)return done();
 add(['tgtF'],'How many enemies?',aoe?`${s.targets}: 3 or more, so the AoE rules apply.`:`${s.targets}: the single-target rules apply.`,'i',null,aoe?null:`${s.targets} ${s.targets===1?'enemy':'enemies'}, single target`);
 if(aoe){chk(mCC,'CC',['auras','cds'],'Winter\'s Chill is up and Cone of Cold is ready',[s.wc<1&&'no Winter\'s Chill',s.coneT>0&&'Cone of Cold is on cooldown'])||chk(s.fof>=1&&s.il,'IL',['auras'],'a Fingers of Frost charge makes Ice Lance a frozen hit',[s.fof<1&&'no Fingers of Frost',!s.il&&'Ice Lance is on cooldown'])||chk(s.cs&&s.coneT>=5,'CS',['cds'],'Cone of Cold has 5+ s left and Cold Snap is ready',[!s.cs&&'Cold Snap is on cooldown',s.coneT<5&&'Cone of Cold is almost back'])||chk(s.ib<=0,'IB',['auras'],'Ice Barrier is down',['Ice Barrier is up'])||chk(true,'BZ',['tgtF'],'Blizzard is the AoE filler',[],'Otherwise?');return done()}
 const C: [any, string, string[], string, any[], string?][]=[
  [s.cs&&s.coneT>=7,'CS',['cds'],'Cone of Cold has 7+ s left and Cold Snap is ready: reset it',[!s.cs&&'Cold Snap is on cooldown',s.cs&&s.coneT<7&&'Cone of Cold is almost back'],'Reset Cone of Cold?'],
  [s.wc===5&&s.coneT<=0,'CC',['auras','cds'],'Winter\'s Chill is at 5 stacks and Cone of Cold is ready',[s.wc<5&&`Winter's Chill is ${s.wc} of 5`,s.coneT>0&&'Cone of Cold is on cooldown'],'Cone of Cold at 5 stacks?'],
  [s.fof>=1&&s.fbc&&s.il,'IL',['auras','chips'],'Fingers of Frost is up while a Frostbolt is casting: Ice Lance goes in now',[s.fof<1&&'no Fingers of Frost',s.fof>=1&&!s.fbc&&'no Frostbolt is casting',!s.il&&'Ice Lance is on cooldown'],'Ice Lance during the Frostbolt cast?'],
  [s.ib<=3,'IB',['auras'],'Ice Barrier has 3 s or less left',['Ice Barrier has more than 3 s left'],'Refresh Ice Barrier?'],
  [true,'FB',['tgtF'],'nothing else is up: Frostbolt',[],'Otherwise?']];
 for(const c of C){if(chk(...c))break}
 return done();
}
/* ---------- cycle timeline ---------- */
const WL=17;
const WIN={
 std:[['IB',0,1.5,'Ice Barrier first: +15% Frost damage for a minute, and a shield'],['FB',1.5,4,'Frostbolt: Winter\'s Chill 1'],['FB',4,6.5,'Winter\'s Chill 2 · in this example, Fingers of Frost procs'],['IL',6.5,6.5,'Ice Lance with the last charge, during the next Frostbolt cast (off the GCD) · Winter\'s Chill 3','<b>Only with a Fingers of Frost proc.</b> Without it, skip the lance and keep casting Frostbolt: the next Frostbolt is simply one stack behind.'],['FB',6.5,9,'This cast uses one Fingers of Frost charge · Winter\'s Chill 4'],['FB',9,11.5,'Winter\'s Chill 5'],['CC',11.5,13,'Cone of Cold at 5 stacks: your second-biggest hit'],['FB',13,15.5,'The next cycle starts: Winter\'s Chill 1']],
 snap:[['FB',0,2.5,'Frostbolt: Winter\'s Chill 1'],['FB',2.5,5,'Winter\'s Chill 2'],['FB',5,7.5,'Winter\'s Chill 3'],['FB',7.5,10,'Winter\'s Chill 4'],['FB',10,12.5,'Winter\'s Chill 5'],['CC',12.5,14,'Cone of Cold at 5 stacks'],['CS',14,14,'Cold Snap, right after Cone (it has 7+ s left): Cone is ready again'],['FB',14,16.5,'Frostbolt again: Cone needs 5 new stacks, so Cold Snap pays most when stacks are high']]
};
function renderWin(){
 const L=WIN[E.wsel];
 $('tl').innerHTML=L.map(([a,t0,t1,,alt])=>t1===t0?`<div class="mark" style="left:${t0/WL*100}%;background:${SP[a].c}"><span style="color:${SP[a].c}">${a}</span></div>`:`<div class="blk${alt?' cond':''}" style="left:${t0/WL*100}%;width:${(t1-t0)/WL*100}%;background:${SP[a].c};color:${SP[a].t}" title="${SP[a].n}${alt?' (only with a proc)':''}">${a}${alt?'*':''}</div>`).join('');
 let st=0,segs=[],last=0;L.forEach(([a,,t1])=>{if(a==='FB'||a==='IL'){segs.push([last,t1,st]);last=t1;st=Math.min(5,st+1)}if(a==='CC'){segs.push([last,t1,st]);last=t1;st=0}});segs.push([last,WL,st]);
 $('stk').innerHTML=segs.filter(s=>s[1]>s[0]).map(([a,b,n])=>`<div style="width:${(b-a)/WL*100}%;background:color-mix(in srgb,${SP.FB.c} ${20+n*14}%,#2a2238)">${n?n+' stack'+(n>1?'s':''):'0'}</div>`).join('');
 $('ticks').innerHTML=[0,4,8,12,16].map(t=>`<span style="left:${t/WL*100}%">${t}s</span>`).join('');
 $('wtab').innerHTML=L.map(([a,t0,t1,n,alt])=>`<tr><td class="n">${t1===t0?t0.toFixed(1):t0.toFixed(1)+'–'+t1.toFixed(1)} s</td><td><span style="display:inline-block;width:12px;height:12px;border-radius:3px;background:${SP[a].c}"></span> ${SP[a].n}${alt?'*':''}</td><td>${n}${alt?`<div class="ifnot">${alt}</div>`:''}</td></tr>`).join('');
 $('tlNote').hidden=!L.some(x=>x[4]);
}
/* ---------- talent trees ---------- */
const EFF={
'Wand Specialization':'Wand damage +13% / +25%.',
'Improved Channeling':'Chance not to lose cast time when damaged: Arcane Missiles 20–100%; Arcane Blast and Arcane Wrath 14–70%.',
'Arcane Resilience':'Armor increased by 25% / 50% / 75% of your Intellect.',
'Arcane Subtlety':'Target spell resistance −8 / −15; Arcane threat −15% / −30%.',
'Magic Absorption':'All resistances +5 / +10; fully resisted spells restore 1% / 2% mana (max once per second).',
'Arcane Concentration':'2–10% chance on a damage spell hit to gain Clearcasting: your next damage spell costs no mana.',
'Missile Barrage':'Arcane Blast (20% / 40%) and some other spells (10% / 20%) can empower your next Arcane Missiles: half the channel time, no mana cost, faster missiles.',
'Arcane Geometry':'Arcane spell range +3 / +6 yards.',
'Arcane Impact':'Arcane spell crit chance +2% / +4% / +6%.',
'Arcane Blast':'Arcane damage. Each cast adds spell damage equal to a % of your Intellect (12% per stack on most data, 15% on some guides) and doubles its own mana cost. Stacks 4 times, lasts 18 sec.',
'Arcane Shielding':'Mana Shield mana lost per damage −17% / −33%; Mage Armor resistances +25% / +50%.',
'Improved Counterspell':'Counterspell also silences for 2 / 4 sec.',
'Arcane Meditation':'17% / 33% / 50% of your mana regeneration continues while casting. Requires 5/5 Arcane Concentration.',
'Arcane Wrath':'3.5 sec cast, 6 sec cooldown. Arcane damage plus spell damage equal to 5% of your maximum mana. Requires Arcane Blast.',
'Presence of Mind':'Your next Mage spell with a cast time under 10 sec is instant.',
'Arcane Mind':'Intellect +2% to +10%; Arcane spell crit damage bonus +20% to +100%.',
'Arcane Instability':'All spell damage +1% / +2% / +3% and spell crit chance +1% / +2% / +3%.',
'Arcane Power':'For 15 sec, spell damage +30% and mana cost +30%. Requires Presence of Mind.',
'Incineration':'+2% crit chance per rank (+10% at 5/5) for Fire Blast, Ice Lance, Arcane Blast and Scorch.',
'Accelerant':'−0.1 sec cast time per rank (−0.5 sec at 5/5) on Fireball, Frostfire Bolt and Arcane Wrath.',
'Ignite':'Fire spell crits burn the target for an extra share of the damage over 4 sec (40% at 5/5).',
'Flame Throwing':'Fire spell range +3 / +6 yards.',
'Impact':'Fire spells have a chance to stun the target.',
'Burning Soul':'Fire spells have up to a 70% chance not to lose cast time when you take damage; Fire threat up to −30%.',
'Improved Flamestrike':'Flamestrike crit chance increased.',
'Pyroblast':'Long-cast Fire nuke that also burns the target over 12 sec.',
'Improved Fire Blast':'Fire Blast cooldown −1 / −2 sec and longer range.',
'Improved Scorch':'Scorch can make the target take +3% Fire damage from you per stack (up to 5), for 30 sec.',
'Improved Fire Ward':'Fire Ward has a chance to reflect Fire spells.',
'Heating Up':'Non-periodic crits from Fireball, Frostfire Bolt, Fire Blast and Scorch cut your next Pyroblast\'s cast time by 25% per stack (up to 3). Fire Blast always gives 1 stack, 2 on a crit.',
'Master of Elements':'Fire and Frost crits refund part of the spell\'s mana cost.',
'Critical Mass':'Fire spell crit chance up to +6%.',
'Blast Wave':'Instant Fire damage to nearby enemies and a 50% slow for 6 sec. 45 sec cooldown.',
'Fire Power':'+3% Fire damage per Fire effect on the target (Fireball DoT, Improved Scorch, Ignite, Pyroblast DoT), up to +12%.',
'Combustion':'On use, each Fire hit raises your Fire crit chance by 10% until 3 non-periodic Fire crits land.',
'Frost Warding':'Improves Frost Armor, Ice Armor, Frost Ward and Ice Barrier; Frost Ward can negate a spell.',
'Improved Frostbolt':'−0.1 sec per rank on Frostbolt and Frost Blast cast time.',
'Precision':'+2% spell hit chance per rank (+6% at 3/3), for all schools.',
'Ice Shards':'+20% crit damage bonus per rank for Frost spells.',
'Frostbite':'Chill effects have a chance to freeze the target briefly.',
'Improved Frost Nova':'Frost Nova cooldown reduced.',
'Permafrost':'Chill effects last longer and slow more.',
'Frost Channeling':'Frost spell mana cost and threat reduced.',
'Improved Blizzard':'Blizzard applies a Chill that slows targets.',
'Ice Lance':'Instant Frost hit that deals 300% bonus damage to Frozen targets. 8 sec cooldown.',
'Arctic Reach':'Range and radius of several Frost spells increased.',
'Ice Block':'Encases you in ice: immune to attacks and spells, but you can\'t act.',
'Shatter':'Crit chance against Frozen targets increased.',
'Improved Cone of Cold':'Cone of Cold damage increased.',
'Cold Snap':'Resets the cooldowns of your other Frost spells.',
'Fingers of Frost':'Chill effects can make your next spell act as if the target were Frozen.',
"Winter's Chill":'Chance to stack a damage vulnerability on the target, used by Cone of Cold.',
'Ice Barrier':'Absorb shield; also +15% Frost damage for 1 min, +5% more while the shield holds.'
};
const TREES=[
 {n:'Arcane',c:'#7c4dff',t:[
  [['Wand Specialization',2,2,'Wand damage only. Every top Frost build takes it as a filler for the Arcane points that unlock Meditation.'],['Improved Channeling',0,5,'Cast pushback protection. A tier-1 filler.'],['Arcane Resilience',3,3,'Armor from Intellect. A tier-1 filler: you need the points to reach Arcane Meditation.']],
  [['Arcane Subtlety',2,2,'−15 target resistance on every spell, which is a few % more damage on all of your Frost casts too.'],['Magic Absorption',0,2,'Not in the top Frost builds.'],['Arcane Concentration',5,5,'10% Clearcasting. Frostbolt is a long cast, so free casts matter. Required for Arcane Meditation.'],['Missile Barrage',0,2,'Frostbolt can proc it (10 to 20%). Arcane Missiles then cost nothing, but in the sim pressing it on every proc loses damage unless mana is short. 46% of Frost Mages take it.']],
  [['Arcane Geometry',0,2,'Not in the top Frost builds.'],['Arcane Impact',3,3,'+6% Arcane crit. It does little for a Frost build and is mostly here as the 15th point that opens tier 4.'],['Arcane Blast',0,1,'12% of Frost Mages take it for the Missile Barrage chance. Not tested with the Frost list; this trainer treats those builds as approximate.']],
  [['Arcane Shielding',0,2,'Not in the top Frost builds.'],['Improved Counterspell',0,2,'Not in the top Frost builds.'],['Arcane Meditation',3,3,'50% mana regeneration while casting. Frostbolt spam is mana-hungry, so this is the build\'s mana engine.'],['Arcane Wrath',0,1,'Not in the top Frost builds.']],
  [['Presence of Mind',0,1,'Not in the top Frost builds.'],['Arcane Mind',0,5,'Not in the top Frost builds.']],
  [['Arcane Instability',0,3,'Not in the top Frost builds.']],
  [['Arcane Power',0,1,'Not in the top Frost builds.']]]},
 {n:'Fire',c:'#ea580c',t:[
  [['Incineration',0,5,'+10% crit on Ice Lance (and Fire Blast). Popular in Method\'s Pure ST build; a small damage gain, no rotation change.'],['Accelerant',0,5,'Not in the top Frost builds.']],
  [['Ignite',0,5,'Not in the top Frost builds.'],['Flame Throwing',0,2,'Not in the top Frost builds.'],['Impact',0,3,'Not in the top Frost builds.']],
  [['Burning Soul',0,3,'Not in the top Frost builds.'],['Improved Flamestrike',0,3,'Not in the top Frost builds.'],['Pyroblast',0,1,'Not in the top Frost builds.'],['Improved Fire Blast',0,2,'Not in the top Frost builds.']],
  [['Improved Scorch',0,3,'Not in the top Frost builds.'],['Improved Fire Ward',0,2,'Not in the top Frost builds.'],['Heating Up',0,1,'Not in the top Frost builds.'],['Master of Elements',0,3,'Not in the top Frost builds.']],
  [['Critical Mass',0,3,'Not in the top Frost builds.'],['Blast Wave',0,1,'Not in the top Frost builds.']],
  [['Fire Power',0,3,'Not in the top Frost builds.']],
  [['Combustion',0,1,'Not in the top Frost builds.']]]},
 {n:'Frost',c:'#38bdf8',t:[
  [['Frost Warding',0,2,'Defensive: stronger armors and Ice Barrier absorb.'],['Improved Frostbolt',5,5,'−0.5 s on Frostbolt (3.0 s to 2.5 s): the biggest single damage talent here, about 15% of your damage.'],['Precision',3,3,'+6% spell hit, needed for every spell. Against raid bosses each 1% hit is roughly 1% more damage.']],
  [['Ice Shards',5,5,'+100% Frost crit damage bonus at 5/5, about 14% of your damage.'],['Frostbite',0,3,'Adds a second chance at Fingers of Frost on Chill hits. Under 0.2% of damage in the sim.'],['Improved Frost Nova',0,2,'A shorter Frost Nova cooldown. Utility.'],['Permafrost',0,3,'Longer, stronger slows. Utility only: slows do nothing to a boss.']],
  [['Frost Channeling',3,3,'Frost spell mana cost −15%. Tiny damage value, real mana value.'],['Improved Blizzard',1,3,'One point to reach Ice Lance: the Chill on Blizzard is not used against bosses.'],['Ice Lance',1,1,'Instant hit worth 300% more against a "frozen" target. Spend it on Fingers of Frost while a Frostbolt is casting.']],
  [['Arctic Reach',0,2,'More range on Frostbolt and Ice Lance, a bigger Cone and Frost Nova. Quality of life.'],['Ice Block',0,1,'Your emergency button: immune to everything but you cannot act. A utility pick in most builds (89% take it).'],['Shatter',3,3,'+50% crit chance against Frozen targets at 3/3: your Fingers of Frost casts crit far more often.']],
  [['Improved Cone of Cold',3,3,'More Cone of Cold damage. Cone is about a quarter of your single-target damage, so it is worth it.'],['Cold Snap',1,1,'Resets Cone of Cold once per fight. Worth under 1% of damage, but free: every top build takes it.'],['Fingers of Frost',2,2,'15% chance per Chill to make your next 2 spells hit a target as if frozen. Without it you lose about a quarter of your damage.']],
  [["Winter's Chill",5,5,'Frostbolt adds a stack (100% at 5/5) that powers up your next Cone of Cold. Without it Cone loses a lot of damage and about a fifth of your total goes with it.']],[['Ice Barrier',1,1,'Absorb shield that also gives +15% Frost damage for a minute. Without it you lose about 15% of your damage.']]]}
];

/* leveling order: one point per level, 10–60 (Frost first: the cycle works from level 10; Arcane Meditation closes the build) */
const ORDER=[...Array(5).fill('Improved Frostbolt'),...Array(5).fill('Ice Shards'),...Array(3).fill('Precision'),...Array(3).fill('Frost Channeling'),'Improved Blizzard','Ice Lance',...Array(3).fill('Shatter'),...Array(3).fill('Improved Cone of Cold'),'Cold Snap',...Array(2).fill('Fingers of Frost'),...Array(5).fill("Winter's Chill"),'Ice Barrier',
 ...Array(2).fill('Wand Specialization'),...Array(3).fill('Arcane Resilience'),...Array(2).fill('Arcane Subtlety'),...Array(5).fill('Arcane Concentration'),...Array(3).fill('Arcane Impact'),...Array(3).fill('Arcane Meditation')];
const LWHY={
 'Improved Frostbolt':'Faster Frostbolt from the first point, and your main spell for the whole game.',
 'Ice Shards':'More crit damage on every Frost spell. Needs the 5 Frostbolt points first.',
 'Precision':'Spell hit. It is also needed to open the next Frost tiers.',
 'Frost Channeling':'Cheaper Frost spells, so you drink less.',
 'Improved Blizzard':'The one point that opens Ice Lance.',
 'Ice Lance':'Your instant: the first spell that rewards a Fingers of Frost proc.',
 'Shatter':'More crit on frozen targets. Opens Fingers of Frost.',
 'Improved Cone of Cold':'Stronger Cone, and its tier opens Fingers of Frost.',
 'Cold Snap':'A free reset of Cone of Cold once per fight.',
 'Fingers of Frost':'The proc that makes Ice Lance a 3x hit.',
 "Winter's Chill":'Frostbolt stacks power up your Cone of Cold. Needs 25 Frost points.',
 'Ice Barrier':'Capstone: a shield and +15% Frost damage for a minute.',
 'Wand Specialization':'Filler for the Arcane points that open Meditation.',
 'Arcane Resilience':'Filler (armor) on the way to Arcane Meditation.',
 'Arcane Subtlety':'Less target resistance on every spell.',
 'Arcane Concentration':'Clearcasting, and the gate for Arcane Meditation.',
 'Arcane Impact':'Filler: the 15th Arcane point that opens tier 4.',
 'Arcane Meditation':'Regen while casting. Frostbolt spam needs it.'
};

const whyOf=x=>x[3]||'Not part of this build.';

/* ---------- spellbook ---------- */
const PUR={rot:['Rotation','#7c4dff'],mana:['Mana & sustain','#0d9488'],surv:['Survival','#dc2626'],util:['Utility','#64748b'],trav:['Travel','#2563eb'],aoe:['AoE','#b45309']};
const REQ=[
 [1,'Arcane Intellect','mana','Keep it on yourself and your group. More Intellect means more mana and more crit.'],
 [1,'Fireball','rot','Your nuke until Frostbolt at 4.'],
 [1,'Frost Armor','surv','Armor and a chill on melee attackers. Your leveling armor until Ice Armor at 30.'],
 [4,'Conjure Water','mana','Free drinks for the whole journey. Buy every rank.'],
 [4,'Frostbolt','rot','Your main spell from level 4 to 60 (3.0 s cast, 2.5 s with Improved Frostbolt). Buy every rank the day you get it.'],
 [6,'Conjure Food','mana','Free food. Buy every rank.'],
 [6,'Fire Blast','util','An instant for fight-ending moments while leveling; not part of the level 60 cycle.'],
 [8,'Polymorph','util','Crowd control for extra pulls and dungeons.'],
 [10,'Frost Nova','surv','Roots everything around you; your main escape with Blink.'],
 [14,'Arcane Explosion','aoe','Fast AoE while leveling or when nothing else is up.'],
 [18,'Remove Lesser Curse','util','Decursing is a mage job in dungeons and raids.'],
 [20,'Blink','surv','Escapes stuns and roots and gets you out of melee.'],
 [20,'Evocation','mana','Refills mana between pulls and in long fights.'],
 [20,'Mana Shield','surv','Turns mana into a damage absorb when things go wrong.'],
 [20,'Blizzard','aoe','Your AoE filler on 3+ enemies at level 60.'],
 [24,'Counterspell','util','Your interrupt.'],
 [26,'Cone of Cold','rot','Your second-biggest hit once Winter\'s Chill is at 5 stacks. Buy every rank.'],
 [28,'Conjure Mana Agate','mana','Your first Mana Gem: instant mana, off the GCD.'],
 [30,'Ice Armor','surv','Replaces Frost Armor for leveling.'],
 [34,'Mage Armor','mana','Better mana regen; your armor for dungeons and raids.'],
 [38,'Conjure Mana Jade','mana','Bigger Mana Gem.'],
 [48,'Conjure Mana Citrine','mana','Bigger Mana Gem.'],
 [56,'Arcane Brilliance','util','Group-wide Arcane Intellect. Expected in raids.'],
 [58,'Conjure Mana Ruby','mana','Best Mana Gem.'],
 [tlv('Ice Lance'),'Ice Lance','rot','From your talent point. Instant hit that is worth triple on a Fingers of Frost target. Buy higher ranks as they come.',1],
 [tlv('Cold Snap'),'Cold Snap','rot','From your talent point. Resets Cone of Cold. A talent spell with no ranks.',1],
 [tlv('Ice Barrier'),'Ice Barrier','rot','From your talent point. Shield plus +15% Frost damage for a minute. Buy higher ranks as they come.',1]
];
const OPT=[
 [6,'Comprehend Scroll and Study','util','New Comprehension skill: decipher scrolls that drop from creatures for rewards.'],
 [12,'Slow Fall','util','Prevents fall damage. Handy in some dungeons and for shortcuts.'],
 [12,'Dampen Magic','util','Less damage and healing taken from spells. Situational.'],
 [18,'Amplify Magic','util','More healing received. Situational.'],
 [20,'Fire Ward','surv','Absorbs Fire damage. Pull it out on fire-heavy fights.'],
 [22,'Scorch','util','A cheap Fire cast for leveling. Not in the Frost cycle.'],
 [22,'Frost Ward','surv','Absorbs Frost damage.'],
 [24,'Frost Blast','surv','Cheap, fast 40% slow for kiting.'],
 [40,'Frostfire Bolt','util','Can help against Frost-resistant enemies. Not in the Frost cycle.'],
 [60,'Polymorph: Cow','util','A different look for Polymorph.'],
 [60,'Felfire','util','Listed at 60 by one source, without details yet. Check its tooltip at the trainer.']
];
const TRAV={A:[[20,'Teleport: Stormwind'],[20,'Teleport: Ironforge'],[30,'Teleport: Darnassus'],[40,'Portal: Stormwind'],[40,'Portal: Ironforge'],[50,'Portal: Darnassus']],
 H:[[20,'Teleport: Orgrimmar'],[20,'Teleport: Undercity'],[30,'Teleport: Thunder Bluff'],[40,'Portal: Orgrimmar'],[40,'Portal: Undercity'],[50,'Portal: Thunder Bluff']]};
/* ---------- sources ---------- */
const SRC=[
 ['Rotation and builds',[
  ['WoWSims Forever: Mage Frost rotation','https://github.com/wowsims/forever','The Frost action list this trainer follows (dev-time check; see docs/forever-mage-frost/README.md)'],
  ['thott.bot: Frost Mage builds (Blizzard character data)','https://thott.bot','Pick rates for every Frost talent, counted 2026-12-05; the 18/0/33 build is the most common'],
  ['Method: Frost Mage talents and builds','https://www.method.gg/wow-forever/class-guides/frost-mage/talents','Three builds (Cone and Meditation, Incineration Pure ST, Dungeon blend); updated 2026-12-02'],
  ['Method: Frost Mage rotation and playstyle','https://www.method.gg/wow-forever/class-guides/frost-mage/rotation-and-playstyle','Single-target priority list; its Arcane Missiles on Missile Barrage line is a note here, not a rule (see the Learn page)'],
  ['Kami Labs: Frost Mage build','https://kami-labs.fr/en/wow-forever/build-mage-givre-wow-forever/','A second build page'],
  ['Warcraft Tavern: Frost Mage guide','https://www.warcrafttavern.com/forever/guides/frost-mage/','General guide']]],
 ['Spells and trainer',[
  ['thott.bot: Frostbolt','https://thott.bot','Cast times and ranks from the game files (build 1.60.1)'],
  ['Conquest Capped: Mage abilities by level','https://conquestcapped.com/guides/wow-forever/wow-forever-mage-abilities/','Spellbook levels'],
  ['Metabot: Mage changes in Forever','https://metabot.gg/en/wow-forever/changes/mage','Frost Blast and new spells']]],
 ['Stats',[
  ['Warcraft Tavern: Mage guide (stat priority)','https://www.warcrafttavern.com/forever/guides/mage/','Stat priority, stat changes'],
  ['Wowhead: Mage talent calculator (Forever)','https://www.wowhead.com/forever/talent-calc/mage','Talent ranks and effects']]]
];

const ICONS = iconData.icons;
const NOGCD=['MOVE','CS','GEM'],SWEEP_SKIP=[],SWEEP_BLOCKED=['move'],GCD_MS=1500,GLOWTXT='Proc glows';
const MOVEBLOCK=['FB','BZ','EV'];
function blockOf(k,s){if(CDK[k]&&!s[CDK[k]])return'cd';if(k==='CC'&&s.coneT>0)return'cd';if(s.moving&&MOVEBLOCK.includes(k))return'move';return''}
const ERR={cd:'That spell is not ready yet',move:'You can\'t do that while moving'};
const glowOf=(k,s)=>(k==='IL'&&s.fof>0&&(s.fbc||s.moving))||(k==='CC'&&s.wc===5&&s.coneT<=0);

const WP={ inst: (k, a, b) => b === a || k === 'IL' || k === 'CC' || k === 'IB' || k === 'CS', bar: (t, a, b) => (t - a) / (b - a), text: (k, t, a, b, z) => SP[k].n + (z ? ' (instant)' : ` ${Math.max(0, b - t).toFixed(1)}`), end: 'Cycle over: start the next one' };
let FAC=store.get(NS+'fac','A')==='H'?'H':'A';
// The optional list adds the faction's teleports and portals, with an Alliance/Horde switch.
const SB={ ranks: 'spells', note: '<span class="lbl"> · Faded rows are above your level.</span>',
 opt: () => OPT.concat(TRAV[FAC].map(([l,n])=>[l,n,'trav',n.startsWith('Portal')?'Opens a portal for your group. Requires a reagent; a good gold maker.':'Instant trip to a capital. Saves your Hearthstone for questing.']).concat([[50,'Teleport: Dalaran','trav','New in Forever. One source lists it for Alliance races only, so check your trainer.']])),
 after: () => document.querySelectorAll('#sbFac button').forEach(b=>b.setAttribute('aria-pressed',String((b as HTMLElement).dataset.f===FAC))),
 save: () => store.set(NS+'fac',FAC),
 mount: renderSB => $('sbFac').addEventListener('click',e=>{const b=(e.target as HTMLElement).closest('button');if(b){FAC=b.dataset.f;renderSB()}}) };
// What the shared HUD reads: class frame, resource bar colour, simulated damage per press (K), enemy plates.
const CLS={cls:'Mage',col:'#3FC7EB'},RESCLS='mp',PRESSDMG={FB:1.85,IL:2.1,CC:3.45,IB:0,CS:0,BZ:0.5,EV:0,GEM:0,DEF:0,MOVE:0},DMGSRC='Damage per press is the average per cast in a WoWSims Forever level 60 Frost sim, in thousands (Cone of Cold at full stacks is about 3.4). Blizzard is a scaled estimate.',NOPICK=false;
/* cast times in seconds: Frostbolt 3.0 s base minus Improved Frostbolt 5/5, from the game files via thott.bot (build 1.60.1, 2026-12-05); 0 = instant */
const CAST={FB:2.5,IL:0,CC:0,IB:0,CS:0,BZ:8,GEM:0};
/* ---------- build gates and tiers (core/foreverGate.ts; rules mirror docs/forever-mage-frost/frost-rules.json) ----------
   The build in force (the trainer's own, or one imported on the Build tab) decides which spells exist, how often
   Winter's Chill and Fingers of Frost land, and the build's tier. */
const G=buildGate(NS,TREES as any);
const TIER=()=>G.tier(TIER_RULES);
return { CAST, CLS, RESCLS, PRESSDMG, DMGSRC, NOPICK, WP, WL, WIN, SB, whyOf, NOGCD, SWEEP_SKIP, SWEEP_BLOCKED, GCD_MS, GLOWTXT, blockOf, ERR, glowOf, renderRes, MAPSTEP: { wc: 1, mana: 5, hp: 5 }, SPELL: 'spell', RESTXT: { sharp: 'switch to All situations', harder: 'All situations with the GCD timer on' }, ICONS, tag, tlv, NS, SP, MX, MY, RULE, decide, NUDGE, VARS, BOOL, DEF_ST, CDMAX, EV_RATE, newFight, view, DMG, simStep, genState, SESSION_N, CAT, catOf, descState, AGL, BAR1, BAR2, GLY, CDK, cdTimes, spellFx, tutorSteps, MAPN, renderWin, EFF, TREES, TIER, ORDER, LWHY, PUR, REQ, OPT, TRAV, get FAC() { return FAC; }, set FAC(v) { FAC = v; }, SRC };
}
