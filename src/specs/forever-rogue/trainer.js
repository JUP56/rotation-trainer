import { iconWith, auraWith } from '../../core/icons.js';

export function ROGUE(){
const NS='sr.';
const SP={
 HEM:{n:'Hemorrhage',k:'1',c:'#e11d48',t:'#fff'}, SHK:{n:'Shank',k:'2',c:'#a16207',t:'#fff'},
 GAR:{n:'Garrote',k:'3',c:'#7f1d1d',t:'#fff'}, AMB:{n:'Ambush',k:'4',c:'#312e81',t:'#fff'},
 GS:{n:'Ghostly Strike',k:'5',c:'#a78bfa',t:'#1b1428'}, PRE:{n:'Premeditation',k:'6',c:'#0d9488',t:'#fff'},
 SND:{n:'Slice and Dice',k:'7',c:'#facc15',t:'#1b1428'}, RUP:{n:'Rupture',k:'8',c:'#b91c1c',t:'#fff'},
 DM:{n:'Death Mark',k:'9',c:'#4a044e',t:'#fff'}, EVI:{n:'Eviscerate',k:'0',c:'#fb923c',t:'#1b1428'},
 TEA:{n:'Thistle Tea',k:'Q',c:'#65a30d',t:'#fff'}, POOL:{n:'Pool energy (wait)',k:'W',c:'#64748b',t:'#fff'},
 KICK:{n:'Kick',k:'E',c:'#0284c7',t:'#fff'}, DEF:{n:'Survive: Evasion + Feint',k:'R',c:'#94a3b8',t:'#1b1428'},
 MOVE:{n:'Get back in range',k:'T',c:'#475569',t:'#fff'}
};
const COST={HEM:30,SHK:5,GAR:30,AMB:60,GS:40,PRE:0,SND:25,RUP:25,DM:25,EVI:35,TEA:0,POOL:0,KICK:25,DEF:0,MOVE:0};
const FIN=['SND','RUP','DM','EVI'],MELEE=['HEM','SHK','GAR','AMB','GS','RUP','EVI','KICK'];
const RULE={
 def:'Health under 35% while you\'re being hit: survive first. Evasion (+50% dodge), Feint to drop threat, then a Healthstone or potion off the GCD. Damage can wait two seconds.',
 move:'You\'re out of melee range: every ability you\'d press fails. Get back to the target (Sprint if it\'s far) and keep pooling energy on the way; it regenerates while you run.',
 kick:'The enemy is casting and Kick is ready: interrupt it (off the GCD, 25 energy). A landed cast usually costs the group more than one global cooldown of damage.',
 preSt:'Still in Stealth with Premeditation ready: press it first. 2 free combo points, no energy, and it doesn\'t break Stealth, so your opener lands at 4 combo points.',
 opener:'In Stealth on a target that will live a while: open with Garrote. Dirty Deeds makes it cost 30 energy, Initiative gives 2 combo points, and Blood Splatter makes the bleed last 27 s.',
 ambSt:'In Stealth on a target that will die within about 9 s: a bleed won\'t finish ticking, so open with Ambush for the big upfront hit (2 combo points with Initiative).',
 tea:'Death Mark is storing damage and you\'re low on energy: Thistle Tea now (off the GCD, +100 energy) so every point of it is spent inside the Mark.',
 snd:'Slice and Dice is down or about to fall off and you have combo points: put it back up. +30% attack speed, and your white hits are the biggest single slice of a Subtlety rogue\'s damage.',
 shank:'Shank is ready and you\'re at 3 combo points or fewer: press it. It costs 5 energy, gives 25 back and 2 combo points with Boot Knife. Never at 4–5 points, where the points would be wasted.',
 pre:'Premeditation is ready and you\'re at 3 combo points or fewer: 2 free combo points for no energy. Use it on cooldown, but not at 4–5 points.',
 rup:'5 combo points and Rupture is missing or under 4 s, on a target that will live 12 s+: Rupture now. 22 s with Blood Splatter, +30% from Serrated Blades, and it counts double inside Death Mark.',
 snd5:'5 combo points with Slice and Dice under 5 s: refresh it now at full length (about 30 s) rather than letting it drop and rebuilding it later at fewer points.',
 dm:'5 combo points, Rupture, Garrote and Hemorrhage all up, the target lives 6 s+ and you have energy to spend: Death Mark. It stores 60% of your damage (bleeds count double) and releases it after 6 s.',
 poolDM:'Death Mark is ready at 5 combo points, but you\'d enter it with under 80 energy and no Thistle Tea. Pool close to the cap first: the Mark only stores what you do during its 6 s, so go in with energy to spend.',
 evi:'5 combo points with Slice and Dice and Rupture both healthy and Death Mark not usable: spend them on Eviscerate. Sitting at 5 points wastes every point you build after.',
 eviShort:'5 combo points on a target that dies in under 12 s: Rupture wouldn\'t finish, so Eviscerate. Spend points before the target dies; combo points vanish with it.',
 garGW:'Ghostly Strike\'s window is open and Garrote is missing or under 6 s: reapply Garrote without Stealth. It\'s one of your strongest bleeds and counts double inside Death Mark.',
 ambGW:'Ghostly Strike\'s window is open and Garrote is healthy: Ambush, your biggest single hit (+45% crit from Improved Ambush), usable without Stealth for 7 s.',
 gs:'Ghostly Strike is ready and you need its window: Garrote is missing or under 6 s, or Death Mark is storing damage. It opens 7 s where Garrote or Ambush work without Stealth.',
 hemo:'Nothing else applies and the Hemorrhage debuff is missing or under 3 s: Hemorrhage. It builds a point and makes your Rupture and Garrote hit 15% harder for 15 s.',
 build:'Nothing else applies: Hemorrhage to build combo points. It\'s your builder (30 energy with Efficient Strikes) and keeps the bleed debuff rolling.'
};
const ruleTx=r=>{if(!r.startsWith('pool:'))return RULE[r];const k=r.slice(5);
 return k==='AMB'?'Ghostly Strike\'s window is open but Ambush costs 60 energy. Pool: energy comes back at 10 per second and the window lasts 7 s, so a second or two of waiting still lands it. Don\'t waste the window on a weaker builder.'
 :k==='GAR'?'Garrote is the right press, but you don\'t have the 30 energy yet. Pool for a moment rather than breaking Stealth or wasting the window on something weaker.'
 :`The right press is ${SP[k].n} (${COST[k]} energy) and you don't have the energy yet. Pool: wait for it to come back (10 per second) instead of pressing something weaker that would delay it.`};
function decide(o){
 const s={...o};
 const need=(a,r)=>s.energy>=COST[a]?[a,r]:['POOL','pool:'+a];
 if(s.hp<35&&s.hit) return['DEF','def'];
 if(s.moving) return['MOVE','move'];
 if(s.cast&&s.kick&&s.energy>=25) return['KICK','kick'];
 if(s.st){
  if(s.pre&&s.cp<=3) return['PRE','preSt'];
  return s.ttd>=9?need('GAR','opener'):need('AMB','ambSt');
 }
 if(s.dmA>0&&s.tea&&s.energy<40) return['TEA','tea'];
 if(s.snd<2&&s.cp>=1) return need('SND','snd');
 if(s.shk&&s.cp<=3) return need('SHK','shank');
 if(s.pre&&s.cp<=3) return['PRE','pre'];
 if(s.cp>=5){
  if(s.rup<4&&s.ttd>=12) return need('RUP','rup');
  if(s.snd<5) return need('SND','snd5');
  if(s.dm&&s.ttd>=6&&s.rup>=4&&s.gar>0&&s.hemo>0) return s.energy>=80||s.tea?need('DM','dm'):['POOL','poolDM'];
  return need('EVI',s.ttd<12?'eviShort':'evi');
 }
 if(s.gw>0){
  if(s.gar<6&&s.ttd>=9) return need('GAR','garGW');
  return need('AMB','ambGW');
 }
 if(s.gs&&s.ttd>=9&&(s.gar<6||s.dmA>0)) return need('GS','gs');
 return need('HEM',s.hemo<3?'hemo':'build');
}
const NUDGE={
 def:'Your health is under 35% and you\'re being hit. Damage can wait.',
 move:'Look at the Situation row. Can any of your abilities reach the target right now?',
 kick:'The enemy is casting something, and you have an interrupt that\'s off the GCD.',
 preSt:'You\'re still in Stealth, and one cooldown gives combo points without breaking it.',
 opener:'You\'re in Stealth on a target that will live a while. Which opener leaves a long bleed behind?',
 ambSt:'You\'re in Stealth on a target that won\'t live long enough for a bleed to finish. Which opener hits hardest up front?',
 tea:'Your big storing cooldown is running and you\'re low on energy. Something off the GCD refills it.',
 snd:'Check your buff bar: one of your buffs is down or about to fall off, and you have combo points.',
 shank:'You\'re at 3 combo points or fewer, and a cheap ability that refunds energy and gives 2 points is ready.',
 pre:'You\'re at 3 combo points or fewer, and a cooldown that gives free points is ready.',
 rup:'5 combo points. Check the target\'s debuffs: one finisher-applied bleed is missing or almost gone.',
 snd5:'5 combo points, and your attack speed buff has under 5 s left.',
 dm:'5 combo points, all three bleeds are up, the target will live a while and you have energy. Which finisher stores damage?',
 poolDM:'5 combo points and Death Mark is ready, but look at your energy bar. What would you spend during the Mark?',
 evi:'5 combo points, both finisher-applied effects are healthy and the storing finisher isn\'t an option.',
 eviShort:'5 combo points, but the target won\'t live long enough for a bleed to finish.',
 garGW:'The Ghostly Strike window is open. Check the target\'s debuffs: which bleed can you reapply right now?',
 ambGW:'The Ghostly Strike window is open and your Garrote is healthy. Which stealth-only attack hits hardest?',
 gs:'Your Garrote is missing or low (or the Mark is storing), and the ability that lets you use stealth attacks in combat is ready.',
 hemo:'Nothing special applies. Check the target\'s debuffs: which builder keeps a debuff rolling?',
 build:'Nothing special applies. Build combo points.'
};
const nudge=r=>r.startsWith('pool:')?`The right ability costs ${COST[r.slice(5)]} energy. Look at your energy bar.`:NUDGE[r];
function hintsFor(s){
 const[,rule]=decide(s);const danger=s.hp<35&&s.hit;const H=[];
 H.push(danger?'Start with the Situation row and your health bar. Is it safe to keep attacking at all?':s.moving?'Look at the Situation row. Are you in melee range?':s.cast?'Look at the Situation row: the enemy is casting.':'You\'re not in danger, in range, and nothing needs interrupting: this is a normal rotation decision.');
 if(!danger&&!s.moving)H.push(s.st?'You\'re still in Stealth (check the buff bar), so this is an opener decision.':`Combo points: ${s.cp} of 5. At 5, look at finishers; at 3 or fewer, look at the cheap point generators on cooldown.`);
 if(!danger&&!s.moving&&!s.st)H.push(`Energy is ${s.energy}. Every ability shows its cost: an ability that's dimmed blue on the bar can't be afforded yet.`);
 if(!danger&&!s.moving&&!s.st)H.push(`Target debuffs: Rupture ${s.rup?s.rup+' s':'missing'}, Garrote ${s.gar?s.gar+' s':'missing'}, Hemorrhage ${s.hemo?s.hemo+' s':'missing'}. Slice and Dice ${s.snd?s.snd+' s':'down'}. Target lives about ${s.ttd} s.`);
 H.push(nudge(rule));return H;
}
const VARS={
 cp:{l:'Combo points',v:[0,1,2,3,4,5]},
 energy:{l:'Energy',v:[100,90,80,70,60,50,40,30,20,10,0]},
 snd:{l:'Slice and Dice (s)',v:[0,1,2,3,4,5,6,10,15,20,30]},
 rup:{l:'Rupture (s)',v:[0,1,2,3,4,5,6,10,15,22]},
 gar:{l:'Garrote (s)',v:[0,2,4,5,6,8,12,18,27]},
 hemo:{l:'Hemorrhage debuff (s)',v:[0,1,2,3,5,8,12,15]},
 ttd:{l:'Target lives (s)',v:[3,5,6,8,9,11,12,15,20,40,90]},
 gw:{l:'Ghostly window (s)',v:[0,1,2,3,4,5,6,7]},
 dmA:{l:'Death Mark storing (s)',v:[0,1,2,3,4,5,6]},
 hp:{l:'Health %',v:[100,80,60,40,30,20,10]}
};
const BOOL={dm:'Death Mark ready',gs:'Ghostly Strike ready',shk:'Shank ready',pre:'Premeditation ready',tea:'Thistle Tea ready',kick:'Kick ready',st:'In Stealth',moving:'Out of range',hit:'Taking damage',cast:'Enemy casting'};
const $=id=>document.getElementById(id);
const store={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1)), ch=p=>Math.random()<p, pick=a=>a[Math.floor(Math.random()*a.length)];

/* ---------- map ---------- */
const MX='cp',MY='energy';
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

/* ---------- state ---------- */
const DEF_ST={cp:3,energy:60,snd:12,rup:10,gar:14,hemo:8,gw:0,dmA:0,ttd:90,hp:90,targets:1,st:false,dm:true,gs:false,shk:false,pre:false,tea:true,kick:true,moving:false,hit:false,cast:false};
let mapSt=store.get(NS+'map',{...DEF_ST}); let ax=store.get(NS+'ax',{x:MX,y:MY});
if(!VARS[ax.x]||!VARS[ax.y])ax={x:MX,y:MY};

/* ---------- combat simulator: each state follows from the last ---------- */
const CDMAX={SHK:10,PRE:120,GS:20,DM:10,TEA:300,KICK:10};
const R=Math.random,rr=(a,b)=>a+R()*(b-a);
const EV_RATE={raid:{mv:.04,hit:.06,cast:.03},dungeon:{mv:.05,hit:.1,cast:.1},world:{mv:.06,hit:.09,cast:.09}};
const FTN={raid:'Raid boss',dungeon:'Dungeon',world:'Open world'};
let FIGHT=null;
function newFight(focus){
 if(!EV_RATE[focus])focus='raid';
 const f={focus,t:0,n:0,adv:0,over:0,log:'You\'re in Stealth next to the target, at full energy. The pull starts with you.'};
 const x={hp:Math.round(rr(65,100)),e:100,cp:0,snd:0,rup:0,gar:0,hemo:0,gw:0,dmA:0,dmS:0,st:true,moving:false,hit:false,cast:false,
  cd:{SHK:0,PRE:R()<.15?rr(20,110):0,GS:0,DM:0,TEA:R()<.25?rr(30,280):0,KICK:0}};
 f.id=Math.random();f.mid=0;f.kills=0;
 const mob=n=>({id:++f.mid,n,hp:n==='Boss'?100:rr(90,100)});
 if(focus==='raid'){x.mobs=[{...mob('Boss'),boss:1}]}
 else if(focus==='dungeon'){f.packs=Math.floor(rr(2,4))-1;f.packN=1;f.packT=f.packs+1;x.mobs=[{...mob('Elite'),k:2.2},...Array.from({length:Math.floor(rr(1,4))},()=>mob('Pack mob'))]}
 else{f.pool=Math.floor(rr(3,5));const k=Math.min(f.pool,Math.floor(rr(1,3)));f.pool-=k;x.mobs=Array.from({length:k},()=>mob('Enemy'))}
 x.targets=x.mobs.length;f.x=x;return f;
}
function fightProg(f){if(!f)return'';const x=f.x;
 if(f.focus==='raid'){const b=x.mobs.find(m=>m.boss);return b?`Boss at ${Math.max(1,Math.round(b.hp))}%`+(x.mobs.length>1?` · ${x.mobs.length-1} add${x.mobs.length>2?'s':''}`:''):'Boss down · finishing the adds'}
 if(f.focus==='dungeon')return`Pack ${f.packN} of ${f.packT} · ${x.mobs.length} left`;
 return`${x.mobs.length+f.pool} enem${x.mobs.length+f.pool===1?'y':'ies'} left`}
// how fast the current target loses health (% per second), used for the "target lives" estimate
function rateOf(f,m){const fo=f.focus;if(m.boss)return 1.4;if(fo==='raid')return 9;if(fo==='dungeon')return 7/(m.k||1);return 5}
const sec=v=>Math.max(0,Math.ceil(v-.05));
function view(f){const x=f.x,T=x.mobs[0];
 return{energy:Math.floor(x.e),cp:x.cp,snd:sec(x.snd),rup:sec(x.rup),gar:sec(x.gar),hemo:sec(x.hemo),gw:sec(x.gw),dmA:sec(x.dmA),
 ttd:T?Math.max(1,Math.round(T.hp/rateOf(f,T))):0,hp:Math.round(x.hp),targets:x.targets,st:x.st,
 dm:x.cd.DM<=0,gs:x.cd.GS<=0,shk:x.cd.SHK<=0,pre:x.cd.PRE<=0,tea:x.cd.TEA<=0,kick:x.cd.KICK<=0,moving:x.moving,hit:x.hit,cast:x.cast,
 cdT:Object.fromEntries(Object.entries(x.cd).map(([k,v])=>[k,Math.max(0,v)])),fid:f.id,mobs:x.mobs.map(m=>({...m,hp:Math.max(3,Math.round(m.hp))}))}}
const SC_B=.27,SC_D=1.1,SC_W=2.2;
const DMG=['HEM','SHK','GAR','AMB','GS','RUP','DM','EVI','KICK'];
function simStep(f,a,rule){
 const x=f.x,ev=EV_RATE[f.focus]||EV_RATE.raid,notes=[],fo=f.focus;
 const T=x.mobs[0];
 let dt={PRE:0,TEA:0,KICK:0,MOVE:2}[a]??1;
 if(a==='POOL'){const need=rule==='poolDM'?80:COST[(rule||'').slice(5)]||40;dt=Math.min(3,Math.max(1,Math.ceil((need-x.e)/10)))}
 const n=x.cp;
 x.e-=COST[a]||0;
 if(CDMAX[a])x.cd[a]=CDMAX[a];
 // direct damage (in "% of a boss" units before scaling)
 let direct={HEM:1.3,SHK:.6,GAR:.5,AMB:3.6,GS:1.6,EVI:.75*n,DM:.4,KICK:.15}[a]||0;
 // what the press does
 const ruth=()=>{x.cp=R()<.6?1:0;if(x.cp)notes.push('Ruthlessness gave a combo point')};
 if(a==='HEM'){x.cp=Math.min(5,x.cp+1);x.hemo=15}
 if(a==='SHK'){x.e+=25;x.cp=Math.min(5,x.cp+2)}
 if(a==='GAR'){x.cp=Math.min(5,x.cp+2);x.gar=27;x.gw=0}
 if(a==='AMB'){x.cp=Math.min(5,x.cp+2);x.gw=0}
 if(a==='GS'){x.cp=Math.min(5,x.cp+1);x.gw=7;notes.push('Garrote and Ambush work without Stealth for 7 s')}
 if(a==='PRE'){x.cp=Math.min(5,x.cp+2)}
 if(a==='SND'){x.snd=(6+3*n)*1.45;ruth()}
 if(a==='RUP'){x.rup=12+2*n;ruth()}
 if(a==='DM'){x.dmA=6;x.dmS=0;x.dmF=.144*n;ruth();notes.push('Death Mark is storing damage')}
 if(a==='EVI'){ruth()}
 if(a==='TEA'){x.e=100}
 if(a==='KICK'){if(x.cast)notes.push('interrupted');x.cast=false}
 if(a==='DEF'){x.hit=false}
 if(a==='MOVE'){x.moving=false}
 if(DMG.includes(a)&&x.st){x.st=false}
 x.e=Math.max(0,Math.min(100,x.e));
 // time passes: energy, buffs, bleeds, damage over time
 const hemoX=x.hemo>0?1.15:1;let dot=0,auto=0;
 if(dt>0&&T&&!x.st){const ticks=t=>Math.max(0,Math.min(dt,t));
  auto=(x.moving?0:.9*dt*(x.snd>0?1.3:1));
  dot=(.55*ticks(x.rup)+.45*ticks(x.gar))*hemoX}
 if(dt>0){const before=x.e;x.e+=10*dt;if(x.e>100){if(before>=95)notes.push('energy capped: some regen was wasted');x.e=100}
  const fall=(k,name)=>{if(x[k]>0&&x[k]-dt<=0&&!x.st)notes.push(name)};
  fall('snd','Slice and Dice fell off');fall('rup','Rupture fell off');fall('gar','Garrote fell off');
  ['snd','rup','gar','hemo','gw'].forEach(k=>x[k]=Math.max(0,x[k]-dt));for(const k in x.cd)x.cd[k]-=dt}
 const mine=direct+auto+dot;
 if(x.dmA>0&&a!=='DM'){x.dmS+=(direct+auto+dot*2)*(x.dmF||.72)}
 if(a==='DM'){x.dmS+=0}
 // damage to the enemies (bosses take your share; trash takes more per hit)
 const sc=m=>m.boss?SC_B:fo==='world'?SC_W:SC_D;
 if(T)T.hp-=mine*sc(T)/(T.k||1);
 if(x.dmA>0&&dt>0){x.dmA-=dt;if(x.dmA<=0){x.dmA=0;if(T){T.hp-=x.dmS*sc(T)/(T.k||1);notes.push('Death Mark detonated')}x.dmS=0}}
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
  if(tgtDied){if(x.cp)notes.push(`${x.cp} combo point${x.cp>1?'s':''} lost with the target`);x.cp=0;x.rup=x.gar=x.hemo=x.dmA=x.dmS=0;x.cast=false}}
 // reinforcements
 if(fo==='raid'){const b=x.mobs.find(m=>m.boss);if(b&&x.mobs.length===1&&b.hp>15&&b.hp<85&&dt>0&&R()<.05){const k=R()<.7?1:2;for(let i=0;i<k;i++)x.mobs.push({id:++f.mid,n:'Add',hp:100});notes.push(k>1?`${k} adds join the fight`:'an add joins the fight')}}
 if(fo==='dungeon'&&!x.mobs.length&&f.packs>0){f.packs--;f.packN++;x.mobs=[{id:++f.mid,n:'Elite',hp:rr(95,100),k:2.2},...Array.from({length:Math.floor(rr(1,4))},()=>({id:++f.mid,n:'Pack mob',hp:rr(90,100)}))];
  x.st=true;x.e=100;x.cp=0;x.moving=x.hit=x.cast=false;x.snd=Math.max(0,x.snd-12);for(const k in x.cd)x.cd[k]-=12;notes.push('you restealth and the tank pulls the next pack')}
 if(fo==='world'&&f.pool>0&&x.mobs.length<5&&(!x.mobs.length||(dt>0&&R()<.08))){const k=Math.min(f.pool,5-x.mobs.length,x.mobs.length?1:Math.floor(rr(1,3)));for(let i=0;i<k;i++)x.mobs.push({id:++f.mid,n:'Enemy',hp:rr(90,100)});f.pool-=k;notes.push(k>1?`${k} more enemies join`:'another enemy joins')}
 x.targets=x.mobs.length;
 if(!x.mobs.length||f.n>=160){f.over=1;notes.push('all enemies are dead')}
 f.t+=dt;f.n++;
 const txt=a==='POOL'?`Pooled energy (${dt} s)`:`${SP[a].n}${dt>0?` (${dt} s)`:' (off the GCD)'}`;
 f.log=`Last: ${txt}${notes.length?' · '+notes.join(' · '):''}`;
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
function genState(){
 const s={...DEF_ST};
 s.cp=rnd(0,5);s.energy=pick([0,10,20,25,30,40,50,60,70,80,90,100]);
 s.snd=pick([0,0,1,3,4,6,10,18,28]);s.rup=pick([0,0,2,3,5,9,15,22]);s.gar=pick([0,2,4,8,15,27]);s.hemo=pick([0,0,2,6,12]);
 s.gw=ch(.15)?rnd(1,7):0;s.dmA=ch(.2)?rnd(1,6):0;s.ttd=pick([4,6,8,10,15,30,60,90,90]);s.hp=ch(.15)?pick([15,25,30]):pick([50,70,85,100]);
 s.targets=ch(.6)?1:rnd(2,5);s.st=ch(.08);s.dm=ch(.5);s.gs=ch(.45);s.shk=ch(.4);s.pre=ch(.2);s.tea=ch(.3);s.kick=ch(.6);
 s.moving=ch(.06);s.hit=ch(.25);s.cast=ch(.08);
 return s;
}

/* ---------- practice ---------- */
const CAT={
 safe:{n:'Survival, range and interrupts',r:['def','move','kick'],f:'world',tip:'Check the Situation row and your health bar first. Under 35% health while being hit: Evasion and Feint. Out of range: just get back. Enemy casting with Kick ready: Kick, it\'s off the GCD.'},
 open:{n:'Stealth openers',r:['preSt','opener','ambSt'],f:'dungeon',tip:'In Stealth: Premeditation first (it doesn\'t break Stealth), then Garrote on anything that will live 9 s or more, Ambush on anything that won\'t.'},
 upkeep:{n:'Slice and Dice and Rupture',r:['snd','snd5','rup'],f:'raid',tip:'Slice and Dice comes first: any points when it\'s down, a full 5-point refresh when it has under 5 s. Rupture only at 5 points, only on targets living 12 s+.'},
 dm:{n:'Death Mark windows',r:['dm','poolDM','tea'],f:'raid',tip:'Death Mark at 5 points with Rupture, Garrote and Hemorrhage up, a target living 6 s+ and 80+ energy (or Thistle Tea ready). Inside it, spend: Tea when low, Ghostly Strike into Ambush.'},
 ghost:{n:'Ghostly Strike, Garrote and Ambush',r:['gs','garGW','ambGW'],f:'raid',tip:'Ghostly Strike opens a 7 s window. Use it when Garrote is low or Death Mark is storing. In the window: Garrote if it\'s under 6 s, otherwise Ambush (pool for it if needed).'},
 eco:{n:'Energy and combo points',r:['shank','pre','hemo','build','evi','eviShort'],f:'raid',tip:'Shank and Premeditation on cooldown at 3 points or fewer, never at 4–5. Spend 5 points right away. If the right ability costs more than you have, pool instead of pressing a weaker one.'}
};
const catOf=r=>r==='poolDM'?'dm':r==='pool:AMB'?'ghost':r.startsWith('pool:')?'eco':Object.keys(CAT).find(k=>CAT[k].r.includes(r));
const FOCUSN={raid:'Raid',dungeon:'Dungeon',world:'Open world'};
function descState(s){const a=[];
 a.push(`${s.targets} ${s.targets===1?'enemy':'enemies'} (target lives ~${s.ttd} s)`);a.push(`${s.cp} combo point${s.cp===1?'':'s'}`,`energy ${s.energy}`);
 if(s.st)a.push('in Stealth');a.push(s.snd?`Slice and Dice ${s.snd} s`:'no Slice and Dice');
 a.push(`Rupture ${s.rup?s.rup+' s':'off'}`,`Garrote ${s.gar?s.gar+' s':'off'}`,`Hemorrhage ${s.hemo?s.hemo+' s':'off'}`);
 if(s.gw)a.push(`Ghostly window ${s.gw} s`);if(s.dmA)a.push(`Death Mark storing ${s.dmA} s`);
 if(s.hp<50)a.push(`health ${s.hp}%`);if(s.moving)a.push('out of range');if(s.hit)a.push('taking damage');if(s.cast)a.push('enemy casting');
 const r=[['dm','Death Mark'],['gs','Ghostly Strike'],['shk','Shank'],['pre','Premeditation'],['tea','Thistle Tea'],['kick','Kick']].filter(([k])=>s[k]).map(x=>x[1]);
 a.push(r.length?'ready: '+r.join(', '):'nothing off cooldown');return a.join(' · ');}

let cur=null,answered=false,tShown=0,sess=store.get(NS+'sess',{log:[]}),life=store.get(NS+'life',{best:0,sessions:0,top:0});
if(!Array.isArray(sess.log)||sess.done)sess={log:[]};
{const ff=$('focus');const sv=store.get(NS+'fo','raid');if(['raid','dungeon','world'].includes(sv))ff.value=sv}
if(sess.log.length){FIGHT=store.get(NS+'fight',null);if(!FIGHT||FIGHT.over||!FIGHT.x){sess={log:[]};FIGHT=null}else{FIGHT.adv=1;$('focus').value=FIGHT.focus}}
const sStreak=()=>{let n=0;for(let i=sess.log.length-1;i>=0&&sess.log[i].ok;i--)n++;return n};
let gcdOn=false,tStart=0,tRaf=0,hintMode=false,hintN=0,hintUsed=0;
const GCD_MS=4000;
const dag=(c='#fff')=>`<path d="M34 6l-3 9-11 9-4-4 9-11z" fill="${c}"/><path d="M13 19l8 8" stroke="${c}" stroke-width="3" stroke-linecap="round"/><path d="M16 24l-8 8" stroke="${c}" stroke-width="4" stroke-linecap="round"/><circle cx="7" cy="33" r="2.6" fill="${c}"/>`;
const drop=(x,y,s=1,c='#ffd0d6')=>`<path transform="translate(${x} ${y}) scale(${s})" d="M0 0c2 3 3 4.6 3 6a3 3 0 0 1-6 0c0-1.4 1-3 3-6z" fill="${c}"/>`;
const HOOD='<path d="M20 5c-8 0-12 7-12 14v15h24V19c0-7-4-14-12-14z" fill="#fff" opacity=".92"/><path d="M13.5 22c2.5-3.5 10.5-3.5 13 0v7h-13z" fill="#1e1b4b"/><circle cx="17" cy="24.5" r="1.4" fill="#fde68a"/><circle cx="23" cy="24.5" r="1.4" fill="#fde68a"/>';
const SKULL=c=>`<path d="M20 6c-7.5 0-12 5-12 11 0 4 2 6.5 4 8v5h16v-5c2-1.5 4-4 4-8 0-6-4.5-11-12-11z" fill="#fff"/><circle cx="15" cy="18" r="3.2" fill="${c}"/><circle cx="25" cy="18" r="3.2" fill="${c}"/><path d="M18.5 24.5l1.5-3 1.5 3z" fill="${c}"/><path d="M16 30v4M20 30v4M24 30v4" stroke="${c}" stroke-width="1.8"/>`;
const AGL={
 HEM:dag()+drop(30,22)+drop(24,30,.7),
 SHK:'<g transform="rotate(45 20 20)">'+dag()+'</g><path d="M5 9h9M5 31h9" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".6"/><path d="M31 5v6M28 8h6" stroke="#fde68a" stroke-width="2.2" stroke-linecap="round"/>',
 GAR:'<circle cx="20" cy="15" r="9" fill="none" stroke="#fff" stroke-width="2.6"/><path d="M14 22L6 32M26 22l8 10" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><rect x="2" y="30" width="8" height="4" rx="1.5" fill="#fff" transform="rotate(-50 6 32)"/><rect x="30" y="30" width="8" height="4" rx="1.5" fill="#fff" transform="rotate(50 34 32)"/>'+drop(20,25,.8),
 AMB:HOOD+'<g transform="translate(14 8) scale(.62)">'+dag('#fde68a')+'</g>',
 GS:'<g opacity=".42" transform="translate(-6 5)">'+dag()+'</g>'+dag()+'<path d="M5 8c3 2 3 5 0 7M9 4c2 2 2 4 0 6" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round" opacity=".7"/>',
 PRE:'<path d="M4 18c5-8 27-8 32 0-5 8-27 8-32 0z" fill="#fff"/><circle cx="20" cy="18" r="5.5" fill="#134e4a"/><circle cx="20" cy="18" r="2" fill="#fff"/><circle cx="14" cy="32" r="2.8" fill="#fde68a"/><circle cx="26" cy="32" r="2.8" fill="#fde68a"/>',
 SND:dag('#3f2d00')+'<g transform="translate(40 0) scale(-1 1)">'+dag('#3f2d00')+'</g>',
 RUP:'<path d="M8 7l11 24M16 5l10 22M24 5l8 17" stroke="#fff" stroke-width="3" stroke-linecap="round"/>'+drop(30,27)+drop(13,31,.7),
 DM:SKULL('#4a044e')+'<circle cx="20" cy="20" r="17" fill="none" stroke="#f0abfc" stroke-width="1.6" stroke-dasharray="3 3" opacity=".8"/>',
 EVI:'<path d="M7 31L31 7M13 35L35 13" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M5 25L25 5" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".55"/>',
 TEA:'<path d="M8 18h20v6a8 8 0 0 1-8 8h-4a8 8 0 0 1-8-8z" fill="#fff"/><path d="M28 20h3a3 3 0 0 1 0 6h-3" fill="none" stroke="#fff" stroke-width="2.4"/><path d="M14 14c-2-2 2-4 0-7M20 14c-2-2 2-4 0-7" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none" opacity=".8"/><path d="M6 35h26" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>',
 POOL:'<rect x="13" y="5" width="14" height="30" rx="4" fill="none" stroke="#fff" stroke-width="2.6"/><rect x="16" y="21" width="8" height="11" rx="1.5" fill="#fde047"/><path d="M20 18v-8M16.5 13.5L20 10l3.5 3.5" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
 KICK:'<path d="M10 6h10v14l12 6c3 1.5 3 5 0 6H8z" fill="#fff"/><path d="M8 28.5h26" stroke="#0c4a6e" stroke-width="2"/><path d="M33 12l3-3M35 18h4M29 8l1-4" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>',
 DEF:'<path d="M20 4l13 5v9c0 9-6 15-13 18C13 33 7 27 7 18V9z" fill="#fff" opacity=".95"/><path d="M14 16c3-3 9-3 12 1M14 22c3-3 9-3 12 1" fill="none" stroke="#475569" stroke-width="2" stroke-linecap="round" opacity=".7"/>',
 MOVE:'<g fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M14 20h20M26 12l8 8-8 8"/><path d="M5 14h7M3 20h6M5 26h7" opacity=".6"/></g>'
};
const shade=(h,p)=>{const n=parseInt(h.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const f=p<0?0:255,t=Math.abs(p);r=Math.round(r+(f-r)*t);g=Math.round(g+(f-g)*t);b=Math.round(b+(f-b)*t);return'#'+((1<<24)|(r<<16)|(g<<8)|b).toString(16).slice(1)};
function spIcon(k){const c=SP[k].c;return`<svg viewBox="0 0 40 40" aria-hidden="true"><defs><radialGradient id="ag-${k}" cx="35%" cy="28%" r="85%"><stop offset="0" stop-color="${shade(c,.35)}"/><stop offset=".55" stop-color="${c}"/><stop offset="1" stop-color="${shade(c,-.55)}"/></radialGradient></defs><rect width="40" height="40" fill="url(#ag-${k})"/>${AGL[k]}</svg>`}
const slot=([k,s])=>`<button class="act slot" id="slot-${k}" data-a="${k}" title="${s.n} (${s.k})${COST[k]?' · '+COST[k]+' energy':''}" aria-label="${s.n}, key ${s.k}"><span class="aic">${spIcon(k)}<span class="cdo"></span><span class="cdt"></span><span class="pg"></span><span class="bl"></span><kbd>${s.k}</kbd>${COST[k]?`<em class="cost">${COST[k]}</em>`:''}</span><span class="anm">${s.n}</span></button>`;
const BAR1=['HEM','SHK','GAR','AMB','GS','PRE','SND','RUP','DM','EVI','TEA','POOL'],BAR2=['KICK','DEF','MOVE'];
$('actbar').innerHTML=BAR1.map(k=>slot([k,SP[k]])).join('');$('actbar2').innerHTML=BAR2.map(k=>slot([k,SP[k]])).join('');
const GLY={
 snd:dag()+'<g transform="translate(40 0) scale(-1 1)">'+dag()+'</g>',
 st:HOOD,
 gw:'<path d="M20 5c-7 0-11 5-11 12v18l4-3 3.5 3 3.5-3 3.5 3 3.5-3 4 3V17c0-7-4-12-11-12z" fill="#fff"/><circle cx="16" cy="17" r="2.3" fill="#4c1d95"/><circle cx="24" cy="17" r="2.3" fill="#4c1d95"/>',
 rup:AGL.RUP,gar:AGL.GAR,hemo:drop(20,8,2.1)+drop(9,22,1)+drop(31,22,1),dm:SKULL('#4a044e')
};
function icon(g,c1,c2){return iconWith(GLY,g,c1,c2)}
function aura(on,g,c1,c2,name,tm,n){return auraWith(icon,on,g,c1,c2,name,tm,n)}
const DEB=[['rup','#ff6b6b','#7f1d1d','Rupture'],['gar','#fca5a5','#450a0a','Garrote'],['hemo','#fb7185','#881337','Hemorrhage'],['dm','#f0abfc','#3b0764','Death Mark']];
const debHTML=s=>`<span class="debs" id="tgtDeb">${DEB.map(([g,c1,c2,n])=>{const k=g==='dm'?'dmA':g,v=s[k]||0,fresh=lastHud&&lastHud.fid===s.fid&&!(lastHud[k]>0)&&v>0;return`<span class="db${v?'':' off'}${fresh?' fresh':''}" title="${n}${v?': '+v+' s left':' (not on the target)'}"><span class="ic">${icon(g,c1,c2)}</span><b>${v?v:''}</b></span>`}).join('')}</span>`;
/* ---------- game-style effects ---------- */
const RM=matchMedia('(prefers-reduced-motion:reduce)');
let GLOW=store.get(NS+'glow',true)!==false,gcdRaf=0;
const CDK={SHK:'shk',PRE:'pre',GS:'gs',DM:'dm',TEA:'tea',KICK:'kick'};
const fmtCd=t=>t>=60?Math.ceil(t/60)+'m':String(Math.ceil(t));
function cdTimes(){return{SHK:1+R()*8,PRE:5+R()*110,GS:1+R()*18,DM:1+R()*8,TEA:20+R()*270,KICK:1+R()*8}}
function blockOf(k,s){
 if(CDK[k]&&!s[CDK[k]])return'cd';
 if(s.moving&&MELEE.includes(k))return'range';
 if((k==='GAR'||k==='AMB')&&!s.st&&!(s.gw>0))return'stealth';
 if(FIN.includes(k)&&!s.cp)return'cp';
 if(s.energy<(COST[k]||0))return'energy';
 return'';}
function paintBars(s){
 document.querySelectorAll('.slot').forEach(b=>{const k=b.dataset.a,ck=CDK[k],on=ck&&!s[ck];b.classList.toggle('oncd',!!on);
  const t=on?s.cdT[k]:0,max=CDMAX[k]||1;
  b.querySelector('.cdo').style.background=on?`conic-gradient(transparent 0 ${(1-t/max)*360}deg,rgba(0,0,0,.68) ${(1-t/max)*360}deg 360deg)`:'';
  b.querySelector('.cdt').textContent=on?fmtCd(t):'';
  const why=blockOf(k,s);b.classList.toggle('nores',why==='energy');b.classList.toggle('nouse',why==='range'||why==='stealth'||why==='cp');
  b.classList.toggle('proc',GLOW&&(((k==='AMB'||k==='GAR')&&(s.st||s.gw>0)&&!s.moving)||(k==='KICK'&&s.cast&&s.kick)));
  b.classList.remove('press','bling','cdready');
  if(ck&&!on&&lastHud&&s.fid&&lastHud.fid===s.fid&&!lastHud[ck]&&!RM.matches){void b.offsetWidth;b.classList.add('cdready')}});
}
function gcdSweep(){
 cancelAnimationFrame(gcdRaf);if(RM.matches)return;const st=performance.now(),D=1000;
 const els=[...document.querySelectorAll('.slot:not(.oncd)')].filter(b=>!['TEA','PRE','KICK','POOL','MOVE'].includes(b.dataset.a));
 const f=now=>{const p=Math.min(1,(now-st)/D);els.forEach(b=>{b.querySelector('.cdo').style.background=p<1?`conic-gradient(transparent 0 ${p*360}deg,rgba(0,0,0,.6) ${p*360}deg 360deg)`:''});
  if(p<1)gcdRaf=requestAnimationFrame(f);else els.forEach(b=>{b.classList.remove('bling');void b.offsetWidth;b.classList.add('bling')})};
 gcdRaf=requestAnimationFrame(f);
}
function floatText(txt,cls){$('fct').querySelectorAll('.'+cls).forEach(e=>e.remove());const hb=$('hudTop').getBoundingClientRect(),ab=$('auras').getBoundingClientRect();const el=document.createElement('div');el.className=cls;el.textContent=txt;if(cls==='ft')el.style.top=(ab.top-hb.top-30)+'px';$('fct').appendChild(el);setTimeout(()=>el.remove(),2100)}
const ERR={cd:'Ability is not ready yet',range:'Out of range',stealth:'You must be in Stealth',cp:'That ability requires combo points',energy:'Not enough energy'};
function fxAnswer(a,right,ok){
 const b=a&&document.querySelector(`.slot[data-a="${a}"]`);
 if(b){b.classList.remove('press');void b.offsetWidth;b.classList.add('press')}
 const why=a?blockOf(a,cur):'';
 if(a&&!why&&!['TEA','PRE','KICK','POOL','MOVE'].includes(a))gcdSweep();
 if(!a)floatText('Too slow','err');
 else if(why)floatText(ERR[why],'err');
 else if(ok)floatText(a==='POOL'?'Pooling energy…':SP[right].n,'ft');
 else floatText('Not the best choice','err');
 if(a&&!why)spellFx(a);
}
let lastHud=null;
$('glowBtn').textContent='Ability glows: '+(GLOW?'on':'off');$('glowBtn').setAttribute('aria-pressed',GLOW);
$('glowBtn').onclick=()=>{GLOW=!GLOW;store.set(NS+'glow',GLOW);$('glowBtn').textContent='Ability glows: '+(GLOW?'on':'off');$('glowBtn').setAttribute('aria-pressed',GLOW);if(cur)paintBars(cur)};
const SPRITE='<svg class="spr" viewBox="0 0 60 62" aria-hidden="true"><defs><radialGradient id="enG" cx="38%" cy="28%" r="80%"><stop offset="0" stop-color="#7a6c8f"/><stop offset=".6" stop-color="#40354f"/><stop offset="1" stop-color="#211a2b"/></radialGradient></defs><ellipse cx="30" cy="58" rx="18" ry="3.6" fill="#000" opacity=".5"/><path d="M15 56c-3-14 1-27 15-29 14 2 18 15 15 29z" fill="url(#enG)" stroke="#0b0812" stroke-width="1.6"/><path d="M15 38c-6 3-8 9-5 15M45 38c6 3 8 9 5 15" fill="none" stroke="#2c2338" stroke-width="5" stroke-linecap="round"/><path d="M15 38c-6 3-8 9-5 15M45 38c6 3 8 9 5 15" fill="none" stroke="#0b0812" stroke-width="1.2" stroke-linecap="round" opacity=".6"/><circle cx="30" cy="22" r="11" fill="url(#enG)" stroke="#0b0812" stroke-width="1.6"/><path d="M22 15l-5-10 9 7zM38 15l5-10-9 7z" fill="#d9ccb0" stroke="#0b0812" stroke-width="1"/><ellipse cx="25.5" cy="22.5" rx="2.6" ry="1.5" fill="#ffd84a"/><ellipse cx="34.5" cy="22.5" rx="2.6" ry="1.5" fill="#ffd84a"/><path d="M24 29q6 3 12 0" fill="none" stroke="#0b0812" stroke-width="1.4" stroke-linecap="round"/><path d="M20 30c3-2 7-3 10-3" fill="none" stroke="#fff" stroke-width="1.2" opacity=".18" stroke-linecap="round"/></svg>';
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
 ({HEM:()=>{burst(t,'b-slash b-hemo');burst(t,'b-blood',120,false)},
   SHK:()=>burst(t,'b-stab'),
   GAR:()=>{burst(t,'b-garrote');burst(t,'b-blood',300,false)},
   AMB:()=>{burst(t,'b-shadow',0,false);burst(t,'b-slash b-amb1',90);burst(t,'b-slash b-amb2',190)},
   GS:()=>burst(t,'b-slash b-ghost'),
   RUP:()=>{burst(t,'b-slash b-rup');burst(t,'b-blood',150,false);burst(t,'b-blood b2',350,false)},
   DM:()=>bolt('mark',t,380,0,()=>burst(t,'b-mark',0,false)),
   EVI:()=>{burst(t,'b-slash b-ev1');burst(t,'b-slash b-ev2',110)},
   KICK:()=>burst(t,'b-kick')}[a]||(()=>{}))();
}
const DY=[0,14,5,18,2,12,7,16];
function renderPlates(s){
 const mobs=s.mobs||Array.from({length:s.targets},(_,i)=>({id:'r'+i,n:s.targets===1?'Boss':'Enemy',hp:Math.round(40+Math.random()*60),boss:s.targets===1}));
 const prev=(lastHud&&lastHud.fid===s.fid&&lastHud.mobs)||[],prevIds=new Set(prev.map(m=>m.id)),nowIds=new Set(mobs.map(m=>m.id));
 const gone=prev.filter(m=>!nowIds.has(m.id));
 const plate=(m,i,cls)=>`<div class="np${m.boss?' boss':''}${m.n==='Add'?' add':''}${i===0&&!cls?' tgt':''}${cls||''}${i===0&&!cls&&s.cast?' casting':''}" style="--dy:${DY[i%8]}px"><span class="nm">${m.n}</span><span class="hb"><i style="width:${m.hp}%"></i></span>${i===0&&!cls?debHTML(s)+(s.cast?'<span class="castb"><i></i><b>Casting…</b></span>':''):''}<span class="sprw">${SPRITE}</span></div>`;
 $('pips').innerHTML=mobs.map((m,i)=>plate(m,i,prev.length&&!prevIds.has(m.id)?' enter':'')).join('')+gone.map((m,i)=>plate(m,mobs.length+i,' dying')).join('');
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
 $('hpI').style.width=s.hp+'%';$('hpT').textContent=`${s.hp}%`;$('mpI').style.width=s.energy+'%';$('mpT').textContent=`${s.energy} / 100`;$('hpBar').title=`Health ${s.hp}%`;$('mpBar').title=`Energy ${s.energy} of 100`;
 const was=same?lastHud.cp:s.cp;
 $('cpRow').innerHTML=Array.from({length:5},(_,i)=>`<i class="${i<s.cp?'on':''}${i<s.cp&&i>=was?' gain':''}${i>=s.cp&&i<was?' spent':''}" style="animation-delay:${Math.max(0,i-was)*70}ms"></i>`).join('');
 $('cpRow').title=`${s.cp} combo point${s.cp===1?'':'s'}`;$('cpRow').classList.toggle('full',s.cp===5);
 renderPlates(s);
 $('auras').innerHTML=aura(s.snd>0,'snd','#fde047','#854d0e','Slice and Dice',s.snd?`${s.snd}s`:'')+
  aura(s.st,'st','#a5b4fc','#1e1b4b','Stealth','')+
  aura(s.gw>0,'gw','#ddd6fe','#5b21b6','Ghostly window',s.gw?`${s.gw}s`:'');
 const sit=(on,ic,c,yes,no)=>`<div class="sit${on?' on':''}" style="--sc:${c}">${SIT[ic]}<span>${on?yes:no}</span></div>`;
 $('chips').innerHTML=sit(s.moving,'move','#2563eb','OUT OF RANGE','In melee range')+sit(s.hit,'hit','#dc2626','TAKING DAMAGE','Not being hit')+sit(s.cast,'cast','#7c3aed','ENEMY CASTING','No cast to interrupt');
 document.querySelectorAll('#auras .buff:not(.off)').forEach((e,i)=>{e.classList.add('pop');e.querySelector('.ic').style.animationDelay=(i*60)+'ms'});
 if(same&&lastHud.dmA>0&&!s.dmA&&lastHud.mobs&&s.mobs&&lastHud.mobs[0]&&s.mobs[0]&&lastHud.mobs[0].id===s.mobs[0].id&&!RM.matches){const t=document.querySelector('#pips .np.tgt .sprw');if(t){const e=document.createElement('span');e.className='fxb b-boom';t.appendChild(e);setTimeout(()=>e.remove(),1300);floatText('Death Mark detonates','ft')}}
 cancelAnimationFrame(gcdRaf);paintBars(s);
 lastHud={...s};
}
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
}let MODE=store.get(NS+'mode','practice')==='tutor'?'tutor':'practice',TS=null,TI=0;
function tutorSteps(o){
 const s={...o},L=[];
 const add=(area,q,a,mk,act)=>L.push({area,q,a,mk,act});
 const chk=(ok,act,area,need,miss,lab)=>{add(area,lab||`${SP[act].n}?`,ok?`Yes: ${need}.`:`Not this one: ${miss.filter(Boolean).join(', ')}.`,ok?'y':'n',ok?act:null);return ok};
 const afford=a=>{if(s.energy>=COST[a]){add(['mpBar'],'Can you afford it?',`Yes: ${COST[a]} energy, and you have ${s.energy}.`,'y',a);return L}
  add(['mpBar'],'Can you afford it?',`No: ${SP[a].n} costs ${COST[a]} energy and you have ${s.energy}. Pool energy instead of pressing something weaker; it comes back at 10 per second.`,'n','POOL');return L};
 const danger=s.hp<35&&s.hit;
 add(['hpBar','chips'],'Are you in danger?',`Health ${s.hp}%, ${s.hit?'taking damage':'not being hit'}. `+(danger?'Under 35% while being hit: Evasion and Feint first.':'Not under 35% while being hit, so keep going.'),danger?'y':'n',danger?'DEF':null);if(danger)return L;
 add(['chips'],'Are you in melee range?',s.moving?'No: the target is out of reach, so every melee ability would fail. Get back to it.':'Yes.',s.moving?'n':'y',s.moving?'MOVE':null);if(s.moving)return L;
 const kick=s.cast&&s.kick&&s.energy>=25;
 add(['chips','slot-KICK'],'Does anything need interrupting?',!s.cast?'No: the enemy isn\'t casting.':kick?'Yes: the enemy is casting and Kick is ready (off the GCD, 25 energy).':!s.kick?'The enemy is casting, but Kick is on cooldown. Carry on.':`The enemy is casting, but you only have ${s.energy} energy; Kick needs 25. Carry on.`,kick?'y':s.cast?'n':'i',kick?'KICK':null);if(kick)return L;
 add(['auras'],'Are you still in Stealth?',s.st?'Yes: this is the opener.':'No: you\'re in the fight.','i');
 if(s.st){
  if(chk(s.pre&&s.cp<=3,'PRE',['slot-PRE','cpRow'],'it\'s ready, gives 2 combo points and doesn\'t break Stealth',[!s.pre&&'Premeditation is on cooldown',s.pre&&s.cp>3&&'you already have 4+ combo points'],'Premeditation first?'))return L;
  add(['ttdB'],'Will the target live 9 s or more?',s.ttd>=9?`Yes (~${s.ttd} s): a bleed will finish ticking, so Garrote.`:`No (~${s.ttd} s): a bleed wouldn't finish, so Ambush for the upfront hit.`,'i');
  return afford(s.ttd>=9?'GAR':'AMB');
 }
 if(s.dmA>0){add(['tgtDeb'],'Is Death Mark storing damage?',`Yes: ${s.dmA} s left. Everything you do now is stored.`,'i');
  if(chk(s.tea&&s.energy<40,'TEA',['slot-TEA','mpBar'],'you\'re under 40 energy inside the Mark and Tea is ready',[!s.tea&&'Thistle Tea is on cooldown',s.tea&&s.energy>=40&&`you still have ${s.energy} energy`],'Thistle Tea?'))return L}
 if(chk(s.snd<2&&s.cp>=1,'SND',['auras','cpRow'],'it\'s down or under 2 s and you have points to spend',[s.snd>=2&&`it has ${s.snd} s left`,s.snd<2&&s.cp<1&&'no combo points to spend'],'Slice and Dice down?'))return afford('SND');
 if(chk(s.shk&&s.cp<=3,'SHK',['slot-SHK','cpRow'],'it\'s ready and you\'re at 3 points or fewer',[!s.shk&&'Shank is on cooldown',s.shk&&s.cp>3&&`you're at ${s.cp} points, so its 2 points would be wasted`],'Shank?'))return afford('SHK');
 if(chk(s.pre&&s.cp<=3,'PRE',['slot-PRE','cpRow'],'it\'s ready and you\'re at 3 points or fewer',[!s.pre&&'Premeditation is on cooldown',s.pre&&s.cp>3&&`you're at ${s.cp} points`],'Premeditation?'))return L;
 add(['cpRow'],'Do you have 5 combo points?',s.cp>=5?'Yes: time for a finisher.':`No: ${s.cp} of 5.`,s.cp>=5?'y':'n');
 if(s.cp>=5){
  if(chk(s.rup<4&&s.ttd>=12,'RUP',['tgtDeb','ttdB'],'Rupture is missing or under 4 s and the target lives 12 s+',[s.rup>=4&&`Rupture has ${s.rup} s`,s.rup<4&&s.ttd<12&&`the target dies in ~${s.ttd} s, before Rupture would pay off`],'Rupture?'))return afford('RUP');
  if(chk(s.snd<5,'SND',['auras'],'Slice and Dice has under 5 s, so refresh it at full length',[`Slice and Dice has ${s.snd} s`],'Refresh Slice and Dice?'))return afford('SND');
  const dmOk=s.dm&&s.ttd>=6&&s.rup>=4&&s.gar>0&&s.hemo>0;
  chk(dmOk,'DM',['slot-DM','tgtDeb','ttdB'],'it\'s ready, all three bleeds are up and the target lives 6 s+',[!s.dm&&'Death Mark is on cooldown',s.dm&&s.ttd<6&&'the target dies in under 6 s',s.dm&&s.rup<4&&'Rupture is low',s.dm&&!s.gar&&'no Garrote',s.dm&&!s.hemo&&'no Hemorrhage debuff'],'Death Mark?');
  if(dmOk){const e=s.energy>=80||s.tea;add(['mpBar','slot-TEA'],'Energy to spend inside it?',e?(s.energy>=80?`Yes: ${s.energy} energy.`:'Thistle Tea is ready to refill you inside it.'):`No: ${s.energy} energy and no Thistle Tea. Pool to 80 first.`,e?'y':'n',e?null:'POOL');if(!e)return L;return afford('DM')}
  chk(true,'EVI',['cpRow','ttdB'],s.ttd<12?'the target dies soon, so spend the points on direct damage':'everything else is healthy, so spend the points',[],'Otherwise?');return afford('EVI');
 }
 if(s.gw>0){add(['auras'],'Is the Ghostly window open?',`Yes: ${s.gw} s left for Garrote or Ambush without Stealth.`,'y');
  if(chk(s.gar<6&&s.ttd>=9,'GAR',['tgtDeb','ttdB'],'Garrote is missing or under 6 s',[s.gar>=6&&`Garrote has ${s.gar} s`,s.gar<6&&s.ttd<9&&'the target dies too soon for a new bleed'],'Reapply Garrote?'))return afford('GAR');
  chk(true,'AMB',['slot-AMB'],'your biggest hit, while the window lasts',[],'Otherwise?');return afford('AMB')}
 if(chk(s.gs&&s.ttd>=9&&(s.gar<6||s.dmA>0),'GS',['slot-GS','tgtDeb'],s.dmA>0?'Death Mark is storing, so open a window for Ambush':'Garrote is missing or low, so open a window to reapply it',[!s.gs&&'Ghostly Strike is on cooldown',s.gs&&s.ttd<9&&'the target dies too soon',s.gs&&s.ttd>=9&&!(s.gar<6||s.dmA>0)&&`Garrote has ${s.gar} s and Death Mark isn't storing`],'Ghostly Strike?'))return afford('GS');
 chk(true,'HEM',['tgtDeb'],s.hemo<3?'build a point and refresh the Hemorrhage debuff':'build a point',[],'Otherwise?');return afford('HEM');
}
function tutorShow(all){
 if(all)TI=TS.length;const fin=TI>=TS.length,[right,rule]=decide(cur);
 document.querySelectorAll('.focus').forEach(e=>e.classList.remove('focus'));
 const curStep=TS[Math.min(TI,TS.length)-1];if(curStep&&!fin)curStep.area.forEach(id=>$(id)&&$(id).classList.add('focus'));
 const mk={y:'✓',n:'–',i:'i'};
 $('tutBody').innerHTML=`<h3>Tutor: let's read this state</h3><ol class="tsteps">${TS.slice(0,TI).map((t,i)=>`<li class="${i===TI-1&&!fin?'cur':''}"><span class="mk ${t.mk}">${mk[t.mk]}</span><span><b>${t.q}</b> ${t.a}</span></li>`).join('')}</ol>`+
  (fin?`<div class="tfinal"><b>Cast: <span class="tag" style="background:${SP[right].c};color:${SP[right].t}">${right}</span> ${SP[right].n}</b><p style="margin:6px 0 0">${ruleTx(rule)}</p></div>`:(TI?'':'<p class="lbl">Press Next step to start. Each step outlines the part of the screen it looks at.</p>'))+
  `<div class="row" style="margin-top:10px">${fin?'<button class="btn pri" id="tNext">Next state</button><button class="btn" id="tMap">Open this state on the ability map</button>':`<button class="btn pri" id="tStep">Next step (${TI+1} of ${TS.length+1})</button><button class="btn" id="tAll">Show all steps</button>`}</div>`;
 if(fin){answered=true;document.querySelectorAll('.act').forEach(b=>b.classList.toggle('good',b.dataset.a===right));$('mini').innerHTML=mapHTML(cur,MX,MY,true);$('mini').hidden=false;$('miniCap').hidden=true;$('miniCard').hidden=false}
 const li=$('tutBody').querySelector('li.cur')||$('tutBody').querySelector('.tfinal');if(li&&TI)li.scrollIntoView({block:'nearest'});
}
function tutorPick(a){
 const[right]=decide(cur);TI=TS.length;tutorShow();fxAnswer(a,right,a===right);
 document.querySelectorAll('.act').forEach(b=>{b.classList.toggle('good',b.dataset.a===right);b.classList.toggle('bad',b.dataset.a===a&&a!==right)});
 $('tutBody').insertAdjacentHTML('afterbegin',`<p style="margin:0 0 6px"><b class="${a===right?'ok':'no'}" style="color:var(--${a===right?'ok':'bad'})">${a===right?'Your guess was right.':'Your guess: '+SP[a].n+'.'}</b> Here's the full walkthrough.</p>`);
}
$('tutBody').addEventListener('click',e=>{if(MODE!=='tutor')return;const id=e.target.id;
 if(id==='tStep'){TI++;tutorShow()}else if(id==='tAll')tutorShow(true);else if(id==='tNext')nextState();else if(id==='tMap'){mapSt={...cur};location.hash='map';if(location.hash==='#map')renderMap()}});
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
  $('mini').hidden=true;$('miniCap').hidden=false;$('miniCard').hidden=true;$('progT').textContent='Tutor mode · not scored';TS=tutorSteps(cur);TI=0;tutorShow();return}
 if(sess.log.length&&FIGHT&&FIGHT.over){showResults();return}
 if(sess.log.length===0&&!(FIGHT&&FIGHT.adv))FIGHT=null;cur=simNext();
 if(FIGHT.over&&sess.log.length){showResults();return}
 progCache=fightProg(FIGHT);answered=false;tShown=performance.now();hintMode=false;hintN=0;hintUsed=0;renderHUD(cur);
 document.querySelectorAll('.act').forEach(b=>b.classList.remove('good','bad'));
 clearTimeout(autoT);$('autoWrap').innerHTML='';missOpen=false;$('missPop').hidden=true;
 if(lastRes){const r=lastRes;$('fb').className='fb prev '+(r.ok?'ok':'no');$('fb').innerHTML=`<p class="lbl" style="margin:0 0 2px">Last state</p><h3>${r.ok?'<span class="ok">Correct.</span>':`<span class="no">${r.a?'Not quite.':'Too slow.'}</span>`} ${SP[r.right].n}${!r.ok&&r.a?` <span class="lbl" style="font:400 14px 'IBM Plex Sans'">(you picked ${SP[r.a].n})</span>`:''}</h3><p>${ruleTx(r.rule)}</p>`}
 else{$('fb').className='fb';$('fb').innerHTML='<h3>Read the state, then pick an ability</h3><p class="lbl">Click a button or press its key. Stuck? Press H or Give me a hint. With auto-advance on, the next state loads by itself after you answer.</p>'}
 if(sess.log.length)showMini(sess.log.length-1);else{$('mini').hidden=true;$('miniCap').hidden=false;$('miniTitle').textContent='Where this state sits'}$('hintBox').hidden=true;$('toMap').textContent='Give me a hint';$('toMap').disabled=false;
 cancelAnimationFrame(tRaf);if(gcdOn){tStart=performance.now();$('timerW').hidden=false;tick()}else $('timerW').hidden=true;
 $('next').textContent='Next state';autoPaused=false;renderStats();syncNext();
}
function tick(){const p=1-(performance.now()-tStart)/GCD_MS;$('timerI').style.width=Math.max(0,p*100)+'%';if(answered)return;if(p<=0){answer(null);return}tRaf=requestAnimationFrame(tick)}
function answer(a){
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
 $('toMap').textContent='Open this state on the ability map';$('toMap').disabled=false;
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
 $('why').innerHTML=`<span class="hintflag">Hint mode</span><h3>Work out your practice state</h3><p class="lbl">The striped <b>?</b> cell is your state. The cells around it show what you'd cast if just that one condition were different, so compare them. Pick an ability below (or use the same keys) when you're ready.</p>`+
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
/* ---------- Death Mark window timeline ---------- */
const WL=12;
const WIN={
 std:[['POOL',0,2,'Sit at 5 combo points with Rupture, Garrote and Hemorrhage on the target, and pool close to the energy cap.'],
  ['DM',2,3,'Death Mark (25): for 6 s it stores 60% of your damage, and Garrote and Rupture ticks count double.'],
  ['GS',3,4,'Ghostly Strike (40): 1 point, and Ambush now works without Stealth for 7 s.'],
  ['SHK',4,5,'Shank (5, +25 back): 2 points and the energy Ambush needs.'],
  ['AMB',5,6,'Ambush (60) inside the window: your biggest hit, and it\'s stored.'],
  ['POOL',6,7,'25 energy: one second of pooling for Eviscerate.'],
  ['EVI',7,8,'Eviscerate (35) at 5 points: the last GCD before the Mark pops.'],
  ['DM',8,8,'Death Mark detonates: all the stored damage lands at once.'],
  ['POOL',8,10,'Back to 30 energy. Don\'t press a weaker ability just to fill the gap.'],
  ['HEM',10,11,'Hemorrhage: refreshes the bleed debuff for the next Mark.'],
  ['POOL',11,12,'Pool and build toward the next 5 points; Death Mark is ready again 10 s after the last one.']],
 burst:[['POOL',0,2,'5 points, all three bleeds up. Major Frenzy Potion, racial and trinkets now.'],
  ['DM',2,3,'Death Mark with every cooldown running.'],
  ['GS',3,4,'Ghostly Strike opens the Ambush window.'],
  ['TEA',4,4,'Thistle Tea (off the GCD): back to 100 energy right inside the Mark.'],
  ['AMB',4,5,'Ambush (60), boosted by the potion and stored.'],
  ['SHK',5,6,'Shank: +25 energy and 2 points.'],
  ['EVI',6,7,'Eviscerate at 5 points.'],
  ['HEM',7,8,'Hemorrhage: the Tea\'s energy is still going.'],
  ['DM',8,8,'Death Mark detonates: a bigger burst than the standard window.'],
  ['HEM',8,9,'Keep building.'],
  ['PRE',9,9,'Premeditation (off the GCD): 2 free points at 3 or fewer.'],
  ['POOL',9,11,'Pool for the next finisher.'],
  ['SND',11,12,'Refresh Slice and Dice if it has under 5 s.']]
};
let wsel='std';
function energyPath(L,e0){const P=[[0,e0]];let e=e0,t=0;const go=t1=>{if(t1>t){const add=(t1-t)*10;const cap=Math.min(100,e+add);if(e+add>100){const tc=t+(100-e)/10;P.push([tc,100])}e=cap;t=t1;P.push([t,e])}};
 P.pre=[];L.forEach(([a,t0,t1],i)=>{go(t0);P.pre[i]=Math.round(e);if(a==='DM'&&t1===t0)return;if(a==='TEA'){e=100}else if(a!=='POOL'){e-=COST[a]||0;if(a==='SHK')e+=25}P.push([t,Math.max(0,e)])});go(WL);return P}
function renderWin(){
 const L=WIN[wsel];
 $('tl').innerHTML=L.map(([a,t0,t1])=>t1===t0?`<div class="mark" style="left:${t0/WL*100}%;background:${SP[a].c}"><span style="color:${a==='DM'?'#c026d3':SP[a].c}">${a==='DM'?'Boom':a}</span></div>`:`<div class="blk" style="left:${t0/WL*100}%;width:${(t1-t0)/WL*100}%;background:${SP[a].c};color:${SP[a].t}" title="${SP[a].n}">${a}</div>`).join('');
 const segs=[[0,2,'Pooling','#475569'],[2,8,'Death Mark storing','#86198f'],[8,WL,'Rebuilding','#334155']];
 $('stk').innerHTML=segs.map(([a,b,n,c])=>`<div style="width:${(b-a)/WL*100}%;background:${c}">${n}</div>`).join('');
 $('ticks').innerHTML=[0,2,4,6,8,10,12].map(t=>`<span style="left:${t/WL*100}%">${t}s</span>`).join('');
 const P=energyPath(L,70);
 $('wtab').innerHTML=L.map(([a,t0,t1,n],i)=>`<tr><td class="n">${t1===t0?t0.toFixed(0):t0+'–'+t1} s</td><td><span style="display:inline-block;width:12px;height:12px;border-radius:3px;background:${SP[a].c}"></span> ${t1===t0&&a==='DM'?'Death Mark pops':SP[a].n}</td><td class="n">${P.pre[i]}</td><td>${n}</td></tr>`).join('');
}
let wRaf=0;
function stopPlay(){cancelAnimationFrame(wRaf);wRaf=0;$('winPlay').textContent='▶ Play window';document.querySelectorAll('#tl .playhead').forEach(e=>e.remove());document.querySelectorAll('#tl .now,#wtab .now').forEach(e=>e.classList.remove('now'));$('cbI').style.width='0';$('castbar').classList.remove('inst');$('cbT').textContent='Press Play to watch the window'}
$('winPlay').onclick=()=>{if(wRaf){stopPlay();return}
 const L=WIN[wsel],blocks=[...$('tl').children],rows=[...$('wtab').rows],ph=document.createElement('div');ph.className='playhead';$('tl').appendChild(ph);
 $('winPlay').textContent='■ Stop';const st=performance.now(),SPD=RM.matches?6:1;
 const f=n=>{const t=Math.min(WL,(n-st)/1000*SPD);ph.style.left=(t/WL*100)+'%';
  let idx=L.findIndex(([,a,b])=>t>=a&&t<b);
  const inst=L.findIndex(([,a,b])=>a===b&&t>=a&&t<a+.6);if(inst>=0)idx=inst;
  blocks.forEach((b,i)=>b.classList.toggle('now',i===idx));rows.forEach((r,i)=>r.classList.toggle('now',i===idx));
  if(idx>=0){const[k,a,b]=L[idx],z=b===a;$('castbar').classList.toggle('inst',z);$('cbI').style.width=(z?100:Math.min(1,(t-a)/Math.min(1,b-a))*100)+'%';
   $('cbT').textContent=z?(k==='DM'?'Death Mark detonates!':SP[k].n+' (off the GCD)'):k==='POOL'?`Pooling energy… ${Math.max(0,b-t).toFixed(1)}`:`${SP[k].n} · global cooldown`}
  else{$('cbI').style.width='0';$('cbT').textContent=t>=WL?'Death Mark is ready again: next window':'—'}
  if(t<WL)wRaf=requestAnimationFrame(f);else{wRaf=0;$('winPlay').textContent='▶ Play again';setTimeout(()=>{ph.remove();blocks.forEach(b=>b.classList.remove('now'))},1200)}};
 wRaf=requestAnimationFrame(f)};
$('winPick').addEventListener('click',e=>{stopPlay();const b=e.target.closest('button');if(!b)return;wsel=b.dataset.w;document.querySelectorAll('#winPick button').forEach(x=>x.setAttribute('aria-pressed',x===b));renderWin()});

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
'Vile Poisons':'Your poisons hit harder and are harder to dispel.',
'Cold Blood':'Your next attack is a guaranteed crit.',
'Improved Poisons':'Higher chance to apply your poisons.',
'Relentless Strikes':'Finishers have a 4% to 20% chance per combo point to restore 25 energy.',
'Venom':'Assassination\'s new poison finisher.',
'Improved Kidney Shot':'Targets in your Kidney Shot take more damage.',
'Seal Fate':'Crits from combo-point builders have a chance to add an extra combo point.',
'Mutilate':'Assassination capstone: an instant attack with both daggers for 2 combo points.',
'Coup de Grace':'Eviscerate deals 7% / 13% / 20% more damage, and Death Mark\'s damage and storage are 7% / 13% / 20% higher.',
'Efficient Strikes':'Sinister Strike and Hemorrhage cost 3 / 5 less energy.',
'Lightning Reflexes':'+1% to +5% dodge.',
'Puncturing Wounds':'More crit on your builders (Classic: Backstab crit).',
'Deflection':'+1% to +3% parry.',
'Precision':'+1% / +2% / +3% hit with melee attacks.',
'Improved Sprint':'Sprint also breaks movement-impairing effects.',
'Endurance':'Shorter Sprint and Evasion cooldowns.',
'Riposte':'A counterattack after you parry.',
'Composure':'Poised cuts the cost of your next ability by 5 / 10 more energy.',
'Improved Kick':'Kick also silences.',
'Flawless Execution':'Eviscerate costs 15 less energy.',
'Weapon Expertise':'Enemies dodge and parry your attacks 1% / 2% less often.',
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
  [['Improved Gouge',0,3,'Crowd control. Not needed on a boss.'],['Remorseless Attacks',0,2,'Only after kills, and only on the next builder. Too situational.'],['Malice',5,5,'+5% crit on everything, including poisons. The best tier-1 talent any rogue tree has.']],
  [['Ruthlessness',3,3,'60% chance to get a point back after every finisher. You use a finisher every few GCDs, so this is a lot of free points.'],['Improved Expose Armor',0,2,'Only if your raid needs you on Expose Armor instead of a warrior\'s Sunder Armor.'],['Improved Slice and Dice',3,3,'Slice and Dice lasts ~30 s at 5 points instead of ~21 s: fewer GCDs and energy spent keeping it up.']],
  [['Vigor',0,2,'+10 energy cap. Nice, but Blood Splatter gives more and you only have 12 points here.'],['Blood Splatter',1,1,'+6 s Rupture and +9 s Garrote: fewer reapplications, more ticks inside each Death Mark.'],['Lethality',0,2,'+20% crit damage on Hemorrhage. The best alternative if you move a point around (from Ruthlessness, say).']],
  [['Vile Poisons',0,5,'Out of reach with 12 points.'],['Cold Blood',0,1,'Out of reach.'],['Improved Poisons',0,5,'Out of reach.']],
  [['Relentless Strikes',0,5,'Would need 20 Assassination points.'],['Venom',0,1,'Out of reach.'],['Improved Kidney Shot',0,2,'Out of reach.']],
  [['Seal Fate',0,3,'Out of reach.']],[['Mutilate',0,1,'Assassination capstone. Out of reach.']]]},
 {n:'Combat',c:'#ca8a04',t:[
  [['Coup de Grace',3,3,'+20% Death Mark damage and storage, plus +20% Eviscerate. Death Mark is ~18% of your damage in Kami Labs\' sim, so this is the best 3 points outside Subtlety.'],['Efficient Strikes',2,2,'Hemorrhage costs 5 less: your builder becomes 30 energy. You press it more than anything else.'],['Lightning Reflexes',0,5,'Defensive only.']],
  [['Puncturing Wounds',0,3,'Builder crit you don\'t use (Backstab).'],['Deflection',0,3,'Defensive.'],['Precision',3,3,'+3% hit: you need 8% against a raid boss, so this is 3 of it. Every miss is a lost builder or finisher.'],['Improved Sprint',0,2,'PvP and movement.']],
  [['Endurance',0,2,'Out of reach with 8 points.'],['Riposte',0,1,'Out of reach.'],['Composure',0,2,'Only Overgear\'s 6/14/31 version goes this deep.']],
  [['Improved Kick',0,2,'Out of reach.'],['Flawless Execution',0,1,'Out of reach.'],['Weapon Expertise',0,2,'Out of reach.'],['Aggression',0,3,'Out of reach.']],
  [['Dual Wield Specialization',0,2,'Out of reach.'],['Blade Flurry',0,1,'Combat\'s cleave. Out of reach.'],['Hack and Slash',0,5,'Out of reach.']],
  [['Flash of Steel',0,5,'Out of reach. Would make Shank even better.']],[['Adrenaline Rush',0,1,'Combat capstone. Out of reach.']]]},
 {n:'Subtlety',c:'#7c3aed',t:[
  [['Setup',0,3,'PvP: needs you to be attacked.'],['Master of Deception',0,3,'Stealth detection. PvP.'],['Opportunity',5,5,'+20% Garrote and Ambush damage, two of your biggest abilities. The only damage talent in tier 1.']],
  [['Dirty Deeds',2,2,'Garrote costs 20 less and works from the front. That\'s what makes Ghostly Strike → Garrote affordable mid-fight.'],['Camouflage',1,3,'The point you need to open tier 6. Faster Stealth movement helps openers on every dungeon pack.'],['Improved Ambush',3,3,'+45% crit on Ambush, your biggest hit inside each Death Mark.'],['Dirty Tricks',0,2,'Sap and Blind utility.']],
  [['Initiative',3,3,'Garrote and Ambush give 2 points instead of 1. Every Ghostly window becomes 3 points.'],['Premeditation',1,1,'2 free points every 2 minutes. Your opener reaches 4 points in one GCD.'],['Serrated Blades',3,3,'+30% Rupture damage and 9% armor ignored on everything. Required for Hemorrhage.']],
  [['Elusiveness',2,2,'Shorter Vanish (a second Garrote or Ambush opener when you need it) and a safety tool. Fills the tier.'],['Ghostly Strike',1,1,'Garrote or Ambush mid-fight, every 20 s. Without it, Garrote only goes on at the pull.'],['Quick Getaway',0,2,'Escape tool, no damage.']],
  [['Heightened Senses',2,2,'Filler to reach 25 points: harder to hit with spells, which helps on raid AoE.'],['Preparation',1,1,'Required for Death Mark. Resets Premeditation, Ghostly Strike and Vanish in an emergency or a big burn phase.'],['Hemorrhage',1,1,'Your builder: 145% weapon damage with a dagger and +15% to Rupture and Garrote for 15 s.']],
  [['Boot Knife',5,5,'Shank gives 2 extra points every time. With its 25-energy refund, Shank becomes 2 points for −20 energy every 10 s.']],
  [['Death Mark',1,1,'The capstone and the whole point of the build: 6 s of stored damage released in one hit.']]]}
];
/* leveling order: one point per level, 10–60 */
const ORDER=[...Array(5).fill('Opportunity'),...Array(3).fill('Improved Ambush'),'Dirty Deeds','Dirty Deeds',...Array(3).fill('Initiative'),'Premeditation',...Array(3).fill('Serrated Blades'),'Ghostly Strike','Elusiveness','Elusiveness','Hemorrhage','Preparation','Heightened Senses','Heightened Senses','Camouflage',...Array(5).fill('Boot Knife'),'Death Mark',
 ...Array(5).fill('Malice'),...Array(3).fill('Ruthlessness'),...Array(3).fill('Improved Slice and Dice'),'Blood Splatter',...Array(3).fill('Coup de Grace'),'Efficient Strikes','Efficient Strikes',...Array(3).fill('Precision')];
const LWHY={
 'Opportunity':'Garrote and Ambush openers hit harder from your first pulls; tier 1 has nothing else for damage.',
 'Improved Ambush':'Ambush (level 18) is your leveling opener: a crit Ambush plus one finisher kills most quest mobs.',
 'Dirty Deeds':'Cheaper Garrote that works from the front. Opens tier 3.',
 'Initiative':'Openers give 2 combo points: you start every fight with a finisher nearly ready.',
 'Premeditation':'2 free points in Stealth: Premeditation + Ambush is 4 points before the mob moves.',
 'Serrated Blades':'More Rupture damage and armor ignored. Required for Hemorrhage.',
 'Ghostly Strike':'A strong builder with a dodge buff, and Ambush mid-fight.',
 'Elusiveness':'Vanish more often: your best escape while questing alone.',
 'Hemorrhage':'Your main builder from now on: no more positioning for Backstab.',
 'Preparation':'Resets Vanish, Evasion and Sprint: a second life on a bad pull. Required for Death Mark.',
 'Heightened Senses':'Points toward Boot Knife.',
 'Camouflage':'The last point to open tier 6.',
 'Boot Knife':'Shank (level 24) now gives 2 combo points for almost no energy. A huge leveling boost.',
 'Death Mark':'The capstone. Big stored burst on elites and dungeon bosses.',
 'Malice':'+5% crit on attacks and poisons.',
 'Ruthlessness':'Points back after finishers: faster kills, smoother rotation.',
 'Improved Slice and Dice':'Slice and Dice lasts much longer.',
 'Blood Splatter':'Longer Rupture and Garrote for raid bosses.',
 'Coup de Grace':'+20% Death Mark and Eviscerate.',
 'Efficient Strikes':'Cheaper Hemorrhage.',
 'Precision':'+3% hit for raids. Leveling mobs barely dodge or miss, so it waits until last.'
};
let LV=Math.min(60,Math.max(10,+store.get(NS+'lvl',60)||60));
function ptsAt(lv){const c={};ORDER.slice(0,lv-9).forEach(n=>c[n]=(c[n]||0)+1);return c}
function renderTrees(){
 const c=ptsAt(LV),nw=ORDER[LV-10];
 $('trees').innerHTML=TREES.map((T,ti)=>{const sum=T.t.flat().reduce((a,x)=>a+(c[x[0]]||0),0);
 return`<div class="card tree" style="--c:${T.c}"><h3 style="color:${T.c}">${T.n}<span>${sum} pts</span></h3>`+
 T.t.map((row,ri)=>`<div class="lbl" style="margin-top:6px">Tier ${ri+1} · ${ri*5} pts</div><div class="tier">`+row.map((x,i)=>{const v=c[x[0]]||0;return`<button class="tal${v?' on':''}${v===x[2]?' full':''}${x[0]===nw?' new':''}" data-t="${ti}-${ri}-${i}">${x[0]}<b>${v}/${x[2]}</b></button>`}).join('')+'</div>').join('')+'</div>'}).join('');
 $('lvl').value=LV;$('lvlT').textContent=`Level ${LV} · ${LV-9} of 51 points`;
 const tree=TREES.find(T=>T.t.flat().some(x=>x[0]===nw));
 $('lvlNew').innerHTML=`<span class="newtag">NEW</span><span><b>${nw} ${c[nw]}/${tree.t.flat().find(x=>x[0]===nw)[2]}</b> <span class="lbl">(${tree.n})</span> · ${LWHY[nw]}</span>`;
 document.querySelectorAll('.lvlorder button').forEach(b=>b.classList.toggle('on',+b.dataset.l<=LV&&LV<=+b.dataset.e));
 store.set(NS+'lvl',LV);
}
const setLV=v=>{LV=Math.min(60,Math.max(10,v));renderTrees()};
$('lvl').addEventListener('input',e=>setLV(+e.target.value));
$('lvlPrev').onclick=()=>setLV(LV-1);$('lvlNext').onclick=()=>setLV(LV+1);$('lvlFull').onclick=()=>setLV(60);
{const runs=[];ORDER.forEach((n,i)=>{const l=i+10,r=runs[runs.length-1];if(r&&r.n===n&&r.b===l-1)r.b=l;else runs.push({n,a:l,b:l})});
 const ranks={};$('lvlList').innerHTML=runs.map(r=>{const from=(ranks[r.n]||0)+1;ranks[r.n]=(ranks[r.n]||0)+(r.b-r.a+1);
  return`<button data-l="${r.a}" data-e="${r.b}"><span class="lv">${r.a===r.b?r.a:r.a+'–'+r.b}</span><span>${r.n} ${from===ranks[r.n]?ranks[r.n]:from+'–'+ranks[r.n]}</span></button>`}).join('')}
$('lvlList').addEventListener('click',e=>{const b=e.target.closest('button');if(b)setLV(+b.dataset.l)});
renderTrees();
const talAt=b=>{const[ti,ri,i]=b.dataset.t.split('-').map(Number);return[TREES[ti],TREES[ti].t[ri][i],ri]};
const whyOf=x=>x[3]||'Not part of this build.';
const tip=$('tip');
$('trees').addEventListener('click',e=>{const b=e.target.closest('.tal');if(!b)return;const[T,x,ri]=talAt(b);
 document.querySelectorAll('.tal').forEach(t=>t.classList.toggle('sel',t===b));tip.hidden=true;
 const lvR=ptsAt(LV)[x[0]]||0;$('tnote').innerHTML=`<h3 style="color:${T.c}">${x[0]} · ${x[1]}/${x[2]} in the final build</h3>${LV<60?`<p class="lbl">At level ${LV}: ${lvR}/${x[2]}</p>`:''}<p class="lbl">${T.n} · tier ${ri+1} · needs ${ri*5} points in ${T.n}</p><p><b>What it does.</b> ${EFF[x[0]]||'—'}</p><p><b>${x[1]?'Why it\'s in':'Why it\'s out'}.</b> ${whyOf(x)}</p>`;
 if(matchMedia('(max-width:900px)').matches)$('tnote').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'nearest'})});
$('trees').addEventListener('pointerover',e=>{if(e.pointerType!=='mouse')return;const b=e.target.closest('.tal');if(!b){tip.hidden=true;return}const[T,x]=talAt(b);
 tip.innerHTML=`<b style="color:${T.c}">${x[0]}</b> <span class="lbl">${x[1]}/${x[2]}</span><p>${EFF[x[0]]||''}</p><p class="lbl">${x[1]?'In the build':'Skipped'}: ${whyOf(x)}</p>`;tip.hidden=false;
 const r=b.getBoundingClientRect(),w=Math.min(320,innerWidth-24);tip.style.width=w+'px';let l=Math.min(Math.max(12,r.left+r.width/2-w/2),innerWidth-w-12);tip.style.left=l+'px';
 const th=tip.offsetHeight;tip.style.top=(r.top-th-8>8?r.top-th-8:r.bottom+8)+'px'});
$('trees').addEventListener('pointerleave',()=>tip.hidden=true);addEventListener('scroll',()=>tip.hidden=true,{passive:true});

/* ---------- tutorial ---------- */
const tag=k=>`<span class="tag" style="background:${SP[k].c};color:${SP[k].t}">${k}</span>`;
const LAD=[
 ['#94a3b8','Health under 35% and taking damage?',`${tag('DEF')} survive first`],
 ['#2563eb','Out of melee range?',`${tag('MOVE')} get back to the target`],
 ['#0284c7','Enemy casting and Kick ready?',`${tag('KICK')} interrupt (off the GCD)`],
 ['#4338ca','Still in Stealth?',`${tag('PRE')} first, then ${tag('GAR')} (target lives 9 s+) or ${tag('AMB')}`],
 ['#ca8a04','Upkeep and free points',`${tag('TEA')} inside Death Mark when low · ${tag('SND')} if down · ${tag('SHK')} / ${tag('PRE')} at 3 points or fewer`],
 ['#86198f','5 combo points: pick a finisher',`${tag('RUP')} if under 4 s · ${tag('SND')} if under 5 s · ${tag('DM')} with bleeds up and 80+ energy · else ${tag('EVI')}`],
 ['#7c3aed','Ghostly window open?',`${tag('GAR')} if Garrote is under 6 s, else ${tag('AMB')}`],
 ['#e11d48','Otherwise build',`${tag('GS')} when Garrote is low or the Mark is storing · ${tag('HEM')} · ${tag('POOL')} when you can't afford the right press`]
];
$('ladder').innerHTML=LAD.map(([c,q,a])=>`<div class="rung" style="--rc:${c}"><b>${q}</b><div class="sp">${a}</div></div>`).join('');
$('keys').innerHTML=Object.entries(SP).map(([k,x])=>`<span><kbd>${x.k}</kbd>${x.n}</span>`).join('')+'<span><kbd>H</kbd>Hint (before answering)</span><span><kbd>Enter</kbd>Continue / OK</span>';

/* ---------- spellbook ---------- */
const PUR={rot:['Rotation','#e11d48'],open:['Stealth & openers','#4338ca'],surv:['Survival','#dc2626'],util:['Utility','#64748b'],pois:['Poisons','#16a34a']};
const tlv=n=>ORDER.indexOf(n)+10;
const REQ=[
 [1,'Sinister Strike','rot','Your builder until Hemorrhage at 30. Buy every rank until then; afterwards it\'s only for weapons that aren\'t daggers.'],
 [1,'Eviscerate','rot','Your damage finisher all the way to 60. Buy every rank.'],
 [1,'Stealth','open','Every pull starts here: openers need it, and Poised rewards a full-energy start.'],
 [4,'Backstab','rot','Strongest builder from behind until Hemorrhage. Still the pick if a fight lets you stand behind and you have energy to spare.'],
 [8,'Evasion','surv','+50% dodge for 15 s. Your "Survive" button in the trainer, with Feint.'],
 [10,'Slice and Dice','rot','+30% attack speed. Keep it up in every fight from now on.'],
 [10,'Dual Wield','rot','Passive. A second weapon for the off hand, where your Deadly Poison goes.'],
 [10,'Sprint','surv','Get back into melee range fast, or get away.'],
 [12,'Kick','util','Interrupt, 25 energy. Off the global cooldown.'],
 [14,'Garrote','open','Your Stealth opener and a core bleed (27 s with Blood Splatter). Buy every rank.'],
 [16,'Feint','surv','Drops threat. Forever doubled its threat reduction: use it early on big dungeon pulls.'],
 [18,'Ambush','open','Huge opener with a dagger. With Ghostly Strike you also use it mid-fight.'],
 [18,'Poised','open','Passive: out of combat at full energy, your next ability costs 10 less.'],
 [20,'Rupture','rot','Finisher bleed, 22 s at 5 points with Blood Splatter, +30% with Serrated Blades. Buy every rank.'],
 [20,'Poisons','pois','Quest at 20 (Klaven\'s Tower / Mission: Possible But Not Probable). Unlocks Instant and Crippling Poison.'],
 [20,'Instant Poison','pois','Main hand. Buy every rank (II at 28, III at 36, IV at 44, V at 52, VI at 60).'],
 [22,'Vanish','surv','Drops combat and puts you back in Stealth: an escape, or a second Garrote opener on a boss.'],
 [24,'Shank','rot','New in Forever: 5 energy, gives energy back and, with Boot Knife, 2 combo points. Rank 2 at 44 (+25 energy).'],
 [30,'Deadly Poison','pois','Off hand. Poisons stack with sharpening stones in Forever, can crit and scale with attack power. Ranks at 38, 46 and 54.'],
 [tlv('Premeditation'),'Premeditation','open','2 free combo points. Opener, then on cooldown at 3 points or fewer.',1],
 [tlv('Ghostly Strike'),'Ghostly Strike','rot','Opens 7 s for Garrote or Ambush without Stealth.',1],
 [tlv('Hemorrhage'),'Hemorrhage','rot','Your builder from here to 60, and +15% to your bleeds.',1],
 [tlv('Preparation'),'Preparation','surv','Resets your cooldowns. Required for Death Mark.',1],
 [tlv('Death Mark'),'Death Mark','rot','The capstone finisher. Trainer ranks follow later.',1]
];
const OPT=[
 [4,'Pick Pocket','util','Gold and quest items from humanoids while you sneak through.'],
 [6,'Gouge','util','Short incapacitate. Good for interrupting when Kick is down, and for getting behind a mob.'],
 [10,'Sap','util','Takes a mob out of a pull. In Forever, Sap no longer breaks Stealth.'],
 [14,'Expose Armor','util','Only if your raid asks: in Forever it\'s about as strong as 5 Sunder Armors.'],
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
function sbList(list,el){
 const g={};list.forEach(x=>(g[x[0]]=g[x[0]]||[]).push(x));
 const nextL=Object.keys(g).map(Number).filter(l=>l>SBL).sort((a,b)=>a-b)[0];
 $(el).innerHTML='<div class="sbflow">'+[...list].sort((a,b)=>a[0]-b[0]).map(([l,n,pu,why,tal])=>`<div class="sp${l>SBL?' future':''}${l===SBL?' now':''}" style="--pc:${PUR[pu][1]}"><h4><span class="lvb" title="Level ${l}">${l}</span>${n}<span class="ptag">${PUR[pu][0]}</span>${tal?'<span class="ttag">Talent</span>':''}</h4><p>${why}</p></div>`).join('')+'</div>';
 return nextL;
}
function renderSB(){
 const nR=sbList(REQ,'sbReq');sbList(OPT,'sbOpt');
 $('sbLv').value=SBL;$('sbLvT').textContent=`Level ${SBL}`;
 const now=REQ.filter(x=>x[0]===SBL).map(x=>x[1]);
 const nxt=nR?REQ.filter(x=>x[0]===nR).map(x=>x[1]):[];
 $('sbNext').innerHTML=(now.length?`<b>New at ${SBL}:</b> ${now.join(', ')}. `:'')+(nR?`<b>Next required at ${nR}:</b> ${nxt.join(', ')}.`:'<b>You have every required ability.</b>')+(SBL%2===0||now.length?' Don\'t forget new ranks of the abilities and poisons you already use.':'');
 store.set(NS+'sbl',SBL);
}
$('sbLegend').innerHTML=Object.values(PUR).map(([n,c])=>`<span><i style="background:${c}"></i>${n}</span>`).join('')+'<span><i style="background:#e0a800"></i>Talent (from your talent point)</span>';
$('sbLv').addEventListener('input',e=>{SBL=+e.target.value;renderSB()});
renderSB();

/* ---------- stats ---------- */
const ST=[
 {k:'wdps',n:'Main-hand dagger DPS',u:'',c:'#7c2d12',w:{raid:12,lvl:12},what:'The damage per second printed on your main-hand dagger.',why:'Hemorrhage (145%), Ghostly Strike (180%) and Ambush all scale off your main-hand weapon, on top of your white hits. ConquestCapped ranks it first. Per point of DPS.'},
 {k:'hit',n:'Hit (to 8%)',u:'%',c:'#dc2626',w:{raid:22,lvl:10},what:'Chance for your attacks to land. Raid bosses need 8% for your abilities, 17% for poisons and about 27% for dual-wield white hits (ConquestCapped).',why:'A missed Hemorrhage or finisher is a whole GCD and its energy lost. Precision gives 3%, so gear needs 5%. Past 8% it\'s still worth something (poisons, white hits), about a third as much.'},
 {k:'exp',n:'Expertise',u:'%',c:'#ea580c',w:{raid:18,lvl:8},what:'New in Forever: lowers the chance your attacks are dodged or parried. Shown on gear as a flat %.',why:'Bosses dodge from behind too. ConquestCapped puts it right after Hit, until about 6.5%.'},
 {k:'agi',n:'Agility',u:'',c:'#16a34a',w:{raid:1.7,lvl:1.8},what:'1 attack power per point, 1% crit per 29 Agility, and dodge (Warcraft Tavern).',why:'Attack power plus crit in one stat: the best primary stat on leather.'},
 {k:'crit',n:'Crit',u:'%',c:'#e0a800',w:{raid:20,lvl:18},what:'Chance for double damage. Poisons can crit in Forever.',why:'Every ability and white hit gains, and Ambush already has +45% crit from Improved Ambush.'},
 {k:'ap',n:'Attack Power',u:'',c:'#0d9488',w:{raid:1,lvl:1},what:'Adds damage to every hit, poison and bleed.',why:'The yardstick everything here is measured against. Death Mark\'s cap also scales with it.'},
 {k:'str',n:'Strength',u:'',c:'#64748b',w:{raid:1,lvl:1},what:'1 attack power per point for a rogue.',why:'Same as attack power, nothing more.'},
 {k:'haste',n:'Haste',u:'%',c:'#0891b2',w:{raid:7,lvl:6},what:'Faster white hits. Doesn\'t speed up energy regen or the global cooldown.',why:'Rare on gear and weak for this spec: only white hits and poison procs gain.'},
 {k:'sta',n:'Stamina',u:'',c:'#475569',w:{raid:.05,lvl:.35},what:'10 health per point.',why:'Only as much as you need to survive raid damage.'}
];
const ORDTXT=[['wdps','Main-hand dagger'],['hit','Hit to 8%'],['exp','Expertise'],['agi','Agility'],['crit','Crit'],['ap','Attack Power'],['str','Strength'],['haste','Haste'],['sta','Stamina']];
const SC=Object.fromEntries(ST.map(x=>[x.k,x]));
$('statOrder').innerHTML=ORDTXT.map(([k,n],i)=>`<span class="o" style="--sc:${SC[k].c}">${n}</span>`).join('<i>›</i>');
$('statCards').innerHTML=ST.map(x=>`<div class="stc" style="--sc:${x.c}"><h3>${x.n}<small>≈ ${x.w.raid}${x.u?' per 1'+x.u:x.k==='wdps'?' per 1 DPS':''} AP</small></h3><p>${x.what}</p><p class="why">${x.why}</p></div>`).join('');
const RATE={hit:10,crit:14,haste:10,exp:10};
const ICOL=['#e11d48','#ca8a04','#0d9488','#7c3aed'];
let CMP=store.get(NS+'cmp',null);
const exItems=()=>[{n:'Ring A (Agility + Hit)',s:{agi:12,hit:1}},{n:'Ring B (Attack Power + Crit)',s:{ap:30,crit:1}}];
if(!CMP||!Array.isArray(CMP.items))CMP={preset:'raid',hit:3,cap:8,unit:'pct',w:Object.fromEntries(ST.map(x=>[x.k,x.w.raid])),rate:{...RATE},items:exItems()};
function itemHTML(it,i){return`<div class="itm" style="--ic:${ICOL[i%4]}" data-i="${i}"><div class="ih"><label style="flex:1">Item ${i+1}<input data-f="n" value="${(it.n||'').replace(/"/g,'&quot;')}" placeholder="Name"></label>${CMP.items.length>2?`<button class="x" data-rm="${i}" aria-label="Remove item ${i+1}">✕</button>`:''}</div>
 <div class="ig">${ST.map(x=>`<label>${x.n}${x.u?(CMP.unit==='rat'&&RATE[x.k]?' rating':' %'):''}<input type="number" inputmode="decimal" min="0" step="any" data-f="${x.k}" value="${it.s[x.k]??''}" placeholder="0"></label>`).join('')}</div></div>`}
function contrib(it){ // attack power equivalents; hit past the cap still counts a third
 const hitRoom=Math.max(0,CMP.cap-CMP.hit);
 return ST.map(x=>{let a=+it.s[x.k]||0;if(!a)return{k:x.k,v:0,a:0};
  if(x.u&&CMP.unit==='rat'&&CMP.rate[x.k])a=a/CMP.rate[x.k];
  const w=+CMP.w[x.k]||0;
  if(x.k==='hit'){const eff=Math.min(a,hitRoom);return{k:x.k,v:eff*w+(a-eff)*w/3,a,eff}}
  return{k:x.k,v:a*w,a,eff:a}});
}
function renderCmp(full){
 if(full){$('cmpItems').innerHTML=CMP.items.map(itemHTML).join('');
  $('wGrid').innerHTML=ST.map(x=>`<label>${x.n}${x.u?' (per 1%)':''}<input type="number" step="any" data-w="${x.k}" value="${CMP.w[x.k]}"></label>`).join('')+Object.keys(RATE).map(k=>`<label>${SC[k].n} rating per 1%<input type="number" step="any" data-r="${k}" value="${CMP.rate[k]}"></label>`).join('');
  $('cmpHit').value=CMP.hit;$('cmpCap').value=CMP.cap;$('cmpUnit').value=CMP.unit;
  document.querySelectorAll('#cmpPreset button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.p===CMP.preset));}
 const R=CMP.items.map((it,i)=>{const c=contrib(it);return{i,n:it.n||`Item ${i+1}`,c,t:c.reduce((a,x)=>a+x.v,0)}});
 const max=Math.max(1,...R.map(r=>r.t)),best=[...R].sort((a,b)=>b.t-a.t);
 $('cmpBars').innerHTML=R.map(r=>`<div class="cbar${r===best[0]&&best[0].t>0?' win':''}"><span>${r.n}</span><span class="trk">${r.c.filter(x=>x.v>0).map(x=>`<i style="width:${x.v/max*100}%;background:${SC[x.k].c}" title="${SC[x.k].n}: ${x.v.toFixed(1)}"></i>`).join('')}</span><span class="n">${r.t.toFixed(1)}</span></div>`).join('')+
  `<div class="legend">${ST.filter(x=>R.some(r=>r.c.find(c=>c.k===x.k).v>0)).map(x=>`<span><i style="background:${x.c}"></i>${x.n}</span>`).join('')}</div>`;
 const[a,b]=best;
 if(!a||a.t===0){$('cmpVerdict').textContent='Enter some stats to compare';$('cmpWhy').innerHTML='';}
 else if(b&&Math.abs(a.t-b.t)<0.05*Math.max(a.t,b.t)){$('cmpVerdict').textContent=`Too close to call: ${a.n} and ${b.n}`;$('cmpWhy').innerHTML=`<p>They're within 5% of each other (${a.t.toFixed(1)} vs ${b.t.toFixed(1)} attack power equivalent). Pick the one with more Hit if you're under 8%, more Expertise next, or more Stamina if you're dying.</p>`;}
 else{const diff=b?a.t-b.t:a.t;
  const edges=ST.map(x=>{const da=a.c.find(c=>c.k===x.k).v,db=b?b.c.find(c=>c.k===x.k).v:0;return{x,d:da-db}}).filter(e=>Math.abs(e.d)>=0.05).sort((p,q)=>q.d-p.d);
  const pro=edges.filter(e=>e.d>0).slice(0,3),con=edges.filter(e=>e.d<0).slice(-3).reverse();
  const capped=CMP.items.some(it=>(+it.s.hit||0)>0)&&CMP.hit>=CMP.cap;
  $('cmpVerdict').textContent=`${a.n} wins${b?` by ${diff.toFixed(1)} (${b.t>0?Math.round(diff/b.t*100)+'% more':'much more'} value)`:''}`;
  $('cmpWhy').innerHTML=(pro.length?`<p><b>Where it pulls ahead:</b> ${pro.map(e=>`${e.x.n} (+${e.d.toFixed(1)})`).join(', ')}.</p>`:'')+(con.length&&b?`<p><b>What ${b.n} does better:</b> ${con.map(e=>`${e.x.n} (+${(-e.d).toFixed(1)})`).join(', ')}.</p>`:'')+
   (capped?'<p class="lbl">You\'re already at the hit you need for abilities, so hit on these items only counts a third (poisons and white hits).</p>':'')+
   `<p class="lbl">Numbers are attack power equivalents using the ${CMP.preset==='raid'?'raid boss':'leveling'} weights. Shared stats cancel out, so only the differences decide.</p>`;}
 store.set(NS+'cmp',CMP);
}
$('cmpItems').addEventListener('input',e=>{const t=e.target,c=t.closest('.itm');if(!c)return;const it=CMP.items[+c.dataset.i];
 if(t.dataset.f==='n')it.n=t.value;else{const v=t.value===''?undefined:+t.value;if(v===undefined||isNaN(v))delete it.s[t.dataset.f];else it.s[t.dataset.f]=Math.max(0,v)}renderCmp()});
$('cmpItems').addEventListener('click',e=>{const b=e.target.closest('[data-rm]');if(b){CMP.items.splice(+b.dataset.rm,1);renderCmp(1)}});
$('cmpAdd').onclick=()=>{if(CMP.items.length>=4){$('cmpAdd').textContent='Up to 4 items';return}CMP.items.push({n:'',s:{}});renderCmp(1)};
$('cmpEx').onclick=()=>{CMP.items=exItems();$('cmpAdd').textContent='Add another item';renderCmp(1)};
$('wGrid').addEventListener('input',e=>{const t=e.target;if(t.dataset.w)CMP.w[t.dataset.w]=+t.value||0;if(t.dataset.r)CMP.rate[t.dataset.r]=+t.value||1;renderCmp()});
$('cmpHit').addEventListener('input',e=>{CMP.hit=+e.target.value||0;renderCmp()});
$('cmpCap').addEventListener('input',e=>{CMP.cap=+e.target.value||0;renderCmp()});
$('cmpUnit').addEventListener('change',e=>{CMP.unit=e.target.value;renderCmp(1)});
$('cmpPreset').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;CMP.preset=b.dataset.p;CMP.w=Object.fromEntries(ST.map(x=>[x.k,x.w[CMP.preset]]));CMP.cap=CMP.preset==='raid'?8:5;renderCmp(1)});
renderCmp(1);

/* ---------- theory figure: energy across one Death Mark window ---------- */
$('thNav').addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;e.preventDefault();const t=document.getElementById(a.getAttribute('href').slice(1));if(t)t.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})});
{const s=$('thSvg');const draw=()=>{const r=s.getBoundingClientRect(),W=Math.round(r.width),H=Math.round(r.height);if(!W||!H)return;s.setAttribute('viewBox',`0 0 ${W} ${H}`);const m={l:W<520?34:52,r:14,t:34,b:30},iw=W-m.l-m.r,ih=H-m.t-m.b;
 const x=t=>m.l+t/WL*iw,y=v=>m.t+ih-v/100*ih;
 const line=(P,c,w,dash)=>`<path d="${P.map(([t,v],i)=>(i?'L':'M')+x(t).toFixed(1)+','+y(v).toFixed(1)).join('')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"${dash?` stroke-dasharray="${dash}"`:''}/>`;
 const P1=energyPath(WIN.std,70),P2=energyPath(WIN.burst,70);
 s.innerHTML=`<rect x="${x(2)}" y="${m.t}" width="${x(8)-x(2)}" height="${ih}" fill="#a21caf" opacity=".10"/>`+
 [0,25,50,75,100].map(n=>`<line x1="${m.l}" x2="${W-m.r}" y1="${y(n)}" y2="${y(n)}" stroke="currentColor" opacity=".12"/><text x="${m.l-8}" y="${y(n)+4}" text-anchor="end" font-size="12" fill="currentColor" opacity=".7">${n}</text>`).join('')+
 [0,2,4,6,8,10,12].map(t=>`<text x="${x(t)}" y="${H-12}" text-anchor="middle" font-size="12" fill="currentColor" opacity=".7">${t}s</text>`).join('')+
 line(P2,'#65a30d',2.5,'6 4')+line(P1,'#e11d48',3)+
 `<text x="0" y="14" font-size="13" font-weight="700" fill="currentColor">${W<520?'Energy through one Death Mark':'Energy through one Death Mark window (from the Death Mark Window tab)'}</text>`+
 `<text x="${x(2)+6}" y="${m.t+16}" font-size="12" font-weight="700" fill="#a21caf">${W<520?'Mark storing':'Death Mark storing (6 s)'}</text>`+
 `<g font-size="12" font-weight="700"><text x="${W-m.r}" y="${m.t-8}" text-anchor="end" fill="#e11d48">— Standard</text><text x="${W-m.r-(W<520?72:84)}" y="${m.t-8}" text-anchor="end" fill="#65a30d">- - With Thistle Tea</text></g>`;
 s.style.color=getComputedStyle(document.body).color};new ResizeObserver(draw).observe(s);draw();}

/* ---------- consumables ---------- */
const TIER={core:['Every raid','#0f7a4a'],prog:['Hard bosses','#7c3aed'],sit:['Situational','#64748b'],lvl:['Leveling','#0891b2']};
const CONS=[
 ['Poisons and weapon',[
  ['Instant Poison VI (main hand)','Chance on hit to deal Nature damage. Level 60 rank.','core','ConquestCapped\'s main-hand pick. In Forever poisons can crit, scale with attack power and stack with a sharpening stone.',null],
  ['Deadly Poison (off hand)','Stacking Nature damage over time. Highest rank you have (IV at 54; ConquestCapped lists V).','core','The off-hand pick: the off hand hits more often relative to its damage, so a stacking poison suits it.',null],
  ['Elemental Sharpening Stone','+2% crit for 30 min.','core','Stacks with your poison in Forever, so there\'s no trade-off any more.',40],
  ['Dense Sharpening Stone','+8 weapon damage.','lvl','Cheaper; fine while leveling and in dungeons.',null],
  ['Crippling Poison','Slows the target.','sit','Kiting adds or chasing runners. No damage.',null]]],
 ['Flask and elixirs',[
  ['Elixir of the Mongoose','+25 Agility and +2% crit.','core','The best damage elixir for a rogue (ConquestCapped, RankedBoost).',83],
  ['Ground Scorpok Assay','+25 Agility.','core','Listed by ConquestCapped. Check in game that it stacks with Mongoose before relying on both.',43],
  ['R.O.I.D.S.','+25 Strength.','prog','25 attack power for a rogue. Worth it on progression.',25],
  ['Juju Might or Winterfall Firewater','+40 or +35 attack power.','core','They don\'t stack with each other: use one.',40],
  ['Flask of Natural Accuracy','+30 Stamina and +2% hit. Only in Hyjal Summit and the Barrow Deeps.','sit','There, it lets you drop a hit piece (ConquestCapped).',44],
  ['Flask of the Titans','More maximum health.','sit','Survival, not damage. On RankedBoost\'s raid list for when you keep dying.',null]]],
 ['Food',[
  ['Grilled Squid (Agility food)','Agility well fed buff.','core','ConquestCapped\'s food pick.',null],
  ['Smoked Desert Dumplings','Strength well fed buff.','sit','The alternative if you can\'t get squid.',null]]],
 ['Potions and on-use',[
  ['Thistle Tea','Restores 100 energy. 5 min cooldown.','core','Use it inside Death Mark when you\'re low: 100 energy of stored damage.',null],
  ['Major Frenzy Potion','+80 attack power for 30 s.','prog','Pop it just before Death Mark so the whole Mark and the next one are covered.',80],
  ['Free Action Potion','Immune to stuns and roots for a short time.','sit','For bosses that root or stun melee.',null],
  ['Major Healing Potion','Restores health.','sit','With Evasion and Feint when things go wrong.',null]]],
 ['Enchants',[
  ['Crusader (main hand)','Chance on hit for +Strength and a heal.','core','ConquestCapped\'s main-hand enchant.',null],
  ['Agility (off hand, gloves, boots, cloak)','+Agility on each.','core','Agility is attack power and crit in one stat.',null],
  ['Arcanum of Rapidity (head)','Haste.','sit','ConquestCapped lists it for the head; haste is weak for Subtlety, so take an Agility or hit option if one exists.',null]]]
];
let CNT='all';
function renderCons(){
 $('cnList').innerHTML=CONS.map(([cat,items])=>{const it=items.filter(x=>CNT==='all'||x[2]===CNT);if(!it.length)return'';
  return`<div class="cncat"><h3>${cat}</h3><div class="cngrid">${it.map(([n,e,t,why,ap])=>`<div class="cn" style="--tc:${TIER[t][1]}"><h4>${n}<span class="ptag" style="--pc:${TIER[t][1]}">${TIER[t][0]}</span></h4><p class="eff">${e}</p><p class="nt">${why}</p>${ap?`<p class="nt"><span class="sp">≈ ${ap} AP equivalent</span></p>`:''}</div>`).join('')}</div></div>`}).join('');
 document.querySelectorAll('#cnTier button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===CNT));
}
$('cnSum').innerHTML=`<h3>The every-raid stack adds up to</h3><div><b>≈206</b>attack power equivalent (Mongoose, Scorpok, Juju Might, stone)</div><div><b>+4%</b>crit (Mongoose, stone)</div><div><b>+80</b>attack power for 30 s (Frenzy Potion)</div><div><b>+100</b>energy every 5 min (Thistle Tea)</div>`;
$('cnTier').addEventListener('click',e=>{const b=e.target.closest('button');if(b){CNT=b.dataset.t;renderCons()}});
renderCons();

/* ---------- sources ---------- */
const SRC=[
 ['Talent builds and rotation',[
  ['ConquestCapped: Subtlety Rogue guide','https://conquestcapped.com/guides/wow-forever/wow-forever-subtlety-rogue-guide/','What changed at launch (Thousand Cuts and Cutthroat removed), numbers checked against live tooltips'],
  ['ConquestCapped: Subtlety Rogue talents','https://conquestcapped.com/guides/wow-forever/wow-forever-subtlety-rogue-talents/','The 12/8/31 raid and dungeon builds; Coup de Grace, Efficient Strikes and Precision'],
  ['ConquestCapped: Subtlety Rogue rotation','https://conquestcapped.com/guides/wow-forever/wow-forever-subtlety-rogue-rotation/','Energy costs, the opener, pooling for Death Mark and the priority list'],
  ['Icy Veins: Subtlety Rogue builds and talents','https://www.icy-veins.com/wow-forever/subtlety-rogue-melee-dps-pve-spec-builds-talents','12/8/31 bleed build around Rupture, Garrote and Hemorrhage'],
  ['Icy Veins: Subtlety Rogue rotation','https://www.icy-veins.com/wow-forever/subtlety-rogue-melee-dps-pve-rotation-cooldowns-abilities','Single- and multi-target rotation'],
  ['Icy Veins: Subtlety Rogue guide','https://www.icy-veins.com/wow-forever/subtlety-rogue-melee-dps-pve-guide','Combo points are locked to your target'],
  ['Kami Labs: Voleur Finesse build (French)','https://kami-labs.fr/wow-forever/build-voleur-finesse-wow-forever/','Simulated damage breakdown and priority'],
  ['Overgear: how to play Subtlety','https://overgear.com/guides/wow-forever/subtlety-rogue-how-to-play/','6/14/31 Death Mark build with Composure'],
  ['Mobalytics: Subtlety Rogue builds','https://mobalytics.gg/wow-forever/subtlety-rogue-build-guides','6/14/31 verified guide'],
  ['Leprestore: Subtlety Rogue guide','https://leprestore.com/guides/world-of-warcraft-forever/wow-forever-subtlety-rogue-guide-best-builds-race-professions/','20/0/31 PvE direction'],
  ['Warcraft Tavern: Subtlety Rogue guide','https://www.warcrafttavern.com/forever/guides/subtlety-rogue/','Bleed and Ambush playstyles'],
  ['Blazing Boost: Subtlety Rogue guide','https://blazingboost.com/wow-forever-classic/wow-forever-subtlety-rogue-guide','How Death Mark and the new Hemorrhage work']]],
 ['Abilities, stats and consumables',[
  ['warcraft.wiki.gg: Rogue abilities (Forever)','https://warcraft.wiki.gg/wiki/Rogue_abilities_(Forever)','Trainer levels for every ability'],
  ['ConquestCapped: Subtlety Rogue stat priority','https://conquestcapped.com/guides/wow-forever/wow-forever-subtlety-rogue-stat-priority/','Main-hand dagger first, Hit to 8% (17% and 27% for poisons and white hits), Expertise'],
  ['ConquestCapped: Subtlety Rogue BiS','https://conquestcapped.com/guides/wow-forever/wow-forever-subtlety-rogue-bis/','Precision gives 3%, gear needs 5%; raids open December 9'],
  ['Icy Veins: Subtlety Rogue stat priority','https://www.icy-veins.com/wow-forever/subtlety-rogue-melee-dps-pve-stat-priority','Second opinion on stats'],
  ['Warcraft Tavern: Rogue guide','https://www.warcrafttavern.com/forever/guides/rogue/','Agility to attack power and crit conversions'],
  ['Warcraft Tavern: Rogue leveling guide','https://www.warcrafttavern.com/forever/guides/rogue-leveling/','Poisons can crit and stack with sharpening stones'],
  ['Method: Rogue leveling guide','https://www.method.gg/wow-forever/wow-forever-rogue-leveling-guide-and-talents','Expose Armor matches Sunder Armor; Evasion, Vanish and Feint'],
  ['RankedBoost: best consumables','https://rankedboost.com/world-of-warcraft/forever/buffs/consumables/','Raid consumable stack']]],
 ['Beta-era (superseded)',[
  ['Warcraft Tavern: Rogue and Warlock deep dive','https://www.warcrafttavern.com/forever/news/poison-pets-rogue-warlock-deep-dive-for-wow-forever/','Beta talents such as Quietus that were removed at launch']]]
];
$('srcList').innerHTML=SRC.map(([g,l])=>`<div class="card"><h3>${g}</h3><ul>${l.map(([n,u,w])=>`<li><a href="${u}" target="_blank" rel="noopener">${n}</a><span>${w}</span></li>`).join('')}</ul></div>`).join('');

/* ---------- rotation tab ---------- */
{const L=(id,rows)=>$(id).innerHTML=rows.map(([k,t,n])=>`<li>${k.split(' ').map(tag).join(' ')}<b>${t}</b>${n?`<small>${n}</small>`:''}</li>`).join('');
 L('rotPre',[['DEF','Survive','Under 35% health and being hit: Evasion, Feint, Healthstone.'],['MOVE','Out of range','Get back to the target; energy keeps coming while you run.'],['KICK','Kick','The enemy is casting and Kick is ready. Off the GCD.']]);
 L('rotAoe',[['PRE','Premeditation','In Stealth, at 3 points or fewer. Doesn\'t break Stealth.'],['GAR','Garrote','Target will live 9 s or more.'],['AMB','Ambush','Target dies sooner than that.']]);
 L('rotOpen',[['RUP','Rupture','Missing or under 4 s, and the target lives 12 s+.'],['SND','Slice and Dice','Under 5 s: refresh at full length.'],['DM','Death Mark','Rupture, Garrote and Hemorrhage up, target lives 6 s+, 80+ energy or Thistle Tea ready.'],['EVI','Eviscerate','Everything else is healthy, or the target is about to die.']]);
 L('rotWin',[['TEA','Thistle Tea','Death Mark storing and you\'re under 40 energy. Off the GCD.'],['SND','Slice and Dice','Down (or under 2 s) and you have at least 1 point.'],['SHK','Shank','Ready and at 3 points or fewer: 2 points, +20 energy net.'],['PRE','Premeditation','Ready and at 3 points or fewer.'],['GAR','Garrote (Ghostly window)','Window open and Garrote under 6 s.'],['AMB','Ambush (Ghostly window)','Window open and Garrote healthy. Pool for the 60 energy if needed.'],['GS','Ghostly Strike','Garrote under 6 s, or Death Mark storing.'],['HEM','Hemorrhage','Your builder. Keeps the +15% bleed debuff up.'],['POOL','Pool energy','When the right press costs more than you have, wait. Don\'t fill with something weaker.']]);}

/* ---------- routing ---------- */
document.querySelectorAll('section[data-view]').forEach(s=>s.id=s.dataset.view+'-v');
function route(){const v=['tutorial','rotation','practice','map','window','build','spells','stats','theory','consumables','sources'].includes(location.hash.slice(1))?location.hash.slice(1):'practice';
 document.querySelectorAll('section[data-view]').forEach(s=>s.classList.toggle('on',s.dataset.view===v));
 document.querySelectorAll('#tabs a').forEach(a=>a.toggleAttribute('aria-current',a.getAttribute('href')==='#'+v));
 if(v==='map')renderMap();}
addEventListener('hashchange',route);
renderStats();setMode(MODE);renderWin();route();


}
