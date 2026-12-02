import { iconWith, auraWith } from '../../core/icons.js';

export function MAGE(){
const NS='mf.';
const SP={
 AB:{n:'Arcane Blast',k:'1',c:'#7c4dff',t:'#fff'}, AM:{n:'Arcane Missiles',k:'2',c:'#c026d3',t:'#fff'},
 AW:{n:'Arcane Wrath',k:'3',c:'#3730a3',t:'#fff'}, FB:{n:'Fire Blast',k:'4',c:'#ea580c',t:'#fff'},
 PY:{n:'Pyroblast',k:'5',c:'#c81e1e',t:'#fff'}, POM:{n:'PoM → Pyroblast',k:'6',c:'#7f1d1d',t:'#fff'},
 AP:{n:'Arcane Power',k:'7',c:'#d4a106',t:'#1b1428'}, SC:{n:'Scorch',k:'8',c:'#f4a259',t:'#1b1428'},
 AE:{n:'Arcane Explosion',k:'9',c:'#b9a4ff',t:'#1b1428'}, FS:{n:'Flamestrike',k:'0',c:'#9a3412',t:'#fff'},
 EV:{n:'Evocation',k:'Q',c:'#0d9488',t:'#fff'}, GEM:{n:'Mana Gem',k:'W',c:'#34d399',t:'#1b1428'},
 FBR:{n:'Frostbolt (R1)',k:'E',c:'#38bdf8',t:'#1b1428'}, DEF:{n:'Survive: Nova + Blink',k:'R',c:'#94a3b8',t:'#1b1428'},
 MOVE:{n:'Just move',k:'T',c:'#475569',t:'#fff'}
};
const RULE={
 def:'Health under 35% while you\'re being hit: survive first. Frost Nova, Blink out, Mana Shield if still targeted, Healthstone or potion off the GCD.',
 moveAE:'Moving through a pack: Arcane Explosion is instant, so keep casting it on the run.',
 moveFB:'Moving on one target: Fire Blast is your instant. It also feeds Heating Up.',
 moveNone:'Moving with Fire Blast on cooldown: nothing is worth casting. Finish the move (Blink if it saves time) and get back to casting.',
 evo:'Mana nearly empty and no window running: channel Evocation now so the next window starts full.',
 gem:'Under 40% mana with a Mana Gem ready: use it now (off the GCD) so its cooldown starts rolling.',
 aoeCC:'Clearcasting during AoE: spend it on Arcane Explosion, the spell you\'re spamming anyway.',
 aoeFS:'5+ stacked enemies and no Flamestrike burning: drop one first (only one can tick per target), then go back to Arcane Explosion.',
 aoeAE:'3+ enemies: Arcane Explosion spam is the AoE rotation. Don\'t spend mana building Blast stacks.',
 lowMB:'Low mana, no window: free Missile Barrage missiles cost nothing. Take them.',
 lowPY:'Low mana, no window, 3 Heating Up: a 1.5 s Pyroblast is efficient damage. Spend it before the stacks fall off.',
 lowFB:'Low mana, no window: Fire Blast is cheap damage and banks Heating Up for the next window.',
 lowFish:'Under 30% mana with nothing up: don\'t open a window you can\'t afford. Rank 1 Frostbolt is nearly free, lets Arcane Meditation regen tick and can proc Missile Barrage. Don\'t expect Clearcasting from it: Blizzard reduced Arcane Concentration\'s chance on much lower-rank spells.',
 open:'No window running: open one. The first Arcane Blast starts the 18 s window, and every stack adds spell damage to all your spells.',
 ap:'4 stacks with 6+ s of window left: press Arcane Power (off the GCD). +30% damage on top of maxed spell damage.',
 stuckMB:'Window running but mana is under 30%, so you can\'t build more stacks: don\'t sit on free Missile Barrage Missiles waiting for more. Fire them now.',
 stuckPY:'Window running but mana is under 30%, so you can\'t build more stacks: spend 3 Heating Up on a 1.5 s Pyroblast now rather than fishing.',
 mb:'Missile Barrage with 2+ stacks: fire the free, half-length Arcane Missiles now while the stacks boost them. If you also have Clearcasting, it stays up: Barrage Missiles don\'t use it, so save it for your next expensive cast.',
 pyro:'3 Heating Up and 3+ stacks: Pyroblast is a 1.5 s cast. This is the build\'s biggest hit.',
 pom:'4 stacks and Presence of Mind ready: PoM into an instant full Pyroblast while spell damage is maxed.',
 fb:'Fire Blast ready and Heating Up isn\'t full: fire it. It always gives 1 Heating Up (2 on a crit), and Incineration gives it +10% crit.',
 ccAW:'Clearcasting at 4 stacks with Wrath ready: spend it on Arcane Wrath, your most expensive cast right now.',
 build:'Under 4 stacks with time to finish a 1.5 s cast: keep building. Each Blast costs more than the last, so Clearcasting is best spent here.',
 aw:'3+ stacks, Arcane Wrath ready, 3+ s of window: cast it. It scales with max mana and your stacked spell damage.',
 ccAB:'Clearcasting at 4 stacks, Wrath down: a free max-stack Arcane Blast (+10% crit from Incineration, +100% crit bonus from Arcane Mind).',
 sc2:'2 Heating Up, Fire Blast on cooldown: Scorch is cheap and gets +10% crit from Incineration. Fish for the 3rd stack.',
 fishLow:'Window running but too little mana for more Blasts: rank 1 Frostbolt to fish for Missile Barrage until it expires.',
 filler:'Nothing better is up: Scorch as a cheap filler, fishing for Heating Up crits while the window runs.'
};
function decide(o){
 const s={...o}; if(s.win<=0||s.stacks<=0){s.stacks=0;s.win=0}
 const aoe=s.targets>=3;
 if(s.hp<35&&s.hit) return['DEF','def'];
 if(s.moving){ if(aoe) return['AE','moveAE']; if(s.fb) return['FB','moveFB']; return['MOVE','moveNone']; }
 if(s.mana<12&&s.evo&&(s.stacks===0||aoe)) return['EV','evo'];
 if(s.mana<40&&s.gem) return['GEM','gem'];
 if(aoe){ if(s.cc) return['AE','aoeCC']; if(s.targets>=5&&!s.fs&&s.mana>=40) return['FS','aoeFS']; return['AE','aoeAE']; }
 if(s.stacks===0){
  if(s.mana<30&&!s.cc){ if(s.mb) return['AM','lowMB']; if(s.hu===3) return['PY','lowPY']; if(s.fb) return['FB','lowFB']; return['FBR','lowFish']; }
  return['AB','open'];
 }
 if(s.ap&&s.stacks===4&&s.win>=6&&s.mana>=45) return['AP','ap'];
 if(s.mana<30&&!s.cc&&s.stacks<4&&s.mb) return['AM','stuckMB'];
 if(s.mana<30&&!s.cc&&s.stacks<4&&s.hu===3) return['PY','stuckPY'];
 if(s.mb&&s.stacks>=2) return['AM','mb'];
 if(s.hu===3&&s.stacks>=3&&s.win>=1.5) return['PY','pyro'];
 if(s.pom&&s.stacks===4) return['POM','pom'];
 if(s.fb&&s.hu<3) return['FB','fb'];
 if(s.cc&&s.stacks===4&&s.aw&&s.win>=3) return['AW','ccAW'];
 if(s.stacks<4&&(s.cc||s.mana>=30)&&s.win>=1.5) return['AB','build'];
 if(s.aw&&s.stacks>=3&&s.win>=3) return['AW','aw'];
 if(s.cc&&s.win>=1.5) return['AB','ccAB'];
 if(s.hu===2&&s.win>=1.5) return['SC','sc2'];
 if(s.mana<20) return['FBR','fishLow'];
 return['SC','filler'];
}
const NUDGE={
 def:'Your health is under 35% and you\'re being hit. Damage can wait.',
 moveAE:'You\'re moving through a pack, and one of your AoE spells is instant.',
 moveFB:'You\'re moving on one target, and your instant Fire spell is off cooldown.',
 moveNone:'You\'re moving and your only single-target instant is on cooldown. Is anything worth casting?',
 evo:'Mana is nearly empty. Which long cooldown refills it?',
 gem:'You\'re under 40% mana and a consumable that restores mana is ready. It\'s off the GCD.',
 aoeCC:'You have a free-cast proc. Spend it on the spell you\'d be spamming anyway.',
 aoeFS:'5+ enemies, and no ground fire is burning under them yet.',
 aoeAE:'Nothing special is up. What\'s your bread-and-butter AoE?',
 lowMB:'Low mana and no window, but you have a proc that makes one spell free.',
 lowPY:'Low mana and no window, but Heating Up is full: your big Fire spell is a short cast now.',
 lowFB:'Low mana and no window. A cheap instant that also banks Heating Up is ready.',
 lowFish:'Under 30% mana with nothing up, so opening a window would drain you. What\'s nearly free and can fish for a proc?',
 open:'No window running and you can afford one. What starts the window?',
 ap:'4 stacks, plenty of window left, and your big damage cooldown is ready. It\'s off the GCD.',
 stuckMB:'You can\'t afford more Blasts, and you\'re holding a proc that makes a channel free.',
 stuckPY:'You can\'t afford more Blasts, and Heating Up is full.',
 mb:'You\'re at 2+ stacks and have a proc that makes a channel free and fast.',
 pyro:'Heating Up is full and you\'re at 3+ stacks.',
 pom:'Stacks are maxed and the cooldown that makes your next cast instant is ready. What\'s your longest cast?',
 fb:'Heating Up isn\'t full, and an instant that always adds a stack is off cooldown.',
 ccAW:'Clearcasting at 4 stacks. Spend it on your most expensive cast that\'s off cooldown.',
 build:'Under 4 stacks, with time to finish another cast. Are you done building?',
 aw:'3+ stacks, 3+ s left, and your mana-scaling nuke is off cooldown.',
 ccAB:'Clearcasting at 4 stacks with your nuke on cooldown. A free cast of your most expensive spell is good value.',
 sc2:'2 Heating Up and your Fire instant is on cooldown. Which cheap Fire cast gets +10% crit from Incineration?',
 fishLow:'The window is running but you can\'t afford more Blasts. What\'s nearly free and can proc a free channel?',
 filler:'Nothing big is up. Which cheap spell can still fish for Heating Up?'
};
function hintsFor(s){
 const[,rule]=decide(s);const aoe=s.targets>=3;const st=s.win>0?s.stacks:0;const danger=s.hp<35&&s.hit;const H=[];
 H.push(danger?'Start with the Situation row and your health bar. Is it safe to keep casting at all?':s.moving?'Look at the Situation row. Which of your spells can you cast without standing still?':'You\'re not in danger and not moving, so this is a normal casting decision.');
 if(!danger)H.push(aoe?`There are ${s.targets} enemies. At 3 or more the AoE rules apply and Blast windows stop mattering.`:`Only ${s.targets} ${s.targets===1?'enemy':'enemies'}, so the single-target rotation applies.`);
 if(!danger&&!s.moving)H.push(s.mana<40?`Mana is at ${s.mana}%. Check the Cooldowns row for mana tools before spending more.`:`Mana is at ${s.mana}%, so mana isn\'t what decides this one.`);
 if(!danger&&!s.moving&&!aoe)H.push(st?`The window has ${st} stack${st>1?'s':''} and ${s.win} s left. Which of your procs and cooldowns are best spent at this stack count?`:'No Arcane Blast window is running. Can you afford to open one (about 30% mana, or Clearcasting)?');
 H.push(NUDGE[rule]);return H;
}
const VARS={
 stacks:{l:'Arcane Blast stacks',v:[0,1,2,3,4],f:x=>x},
 win:{l:'Window time left (s)',v:[0,1.5,3,4.5,6,7.5,9,10.5,12,13.5,15,16.5,18],f:x=>x},
 mana:{l:'Mana %',v:[100,90,80,70,60,50,40,30,20,10,5],f:x=>x},
 hp:{l:'Health %',v:[100,80,60,40,30,20,10],f:x=>x},
 targets:{l:'Enemies',v:[1,2,3,4,5,6,8],f:x=>x},
 hu:{l:'Heating Up stacks',v:[0,1,2,3],f:x=>x}
};
const BOOL={cc:'Clearcasting',mb:'Missile Barrage',fb:'Fire Blast ready',aw:'Arcane Wrath ready',pom:'PoM ready',ap:'Arcane Power ready',evo:'Evocation ready',gem:'Mana Gem ready',moving:'Moving',hit:'Taking damage',fs:'Flamestrike ticking'};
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

/* ---------- state ---------- */
const DEF_ST={stacks:3,win:9,mana:70,hp:90,targets:1,hu:1,cc:false,mb:false,fb:false,aw:true,pom:false,ap:false,evo:true,gem:false,moving:false,hit:false,fs:false};
let mapSt=store.get(NS+'map',{...DEF_ST}); let ax=store.get(NS+'ax',{x:'stacks',y:'mana'});


/* ---------- combat simulator: each state follows from the last ---------- */
const CDMAX={FB:6,AW:6,POM:180,AP:180,EV:480,GEM:120};
const R=Math.random,rr=(a,b)=>a+R()*(b-a);
const EV_RATE={raid:{mv:.08,hit:.09},dungeon:{mv:.05,hit:.13},world:{mv:.05,hit:.16}};
const FTN={raid:'Raid boss',dungeon:'Dungeon',world:'Open world'};
let FIGHT=null;
function newFight(focus){
 if(!EV_RATE[focus])focus='raid';
 const f={focus,t:0,n:0,adv:0,over:0,log:'Combat starts. Everything is fresh.'};
 const x={hp:Math.round(rr(55,100)),mana:rr(55,100),stacks:0,win:0,hu:R()<.8?0:1,huT:20,ccT:R()<.06?15:0,mbT:0,apT:0,fsT:0,moving:false,hit:false,
  cd:{FB:0,AW:0,POM:R()<.15?rr(20,170):0,AP:R()<.15?rr(20,170):0,EV:R()<.2?rr(60,470):0,GEM:R()<.15?rr(10,110):0}};
 f.id=Math.random();f.mid=0;f.kills=0;
 const mob=n=>({id:++f.mid,n,hp:n==='Boss'?100:rr(90,100)});
 if(focus==='raid'){x.mobs=[{...mob('Boss'),boss:1}]}
 else if(focus==='dungeon'){f.packs=Math.floor(rr(2,4))-1;f.packN=1;f.packT=f.packs+1;x.mobs=Array.from({length:Math.floor(rr(3,8))},()=>mob('Pack mob'))}
 else{f.pool=Math.floor(rr(5,11));const k=Math.min(f.pool,Math.floor(rr(1,6)));f.pool-=k;x.mobs=Array.from({length:k},()=>mob('Enemy'))}
 x.targets=x.mobs.length;f.x=x;return f;
}
function fightProg(f){if(!f)return'';const x=f.x;
 if(f.focus==='raid'){const b=x.mobs.find(m=>m.boss);return b?`Boss at ${Math.max(1,Math.round(b.hp))}%`+(x.mobs.length>1?` · ${x.mobs.length-1} add${x.mobs.length>2?'s':''}`:''):'Boss down · finishing the adds'}
 if(f.focus==='dungeon')return`Pack ${f.packN} of ${f.packT} · ${x.mobs.length} left`;
 return`${x.mobs.length+f.pool} enem${x.mobs.length+f.pool===1?'y':'ies'} left`}
function view(f){const x=f.x;return{stacks:x.stacks,win:x.stacks?Math.max(.1,Math.round(x.win*10)/10):0,mana:Math.max(0,Math.round(x.mana)),hp:Math.round(x.hp),targets:x.targets,hu:x.hu,
 cc:x.ccT>0,mb:x.mbT>0,fb:x.cd.FB<=0,aw:x.cd.AW<=0,pom:x.cd.POM<=0,ap:x.cd.AP<=0,evo:x.cd.EV<=0,gem:x.cd.GEM<=0,moving:x.moving,hit:x.hit,fs:x.fsT>0,
 cdT:Object.fromEntries(Object.entries(x.cd).map(([k,v])=>[k,Math.max(0,v)])),fid:f.id,mobs:x.mobs.map(m=>({...m,hp:Math.max(3,Math.round(m.hp))}))}}
const DMG=['AB','AW','FB','PY','POM','SC','AE','FS','AM','FBR'];
function simStep(f,a){
 const x=f.x,ev=EV_RATE[f.focus]||EV_RATE.all,notes=[];
 const ap=x.apT>0?1.3:1,mbFree=a==='AM'&&x.mbT>0;
 let dt={AB:1.5,AW:3,FB:1.5,PY:6*(1-.25*x.hu),POM:1.5,SC:1.5,AE:1.5,FS:3,AM:mbFree?2.5:5,FBR:1.5,EV:8,GEM:0,AP:0,DEF:3,MOVE:2}[a]??1.5;
 let cost={AB:3*(1+x.stacks),AW:8,FB:5,PY:7,POM:7,SC:2,AE:6,FS:9,AM:mbFree?0:6,FBR:.5,DEF:3}[a]||0;
 if(DMG.includes(a)&&cost>0&&x.ccT>0){cost=0;x.ccT=0;notes.push('Clearcasting used')}
 x.mana-=cost*ap;
 // time passes while casting
 const tick=d=>{if(d<=0)return;x.win-=d;x.mbT-=d;x.ccT-=d;x.huT-=d;x.apT-=d;x.fsT-=d;for(const k in x.cd)x.cd[k]-=d;
  x.mana=Math.min(100,x.mana+.55*d);if(x.stacks&&x.win<=0){x.stacks=0;x.win=0;notes.push('the Arcane Blast window ran out')}
  if(x.hu&&x.huT<=0){x.hu=0;notes.push('Heating Up faded')}};
 if(a==='PY'||a==='POM'){x.hu=0}
 if(CDMAX[a==='POM'?'POM':a])x.cd[a==='POM'?'POM':a]=CDMAX[a==='POM'?'POM':a];
 if(a==='EV'){tick(dt);x.mana=Math.min(100,x.mana+60);x.cd.EV=CDMAX.EV}else tick(dt);
 // effects on landing
 const crit=p=>R()<p;
 if(a==='AB'){if(x.stacks===0||x.win<=0){x.stacks=1;x.win=18}else x.stacks=Math.min(4,x.stacks+1);if(R()<.4){if(x.mbT>0)notes.push('a second Missile Barrage was wasted');else notes.push('Missile Barrage procced');x.mbT=15}}
 if(a==='AM'&&mbFree){x.mbT=0}
 if(a==='FB'){x.hu=Math.min(3,x.hu+1+(crit(.35)?1:0));x.huT=20}
 if(a==='SC'&&crit(.4)){x.hu=Math.min(3,x.hu+1);x.huT=20;notes.push('Scorch crit')}
 if(a==='FBR'&&R()<.2){x.mbT=15;notes.push('Missile Barrage procced')}
 if(a==='AP'){x.apT=15;notes.push('Arcane Power is up for 15 s')}
 if(a==='GEM'){x.mana=Math.min(100,x.mana+17);x.cd.GEM=CDMAX.GEM}
 if(a==='FS')x.fsT=8;
 if(DMG.includes(a)&&R()<(a==='FBR'?.03:.1)){x.ccT=15;notes.push('Clearcasting procced')}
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
 const W={AB:1,AM:1.3,AW:1.8,FB:.9,PY:2.4,POM:2.8,SC:.6,FBR:.25}[a]||0,T=x.mobs[0],fo=f.focus,g=dt/1.5;
 if(a==='AE')x.mobs.forEach(m=>m.hp-=m.boss?rr(1,2):fo==='world'?rr(5,8):rr(4,7));
 if(a==='FS')x.mobs.forEach(m=>m.hp-=m.boss?rr(1,2):fo==='world'?rr(6,9):rr(5,8));
 if(hurts&&x.fsT>0&&dt>0)x.mobs.forEach(m=>{if(!m.boss)m.hp-=rr(.8,1.5)*dt});
 if(T&&W)T.hp-=T.boss?W*rr(2,3):W*(fo==='world'?rr(9,13):rr(6,9));
 if(hurts&&fo==='raid')x.mobs.forEach(m=>m.hp-=m.boss?rr(.4,.8)*dt:rr(7,12)*g);
 if(hurts&&fo==='dungeon')x.mobs.forEach(m=>m.hp-=rr(1.5,3)*g);
 const dead=x.mobs.filter(m=>m.hp<=0);
 if(dead.length){x.mobs=x.mobs.filter(m=>m.hp>0);f.kills+=dead.length;
  notes.push(dead.some(m=>m.boss)?'the Boss is dead':dead.length>1?`${dead.length} enemies died`:`${dead[0].n==='Pack mob'?'a pack mob':dead[0].n==='Add'?'an add':'an enemy'} died`)}
 // reinforcements
 if(fo==='raid'){const b=x.mobs.find(m=>m.boss);if(b&&x.mobs.length===1&&b.hp>15&&b.hp<85&&dt>0&&R()<.06){const k=R()<.7?1:Math.floor(rr(2,4));for(let i=0;i<k;i++)x.mobs.push({id:++f.mid,n:'Add',hp:100});notes.push(k>1?`${k} adds join the fight`:'an add joins the fight')}}
 if(fo==='dungeon'&&!x.mobs.length&&f.packs>0){f.packs--;f.packN++;x.fsT=0;x.mobs=Array.from({length:Math.floor(rr(3,8))},()=>({id:++f.mid,n:'Pack mob',hp:rr(90,100)}));notes.push('the next pack is pulled')}
 if(fo==='world'&&f.pool>0&&x.mobs.length<5&&(!x.mobs.length||(dt>0&&R()<.12))){const k=Math.min(f.pool,5-x.mobs.length,x.mobs.length?1:Math.floor(rr(1,4)));for(let i=0;i<k;i++)x.mobs.push({id:++f.mid,n:'Enemy',hp:rr(90,100)});f.pool-=k;notes.push(k>1?`${k} more enemies join`:'another enemy joins')}
 x.targets=x.mobs.length;
 if(!x.mobs.length||f.n>=150){f.over=1;notes.push('all enemies are dead')}
 f.t+=dt;f.n++;
 const txt=`${SP[a].n}${dt>0?` (${dt%1?dt.toFixed(1):dt} s)`:' (off the GCD)'}`;
 f.log=`Last: ${txt}${notes.length?' · '+notes.join(' · '):''}`;
}
function advance(){if(FIGHT&&cur&&!FIGHT.adv&&!FIGHT.over){const[a]=decide(cur);simStep(FIGHT,a);FIGHT.adv=1;if(MODE==='practice')store.set(NS+'fight',FIGHT)}}
function simNext(){
 const fo=$('focus').value;let won='';
 if(FIGHT&&FIGHT.over&&MODE==='tutor'){won=`${FTN[FIGHT.focus]} cleared in ${Math.round(FIGHT.t)} s. `;FIGHT=null}
 if(!FIGHT||FIGHT.focus!==fo){FIGHT=newFight(fo);if(won)FIGHT.log=won+'A new fight begins.'}
 else if(!FIGHT.adv){const[a]=decide(cur);simStep(FIGHT,a)}
 FIGHT.adv=0;if(MODE==='practice')store.set(NS+'fight',FIGHT);
 $('clog').textContent=`${FIGHT.n?Math.round(FIGHT.t)+' s into the fight · ':''}${FIGHT.log}`;
 return view(FIGHT);
}
function genState(focus){
 const s={...DEF_ST};
 s.stacks=pick([0,0,1,2,3,3,4,4,4]); s.win=s.stacks?pick([1,2,3,4.5,6,8,10,12,14,16]):0;
 s.mana=pick([8,15,25,35,45,55,65,75,85,95]); s.hp=ch(.15)?pick([15,25,30]):pick([50,70,85,100]);
 s.targets=ch(.78)?pick([1,1,1,2]):rnd(3,8); s.hu=rnd(0,3);
 s.cc=ch(.2);s.mb=ch(.25);s.fb=ch(.55);s.aw=ch(.6);s.pom=ch(.3);s.ap=ch(.3);s.evo=ch(.5);s.gem=ch(.25);
 s.moving=ch(.1);s.hit=ch(.3);s.fs=ch(.5);
 if(focus==='st'){s.targets=pick([1,1,2]);s.moving=false;s.hp=Math.max(s.hp,60);if(s.mana<40)s.gem=false}
 if(focus==='aoe'){s.targets=rnd(3,8);s.hp=Math.max(s.hp,40)}
 if(focus==='trouble'){const t=pick(['mana','hp','move']);if(t==='mana'){s.mana=pick([5,10,15,20,25]);}if(t==='hp'){s.hp=pick([15,25,30]);s.hit=ch(.75)}if(t==='move')s.moving=true}
 return s;
}

/* ---------- practice ---------- */
const SESSION_N=20;
const CAT={
 safe:{n:'Survival and movement',r:['def','moveAE','moveFB','moveNone'],f:'world',tip:'Check the Situation row and your health bar before anything else. Under 35% health while taking damage: survive. Moving: only instants (Arcane Explosion in a pack, Fire Blast on one target).'},
 mana:{n:'Mana management',r:['evo','gem','lowMB','lowPY','lowFB','lowFish','fishLow','stuckMB','stuckPY'],f:'raid',tip:'Read the mana bar early. Under 40% with the Gem ready: Gem. Nearly empty with no window: Evocation. Under 30% with no window: don\'t open one; take free procs, Fire Blast, or rank 1 Frostbolt.'},
 aoe:{n:'AoE packs',r:['aoeCC','aoeFS','aoeAE'],f:'dungeon',tip:'3 or more enemies switches you to Arcane Explosion. Drop a Flamestrike first only on 5+ enemies with none burning. Clearcasting goes on Arcane Explosion.'},
 open:{n:'Opening and building the window',r:['open','build','ccAW','ccAB'],f:'raid',tip:'No window and mana to spare: Arcane Blast to open. Under 4 stacks with time to finish a cast: keep building. Clearcasting goes on the most expensive cast available.'},
 spend:{n:'Spending procs and cooldowns',r:['ap','mb','pyro','pom','fb','aw'],f:'raid',tip:'Inside a window, in order: Arcane Power at 4 stacks (6+ s left), Missile Barrage at 2+ stacks, Pyroblast at 3 Heating Up, PoM at 4 stacks, Fire Blast whenever ready, Arcane Wrath at 3+ stacks.'},
 fill:{n:'Fillers',r:['sc2','filler'],f:'raid',tip:'When nothing is up: Scorch fishes for Heating Up crits (and is the pick at 2 Heating Up with Fire Blast down); rank 1 Frostbolt when mana is too low.'}
};
const catOf=r=>Object.keys(CAT).find(k=>CAT[k].r.includes(r));
const FOCUSN={raid:'Raid',dungeon:'Dungeon',world:'Open world'};
function descState(s){const st=s.win>0?s.stacks:0,a=[];
 a.push(`${s.targets} ${s.targets===1?'enemy':'enemies'}`);a.push(st?`${st} Blast stack${st>1?'s':''}, ${s.win}s left`:'no window');
 a.push(`mana ${s.mana}%`);if(s.hp<50)a.push(`health ${s.hp}%`);if(s.hu)a.push(`Heating Up ${s.hu}`);
 if(s.cc)a.push('Clearcasting');if(s.mb)a.push('Missile Barrage');if(s.moving)a.push('moving');if(s.hit)a.push('taking damage');
 const r=[['fb','Fire Blast'],['aw','Wrath'],['pom','PoM'],['ap','Arcane Power'],['gem','Gem'],['evo','Evocation']].filter(([k])=>s[k]).map(x=>x[1]);
 a.push(r.length?'ready: '+r.join(', '):'nothing off cooldown');return a.join(' · ');}

let cur=null,answered=false,tShown=0,sess=store.get(NS+'sess',{log:[]}),life=store.get(NS+'life',{best:0,sessions:0,top:0});
if(!Array.isArray(sess.log)||sess.done)sess={log:[]};
{const ff=$('focus');const sv=store.get(NS+'fo','raid');if(['raid','dungeon','world'].includes(sv))ff.value=sv}
if(sess.log.length){FIGHT=store.get(NS+'fight',null);if(!FIGHT||FIGHT.over||!FIGHT.x){sess={log:[]};FIGHT=null}else{FIGHT.adv=1;$('focus').value=FIGHT.focus}}
const sStreak=()=>{let n=0;for(let i=sess.log.length-1;i>=0&&sess.log[i].ok;i--)n++;return n};
let gcdOn=false,tStart=0,tRaf=0,hintMode=false,hintN=0,hintUsed=0;
const GCD_MS=4000;
const AGL={
 AB:'<circle cx="20" cy="20" r="6.5" fill="#fff"/><circle cx="20" cy="20" r="11" fill="none" stroke="#fff" stroke-width="2" opacity=".75"/><g stroke="#fff" stroke-width="2.4" stroke-linecap="round"><path d="M20 3v4M20 33v4M3 20h4M33 20h4M8 8l3 3M29 29l3 3M32 8l-3 3M11 29l-3 3"/></g>',
 AM:'<g fill="#fff"><path d="M30 8l4-2-2 4-6 6-2-2z"/><path d="M24 20l4-2-2 4-6 6-2-2z"/><path d="M18 32l4-2-2 4-6 6-2-2z" transform="translate(-6 -6)"/></g><g stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".5"><path d="M24 14L12 26M18 26L8 36M30 8L18 20"/></g>',
 AW:'<path d="M20 6a14 14 0 1 1-13.6 17.3" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M20 12a8 8 0 1 1-7.7 10" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".8"/><circle cx="20" cy="20" r="3" fill="#fff"/><path d="M4 20l3-4 3 4z" fill="#fff"/>',
 FB:'<path d="M20 4l3.5 9 9.5-3-5 8.5 8 5.5-9.5 1 1 9.5-7.5-6-7.5 6 1-9.5-9.5-1 8-5.5-5-8.5 9.5 3z" fill="#ffd27a"/><circle cx="20" cy="21" r="5" fill="#fff"/>',
 PY:'<path d="M8 32c6-2 10-6 13-11" stroke="#ffd27a" stroke-width="5" stroke-linecap="round" fill="none" opacity=".7"/><path d="M5 26c5 0 9-3 12-7" stroke="#ffd27a" stroke-width="3" stroke-linecap="round" fill="none" opacity=".5"/><circle cx="25" cy="15" r="9" fill="#ffb14a"/><circle cx="26" cy="14" r="5.5" fill="#fff"/>',
 POM:'<path d="M12 6h16M12 34h16M14 6c0 8 12 8 12 14S14 26 14 34M26 6c0 8-12 8-12 14s12 6 12 14" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M16 31h8l-4-5z" fill="#ffd27a"/><path d="M33 4l1 3 3 1-3 1-1 3-1-3-3-1 3-1z" fill="#fff"/>',
 AP:'<g fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 33l10-8 10 8"/><path d="M10 24l10-8 10 8" opacity=".85"/><path d="M10 15l10-8 10 8" opacity=".7"/></g>',
 SC:'<g fill="none" stroke-linecap="round"><path d="M4 26c5-5 9 3 14-2s9 3 14-2" stroke="#fff" stroke-width="3"/><path d="M6 33c5-4 9 2 14-2s8 2 13-1" stroke="#ffd27a" stroke-width="2.4" opacity=".8"/></g><path d="M22 18c3 0 5-2 5-5 0-3-3-4-3-8-2 1-3 3-3 5-1-1-1-2-1-3-2 2-3 4-3 6 0 3 2 5 5 5z" fill="#fff"/>',
 AE:'<circle cx="20" cy="20" r="4" fill="#fff"/><circle cx="20" cy="20" r="10" fill="none" stroke="#fff" stroke-width="2.4"/><circle cx="20" cy="20" r="16" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="4 3" opacity=".8"/>',
 FS:'<path d="M20 30c5 0 8-3 8-8 0-6-5-8-5-15-4 3-5 6-5 9-1.5-1-2.5-2.5-2.5-4.5-3 3-4 6-4 10 0 5 3.5 8.5 8.5 8.5z" fill="#ffd27a"/><ellipse cx="20" cy="33" rx="14" ry="3.5" fill="none" stroke="#fff" stroke-width="2.4"/>',
 EV:'<path d="M20 9c4 6 7 9.5 7 13.5a7 7 0 0 1-14 0C13 18.5 16 15 20 9z" fill="#fff"/><path d="M8 14a13 13 0 0 1 22-6M32 26a13 13 0 0 1-22 6" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".8"/><path d="M30 3v6h-6M10 37v-6h6" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" opacity=".8"/>',
 GEM:'<path d="M12 8h16l7 9-15 17L5 17z" fill="#fff" opacity=".95"/><path d="M5 17h30M12 8l4 9 4-9 4 9 4-9M16 17l4 17 4-17" fill="none" stroke="#0d7a5a" stroke-width="1.4" stroke-linejoin="round" opacity=".7"/>',
 FBR:'<g stroke="#fff" stroke-width="2.6" stroke-linecap="round"><path d="M20 5v30M7 12.5l26 15M7 27.5l26-15"/><path d="M16 7l4 4 4-4M16 33l4-4 4 4M7 17l5 1-2-5M33 23l-5-1 2 5M7 23l5-1-2 5M33 17l-5 1 2-5" fill="none"/></g>',
 DEF:'<path d="M20 4l13 5v9c0 9-6 15-13 18C13 33 7 27 7 18V9z" fill="#fff" opacity=".95"/><path d="M20 9l8 3v6c0 6-4 10-8 12" fill="none" stroke="#475569" stroke-width="2" opacity=".6"/>',
 MOVE:'<g fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M14 20h20M26 12l8 8-8 8"/><path d="M5 14h7M3 20h6M5 26h7" opacity=".6"/></g>'
};
const shade=(h,p)=>{const n=parseInt(h.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const f=p<0?0:255,t=Math.abs(p);r=Math.round(r+(f-r)*t);g=Math.round(g+(f-g)*t);b=Math.round(b+(f-b)*t);return'#'+((1<<24)|(r<<16)|(g<<8)|b).toString(16).slice(1)};
function spIcon(k){const c=SP[k].c;return`<svg viewBox="0 0 40 40" aria-hidden="true"><defs><radialGradient id="ag-${k}" cx="35%" cy="28%" r="85%"><stop offset="0" stop-color="${shade(c,.35)}"/><stop offset=".55" stop-color="${c}"/><stop offset="1" stop-color="${shade(c,-.55)}"/></radialGradient></defs><rect width="40" height="40" fill="url(#ag-${k})"/>${AGL[k]}</svg>`}
const slot=([k,s])=>`<button class="act slot" id="slot-${k}" data-a="${k}" title="${s.n} (${s.k})" aria-label="${s.n}, key ${s.k}"><span class="aic">${spIcon(k)}<span class="cdo"></span><span class="cdt"></span><span class="pg"></span><span class="bl"></span><kbd>${s.k}</kbd></span><span class="anm">${s.n}</span></button>`;
const BAR1=['AB','AM','AW','FB','PY','POM','AP','SC','AE','FS','EV','FBR'],BAR2=['GEM','DEF','MOVE'];
$('actbar').innerHTML=BAR1.map(k=>slot([k,SP[k]])).join('');$('actbar2').innerHTML=BAR2.map(k=>slot([k,SP[k]])).join('');
const GLY={
 ab:'<circle cx="20" cy="20" r="6.5" fill="#fff"/><circle cx="20" cy="20" r="11" fill="none" stroke="#fff" stroke-width="2" opacity=".75"/><g stroke="#fff" stroke-width="2.4" stroke-linecap="round"><path d="M20 3v4M20 33v4M3 20h4M33 20h4M8 8l3 3M29 29l3 3M32 8l-3 3M11 29l-3 3"/></g>',
 hu:'<path d="M20 35c6.5 0 10.5-4.4 10.5-10.2 0-7.3-6.6-10.2-7.1-18.3-4.5 3-6.5 7.2-6 11.3-2-1.2-3.2-3.2-3.3-5.8-3.7 3.6-5.6 8-5.6 12.8C8.5 30.6 13.5 35 20 35z" fill="#ffd27a"/><path d="M20 35c3.5 0 5.6-2.4 5.6-5.5 0-3.9-3.5-5.3-4.1-9.6-3.6 2.6-6.9 5.4-6.9 9.6 0 3.1 2.1 5.5 5.4 5.5z" fill="#fff"/>',
 cc:'<path d="M20 4l10 10-10 22-10-22z" fill="#fff" opacity=".95"/><path d="M10 14h20M20 4l-4 10 4 22 4-22z" fill="none" stroke="#7c4dff" stroke-width="1.6" stroke-linejoin="round" opacity=".7"/><circle cx="31" cy="8" r="1.8" fill="#fff"/><circle cx="8" cy="27" r="1.4" fill="#fff"/>',
 mb:'<g fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"><path d="M6 11h18M6 20h22M6 29h18" opacity=".55"/></g><g fill="#fff"><path d="M24 7l8 4-8 4z"/><path d="M28 16l8 4-8 4z"/><path d="M24 25l8 4-8 4z"/></g>'
};
function icon(g,c1,c2){return iconWith(GLY,g,c1,c2)}
function aura(on,g,c1,c2,name,tm,n){return auraWith(icon,on,g,c1,c2,name,tm,n)}
/* ---------- game-style effects ---------- */
const RM=matchMedia('(prefers-reduced-motion:reduce)');
let GLOW=store.get(NS+'glow',true)!==false,gcdRaf=0;
const CDK={FB:'fb',AW:'aw',POM:'pom',AP:'ap',EV:'evo',GEM:'gem'};
const fmtCd=t=>t>=60?Math.ceil(t/60)+'m':String(Math.ceil(t));
function cdTimes(){return{FB:1+Math.random()*4.5,AW:1+Math.random()*4.5,POM:8+Math.random()*160,AP:8+Math.random()*160,EV:20+Math.random()*450,GEM:5+Math.random()*110}}
function paintBars(s){
 document.querySelectorAll('.slot').forEach(b=>{const k=b.dataset.a,ck=CDK[k],on=ck&&!s[ck];b.classList.toggle('oncd',!!on);
  const t=on?s.cdT[k]:0,max={FB:6,AW:6,POM:180,AP:180,EV:480,GEM:120}[k]||1;
  b.querySelector('.cdo').style.background=on?`conic-gradient(transparent 0 ${(1-t/max)*360}deg,rgba(0,0,0,.68) ${(1-t/max)*360}deg 360deg)`:'';
  b.querySelector('.cdt').textContent=on?fmtCd(t):'';
  b.classList.toggle('proc',GLOW&&((k==='AM'&&s.mb)||(k==='PY'&&s.hu===3&&!s.moving)));
  b.classList.remove('press','bling','cdready');
  if(ck&&!on&&lastHud&&s.fid&&lastHud.fid===s.fid&&!lastHud[ck]&&!RM.matches){void b.offsetWidth;b.classList.add('cdready')}});
}
function gcdSweep(){
 cancelAnimationFrame(gcdRaf);if(RM.matches)return;const st=performance.now(),D=1500;
 const els=[...document.querySelectorAll('.slot:not(.oncd)')];
 const f=now=>{const p=Math.min(1,(now-st)/D);els.forEach(b=>{b.querySelector('.cdo').style.background=p<1?`conic-gradient(transparent 0 ${p*360}deg,rgba(0,0,0,.6) ${p*360}deg 360deg)`:''});
  if(p<1)gcdRaf=requestAnimationFrame(f);else els.forEach(b=>{b.classList.remove('bling');void b.offsetWidth;b.classList.add('bling')})};
 gcdRaf=requestAnimationFrame(f);
}
function floatText(txt,cls){$('fct').querySelectorAll('.'+cls).forEach(e=>e.remove());const hb=$('hudTop').getBoundingClientRect(),ab=$('auras').getBoundingClientRect();if(RM.matches&&cls==='ft'){}const el=document.createElement('div');el.className=cls;el.textContent=txt;if(cls==='ft')el.style.top=(ab.top-hb.top-30)+'px';$('fct').appendChild(el);setTimeout(()=>el.remove(),2100)}
function fxAnswer(a,right,ok){
 const b=a&&document.querySelector(`.slot[data-a="${a}"]`);
 if(b){b.classList.remove('press');void b.offsetWidth;b.classList.add('press')}
 if(a&&!['MOVE','AP','GEM'].includes(a)&&!(CDK[a]&&!cur[CDK[a]]))gcdSweep();
 if(!a)floatText('Too slow','err');
 else if(a&&CDK[a]&&!cur[CDK[a]])floatText('That spell is not ready yet','err');
 else if(cur.moving&&['AB','AW','SC','FS','EV','FBR','AM'].includes(a)||cur.moving&&a==='PY'&&cur.hu<3)floatText('You can\'t do that while moving','err');
 else if(ok)floatText(SP[right].n,'ft');
 else floatText('Not the best choice','err');
 const blocked=!a||(CDK[a]&&!cur[CDK[a]])||(cur.moving&&['AB','AW','SC','FS','EV','FBR','AM'].includes(a))||(cur.moving&&a==='PY'&&cur.hu<3);
 if(!blocked)spellFx(a);
}
$('glowBtn').textContent='Proc glows: '+(GLOW?'on':'off');$('glowBtn').setAttribute('aria-pressed',GLOW);
$('glowBtn').onclick=()=>{GLOW=!GLOW;store.set(NS+'glow',GLOW);$('glowBtn').textContent='Proc glows: '+(GLOW?'on':'off');$('glowBtn').setAttribute('aria-pressed',GLOW);if(cur)paintBars(cur)};
let lastHud=null;
const SPRITE='<svg class="spr" viewBox="0 0 60 62" aria-hidden="true"><defs><radialGradient id="enG" cx="38%" cy="28%" r="80%"><stop offset="0" stop-color="#7a6c8f"/><stop offset=".6" stop-color="#40354f"/><stop offset="1" stop-color="#211a2b"/></radialGradient></defs><ellipse cx="30" cy="58" rx="18" ry="3.6" fill="#000" opacity=".5"/><path d="M15 56c-3-14 1-27 15-29 14 2 18 15 15 29z" fill="url(#enG)" stroke="#0b0812" stroke-width="1.6"/><path d="M15 38c-6 3-8 9-5 15M45 38c6 3 8 9 5 15" fill="none" stroke="#2c2338" stroke-width="5" stroke-linecap="round"/><path d="M15 38c-6 3-8 9-5 15M45 38c6 3 8 9 5 15" fill="none" stroke="#0b0812" stroke-width="1.2" stroke-linecap="round" opacity=".6"/><circle cx="30" cy="22" r="11" fill="url(#enG)" stroke="#0b0812" stroke-width="1.6"/><path d="M22 15l-5-10 9 7zM38 15l5-10-9 7z" fill="#d9ccb0" stroke="#0b0812" stroke-width="1"/><ellipse cx="25.5" cy="22.5" rx="2.6" ry="1.5" fill="#ffd84a"/><ellipse cx="34.5" cy="22.5" rx="2.6" ry="1.5" fill="#ffd84a"/><path d="M24 29q6 3 12 0" fill="none" stroke="#0b0812" stroke-width="1.4" stroke-linecap="round"/><path d="M20 30c3-2 7-3 10-3" fill="none" stroke="#fff" stroke-width="1.2" opacity=".18" stroke-linecap="round"/></svg>';
function spellFx(a){
 if(RM.matches)return;const plates=[...document.querySelectorAll('#pips .np:not(.dying)')];if(!plates.length)return;
 const layer=$('fct'),box=$('hudTop').getBoundingClientRect(),o=$('auras').getBoundingClientRect(),ox=o.left+o.width/2-box.left,oy=o.top-box.top;
 const ctr=np=>{const r=np.querySelector('.sprw').getBoundingClientRect();return[r.left+r.width/2-box.left,r.top+r.height/2-box.top]};
 const burst=(np,cls,delay=0,shake=true)=>setTimeout(()=>{const w=np.querySelector('.sprw');if(!w)return;const e=document.createElement('span');e.className='fxb '+cls;w.appendChild(e);setTimeout(()=>e.remove(),1100);
  if(shake){np.classList.remove('hit');void np.offsetWidth;np.classList.add('hit')}},delay);
 const bolt=(cls,np,dur,delay,then)=>setTimeout(()=>{const[x,y]=ctr(np),p=document.createElement('div');p.className='proj '+cls;layer.appendChild(p);
  const an=p.animate([{transform:`translate(${ox}px,${oy}px) scale(.5)`,opacity:.6},{transform:`translate(${x}px,${y}px) scale(1)`,opacity:1}],{duration:dur,easing:'cubic-bezier(.45,0,.9,.6)'});
  an.onfinish=()=>{p.remove();then&&then()}},delay);
 const t=plates[0];
 ({AB:()=>bolt('arc',t,260,0,()=>burst(t,'b-arc')),
   AM:()=>{for(let i=0;i<5;i++)bolt('mis',t,240,i*140,()=>burst(t,'b-mis'))},
   AW:()=>bolt('arc big',t,360,0,()=>burst(t,'b-wrath')),
   FB:()=>burst(t,'b-fire'),
   PY:()=>bolt('fireball',t,440,0,()=>burst(t,'b-pyro')),
   POM:()=>bolt('fireball',t,440,0,()=>burst(t,'b-pyro')),
   SC:()=>burst(t,'b-scorch'),
   FBR:()=>bolt('frost',t,300,0,()=>burst(t,'b-frost')),
   AE:()=>plates.forEach((np,i)=>burst(np,'b-ae',i*30)),
   FS:()=>plates.forEach((np,i)=>burst(np,'b-fs',i*50)),
   DEF:()=>plates.forEach(np=>burst(np,'b-nova',0,false))}[a]||(()=>{}))();
}
const DY=[0,14,5,18,2,12,7,16];
function renderPlates(s){
 const mobs=s.mobs||Array.from({length:s.targets},(_,i)=>({id:'r'+i,n:s.targets===1?'Boss':'Enemy',hp:Math.round(40+Math.random()*60),boss:s.targets===1}));
 const prev=(lastHud&&lastHud.fid===s.fid&&lastHud.mobs)||[],prevIds=new Set(prev.map(m=>m.id)),nowIds=new Set(mobs.map(m=>m.id));
 const gone=prev.filter(m=>!nowIds.has(m.id));
 const plate=(m,i,cls)=>`<div class="np${m.boss?' boss':''}${m.n==='Add'?' add':''}${i===0&&!cls?' tgt':''}${cls||''}" style="--dy:${DY[i%8]}px"><span class="nm">${m.n}</span><span class="hb"><i style="width:${m.hp}%"></i></span><span class="sprw">${SPRITE}</span></div>`;
 $('pips').innerHTML=mobs.map((m,i)=>plate(m,i,prev.length&&!prevIds.has(m.id)?' enter':'')).join('')+gone.map((m,i)=>plate(m,mobs.length+i,' dying')).join('');
 const L=$('tgtL');L.textContent=`${s.targets} ${s.targets===1?'enemy':'enemies'}${s.targets>=3?' · AoE':''}`;
 L.classList.remove('chg');if(lastHud&&lastHud.fid===s.fid&&lastHud.targets!==s.targets){void L.offsetWidth;L.classList.add('chg')}
 setTimeout(()=>document.querySelectorAll('.np.dying').forEach(e=>e.remove()),800);
}
function renderHUD(s){
 if(!s.cdT)s.cdT=cdTimes();
 $('hpI').style.width=s.hp+'%';$('hpT').textContent=`${s.hp}%`;$('mpI').style.width=s.mana+'%';$('mpT').textContent=`${s.mana}%`;$('hpBar').title=`Health ${s.hp}%`;$('mpBar').title=`Mana ${s.mana}%`;
 renderPlates(s);
 $('auras').innerHTML=aura(s.stacks>0,'ab','#b48cff','#3b1d8f','Arcane Blast',s.stacks?`${Math.ceil(s.win)}s`:'',s.stacks)+
  aura(s.hu>0,'hu','#ff8a3d','#8f1b0e','Heating Up','',s.hu)+
  aura(s.cc,'cc','#c9b8ff','#4b2bb5','Clear­casting','')+
  aura(s.mb,'mb','#f08cff','#6d1580','Missile Barrage','');
 const same=lastHud&&s.fid&&lastHud.fid===s.fid;
 const cd=(r,n,k)=>`<span class="cd ${r?'r':'n'}${r&&same&&!lastHud[k]?' justready':''}">${n}</span>`;
 $('cds').innerHTML=cd(s.fb,'Fire Blast','fb')+cd(s.aw,'Arcane Wrath','aw')+cd(s.pom,'Presence of Mind','pom')+cd(s.ap,'Arcane Power','ap')+cd(s.evo,'Evocation','evo')+cd(s.gem,'Mana Gem','gem');
 const IC={move:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="14" cy="4" r="2"/><path d="M8 21l3-6 3 2v5M6 12l3-4 4 1 3 4 3 1M11 15l-1-4"/></svg>',
  hit:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l2.5 6 6.5.5-5 4 1.8 6.5L12 15l-5.8 4 1.8-6.5-5-4 6.5-.5z"/></svg>',
  fs:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22c4 0 7-3 7-7 0-5-5-7-5-12-3 2-4 5-4 7-1-1-2-2-2-4-2 2-3 5-3 9 0 4 3 7 7 7z"/></svg>'};
 const aoe=s.targets>=3;
 const sit=(on,ic,c,yes,no,na)=>`<div class="sit${on?' on':''}${na?' na':''}" style="--sc:${c}">${IC[ic]}<span>${on?yes:no}</span></div>`;
 $('chips').innerHTML=sit(s.moving,'move','#2563eb','MOVING','Standing still')+sit(s.hit,'hit','#dc2626','TAKING DAMAGE','Not being hit')+
  sit(aoe&&s.fs,'fs','#c2410c','FLAMESTRIKE TICKING',aoe?'No Flamestrike down':'Flamestrike n/a (1–2 enemies)',!aoe);
 document.querySelectorAll('#auras .buff:not(.off)').forEach((e,i)=>{e.classList.add('pop');e.querySelector('.ic').style.animationDelay=(i*60)+'ms'});
 cancelAnimationFrame(gcdRaf);paintBars(s);
 lastHud={...s};
}

let histN=0,progCache='';
function renderHistory(){
 const L=sess.log,el=$('hist');if(!el)return;
 if(L.length<histN||!L.length){el.innerHTML='';histN=0}
 for(let i=histN;i<L.length;i++){const x=L[i],li=document.createElement('li');li.className=(x.ok?(x.hints?'hint':'ok'):'no')+(i===L.length-1&&histN?' new':'');li.dataset.i=i;
  li.innerHTML=`<span class="hm">${x.ok?'✓':'✗'}</span><span class="ht"><span class="hn">State ${i+1}</span> · ${x.ok?'':'<b style="color:var(--bad)">'+(x.pick?'Not quite':'Too slow')+'</b> · '}<span class="tag" style="background:${SP[x.right].c};color:${SP[x.right].t}">${x.right}</span> <b>${SP[x.right].n}</b>${!x.ok&&x.pick?` <span class="hn">(you picked ${SP[x.pick].n})</span>`:''}${x.hints?` <span class="hn">· ${x.hints} hint${x.hints>1?'s':''}</span>`:''}<span class="hr">${RULE[x.rule]}</span></span>`;
  el.appendChild(li)}
 if(L.length>histN)el.scrollTop=el.scrollHeight;histN=L.length;
}
function showMini(i){const x=sess.log[i];if(!x)return;$('mini').innerHTML=mapHTML(x.s,'stacks','mana',true);$('mini').hidden=false;$('miniCap').hidden=true;$('miniTitle').textContent=`State ${i+1} on the map`;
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
 const s={...o};if(s.win<=0||s.stacks<=0){s.stacks=0;s.win=0}
 const aoe=s.targets>=3,L=[];
 const add=(area,q,a,mk)=>L.push({area,q,a,mk});
 const chk=(ok,act,area,need,miss,lab)=>{add(area,lab||`${SP[act].n}?`,ok?`Yes: ${need}.`:`Not this one: ${miss.filter(Boolean).join(', ')}.`,ok?'y':'n');return ok};
 const done=()=>L;
 const danger=s.hp<35&&s.hit;
 add(['hpBar','chips'],'Are you in danger?',`Health ${s.hp}%, ${s.hit?'taking damage':'not being hit'}. `+(danger?'Under 35% while being hit: survive first.':'Not under 35% while being hit, so keep going.'),danger?'y':'n');if(danger)return done();
 add(['chips'],'Are you moving?',s.moving?(aoe?'Yes, through a pack: Arcane Explosion is instant.':s.fb?'Yes, on one target: Fire Blast is your instant and it\'s ready.':'Yes, and Fire Blast is on cooldown: nothing is worth casting.'):'No, so you can cast normally.',s.moving?'y':'n');if(s.moving)return done();
 const evo=s.mana<12&&s.evo&&(s.stacks===0||aoe),gem=!evo&&s.mana<40&&s.gem;
 add(['mpBar','slot-EV','slot-GEM'],'Is mana an emergency?',evo?`Mana ${s.mana}%, Evocation ready, ${aoe?'and you\'re in AoE':'and no window running'}: channel Evocation.`:gem?`Mana ${s.mana}% is under 40% and the Mana Gem is ready: use it (off the GCD).`:`Mana ${s.mana}%. `+(s.mana<12?'Nearly empty, but Evocation isn\'t usable right now.':s.mana<40?'Under 40%, but the Mana Gem is on cooldown.':'No emergency.'),evo||gem?'y':'n');if(evo||gem)return done();
 add(['tgtF'],'How many enemies?',aoe?`${s.targets}: 3 or more, so the AoE rules apply.`:`${s.targets}: the single-target rules apply.`,'i');
 if(aoe){chk(s.cc,'AE',['auras'],'Clearcasting is up, so spend it on Arcane Explosion',['no Clearcasting'],'Clearcasting to spend?')||chk(s.targets>=5&&!s.fs&&s.mana>=40,'FS',['tgtF','chips','mpBar'],'5+ enemies, none burning and enough mana',[s.targets<5&&'fewer than 5 enemies',s.fs&&'Flamestrike is already burning',s.mana<40&&'mana under 40%'])||chk(true,'AE',['tgtF'],'spam Arcane Explosion',[],'Otherwise?');return done()}
 add(['auras'],'Is an Arcane Blast window running?',s.stacks?`Yes: ${s.stacks} stack${s.stacks>1?'s':''}, ${s.win} s left.`:'No: the Arcane Blast icon is empty.','i');
 if(!s.stacks){
  if(s.mana<30&&!s.cc){add(['mpBar','auras'],'Can you afford to open one?',`No: mana is ${s.mana}% and there's no Clearcasting. Look for cheap options instead.`,'n');
   chk(s.mb,'AM',['auras'],'Missile Barrage makes the Missiles free',['no Missile Barrage'])||chk(s.hu===3,'PY',['auras'],'3 Heating Up makes Pyroblast a 1.5 s cast',[`Heating Up is ${s.hu} of 3`])||chk(s.fb,'FB',['slot-FB'],'Fire Blast is cheap and ready',['Fire Blast is on cooldown'])||chk(true,'FBR',['mpBar'],'rank 1 Frostbolt is nearly free and can proc Missile Barrage',[],'Otherwise?');}
  else{add(['mpBar','auras'],'Can you afford to open one?',s.cc?'Yes: Clearcasting makes it free.':`Yes: mana is ${s.mana}%.`,'y');chk(true,'AB',['auras'],'open the window with Arcane Blast',[],'So:');}
  return done();}
 const C=[
  [s.ap&&s.stacks===4&&s.win>=6&&s.mana>=45,'AP',['slot-AP','auras','mpBar'],'4 stacks, 6+ s left, enough mana and it\'s ready',[!s.ap&&'it\'s on cooldown',s.stacks<4&&`only ${s.stacks} stacks`,s.win<6&&'under 6 s left',s.mana<45&&'mana under 45%']],
  [s.mana<30&&!s.cc&&s.stacks<4&&s.mb,'AM',['mpBar','auras'],'mana is too low to keep building, so use the free Missiles now',[!(s.mana<30&&!s.cc&&s.stacks<4)&&'you can still afford to build',s.mana<30&&!s.cc&&s.stacks<4&&!s.mb&&'no Missile Barrage'],'Low on mana mid-window: free Missiles?'],
  [s.mana<30&&!s.cc&&s.stacks<4&&s.hu===3,'PY',['mpBar','auras'],'mana is too low to keep building, so spend 3 Heating Up now',[!(s.mana<30&&!s.cc&&s.stacks<4)&&'you can still afford to build',s.mana<30&&!s.cc&&s.stacks<4&&s.hu<3&&`Heating Up is ${s.hu} of 3`],'Low on mana mid-window: Pyroblast?'],
  [s.mb&&s.stacks>=2,'AM',['auras'],'Missile Barrage is up and you have 2+ stacks',[!s.mb&&'no Missile Barrage',s.mb&&s.stacks<2&&'under 2 stacks']],
  [s.hu===3&&s.stacks>=3&&s.win>=1.5,'PY',['auras'],'3 Heating Up and 3+ stacks make it a strong 1.5 s cast',[s.hu<3&&`Heating Up is ${s.hu} of 3`,s.stacks<3&&'under 3 stacks',s.win<1.5&&'the window is ending']],
  [s.pom&&s.stacks===4,'POM',['slot-POM','auras'],'PoM is ready at 4 stacks: instant full Pyroblast',[!s.pom&&'Presence of Mind is on cooldown',s.stacks<4&&'under 4 stacks']],
  [s.fb&&s.hu<3,'FB',['slot-FB','auras'],'Fire Blast is ready and Heating Up isn\'t full',[!s.fb&&'Fire Blast is on cooldown',s.hu>=3&&'Heating Up is already full']],
  [s.cc&&s.stacks===4&&s.aw&&s.win>=3,'AW',['auras','slot-AW'],'Clearcasting at 4 stacks goes on Arcane Wrath, your most expensive cast',[!s.cc&&'no Clearcasting',s.cc&&s.stacks<4&&'under 4 stacks',s.cc&&!s.aw&&'Wrath is on cooldown',s.cc&&s.win<3&&'under 3 s left'],'Clearcasting on Arcane Wrath?'],
  [s.stacks<4&&(s.cc||s.mana>=30)&&s.win>=1.5,'AB',['auras','mpBar'],'under 4 stacks with time and mana: keep building',[s.stacks>=4&&'already at 4 stacks',s.stacks<4&&!(s.cc||s.mana>=30)&&'mana under 30% and no Clearcasting',s.stacks<4&&s.win<1.5&&'under 1.5 s left'],'Keep building with Arcane Blast?'],
  [s.aw&&s.stacks>=3&&s.win>=3,'AW',['slot-AW','auras'],'Wrath is ready with 3+ stacks and 3+ s left',[!s.aw&&'Arcane Wrath is on cooldown',s.stacks<3&&'under 3 stacks',s.win<3&&'under 3 s left']],
  [s.cc&&s.win>=1.5,'AB',['auras'],'Clearcasting makes a max-stack Blast free',[!s.cc&&'no Clearcasting',s.cc&&s.win<1.5&&'the window is ending'],'Free Arcane Blast with Clearcasting?'],
  [s.hu===2&&s.win>=1.5,'SC',['auras'],'2 Heating Up: Scorch fishes for the 3rd',[s.hu!==2&&`Heating Up is ${s.hu}, not 2`,s.hu===2&&s.win<1.5&&'the window is ending'],'Scorch for the 3rd Heating Up?'],
  [s.mana<20,'FBR',['mpBar'],'mana is under 20%, so fish with rank 1 Frostbolt',[`mana is ${s.mana}%, not under 20%`],'Too low on mana for anything else?'],
  [true,'SC',['auras'],'nothing better is up: Scorch as filler',[],'Otherwise?']];
 for(const c of C){if(chk(...c))break}
 return done();
}
function tutorShow(all){
 if(all)TI=TS.length;const fin=TI>=TS.length,[right,rule]=decide(cur);
 document.querySelectorAll('.focus').forEach(e=>e.classList.remove('focus'));
 const curStep=TS[Math.min(TI,TS.length)-1];if(curStep&&!fin)curStep.area.forEach(id=>$(id)&&$(id).classList.add('focus'));
 const mk={y:'✓',n:'–',i:'i'};
 $('tutBody').innerHTML=`<h3>Tutor: let's read this state</h3><ol class="tsteps">${TS.slice(0,TI).map((t,i)=>`<li class="${i===TI-1&&!fin?'cur':''}"><span class="mk ${t.mk}">${mk[t.mk]}</span><span><b>${t.q}</b> ${t.a}</span></li>`).join('')}</ol>`+
  (fin?`<div class="tfinal"><b>Cast: <span class="tag" style="background:${SP[right].c};color:${SP[right].t}">${right}</span> ${SP[right].n}</b><p style="margin:6px 0 0">${RULE[rule]}</p></div>`:(TI?'':'<p class="lbl">Press Next step to start. Each step outlines the part of the screen it looks at.</p>'))+
  `<div class="row" style="margin-top:10px">${fin?'<button class="btn pri" id="tNext">Next state</button><button class="btn" id="tMap">Open this state on the spell map</button>':`<button class="btn pri" id="tStep">Next step (${TI+1} of ${TS.length+1})</button><button class="btn" id="tAll">Show all steps</button>`}</div>`;
 if(fin){answered=true;document.querySelectorAll('.act').forEach(b=>b.classList.toggle('good',b.dataset.a===right));$('mini').innerHTML=mapHTML(cur,'stacks','mana',true);$('mini').hidden=false;$('miniCap').hidden=true;$('miniCard').hidden=false}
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
 $('missPop').innerHTML=`<div class="tip"><h4 id="missT">${a?'Not the best choice':'Too slow'}</h4>${a?`<div class="row2 bad">${ic(a)}<span><small>You picked</small><b>${SP[a].n}</b></span></div>`:''}<div class="row2">${ic(right)}<span><small>Cast instead</small><b>${SP[right].n}</b></span></div><p>${RULE[rule]}</p><button class="btn" id="missOk">OK</button> <span style="font-size:12px;color:#a9a6c4">or press Enter</span></div>`;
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
 if(lastRes){const r=lastRes;$('fb').className='fb prev '+(r.ok?'ok':'no');$('fb').innerHTML=`<p class="lbl" style="margin:0 0 2px">Last state</p><h3>${r.ok?'<span class="ok">Correct.</span>':`<span class="no">${r.a?'Not quite.':'Too slow.'}</span>`} ${SP[r.right].n}${!r.ok&&r.a?` <span class="lbl" style="font:400 14px 'IBM Plex Sans'">(you picked ${SP[r.a].n})</span>`:''}</h3><p>${RULE[r.rule]}</p>`}
 else{$('fb').className='fb';$('fb').innerHTML='<h3>Read the state, then pick a spell</h3><p class="lbl">Click a button or press its key. Stuck? Press H or Give me a hint. With auto-advance on, the next state loads by itself after you answer.</p>'}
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
 $('fb').innerHTML=`<h3>${ok?'<span class="ok">Correct.</span>':`<span class="no">${a?'Not quite.':'Too slow.'}</span>`} ${SP[right].n}</h3><p>${RULE[rule]}</p>${!ok&&a?`<p class="lbl">You picked ${SP[a].n}.</p>`:''}${hintUsed?`<p class="lbl">Answered with ${hintUsed} hint${hintUsed>1?'s':''}.</p>`:''}`;
 showMini(sess.log.length-1);
 $('toMap').textContent='Open this state on the spell map';$('toMap').disabled=false;
 if(ok){if(AUTO)startAuto(1000)}else showMiss(a,right,rule);
 syncNext();
 if(hintMode){hintMode=false;mapSt={...cur};renderMap();
  $('why').className='fb '+(ok?'ok':'no');
  $('why').innerHTML=`<h3>${ok?'<span class="ok">Correct.</span>':`<span class="no">${a?'Not quite.':'Too slow.'}</span>`} ${SP[right].n}</h3><p>${RULE[rule]}</p>${!ok&&a?`<p class="lbl">You picked ${SP[a].n}.</p>`:''}<p class="lbl">Your state is now revealed and outlined on the map.</p><div class="row"><button class="btn pri" id="backNext">Back to practice: next state</button></div>`;}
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
 const V=pct>=90?['Raid ready','You read almost every state correctly. Turn on the GCD timer or switch to All situations to keep it sharp.']:pct>=75?['Solid','The core loop is there. Clean up the categories below and you\'re raid ready.']:pct>=50?['Getting there','You know the basics. The categories in red are costing you the most; drill them next.']:['Keep drilling','Use hints freely next session, and read the tips below before you start.'];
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
  <div class="card"><h3>What to work on</h3>${bad.length?bad.slice(0,3).map(x=>`<div class="work" style="margin-top:10px"><b>${x.c.n}</b> <span class="lbl">· missed ${x.miss.length} of ${x.n}</span><p style="margin:6px 0">${x.c.tip}</p><button class="btn" data-f="${x.c.f}">Drill this (${FOCUSN[x.c.f]})</button></div>`).join(''):'<p>Nothing! Every state was correct. Raise the difficulty: All situations with the GCD timer on.</p>'}</div>
 </div>
 ${L.some(x=>!x.ok)?`<div class="card" style="margin-top:16px"><h3>Every miss, explained</h3><div class="cats">${L.map((x,i)=>x.ok?'':`<div class="miss"><div class="st">State ${i+1} · ${descState(x.s)}</div><div class="pk">${x.pick?`You picked <b>${SP[x.pick].n}</b>`:'<b>Too slow</b>'} → the answer was <span style="display:inline-block;width:12px;height:12px;border-radius:3px;vertical-align:-1px;background:${SP[x.right].c}"></span> <b>${SP[x.right].n}</b></div><div style="font-size:15px">${RULE[x.rule]}</div></div>`).join('')}</div></div>`:''}`;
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
 if(ax.x===ax.y)ax.y=ax.x==='mana'?'stacks':'mana';
 $('xv').value=ax.x;$('yv').value=ax.y;
 if(hintMode)mapSt={...cur};
 $('bigmap').innerHTML=mapHTML(mapSt,ax.x,ax.y,false,hintMode);
 $('sliders').innerHTML=Object.entries(VARS).filter(([k])=>k!==ax.x&&k!==ax.y).map(([k,v])=>{const lo=Math.min(...v.v),hi=Math.max(...v.v),stp=k==='win'?1.5:k==='mana'||k==='hp'?5:1;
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
  const s={...mapSt,[ax.x]:+c.dataset.x,[ax.y]:+c.dataset.y};const[a,r]=decide(s);$('cellPeek').innerHTML=`<b>${VARS[ax.x].l} ${c.dataset.x}, ${VARS[ax.y].l} ${c.dataset.y}:</b> ${SP[a].n}. ${RULE[r]}`;$('cellPeek').hidden=false;return}
 const s={...mapSt,[ax.x]:+c.dataset.x,[ax.y]:+c.dataset.y};const[a,r]=decide(s);
 $('why').className='fb';$('why').innerHTML=`<h3><span style="display:inline-block;width:14px;height:14px;border-radius:3px;background:${SP[a].c}"></span> ${SP[a].n}</h3><p class="lbl">${VARS[ax.x].l}: ${c.dataset.x} · ${VARS[ax.y].l}: ${c.dataset.y}</p><p>${RULE[r]}</p>`;});
$('randMap').onclick=()=>{mapSt=genState('all');renderMap()};

/* ---------- window timeline ---------- */
const WIN={
 std:[['AB',0,1.5,'Opens the 18 s window · 1 stack'],['FB',1.5,3,'Fire Blast early: +1 Heating Up (2 on a crit)'],['AB',3,4.5,'2 stacks · in this example, Missile Barrage procs'],['AM',4.5,7,'Free, half-length missiles at 2 stacks (only because Missile Barrage procced). If you were also holding Clearcasting, it survives for a later cast.','<b>Only with a Missile Barrage proc.</b> Without the proc, Arcane Missiles is a full-length, full-cost channel, so don\'t cast it. Skip this row and go straight to the next Arcane Blast (3 stacks). Everything after moves about 2.5 s earlier, which leaves room for one more spender (a second Arcane Wrath or a Scorch) at the end of the window. If Barrage procs later, fire the missiles then, as long as you\'re at 2+ stacks.'],['AB',7,8.5,'3 stacks · paid for by Clearcasting'],['FB',8.5,10,'Fire Blast is back (6 s cooldown) and crits → Heating Up 3'],['PY',10,11.5,'1.5 s Pyroblast at 3 stacks'],['AB',11.5,13,'4 stacks: spell damage maxed'],['AW',13,16,'Arcane Wrath at 4 stacks (3.0 s with Accelerant)'],['FB',16,17.5,'Fire Blast again: banks Heating Up for the next window']],
 burst:[['AB',0,1.5,'Opens the window'],['FB',1.5,3,'Heating Up 2 (crit)'],['AB',3,4.5,'2 stacks'],['AB',4.5,6,'3 stacks · Clearcasting'],['AB',6,7.5,'4 stacks: spell damage maxed'],['AP',7.5,7.5,'Arcane Power, off the GCD, with 10.5 s of window left'],['POM',7.5,9,'Presence of Mind → instant full Pyroblast'],['FB',9,10.5,'Fire Blast back → Heating Up 3'],['PY',10.5,12,'1.5 s Pyroblast under Arcane Power'],['AW',12,15,'Arcane Wrath under Arcane Power'],['FB',15,16.5,'Fire Blast again → Heating Up 1, banked'],['SC',16.5,18,'Scorch filler while the window runs out']]
};
let wsel='std';
function renderWin(){
 const L=WIN[wsel];
 $('tl').innerHTML=L.map(([a,t0,t1,,alt])=>t1===t0?`<div class="mark" style="left:${t0/18*100}%;background:${SP[a].c}"><span style="color:${SP[a].c}">${a}</span></div>`:`<div class="blk${alt?' cond':''}" style="left:${t0/18*100}%;width:${(t1-t0)/18*100}%;background:${SP[a].c};color:${SP[a].t}" title="${SP[a].n}${alt?' (only with a Missile Barrage proc)':''}">${a}${alt?'*':''}</div>`).join('')+(L.some(x=>x[4])?'':'');
 let st=0,segs=[],last=0;L.forEach(([a,,t1])=>{if(a==='AB'){segs.push([last,t1,st]);last=t1;st++}});segs.push([last,18,st]);
 $('stk').innerHTML=segs.filter(s=>s[1]>s[0]).map(([a,b,n])=>`<div style="width:${(b-a)/18*100}%;background:color-mix(in srgb,${SP.AB.c} ${25+n*18}%,#2a2238)">${n?n+' stack'+(n>1?'s':''):'0'}</div>`).join('');
 $('ticks').innerHTML=[0,3,6,9,12,15,18].map(t=>`<span style="left:${t/18*100}%">${t}s</span>`).join('');
 $('wtab').innerHTML=L.map(([a,t0,t1,n,alt])=>`<tr><td class="n">${t1===t0?t0.toFixed(1):t0.toFixed(1)+'–'+t1.toFixed(1)} s</td><td><span style="display:inline-block;width:12px;height:12px;border-radius:3px;background:${SP[a].c}"></span> ${SP[a].n}${alt?'*':''}</td><td>${n}${alt?`<div class="ifnot">${alt}</div>`:''}</td></tr>`).join('');
 $('tlNote').hidden=!L.some(x=>x[4]);
}
let wRaf=0;
function stopPlay(){cancelAnimationFrame(wRaf);wRaf=0;$('winPlay').textContent='▶ Play window';document.querySelectorAll('#tl .playhead').forEach(e=>e.remove());document.querySelectorAll('#tl .now,#wtab .now').forEach(e=>e.classList.remove('now'));$('cbI').style.width='0';$('castbar').classList.remove('inst');$('cbT').textContent='Press Play to watch the window'}
$('winPlay').onclick=()=>{if(wRaf){stopPlay();return}
 const L=WIN[wsel],blocks=[...$('tl').children],rows=[...$('wtab').rows],ph=document.createElement('div');ph.className='playhead';$('tl').appendChild(ph);
 $('winPlay').textContent='■ Stop';const st=performance.now(),SPD=RM.matches?6:1;
 const f=n=>{const t=Math.min(18,(n-st)/1000*SPD);ph.style.left=(t/18*100)+'%';
  let idx=L.findIndex(([,a,b])=>t>=a&&t<b);
  const inst=L.findIndex(([,a,b])=>a===b&&t>=a&&t<a+.6);if(inst>=0)idx=inst;
  blocks.forEach((b,i)=>b.classList.toggle('now',i===idx));rows.forEach((r,i)=>r.classList.toggle('now',i===idx));
  if(idx>=0){const[k,a,b]=L[idx],z=b===a||k==='FB'||k==='POM';$('castbar').classList.toggle('inst',z);$('cbI').style.width=(z?100:(t-a)/(b-a)*100)+'%';$('cbT').textContent=SP[k].n+(z?' (instant)':` ${Math.max(0,b-t).toFixed(1)}`)}
  else{$('cbI').style.width='0';$('cbT').textContent=t>=18?'Window over: start the next one':'—'}
  if(t<18)wRaf=requestAnimationFrame(f);else{wRaf=0;$('winPlay').textContent='▶ Play again';setTimeout(()=>{ph.remove();blocks.forEach(b=>b.classList.remove('now'))},1200)}};
 wRaf=requestAnimationFrame(f)};
$('winPick').addEventListener('click',e=>{stopPlay();const b=e.target.closest('button');if(!b)return;wsel=b.dataset.w;document.querySelectorAll('#winPick button').forEach(x=>x.setAttribute('aria-pressed',x===b));renderWin()});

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
  [['Wand Specialization',0,2,'Wand damage only. Never wanding in a raid; skip.'],['Improved Channeling',5,5,'The only useful tier-1 talent for a caster: Missiles can\'t be pushed back and Blast/Wrath resist pushback 70%. You need 5 points here to unlock tier 2 anyway.'],['Arcane Resilience',0,3,'Armor from Intellect. Defensive only; Leprestore takes it, but the points do more as Arcane Subtlety and hit.']],
  [['Arcane Subtlety',2,2,'−15 target resistance on every spell. Against raid bosses that is roughly a few % more damage on every cast, Fire included.'],['Magic Absorption',0,2,'Resistances and a tiny mana trickle on full resists. Low value.'],['Arcane Concentration',5,5,'10% Clearcasting. With Blast\'s doubling cost, free casts are the build\'s mana engine. Required for Arcane Meditation.'],['Missile Barrage',2,2,'40% from Arcane Blast: free, half-length, faster Arcane Missiles. Core of the spec (~27% of damage in the MythicSim breakdown).']],
  [['Arcane Geometry',0,2,'Range only. First pick if Arcane Instability turns out to be 1 rank.'],['Arcane Impact',3,3,'+6% Arcane crit. Stacks with Incineration on Arcane Blast and feeds Arcane Mind\'s crit bonus.'],['Arcane Blast',1,1,'The engine: each stack adds Intellect-based spell damage to all your spells for the 18 s window.']],
  [['Arcane Shielding',0,2,'Mana Shield efficiency. PvP/solo utility.'],['Improved Counterspell',0,2,'Silence on Counterspell. Utility; take it if your raid needs a kicker.'],['Arcane Meditation',3,3,'50% mana regen while casting. Without it the doubling Blast cost drains you dry.'],['Arcane Wrath',1,1,'3.5 s nuke on a 6 s cooldown that scales with max mana. Accelerant cuts it to 3.0 s.']],
  [['Presence of Mind',1,1,'Turns a 6 s Pyroblast instant at 4 stacks: the best single button in the hybrid. Gate for Arcane Power.'],['Arcane Mind',5,5,'+10% Intellect (= more mana, bigger Wrath, bigger Blast stacks) and +100% Arcane crit damage.']],
  [['Arcane Instability',3,3,'+3% damage and +3% crit on every spell. Pure throughput.']],
  [['Arcane Power',1,1,'+30% damage for 15 s. Line it up with a 4-stack window.']]]},
 {n:'Fire',c:'#ea580c',t:[
  [['Incineration',5,5,'+10% crit on Arcane Blast, Fire Blast and Scorch. The reason to go Fire: more Blast crits and far more Heating Up.'],['Accelerant',5,5,'Arcane Wrath 3.5 s → 3.0 s. Fits one more Wrath into each window.']],
  [['Ignite',2,5,'Filler to reach 10 Fire points. Ignite only rolls off Fire crits, so extra ranks give less than Precision.'],['Flame Throwing',0,2,'Range. An equal alternative for the 2 filler points if you prefer range over Ignite.'],['Impact',0,3,'Stun chance. No raid value.']],
  [['Burning Soul',0,3,'Fire pushback. Pyroblast is usually 1.5 s or instant here, so it rarely matters.'],['Improved Flamestrike',0,3,'AoE crit. AoE is Arcane Explosion in this build.'],['Pyroblast',1,1,'Required for Heating Up. Your biggest hit: ~20% of damage in the MythicSim breakdown.'],['Improved Fire Blast',2,2,'Fire Blast every 6 s instead of 8: more Heating Up and more instant damage (~18% of damage in sim).']],
  [['Improved Scorch',0,3,'Fire vulnerability. Good for full Fire, but needs the 15 points you\'re spending to get Heating Up.'],['Improved Fire Ward',0,2,'Defensive.'],['Heating Up',1,1,'Fire crits stack it, up to 3 for −75% Pyroblast cast. Fire Blast always adds 1. This is what makes Pyroblast castable in the window.'],['Master of Elements',0,3,'Mana back on Fire crits. Fewer Fire crits here than in a full Fire build, so lower value than Precision.']],
  [['Critical Mass',0,3,'Would need 20 Fire points. Out of reach.'],['Blast Wave',0,1,'Out of reach.']],
  [['Fire Power',0,3,'Out of reach.']],
  [['Combustion',0,1,'Full Fire capstone. Out of reach.']]]},
 {n:'Frost',c:'#38bdf8',t:[
  [['Frost Warding',0,2,'Defensive.'],['Improved Frostbolt',0,5,'Frostbolt isn\'t cast seriously here.'],['Precision',3,3,'+6% spell hit, needed for every spell. Against raid bosses (about 16–17% miss before hit), each 1% hit is roughly 1% more damage: the best use of the last 3 points.']],
  [['Ice Shards',0,5,''],['Frostbite',0,3,''],['Improved Frost Nova',0,2,''],['Permafrost',0,3,'']],
  [['Frost Channeling',0,3,''],['Improved Blizzard',0,3,''],['Ice Lance',0,1,'']],
  [['Arctic Reach',0,2,''],['Ice Block',0,1,'Would need 15 Frost. The cost of this build is no Ice Block.'],['Shatter',0,3,'']],
  [['Improved Cone of Cold',0,3,''],['Cold Snap',0,1,''],['Fingers of Frost',0,2,'']],
  [["Winter's Chill",0,5,'']],[['Ice Barrier',0,1,'']]]}
];
/* leveling order: one point per level, 10–60 */
const ORDER=[...Array(5).fill('Improved Channeling'),'Missile Barrage','Missile Barrage',...Array(3).fill('Arcane Concentration'),'Arcane Blast','Arcane Concentration','Arcane Concentration',...Array(3).fill('Arcane Impact'),'Arcane Wrath',...Array(3).fill('Arcane Meditation'),'Presence of Mind',...Array(5).fill('Arcane Mind'),...Array(3).fill('Arcane Instability'),'Arcane Subtlety','Arcane Subtlety','Arcane Power',
 ...Array(5).fill('Incineration'),...Array(5).fill('Accelerant'),'Improved Fire Blast','Improved Fire Blast','Pyroblast','Ignite','Ignite','Heating Up',...Array(3).fill('Precision')];
const LWHY={
 'Improved Channeling':'Tier 1 has nothing better, and you need 5 Arcane points to open tier 2. Pushback protection helps a lot while questing.',
 'Missile Barrage':'Your first real damage talent: free, fast Arcane Missiles.',
 'Arcane Concentration':'Clearcasting cuts downtime between pulls, and 5/5 unlocks Arcane Meditation.',
 'Arcane Blast':'Opens the whole rotation and feeds Missile Barrage at 40%.',
 'Arcane Impact':'Straight crit for every Arcane spell.',
 'Arcane Wrath':'Big hit on a 6 s cooldown; needs Arcane Blast.',
 'Arcane Meditation':'Regen while casting means far less drinking.',
 'Presence of Mind':'Instant cast for emergencies or burst, and the gate to Arcane Power.',
 'Arcane Mind':'More Intellect, mana and Arcane crit damage.',
 'Arcane Instability':'+3% damage and crit on everything.',
 'Arcane Subtlety':'Fills the last points needed to reach 30 in Arcane.',
 'Arcane Power':'Capstone burst cooldown. Arcane is finished here.',
 'Incineration':'+10% crit on Arcane Blast and Fire Blast.',
 'Accelerant':'Faster Arcane Wrath, and it carries you to 10 Fire points.',
 'Improved Fire Blast':'Fire Blast every 6 s instead of 8.',
 'Pyroblast':'Needed for Heating Up.',
 'Ignite':'Filler to reach 15 Fire points for Heating Up.',
 'Heating Up':'Completes the Pyroblast loop.',
 'Precision':'Spell hit for raids and dungeons. It matters little against same-level questing mobs, so it goes last.'
};
// sanity: order matches build ranks
{const want={};TREES.forEach(T=>T.t.flat().forEach(x=>{if(x[1])want[x[0]]=x[1]}));const got={};ORDER.forEach(n=>got[n]=(got[n]||0)+1);
 if(ORDER.length!==51||Object.keys(want).some(k=>want[k]!==got[k]))console.warn('Leveling order mismatch',want,got)}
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
const whyOf=x=>x[3]||'Deep Frost talent. Not reachable with 3 Frost points.';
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
 ['#2563eb','Moving?',`${tag('AE')} if in a pack, else ${tag('FB')} if ready, else ${tag('MOVE')}`],
 ['#0d9488','Mana emergency?',`${tag('EV')} if nearly empty and no window, ${tag('GEM')} under 40% if ready`],
 ['#b9a4ff','3+ enemies?',`${tag('AE')} spam; ${tag('FS')} first on 5+ with none burning`],
 ['#7c4dff','No Blast window running?',`${tag('AB')} to open one, or with under 30% mana: free procs, ${tag('FB')}, ${tag('FBR')}`],
 ['#c81e1e','Window running: spend procs at the right stacks',`${tag('AP')} at 4 stacks · ${tag('AM')} Barrage at 2+ · ${tag('PY')} at 3 Heating Up · ${tag('POM')} at 4 · ${tag('FB')} when ready`],
 ['#3730a3','Otherwise build or fill',`${tag('AB')} to 4 stacks · ${tag('AW')} at 3+ · ${tag('SC')} / ${tag('FBR')} filler`]
];
$('ladder').innerHTML=LAD.map(([c,q,a])=>`<div class="rung" style="--rc:${c}"><b>${q}</b><div class="sp">${a}</div></div>`).join('');
$('keys').innerHTML=Object.entries(SP).map(([k,x])=>`<span><kbd>${x.k}</kbd>${x.n}</span>`).join('')+'<span><kbd>H</kbd>Hint (before answering)</span><span><kbd>Enter</kbd>Continue / OK</span>';

/* ---------- spellbook ---------- */
const PUR={rot:['Rotation','#7c4dff'],mana:['Mana & sustain','#0d9488'],surv:['Survival','#dc2626'],util:['Utility','#64748b'],trav:['Travel','#2563eb'],aoe:['AoE','#b45309']};
const tlv=n=>ORDER.indexOf(n)+10;
const REQ=[
 [1,'Arcane Intellect','mana','Keep it on yourself and your group. More Intellect means more mana and bigger Arcane Blast stacks.'],
 [1,'Fireball','rot','Main nuke until Arcane Blast at 20. Buy ranks until then; afterwards it only matters as a Missile Barrage fisher.'],
 [1,'Frost Armor','surv','Armor and a chill on melee attackers. Your leveling armor until Ice Armor at 30.'],
 [4,'Conjure Water','mana','Free drinks for the whole journey. Buy every rank.'],
 [4,'Frostbolt','rot','Early leveling nuke and slow. Keep rank 1 on your bars: the rotation uses it to fish for Missile Barrage at low mana. Blizzard reduced Arcane Concentration\'s chance on much lower ranks, so it rarely gives Clearcasting.'],
 [6,'Conjure Food','mana','Free food. Buy every rank.'],
 [6,'Fire Blast','rot','Your instant: damage on the move and the Heating Up engine later.'],
 [8,'Arcane Missiles','rot','Missile Barrage turns it into free, fast damage.'],
 [8,'Polymorph','util','Crowd control for extra pulls and dungeons.'],
 [10,'Frost Nova','surv','Roots everything around you; your main escape with Blink.'],
 [14,'Arcane Explosion','aoe','The AoE rotation for 3+ enemies, and it\'s instant on the move.'],
 [16,'Flamestrike','aoe','Opens big stacked pulls (5+ enemies).'],
 [18,'Remove Lesser Curse','util','Decursing is a mage job in dungeons and raids.'],
 [20,'Blink','surv','Escapes stuns and roots and gets you out of melee.'],
 [20,'Evocation','mana','Refills mana between pulls and in long fights.'],
 [20,'Mana Shield','surv','Turns mana into a damage absorb when things go wrong.'],
 [tlv('Arcane Blast'),'Arcane Blast','rot','From your talent point. Trainer ranks at 30, 40, 50 and 60.',1],
 [22,'Scorch','rot','Cheap filler that fishes for Heating Up crits.'],
 [24,'Counterspell','util','Your interrupt.'],
 [tlv('Arcane Wrath'),'Arcane Wrath','rot','From your talent point; buy its higher ranks.',1],
 [28,'Conjure Mana Agate','mana','Your first Mana Gem: instant mana, off the GCD.'],
 [30,'Ice Armor','surv','Replaces Frost Armor for leveling.'],
 [tlv('Presence of Mind'),'Presence of Mind','rot','From your talent point. Makes your next cast instant.',1],
 [34,'Mage Armor','mana','Better mana regen; your armor for dungeons and raids.'],
 [38,'Conjure Mana Jade','mana','Bigger Mana Gem.'],
 [tlv('Arcane Power'),'Arcane Power','rot','From your talent point. +30% damage burst.',1],
 [48,'Conjure Mana Citrine','mana','Bigger Mana Gem.'],
 [tlv('Pyroblast'),'Pyroblast','rot','From your talent point in this leveling order; buy the trainer ranks you\'ve skipped right away.',1],
 [56,'Arcane Brilliance','util','Group-wide Arcane Intellect. Expected in raids.'],
 [58,'Conjure Mana Ruby','mana','Best Mana Gem.']
];
const OPT=[
 [6,'Comprehend Scroll and Study','util','New Comprehension skill: decipher scrolls that drop from creatures for rewards.'],
 [12,'Slow Fall','util','Prevents fall damage. Handy in some dungeons and for shortcuts.'],
 [12,'Dampen Magic','util','Less damage and healing taken from spells. Situational.'],
 [18,'Amplify Magic','util','More healing received. Situational.'],
 [20,'Blizzard','aoe','Ground AoE. This build uses Arcane Explosion and Flamestrike, so it\'s only for AoE grinding.'],
 [20,'Fire Ward','surv','Absorbs Fire damage. Pull it out on fire-heavy fights.'],
 [22,'Frost Ward','surv','Absorbs Frost damage.'],
 [24,'Frost Blast','surv','Cheap, fast 40% slow for kiting. It does not proc Missile Barrage, so keep rank 1 Frostbolt for that.'],
 [26,'Cone of Cold','surv','Close-range damage and slow for kiting.'],
 [40,'Frostfire Bolt','rot','Can proc Missile Barrage, and helps against Fire-resistant enemies.'],
 [60,'Polymorph: Cow','util','A different look for Polymorph.'],
 [60,'Felfire','util','Listed at 60 by one source, without details yet. Check its tooltip at the trainer.']
];
const TRAV={A:[[20,'Teleport: Stormwind'],[20,'Teleport: Ironforge'],[30,'Teleport: Darnassus'],[40,'Portal: Stormwind'],[40,'Portal: Ironforge'],[50,'Portal: Darnassus']],
 H:[[20,'Teleport: Orgrimmar'],[20,'Teleport: Undercity'],[30,'Teleport: Thunder Bluff'],[40,'Portal: Orgrimmar'],[40,'Portal: Undercity'],[50,'Portal: Thunder Bluff']]};
let SBL=Math.min(60,Math.max(1,+store.get(NS+'sbl',60)||60)),FAC=store.get(NS+'fac','A')==='H'?'H':'A';
function sbList(list,el){
 const g={};list.forEach(x=>(g[x[0]]=g[x[0]]||[]).push(x));
 const nextL=Object.keys(g).map(Number).filter(l=>l>SBL).sort((a,b)=>a-b)[0];
 $(el).innerHTML='<div class="sbflow">'+[...list].sort((a,b)=>a[0]-b[0]).map(([l,n,pu,why,tal])=>`<div class="sp${l>SBL?' future':''}${l===SBL?' now':''}" style="--pc:${PUR[pu][1]}"><h4><span class="lvb" title="Level ${l}">${l}</span>${n}<span class="ptag">${PUR[pu][0]}</span>${tal?'<span class="ttag">Talent</span>':''}</h4><p>${why}</p></div>`).join('')+'</div>';
 return nextL;
}
function renderSB(){
 const trav=TRAV[FAC].map(([l,n])=>[l,n,'trav',n.startsWith('Portal')?'Opens a portal for your group. Requires a reagent; a good gold maker.':'Instant trip to a capital. Saves your Hearthstone for questing.']).concat([[50,'Teleport: Dalaran','trav','New in Forever. One source lists it for Alliance races only, so check your trainer.']]);
 const nR=sbList(REQ,'sbReq'),nO=sbList(OPT.concat(trav),'sbOpt');
 $('sbLv').value=SBL;$('sbLvT').textContent=`Level ${SBL}`;
 document.querySelectorAll('#sbFac button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.f===FAC));
 const now=REQ.filter(x=>x[0]===SBL).map(x=>x[1]);
 const nxt=nR?REQ.filter(x=>x[0]===nR).map(x=>x[1]):[];
 $('sbNext').innerHTML=(now.length?`<b>New at ${SBL}:</b> ${now.join(', ')}. `:'')+(nR?`<b>Next required at ${nR}:</b> ${nxt.join(', ')}.`:'<b>You have every required spell.</b>')+(SBL%2===0||now.length?' Don\'t forget new ranks of the spells you already use.':'')+`<span class="lbl"> · Faded rows are above your level.</span>`;
 store.set(NS+'sbl',SBL);store.set(NS+'fac',FAC);
}
$('sbLegend').innerHTML=Object.values(PUR).map(([n,c])=>`<span><i style="background:${c}"></i>${n}</span>`).join('')+'<span><i style="background:#e0a800"></i>Talent (from your talent point)</span>';
$('sbLv').addEventListener('input',e=>{SBL=+e.target.value;renderSB()});
$('sbFac').addEventListener('click',e=>{const b=e.target.closest('button');if(b){FAC=b.dataset.f;renderSB()}});
renderSB();

/* ---------- stats ---------- */
const ST=[
 {k:'hit',n:'Hit',u:'%',c:'#dc2626',w:{raid:13,lvl:8},what:'Chance for your spells to land. Raid bosses dodge about 16–17% of spells before any hit; Forever removed the guaranteed 1% miss, so you can reach 100%.',why:'A miss does zero damage and gives no procs (no Missile Barrage, no Heating Up). Top priority until you reach the cap. Precision already gives 6%. Past the cap it\'s worth nothing.'},
 {k:'sp',n:'Spell Power',u:'',c:'#7c4dff',w:{raid:1,lvl:1},what:'Adds damage to every spell, scaled by each spell\'s coefficient. Spell Damage on items counts as this, and a third of Bonus Healing also counts.',why:'The yardstick everything else is measured against. Arcane Power multiplies it.'},
 {k:'asp',n:'Arcane Spell Power',u:'',c:'#9b6bff',w:{raid:.65,lvl:.75},what:'Spell power for Arcane spells only.',why:'Arcane spells deal roughly two thirds of this build\'s damage, so it\'s worth about two thirds of generic Spell Power.'},
 {k:'fsp',n:'Fire Spell Power',u:'',c:'#ea580c',w:{raid:.35,lvl:.25},what:'Spell power for Fire spells only.',why:'Fire Blast, Pyroblast and Scorch are about a third of the damage.'},
 {k:'int',n:'Intellect',u:'',c:'#2563eb',w:{raid:.7,lvl:.6},what:'15 maximum mana per point and 1% crit per 59.5 points (Wowhead). Arcane Mind adds 10% more.',why:'In this build each Arcane Blast stack turns about 12% of your Intellect into spell damage for all spells (about 48% at 4 stacks), and Arcane Wrath adds 5% of max mana. More mana also means more Blasts before you run dry.'},
 {k:'crit',n:'Crit',u:'%',c:'#e0a800',w:{raid:11,lvl:9},what:'Chance for a spell to deal bonus damage.',why:'Arcane Mind doubles Arcane crit damage (+100%). Fire crits build Heating Up and Ignite. Arcane Blast and Fire Blast already get +10% from Incineration.'},
 {k:'haste',n:'Haste',u:'%',c:'#0891b2',w:{raid:11,lvl:8},what:'Faster casts and channels, and a shorter global cooldown. New in Forever and rare on gear.',why:'More Blasts inside each 18 s window and faster Pyroblasts. It does cost mana faster.'},
 {k:'mp5',n:'Mp5',u:'',c:'#0d9488',w:{raid:.5,lvl:.6},what:'Mana every 5 seconds, all the time, even while casting.',why:'Arcane Blast\'s doubling cost drains mana fast in long fights. Mp5 always ticks.'},
 {k:'spi',n:'Spirit',u:'',c:'#14b8a6',w:{raid:.3,lvl:.5},what:'Mana regen of 13 + Spirit ÷ 4 every 2 s (Wowhead). Normally it stops while casting, but Arcane Meditation and Mage Armor each let 50% continue.',why:'If those two add up, you keep your full Spirit regen while casting, which makes Spirit worth about 0.6 Mp5 per point. Still behind Intellect for raids, good for leveling.'},
 {k:'pen',n:'Spell Penetration',u:'',c:'#475569',w:{raid:.4,lvl:.1},what:'Ignores that much of the target\'s resistance. Called Spell Piercing on Wowhead.',why:'Arcane Subtlety already gives 15. Wowhead ranks it above Haste and Intellect and says its damage gain seems to come in 10% steps, but its level 60 value isn\'t confirmed yet.'},
 {k:'sta',n:'Stamina',u:'',c:'#64748b',w:{raid:.05,lvl:.35},what:'10 health per point.',why:'Not damage, but it keeps you alive through raid AoE and when questing. A tie-breaker.'}
];
const ORDTXT=[['hit','Hit to cap'],['sp','Spell Power'],['int','Intellect'],['crit','Crit'],['haste','Haste'],['mp5','Mp5'],['spi','Spirit'],['pen','Spell Pen'],['sta','Stamina']];
const SC=Object.fromEntries(ST.map(x=>[x.k,x]));
$('statOrder').innerHTML=ORDTXT.map(([k,n],i)=>`<span class="o" style="--sc:${SC[k].c}">${n}</span>`).join('<i>›</i>');
$('statCards').innerHTML=ST.map(x=>`<div class="stc" style="--sc:${x.c}"><h3>${x.n}<small>≈ ${x.w.raid}${x.u?' per 1'+x.u:''} SP</small></h3><p>${x.what}</p><p class="why">${x.why}</p></div>`).join('');
const RATE={hit:10,crit:14,haste:10};
const ICOL=['#7c4dff','#ea580c','#0d9488','#2563eb'];
let CMP=store.get(NS+'cmp',null);
const exItems=()=>[{n:'Robe A (Intellect + Spirit)',s:{int:12,spi:10}},{n:'Robe B (Spirit + Spell Power)',s:{spi:10,sp:14}}];
if(!CMP||!Array.isArray(CMP.items))CMP={preset:'raid',hit:6,cap:17,unit:'pct',w:Object.fromEntries(ST.map(x=>[x.k,x.w.raid])),rate:{...RATE},items:exItems()};
function itemHTML(it,i){return`<div class="itm" style="--ic:${ICOL[i%4]}" data-i="${i}"><div class="ih"><label style="flex:1">Item ${i+1}<input data-f="n" value="${(it.n||'').replace(/"/g,'&quot;')}" placeholder="Name"></label>${CMP.items.length>2?`<button class="x" data-rm="${i}" aria-label="Remove item ${i+1}">✕</button>`:''}</div>
 <div class="ig">${ST.map(x=>`<label>${x.n}${x.u?(CMP.unit==='rat'&&RATE[x.k]?' rating':' %'):''}<input type="number" inputmode="decimal" min="0" step="any" data-f="${x.k}" value="${it.s[x.k]??''}" placeholder="0"></label>`).join('')}</div></div>`}
function contrib(it,used){ // returns [{k,v}] spell power equivalents
 const hitRoom=Math.max(0,CMP.cap-CMP.hit);
 return ST.map(x=>{let a=+it.s[x.k]||0;if(!a)return{k:x.k,v:0,a:0};
  if(x.u&&CMP.unit==='rat'&&CMP.rate[x.k])a=a/CMP.rate[x.k];
  let eff=a;if(x.k==='hit')eff=Math.min(a,hitRoom);
  return{k:x.k,v:eff*(+CMP.w[x.k]||0),a,eff}});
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
 else if(b&&Math.abs(a.t-b.t)<0.05*Math.max(a.t,b.t)){$('cmpVerdict').textContent=`Too close to call: ${a.n} and ${b.n}`;$('cmpWhy').innerHTML=`<p>They're within 5% of each other (${a.t.toFixed(1)} vs ${b.t.toFixed(1)} spell power equivalent). Pick the one with more Hit if you're under the cap, more Intellect for long fights, or more Stamina if you're dying.</p>`;}
 else{const diff=b?a.t-b.t:a.t;
  const edges=ST.map(x=>{const da=a.c.find(c=>c.k===x.k).v,db=b?b.c.find(c=>c.k===x.k).v:0;return{x,d:da-db}}).filter(e=>Math.abs(e.d)>=0.05).sort((p,q)=>q.d-p.d);
  const pro=edges.filter(e=>e.d>0).slice(0,3),con=edges.filter(e=>e.d<0).slice(-3).reverse();
  const capped=CMP.items.some(it=>(+it.s.hit||0)>0)&&CMP.hit>=CMP.cap;
  $('cmpVerdict').textContent=`${a.n} wins${b?` by ${diff.toFixed(1)} (${b.t>0?Math.round(diff/b.t*100)+'% more':'much more'} value)`:''}`;
  $('cmpWhy').innerHTML=(pro.length?`<p><b>Where it pulls ahead:</b> ${pro.map(e=>`${e.x.n} (+${e.d.toFixed(1)})`).join(', ')}.</p>`:'')+(con.length&&b?`<p><b>What ${b.n} does better:</b> ${con.map(e=>`${e.x.n} (+${(-e.d).toFixed(1)})`).join(', ')}.</p>`:'')+
   (capped?'<p class="lbl">You\'re already at the hit you need, so hit on these items counts for nothing.</p>':'')+
   `<p class="lbl">Numbers are spell power equivalents using the ${CMP.preset==='raid'?'raid boss':'leveling'} weights. Shared stats cancel out, so only the differences decide.</p>`;}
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
$('cmpPreset').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;CMP.preset=b.dataset.p;CMP.w=Object.fromEntries(ST.map(x=>[x.k,x.w[CMP.preset]]));CMP.cap=CMP.preset==='raid'?17:3;renderCmp(1)});
renderCmp(1);

/* ---------- theory figure ---------- */
$('thNav').addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;e.preventDefault();const t=document.getElementById(a.getAttribute('href').slice(1));if(t)t.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})});
{const s=$('thSvg');const draw=()=>{const r=s.getBoundingClientRect(),W=Math.round(r.width),H=Math.round(r.height);if(!W||!H)return;s.setAttribute('viewBox',`0 0 ${W} ${H}`);const m={l:W<520?30:72,r:14,t:34,b:30},iw=W-m.l-m.r,ih=H-m.t-m.b;
 const x=t=>m.l+t/18*iw,y=n=>m.t+ih-n/4*ih;
 const path=T=>{let d=`M${x(0)},${y(0)}`;for(let n=1;n<=4;n++){d+=`H${x(n*T)}V${y(n)}`}return d+`H${x(18)}`};
 const tk=[0,3,6,9,12,15,18];
 s.innerHTML=`<rect x="${x(6)}" y="${y(4)}" width="${x(18)-x(6)}" height="${y(0)-y(4)}" fill="#7c4dff" opacity=".10"/>`+
 [0,1,2,3,4].map(n=>`<line x1="${m.l}" x2="${W-m.r}" y1="${y(n)}" y2="${y(n)}" stroke="currentColor" opacity=".12"/><text x="${m.l-8}" y="${y(n)+4}" text-anchor="end" font-size="12" fill="currentColor" opacity=".7">${W<520?n:n+' ('+n*12+'%)'}</text>`).join('')+
 tk.map(t=>`<text x="${x(t)}" y="${H-12}" text-anchor="middle" font-size="12" fill="currentColor" opacity=".7">${t}s</text>`).join('')+
 `<path d="${path(1.5)}" fill="none" stroke="#7c4dff" stroke-width="3"/>`+
 `<text x="0" y="14" font-size="13" font-weight="700" fill="currentColor">${W<520?'Blast stacks over the window':'Arcane Blast stacks (and % of Intellect added as spell power)'}</text>`+
 `<text x="${x(6)+6}" y="${y(4)+16}" font-size="12" font-weight="700" fill="#7c4dff">${W<520?'12 s at full stacks':'Spend phase: up to 12 s at full stacks'}</text><text x="${x(0)+6}" y="${y(4)+16}" font-size="12" font-weight="700" fill="currentColor" opacity=".75">${W<520?'Build':'Build: 0–6 s'}</text>`+
 '';
 s.style.color=getComputedStyle(document.body).color};new ResizeObserver(draw).observe(s);draw();}

/* ---------- consumables ---------- */
const TIER={core:['Every raid','#0f7a4a'],prog:['Hard bosses','#7c4dff'],sit:['Situational','#64748b'],lvl:['Leveling','#0891b2']};
const CONS=[
 ['Flask',[
  ['Flask of Supreme Power','+150 spell damage. Lasts through death.','core','The biggest single damage consumable. Spell damage applies to Fire and Arcane alike.',150],
  ['Flask of Distilled Wisdom','+2000 maximum mana.','sit','For very long fights where you run dry. Also adds about 100 bonus damage to each Arcane Wrath (5% of max mana).',null],
  ['Flask of Natural Accuracy / Swiftness','+60 Stamina and +5% hit (Accuracy) or +5% haste (Swiftness). Only works in Mount Hyjal, Hyjal Summit and the Barrow Deeps.','sit','On this site\'s weights Supreme Power is still ahead (150 vs about 65 for 5% hit), unless you\'re far under the hit cap there.',null]]],
 ['Elixirs',[
  ['Greater Arcane Elixir','+35 spell damage.','core','Cheap, always on.',35],
  ['Elixir of the Owl','+25 Intellect and +2% crit.','core','Intellect feeds your Blast stacks and mana; 2% crit is big with Arcane Mind. Pick this over Elixir of Greater Intellect (same stat).',40],
  ['Greater Mageblood Elixir','20 mana every 5 s.','prog','The best sustain elixir for long fights.',10],
  ['Elixir of the Sages','+18 Intellect and Spirit.','lvl','Good while leveling; overlaps with Owl\'s Intellect at 60.',null],
  ['Minor Arcane Elixir','New low-level spell power elixir.','lvl','Cheap damage while leveling.',null]]],
 ['Potions and runes',[
  ['Major Spellblasting Potion','+47 spell damage for 30 s. New in Forever.','prog','Use with your first Arcane Power at 4 stacks. Shares the 2-minute potion cooldown.',null],
  ['Major Mana Potion','Restores 1350–2250 mana.','core','Your main mana potion after the Spellblasting Potion.',null],
  ['Dark Rune / Demonic Rune','Restores mana at the cost of health.','prog','A separate cooldown from potions, so it\'s extra mana on top. Watch your health.',null],
  ['Magic Resistance Potion','+50 to all magic resistances for 3 min.','sit','For heavy magic-damage phases.',null],
  ['Purification Potion','Removes one curse, disease, poison and bane.','sit','For fights with nasty debuffs.',null],
  ['Potion of Elemental Purging','+105 spell damage against Elementals.','sit','Elemental bosses and trash only.',null]]],
 ['Food',[
  ['Baked Salmon','+28 spell damage.','core','The best caster food on the list.',28],
  ['Nightfin Soup','+22 spell damage.','sit','Backup if Salmon is too pricey.',null],
  ['Prehistoric Pulled Raptor','+20 Intellect.','sit','Worth about 14 SP on this site\'s weights, below Salmon.',null],
  ['Any buff food while leveling','All Forever buff food also gives +5% experience from kills.','lvl','Eat it while questing for faster levels.',null]]],
 ['Weapon',[
  ['Brilliant Wizard Oil','+36 spell damage and +1% spell crit.','core','The best temporary weapon enhancement here.',47],
  ['Blessed Wizard Oil','+60 spell damage against Undead.','sit','Undead bosses only (quest reward).',null],
  ['Imbue Greater Flame (scroll)','Staff: up to +20 Fire damage for 1 hour. Comprehension 175, level 46.','sit','Weaker than Wizard Oil; probably can\'t be used alongside an oil. Test in game.',null],
  ['Imbue Precision (scroll)','Staff: +1% crit for 1 hour. Comprehension 175, level 46.','sit','Also a weapon imbue, so likely conflicts with oils.',null]]],
 ['Mage-made',[
  ['Mana Gems','Conjure Mana Agate, Jade, Citrine and Ruby (levels 28–58).','core','Free. Have a full set before every pull.',null],
  ['Scroll of Minor Evocation','Restores 300 mana over 4 s, 8 min cooldown.','lvl','From Comprehension. Small at 60, handy while leveling.',null],
  ['Imbue Striking (scroll)','Staff: occasionally fires an Arcane Missile on spell hits, 1 hour.','lvl','A fun leveling boost from Comprehension 15.',null],
  ['Imbue Manablade (scroll)','Dagger: occasionally restores mana on hit.','lvl','Only if you\'re using a dagger.',null]]],
 ['Profession extras',[
  ['Engineering: Nitro Boosts, explosives, tinkers','Engineer-only items.','prog','Wowhead rates Nitro Boosts best in slot for Engineers, and explosives and utility tinkers as strong.',null],
  ['Camp: Mana Well (Alchemy)','Mana regeneration from an Alchemist\'s camp.','sit','New camp features in Forever. Useful between pulls and in the open world.',null],
  ['Camp: Incense Candle (Herbalism)','Intellect.','sit','Intellect feeds your Blast stacks and mana.',null],
  ['Camp: Fish Bowl (Fishing)','8% increased stats.','sit','The strongest camp buff on Wowhead\'s list for a mage.',null],
  ['Camp: Faction Banner (Tailoring) and Enchanted Lute (Enchanting)','Spirit; armor, all stats and resistances.','sit','Smaller extras if someone in your group has the profession.',null]]]
];
let CNT='all';
function renderCons(){
 $('cnList').innerHTML=CONS.map(([cat,items])=>{const it=items.filter(x=>CNT==='all'||x[2]===CNT);if(!it.length)return'';
  return`<div class="cncat"><h3>${cat}</h3><div class="cngrid">${it.map(([n,e,t,why,sp])=>`<div class="cn" style="--tc:${TIER[t][1]}"><h4>${n}<span class="ptag" style="--pc:${TIER[t][1]}">${TIER[t][0]}</span></h4><p class="eff">${e}</p><p class="nt">${why}</p>${sp?`<p class="nt"><span class="sp">≈ ${sp} SP equivalent</span></p>`:''}</div>`).join('')}</div></div>`}).join('');
 document.querySelectorAll('#cnTier button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===CNT));
}
$('cnSum').innerHTML=`<h3>The every-raid stack adds up to</h3><div><b>249</b>spell damage (flask, elixir, food, oil)</div><div><b>+25</b>Intellect (Owl)</div><div><b>+3%</b>crit (Owl, oil)</div><div><b>+47</b>more for 30 s (Spellblasting Potion)</div>`;
$('cnTier').addEventListener('click',e=>{const b=e.target.closest('button');if(b){CNT=b.dataset.t;renderCons()}});
renderCons();

/* ---------- sources ---------- */
const SRC=[
 ['Talent trees and builds',[
  ['Guild Order: Mage talents (Forever)','https://guildorder.com/games/wow_forever/talents/mage','Arcane talent ranks and effects'],
  ['Guild Order: Mage talent calculator (Forever)','https://guildorder.com/games/wow_forever/tools/talents/mage','Fire and Frost tree layout and tier requirements'],
  ['Timesaver: Fire Mage talent calculator','https://timesaver.gg/tools/wow-forever/talent-calculator/mage/fire','Incineration, Accelerant, Heating Up and other talent effects'],
  ['Icy Veins: Arcane Mage builds','https://www.icy-veins.com/wow-forever/arcane-mage-ranged-dps-pve-spec-builds-talents','16-point Fire hybrid build'],
  ['Icy Veins: Fire Mage builds','https://www.icy-veins.com/wow-forever/fire-mage-ranged-dps-pve-spec-builds-talents','Fire Blast and Heating Up interaction'],
  ['Warcraft Tavern: Arcane Mage guide','https://www.warcrafttavern.com/forever/guides/arcane-mage/','Level 60 hybrid build and window rotation'],
  ['Warcraft Tavern: Fire Mage guide','https://www.warcrafttavern.com/forever/guides/fire-mage/','Fire talent effects and Fire rotation'],
  ['Leprestore: Arcane Mage guide','https://leprestore.com/guides/world-of-warcraft-forever/wow-forever-arcane-mage-guide-best-builds-race-professions/','32/19/0 build, window timer behavior'],
  ['Mobalytics: Arcane Mage guide','https://mobalytics.gg/wow-forever/classes/arcane-mage-guide','37/3/11 build projection'],
  ['Kami Labs: Arcane Mage build','https://kami-labs.fr/en/wow-forever/build-mage-arcane-wow-forever/','Simulation damage breakdown and opener'],
  ['Kami Labs: Fire Mage build','https://kami-labs.fr/en/wow-forever/build-mage-feu-wow-forever/','Fire tree changes'],
  ['wow.gg: Arcane Mage guide','https://wow.gg/guides/wow-forever-arcane-mage','Hybrid playstyle notes'],
  ['SeeMeta: Mage talent calculator','https://seemeta.com/en/wow-forever/talent-calculator/mage','Talent-granted spell ranks'],
  ['Warcraft Tavern: Mage and Shaman deep dive','https://www.warcrafttavern.com/forever/news/scrolls-totems-mage-shaman-deep-dive-for-wow-forever/','Missile Barrage proc sources, Frostfire Bolt'],
  ['Overgear: Fire Mage how to play','https://overgear.com/guides/wow-forever/fire-mage-how-to-play/','Heating Up: 25% per stack, Fire Blast stacks'],
  ['Dving: Fire Mage guide','https://dving.net/guides/wow-forever-fire-mage-guide','Heating Up requires Pyroblast']]],
 ['Spells and trainer',[
  ['Conquest Capped: Mage abilities by level','https://conquestcapped.com/guides/wow-forever/wow-forever-mage-abilities/','Spellbook levels'],
  ['Conquest Capped: Mage overview','https://conquestcapped.com/guides/wow-forever/wow-forever-mage-overview/','Frost Blast and new spells'],
  ['Metabot: Mage changes in Forever','https://metabot.gg/en/wow-forever/changes/mage','Arcane Blast ranks and cast time, Frost Blast']]],
 ['Stats',[
  ['Warcraft Tavern: Mage guide (stat priority)','https://www.warcrafttavern.com/forever/guides/mage/','Stat priority, stat changes'],
  ['Warcraft Tavern: Stats and attributes','https://www.warcrafttavern.com/forever/guides/stats/','Intellect, hit, crit, Stamina, Spell Penetration'],
  ['Icy Veins: Arcane Mage stat priority','https://www.icy-veins.com/wow-forever/arcane-mage-ranged-dps-pve-stat-priority','Stat priority, no guaranteed 1% miss'],
  ['Icy Veins: Shadow Priest stat priority','https://www.icy-veins.com/wow-forever/shadow-priest-ranged-dps-pve-stat-priority','17% hit target'],
  ['Icy Veins: Balance Druid stat priority','https://www.icy-veins.com/wow-forever/balance-druid-ranged-dps-pve-stat-priority','Intellect to crit conversion'],
  ['RankedBoost: Stats in WoW Forever','https://rankedboost.com/world-of-warcraft/forever/stats/','Hit and crit rating conversions'],
  ['Method: Itemization changes','https://www.method.gg/wow-forever/itemization-updates-in-world-of-warcraft-forever-expertise-spell-damage-more','Combined hit and crit']]],
 ['Consumables and scrolls',[
  ['Method: Consumables and enchants','https://www.method.gg/wow-forever/list-of-all-consumables-and-enchants-in-wow-forever','Flasks, elixirs, potions, food, oils, stacking'],
  ['RankedBoost: Best consumables','https://rankedboost.com/world-of-warcraft/forever/buffs/consumables/','Caster stack, potion cooldown'],
  ['RankedBoost: Buffs','https://rankedboost.com/world-of-warcraft/forever/buffs/','No battle or guardian elixir slots'],
  ['Warcraft Tavern: New alchemy recipes','https://www.warcrafttavern.com/forever/news/new-alchemy-recipes-for-world-of-warcraft-forever/','Spellblasting Potion'],
  ['Warcraft Tavern: Alchemy overview','https://www.warcrafttavern.com/forever/guides/alchemy/','Minor Arcane Elixir'],
  ['Method: Mage scrolls and Comprehension','https://www.method.gg/wow-forever/mage-comprehension-and-study-guide-in-wow-forever-how-scrolls-work-and-all-scroll-effects','Scroll effects and requirements']]],
 ['Wowhead and Blizzard',[
  ['Wowhead: Arcane Mage DPS guide (overview)','https://www.wowhead.com/forever/guide/classes/mage/arcane/overview-pve-dps','Confirmed 1.5 s cast, 12% of Intellect per stack and the 18 s non-refreshing window; filler advice, spending to zero, dungeon mana tips, races, profession camps'],
  ['Wowhead: Arcane Mage stat priority','https://www.wowhead.com/forever/guide/classes/mage/arcane/stat-priority-pve-dps','Stat order, 17% hit, 59.5 Intellect per 1% crit, Spirit regen formula, Mage Armor and Arcane Meditation regen, Spell Piercing'],
  ['Wowhead: Arcane Mage talent builds','https://www.wowhead.com/forever/guide/classes/mage/arcane/talent-builds-pve-dps','Arcane/Fire as the recommended build; pure Arcane alternative'],
  ['Wowhead: Arcane Mage abilities','https://www.wowhead.com/forever/guide/classes/mage/arcane/dps-abilities','Arcane Power, Mage Armor. Its Arcane Blast numbers (2.5 s, 10% per stack) look out of date compared with the overview'],
  ['Wowhead: Mage talent calculator (Forever)','https://www.wowhead.com/forever/talent-calc/mage','Trainer ranks for Arcane Blast and Pyroblast'],
  ['Blizzard class deep dive: Mage and Shaman (Wowhead blue tracker)','https://www.wowhead.com/forever/blue-tracker/news/us/world-of-warcraft-forever-class-deep-dives-mage-and-shaman-world-of-warcraft-24302097','Arcane Concentration reduced on much lower-rank spells; Arcane Subtlety and Magic Absorption changes'],
  ['Blizzard beta development notes, 3 November (Wowhead blue tracker)','https://www.wowhead.com/blue-tracker/topic/eu/wow-forever-beta-development-notes-updated-3-november-631316','History of the Arcane Blast buff duration']]]
];
$('srcList').innerHTML=SRC.map(([g,l])=>`<div class="card"><h3>${g}</h3><ul>${l.map(([n,u,w])=>`<li><a href="${u}" target="_blank" rel="noopener">${n}</a><span>${w}</span></li>`).join('')}</ul></div>`).join('');

/* ---------- rotation tab ---------- */
{const L=(id,rows)=>$(id).innerHTML=rows.map(([k,t,n])=>`<li>${k.split(' ').map(tag).join(' ')}<b>${t}</b>${n?`<small>${n}</small>`:''}</li>`).join('');
 L('rotPre',[['DEF','Survive','Under 35% health and being hit: Frost Nova, Blink, Mana Shield, Healthstone.'],['AE FB MOVE','Moving','Arcane Explosion in a pack, Fire Blast on one target, otherwise just move.'],['EV','Evocation','Nearly empty (under 12%) with no window running.'],['GEM','Mana Gem','Under 40% mana. Off the GCD.']]);
 L('rotAoe',[['AE','Clearcasting','Spend it on Arcane Explosion.'],['FS','Flamestrike','5+ enemies, none burning, at least 40% mana.'],['AE','Arcane Explosion','Spam it.']]);
 L('rotOpen',[['AB','Arcane Blast','At least 30% mana, or Clearcasting: opens the window.'],['AM','Arcane Missiles','Under 30% mana, Missile Barrage up.'],['PY','Pyroblast','Under 30% mana, 3 Heating Up.'],['FB','Fire Blast','Under 30% mana, off cooldown.'],['FBR','Frostbolt (rank 1)','Under 30% mana, nothing else up: fish for Missile Barrage.']]);
 L('rotWin',[['AP','Arcane Power','4 stacks, 6+ s left, at least 45% mana. Off the GCD.'],['AM PY','Out of mana for more Blasts','Under 30% mana and no Clearcasting: fire free Barrage Missiles, or Pyroblast at 3 Heating Up, right away.'],['AM','Arcane Missiles','Missile Barrage up and 2+ stacks.'],['PY','Pyroblast','3 Heating Up and 3+ stacks (1.5 s cast).'],['POM','Presence of Mind → Pyroblast','4 stacks.'],['FB','Fire Blast','Off cooldown and Heating Up under 3.'],['AW','Arcane Wrath','Clearcasting at 4 stacks.'],['AB','Arcane Blast','Under 4 stacks, 1.5 s+ left, at least 30% mana or Clearcasting.'],['AW','Arcane Wrath','3+ stacks, 3+ s left.'],['AB','Arcane Blast','Clearcasting at 4 stacks (free).'],['SC','Scorch','2 Heating Up: fish for the 3rd.'],['SC FBR','Filler','Scorch; rank 1 Frostbolt if mana is under 20%.']]);}
/* ---------- routing ---------- */
document.querySelectorAll('section[data-view]').forEach(s=>s.id=s.dataset.view+'-v');
function route(){const v=['tutorial','rotation','practice','map','window','build','spells','stats','theory','consumables','sources'].includes(location.hash.slice(1))?location.hash.slice(1):'practice';
 document.querySelectorAll('section[data-view]').forEach(s=>s.classList.toggle('on',s.dataset.view===v));
 document.querySelectorAll('#tabs a').forEach(a=>a.toggleAttribute('aria-current',a.getAttribute('href')==='#'+v));
 if(v==='map')renderMap();}
addEventListener('hashchange',route);
renderStats();setMode(MODE);renderWin();route();


}
