/* Executa dentro da VM do jogo. */
render=()=>{}; popNotif=()=>{}; showToast=()=>{}; floatNumber=()=>{}; shakeSide=()=>false; flashAlfaHit=()=>{};
updateArenaBarsOnly=()=>{}; setActionsLocked=v=>{ui.locked=v;};
beginFirstRomarDiscovery=undefined; hasPendingRomarDiscovery=()=>false;
isXpEventActive=()=>false;
let simEvent=false; isMonsterEventActive=()=>simEvent;
let simOutcome=null;
handleVictory=()=>{ simOutcome='win'; ui.inBattle=false; ui.locked=false; };
handleDefeat=()=>{ simOutcome='loss'; ui.inBattle=false; ui.locked=false; ui.monster=null; };

function simSeed(seed){ let a=seed>>>0; Math.random=()=>{ a=(a+0x6D2B79F5)>>>0; let t=a; t=Math.imul(t^(t>>>15),t|1); t^=t+Math.imul(t^(t>>>7),t|61); return ((t^(t>>>14))>>>0)/4294967296; }; }
function simFlush(){ let n=0; while(__timers.length){ __timers.shift()(); if(++n>1000) throw new Error('timer loop'); } }

/* Distribuição de pontos típica por classe (5 por nível). Premissa do simulador. */
const SIM_BUILDS={ mago:{magia:3,vitalidade:2}, arqueiro:{forca:2,agilidade:2,vitalidade:1}, guerreiro:{forca:3,vitalidade:2}, cavaleiro:{forca:2,defesa:1,vitalidade:2} };
const SIM_WEIGHTS={ mago:{magia:4,mp:.3,hp:.4,def:1.5,atk:.2,agi:.5}, arqueiro:{atk:4,agi:2,hp:.4,def:1.5,mp:.2,magia:0}, guerreiro:{atk:4,hp:.5,def:2,agi:1,mp:.2,magia:0}, cavaleiro:{atk:3,hp:.5,def:2.5,agi:.5,mp:.2,magia:0} };
const simScore=(it,cls)=>it?Object.entries(SIM_WEIGHTS[cls]).reduce((s,[k,w])=>s+(it[k]||0)*w,0):0;

/* Personagem no nível pedido. drops = quantos itens "já farmados" (0 = sem equipamento). forge = veste as receitas. */
function simHero(o){
  newPlayer(o.cls);
  player.totalXp=totalXpForLevel(o.level); recomputeLevelFromXp();
  const build=SIM_BUILDS[o.cls], pts=(player.level-1)*5, sum=Object.values(build).reduce((a,b)=>a+b,0);
  for(const k of ATTRIBUTE_KEYS) player.allocated[k]=0;
  for(const [k,w] of Object.entries(build)) player.allocated[k]=Math.floor(pts*w/sum);
  player.statPoints=0; recomputeStats();
  const equip=item=>{ if(!item) return; if(item.classReq && item.classReq!==o.cls) return; if(!itemMeetsRequirements(item)) return;
    let slot=item.slot; if(simScore(item,o.cls)<=simScore(player.equipment[slot],o.cls)) return;
    if(slot==='weapon' && item.twoHanded) player.equipment.shield=null;
    if(slot==='shield' && player.equipment.weapon && player.equipment.weapon.twoHanded) return;
    player.equipment[slot]=item; recomputeStats(); };
  const up=(item,slot)=>o.upgrade&&(slot==='weapon'||slot==='armor')?upgradedItem(item,o.upgrade):item;
  for(let i=0;i<(o.drops||0);i++){ const map=o.map>0 && i%2===0 ? o.map-1 : o.map; equip(generateItem(map, i%4, false)); }
  if(o.forge && player.level>=MAPS[1].unlockLevel){ for(const id of ['forja_arma_'+o.cls,'forja_armadura_'+o.cls,'anel_grande_mae_lua']){ const r=RECIPE_DEFS[id];
      equip(up(Object.assign({slot:r.resultSlot,classReq:r.classReq,rarity:'raro',atk:0,def:0,hp:0,mp:0,magia:0,agi:0,levelReq:MAPS[1].unlockLevel,statReq:{},name:r.name},r.result.stats),r.resultSlot)); } }
  // Arma do Alfa: usada no Pântano; depois só se ainda for a melhor.
  if(o.alfa && o.map>=1){ const w=up(generateBossUnique(0),'weapon'); if(o.map===1 || simScore(w,o.cls)>=simScore(player.equipment.weapon,o.cls)){ player.equipment.weapon=w; recomputeStats(); } }
  player.hp=player.hpMax; player.mp=player.mpMax;
}

/* Um turno do "jogador competente": cura abaixo de 40%, usa buff e a habilidade mais forte disponível. */
function simAct(potions){
  if(swampTargetBlocked()){ waitForSwampLord(); return; }
  const ready=(SKILLS[player.classKey]).filter(s=>player.level>=s.unlockLevel && !(ui.skillCooldowns[s.id]>0));
  const can=s=>player.mp>=getSkillMpCost(s);
  if(player.hp<player.hpMax*0.4){
    const heal=ready.find(s=>s.heal&&can(s)); if(heal){ usarSkill(heal.id); return; }
    for(const k of ['hp_major','hp_medium','hp']) if(potions && player.consumables[k]>0){ usarConsumivelBatalha(k); return; }
  }
  const buff=(player.classKey==='arqueiro'||player.classKey==='cavaleiro')&&!hasAlfaWeapon()?null:ready.find(s=>s.buff&&can(s));
  if(buff && ui.monster.hp>ui.monster.hpMax*0.6 && !ui.buffs.atkBoost && !ui.buffs.critBoost && !ui.buffs.defBoost){ usarSkill(buff.id); return; }
  const hit=ready.filter(s=>s.mult&&can(s)).sort((a,b)=>b.mult-a.mult)[0];
  if(hit){ usarSkill(hit.id); return; }
  if(potions && player.classKey==='mago' && player.mp<8) for(const k of ['mp_major','mp_medium','mp']) if(player.consumables[k]>0){ usarConsumivelBatalha(k); return; }
  playerAttack();
}

function simFight(o){
  simSeed(o.seed); simEvent=!!o.event; __timers.length=0;
  ui.gameStart=Date.now(); ui.inBattle=false; ui.monster=null; ui.lucasScene=null; ui.romarResult=null; trenchesSession.warAlert=false;
  simHero(o);
  const potions=o.potions||0;
  if(potions){ const k=o.map===0?'hp':o.map===1?'hp_medium':'hp_major'; player.consumables={hp:0,hp_medium:0,hp_major:0,mp:0,mp_medium:0,mp_major:0,xpbuff:0}; player.consumables[k]=potions; player.consumables[o.map<2?'mp':'mp_medium']=potions; }
  else player.consumables={hp:0,hp_medium:0,hp_major:0,mp:0,mp_medium:0,mp_major:0,xpbuff:0};
  const map=MAPS[o.map], t=o.kind==='boss'?map.boss:o.kind==='mini'?map.miniBoss:map.monsters[o.index];
  simOutcome=null; startBattle(o.map,t,o.kind==='boss'); simFlush();
  let turns=0;
  while(!simOutcome && ui.inBattle && turns<150){ simAct(potions); simFlush(); turns++; }
  return { outcome:simOutcome||'stall', turns, hpLeft:simOutcome==='win'?player.hp/player.hpMax:0 };
}

function simMeta(){ return MAPS.map((m,i)=>({map:i,name:m.name,unlock:m.unlockLevel,
  enemies:[...m.monsters.map((e,x)=>({kind:'common',index:x,id:e.id,name:e.name,xp:e.xp,level:m.unlockLevel+x})),
           {kind:'mini',id:m.miniBoss.id,name:m.miniBoss.name,xp:m.miniBoss.xp,level:m.unlockLevel+3},
           {kind:'boss',id:m.boss.id,name:m.boss.name,xp:m.boss.xp,level:m.unlockLevel+3}]})); }
function simXp(level){ return {next:xpToNext(level),total:totalXpForLevel(level),penalty:DEATH_XP_PENALTY}; }
