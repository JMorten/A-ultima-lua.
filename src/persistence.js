/* Persistência local de checkpoints. Script clássico, carregado após game.js. */
const SAVE_KEY='a-ultima-lua.checkpoint';
const SAVE_SCHEMA_VERSION=5;
const ATTRIBUTE_BACKUP_KEY=SAVE_KEY+'.before-attribute-reconciliation-v1';
let saveNotice='';
let saveActionDepth=0;
let saveReplacementApproved=false;
let lastSavedPayload=null;

function normalizeCheckpoint(input){
  if(!input || typeof input!=='object' || ![0,1,2,3,4,SAVE_SCHEMA_VERSION].includes(input.schemaVersion)) throw new Error('Schema incompatível');
  const data=JSON.parse(JSON.stringify(input));
  const p=data.player;
  const object=value=>value && typeof value==='object' && !Array.isArray(value);
  if(!object(p) || !Object.prototype.hasOwnProperty.call(CLASSES,p.classKey) ||
    !Number.isInteger(p.level) || p.level<1 || !Number.isFinite(p.totalXp) || p.totalXp<0 ||
    !Array.isArray(p.inventory) || !object(p.equipment) || !object(p.allocated) ||
    !object(p.consumables) || !Array.isArray(p.defeatedBosses)) throw new Error('Personagem inválido');
  for(const key of ['hp','hpMax','mp','mpMax','statPoints','coins','xp','atk','def','magia','agilidade']){
    if(!Number.isFinite(p[key]) || p[key]<0) throw new Error('Atributo inválido');
  }
  if(p.hpMax<=0 || p.hp<0 || p.hp>p.hpMax || p.mp>p.mpMax) throw new Error('Checkpoint inseguro');
  for(const key of ['forca','defesa','vitalidade','espirito','magia','agilidade']){
    if(!Number.isInteger(p.allocated[key]) || p.allocated[key]<0) throw new Error('Pontos inválidos');
  }
  if(p.defeatedBosses.some(id=>!Number.isInteger(id)||id<0||id>=MAPS.length)) throw new Error('Chefes inválidos');
  if(Object.values(p.consumables).some(n=>!Number.isInteger(n)||n<0))throw new Error('Consumíveis inválidos');
  for(const key of ['forestProgress','swampProgress','cryptProgress']){
    if(p[key]!==undefined && (!object(p[key]) || !Number.isInteger(p[key].commonKills) || p[key].commonKills<0))throw new Error('Progressão inválida');
  }
  const ids=new Set();
  let next=1;
  for(const item of [...p.inventory,...Object.values(p.equipment).filter(Boolean)]){
    if(!object(item) || typeof item.uid!=='string' || !item.uid || ids.has(item.uid) ||
      typeof item.name!=='string' || !Object.prototype.hasOwnProperty.call(SLOT_META,item.slot)) throw new Error('Item inválido ou uid repetido');
    if(item.affixes!==undefined && (!Array.isArray(item.affixes) || item.affixes.some(a=>!object(a)||typeof a.key!=='string'||!Number.isFinite(a.value))))throw new Error('Afixos inválidos');
    if(item.statReq!==undefined && (!object(item.statReq)||Object.values(item.statReq).some(n=>!Number.isFinite(n)||n<0)))throw new Error('Requisitos inválidos');
    for(const key of ['atk','def','hp','mp','magia','agi','value']){
      if(item[key]!==undefined && !Number.isFinite(item[key])) throw new Error('Valor de item inválido');
    }
    assignSalvageProfile(item);
    ids.add(item.uid);
    const match=/^it(\d+)$/.exec(item.uid);
    if(match){const n=Number(match[1]);if(!Number.isSafeInteger(n)||n>=Number.MAX_SAFE_INTEGER-1)throw new Error('uid inválido');next=Math.max(next,n+1);}
  }
  // Migração v2: mover a instância inteira uma única vez, sem recriar o item.
  const bracelet=p.equipment.bracelet;
  if(bracelet){
    p.inventory.push(bracelet);
    for(const [stat,bonus] of [['atk','atk'],['def','def'],['hpMax','hp'],['mpMax','mp'],['magia','magia'],['agilidade','agi']]){
      p[stat]-=bracelet[bonus]||0;
    }
    p.hp=Math.min(p.hp,p.hpMax);p.mp=Math.min(p.mp,p.mpMax);
  }
  delete p.equipment.bracelet;
  for(const slot of SLOT_ORDER) if(p.equipment[slot]===undefined)p.equipment[slot]=null;
  for(const key of ['questItems','materials','recipePity','forgeProgress'])if(!object(p[key]))p[key]={};
  normalizeLucasProgress(p.forgeProgress);
  if(!Array.isArray(p.knownRecipes))p.knownRecipes=[];
  normalizeForgeEconomy(p);
  // Checkpoints não restauram cenas. Schema 0 é o envelope de importação/normalização.
  if(p.romarDiscoveries && p.romarDiscoveries.pending)throw new Error('Cena pendente');
  const state=object(data.world)?data.world:{};
  const safeSeq=Number.isSafeInteger(data.itemSeq)&&data.itemSeq>0?data.itemSeq:1;
  const result={schemaVersion:SAVE_SCHEMA_VERSION,player:p,itemSeq:Math.max(next,safeSeq),
    world:{forestEventCooldown:Number.isInteger(state.forestEventCooldown)&&state.forestEventCooldown>=0?state.forestEventCooldown:0,
      lastForestEventId:FOREST_EVENTS.some(e=>e.id===state.lastForestEventId)?state.lastForestEventId:null}};
  if(data.pendingVictory){
    if(!Array.isArray(data.pendingVictory.notices) || data.pendingVictory.notices.some(n=>!n || typeof n.title!=='string' || typeof n.eyebrow!=='string' || (n.sub!==undefined && typeof n.sub!=='string')))throw new Error('Vitória inválida');
    result.pendingVictory={notices:data.pendingVictory.notices};
  }
  if(data.firstRomarBattle){
    const intro=data.firstRomarBattle;
    if(intro.sceneId!=='massacre' || !MAPS[0].monsters.some(m=>m.id===intro.enemyId) || !p.defeatedBosses.includes(0) || !p.romarDiscoveries?.seen?.includes('massacre'))throw new Error('Introdução inválida');
    result.firstRomarBattle={sceneId:'massacre',enemyId:intro.enemyId};
  }
  return result;
}
function readCheckpoint(){
  try{
    const raw=localStorage.getItem(SAVE_KEY);
    if(!raw)return null;
    return normalizeCheckpoint(JSON.parse(raw));
  }catch(error){saveNotice='Não foi possível carregar o save local. O arquivo armazenado foi preservado.';return null;}
}
function isSafeCheckpoint(){
  return !ui.pendingVictory && !ui.lucasScene && !!player && player.hp>0 && !ui.inBattle && !ui.locked && !ui.monster &&
    !ui.romarResult && !hasPendingRomarDiscovery() && !pendingForestEvent &&
    document.querySelectorAll('.interactive-card').length===0;
}
function requestCheckpoint(){
  if(saveActionDepth || !isSafeCheckpoint())return false;
  try{
    const checkpoint=normalizeCheckpoint({schemaVersion:SAVE_SCHEMA_VERSION,player,itemSeq:ui.itemSeq,
      world:{forestEventCooldown,lastForestEventId}});
    const payload=JSON.stringify(checkpoint);
    if(payload!==lastSavedPayload){localStorage.setItem(SAVE_KEY,payload);lastSavedPayload=payload;}
    saveNotice='';
    return true;
  }catch(error){
    saveNotice='Não foi possível salvar neste navegador. O último checkpoint permanece preservado.';
    if(typeof localStorage!=='undefined')showToast(saveNotice);
    return false;
  }
}
// Durante a luta, somente recursos são sobrepostos ao checkpoint anterior.
// Não copiar player inteiro: recompensas/resultados aguardam CONTINUAR.
function persistCombatResources(){
  const checkpoint=readCheckpoint();
  if(!checkpoint || !player)return false;
  const p=checkpoint.player;
  p.hp=Math.max(0,Math.min(p.hpMax,player.hp));
  p.mp=Math.max(0,Math.min(p.mpMax,player.mp));
  if(player.consumables.xpbuff<p.consumables.xpbuff)p.xpBuffUntil=player.xpBuffUntil;
  for(const key of Object.keys(p.consumables)){
    if(Number.isInteger(player.consumables[key]))p.consumables[key]=Math.min(p.consumables[key],player.consumables[key]);
  }
  try{
    const payload=JSON.stringify(normalizeCheckpoint(checkpoint));
    if(payload!==lastSavedPayload){localStorage.setItem(SAVE_KEY,payload);lastSavedPayload=payload;}
    return true;
  }catch(error){
    saveNotice='Não foi possível salvar os recursos do combate neste navegador.';
    showToast(saveNotice);return false;
  }
}
// Escreve remoção + materiais num único envelope antes de publicar o novo estado
// em memória. Falha/quota preserva a instância original e permite nova prévia.
function commitForgeTransaction(nextPlayer){
  if(!forgeAvailable())return false;
  try{
    const checkpoint=normalizeCheckpoint({schemaVersion:SAVE_SCHEMA_VERSION,player:nextPlayer,itemSeq:ui.itemSeq,
      world:{forestEventCooldown,lastForestEventId}});
    const payload=JSON.stringify(checkpoint);
    localStorage.setItem(SAVE_KEY,payload);
    player=checkpoint.player;ui.itemSeq=checkpoint.itemSeq;lastSavedPayload=payload;
    return true;
  }catch(error){showToast('Não foi possível salvar a desmontagem. O equipamento foi preservado.');return false;}
}
function combatResourceAction(action){
  return function(...args){
    const active=ui.inBattle;
    const result=action.apply(this,args);
    if(active && (ui.inBattle || ui.romarResult || (ui.monster && ui.monster.romarChoice)))persistCombatResources();
    return result;
  };
}
// Capturar antes de XP/level-up ou penalidades: nunca consolidar resultado parcial.
function combatResultAction(action){
  return function(...args){
    if(ui.inBattle)persistCombatResources();
    return action.apply(this,args);
  };
}
let pendingVictoryCard=null;
function writeVictoryCheckpoint(checkpoint){
  try{
    const payload=JSON.stringify(checkpoint);
    localStorage.setItem(SAVE_KEY,payload);lastSavedPayload=payload;return true;
  }catch(error){showToast('Não foi possível salvar a vitória. Tente CONTINUAR novamente antes de fechar.');return false;}
}
function showPendingVictory(){
  if(!ui.pendingVictory)return;
  if(pendingVictoryCard)pendingVictoryCard.remove();
  const card=document.createElement('div');pendingVictoryCard=card;
  card.className='notif-card interactive-card';
  card.innerHTML=ui.pendingVictory.pendingVictory.notices.map(n=>'<div class="n-eyebrow">'+forgeText(n.eyebrow)+'</div><div class="n-title">'+forgeText(n.title)+'</div><div class="n-sub">'+forgeText(n.sub||'')+'</div>').join('')+'<button type="button" class="event-choice-btn primary notif-continue">CONTINUAR</button>';
  card.style.maxHeight='80vh';card.style.overflowY='auto';
  card.querySelector('.notif-continue').addEventListener('click',confirmPendingVictory);
  document.getElementById('notif-layer').appendChild(card);
}
function confirmPendingVictory(){
  if(!ui.pendingVictory)return false;
  const settled=normalizeCheckpoint(ui.pendingVictory);
  delete settled.pendingVictory;
  if(!writeVictoryCheckpoint(settled))return false;
  player=settled.player;ui.itemSeq=settled.itemSeq;
  ui.pendingVictory=null;ui.tab='mapa';
  if(pendingVictoryCard){pendingVictoryCard.remove();pendingVictoryCard=null;}
  render();return true;
}
function pendingVictoryAction(action){
  return function(m){
    if(ui.pendingVictory || !ui.inBattle || ui.monster!==m || m.victoryResolved)return;
    if(m.id==='romar')return action(m);
    persistCombatResources();
    m.victoryResolved=true;
    const notices=[],originalNotif=popNotif;
    popNotif=notice=>notices.push(notice);
    try{action(m);}finally{popNotif=originalNotif;}
    const checkpoint=normalizeCheckpoint({schemaVersion:SAVE_SCHEMA_VERSION,player,itemSeq:ui.itemSeq,
      world:{forestEventCooldown,lastForestEventId},pendingVictory:{notices}});
    ui.pendingVictory=checkpoint;
    writeVictoryCheckpoint(checkpoint);
    showPendingVictory();
  };
}
function continueSavedGame(){
  if(player)return false;
  const checkpoint=readCheckpoint();
  if(!checkpoint){renderSaveEntry();return false;}
  const originalPlayer=JSON.stringify(checkpoint.player);
  const candidate=checkpoint.player;
  Object.assign(candidate,progressionFromXp(candidate.totalXp));
  const reconciliation=reconcileAttributeBudget(candidate);
  if(JSON.stringify(candidate)!==originalPlayer){
    try{
      const raw=localStorage.getItem(SAVE_KEY);
      let key=ATTRIBUTE_BACKUP_KEY,index=0,existing;
      while((existing=localStorage.getItem(key))!==null && existing!==raw)key=ATTRIBUTE_BACKUP_KEY+'.'+(++index);
      if(existing===null)localStorage.setItem(key,raw);
    }catch(error){saveNotice='Não foi possível preservar uma cópia do save antes de ajustar os atributos. Libere espaço e tente novamente.';showToast(saveNotice);return false;}
  }
  player=candidate;
  Object.assign(ui,{tab:'mapa',mapIndex:null,monster:null,inBattle:false,locked:false,skillCooldowns:{},buffs:{},
    salvageConfirmation:null,craftConfirmation:null,upgradeConfirmation:null,lucasScene:null,romarResult:null,selectedEquipSlot:null,itemSeq:checkpoint.itemSeq,gameStart:Date.now(),
    pendingAlloc:{forca:0,defesa:0,vitalidade:0,espirito:0,magia:0,agilidade:0}});
  pendingForestEvent=null;forestEventCooldown=checkpoint.world.forestEventCooldown;
  lastForestEventId=checkpoint.world.lastForestEventId;
  battleLog=[];
  if(JSON.stringify(candidate)!==originalPlayer)refreshProgressionDependencies();
  document.getElementById('title-screen').classList.add('hidden');
  document.getElementById('game-screen').classList.remove('hidden');
  lastSavedPayload=null;
  render();
  if(checkpoint.pendingVictory){ui.pendingVictory=checkpoint;showPendingVictory();}
  else if(checkpoint.firstRomarBattle){restoreFirstRomarDiscovery(checkpoint.firstRomarBattle);}
  else requestCheckpoint();
  if(reconciliation.removed)showToast(reconciliation.removed+' pontos excedentes reconciliados. Cópia anterior preservada neste navegador.');
  return true;
}

// Durable first clue: the scene is pending in the envelope, never a restored fight.
function beginFirstRomarDiscovery(mapIndex,monster,isBoss){
  if(mapIndex!==0 || isBoss || monster.isBoss || monster.isMiniBoss || !MAPS[0].monsters.some(m=>m.id===monster.id) || !player.defeatedBosses.includes(0) || player.romar_first_choice)return false;
  const state=getRomarDiscoveries();
  if(state.seen.length)return false;
  const p=JSON.parse(JSON.stringify(player));
  p.romarDiscoveries={...state,seen:['massacre'],pending:null,cooldown:2,clueAttempts:0};
  const intro={sceneId:'massacre',enemyId:monster.id};
  const checkpoint=normalizeCheckpoint({schemaVersion:SAVE_SCHEMA_VERSION,player:p,itemSeq:ui.itemSeq,world:{forestEventCooldown:2,lastForestEventId},firstRomarBattle:intro});
  try{const payload=JSON.stringify(checkpoint);localStorage.setItem(SAVE_KEY,payload);lastSavedPayload=payload;}
  catch(error){showToast('Não foi possível salvar a descoberta de Romar. Tente explorar novamente.');return true;}
  player=checkpoint.player;forestEventCooldown=2;restoreFirstRomarDiscovery(intro);return true;
}
function restoreFirstRomarDiscovery(intro){
  ui.firstRomarBattle=intro;getRomarDiscoveries().pending=intro.sceneId;ui.tab='mapa';ui.mapIndex=0;render();
}
function finishFirstRomarDiscovery(){
  const intro=ui.firstRomarBattle;if(!intro)return;
  const p=JSON.parse(JSON.stringify(player));p.romarDiscoveries.pending=null;
  const settled=normalizeCheckpoint({schemaVersion:SAVE_SCHEMA_VERSION,player:p,itemSeq:ui.itemSeq,world:{forestEventCooldown,lastForestEventId}});
  try{const payload=JSON.stringify(settled);localStorage.setItem(SAVE_KEY,payload);lastSavedPayload=payload;}
  catch(error){showToast('Não foi possível confirmar a descoberta. Tente CONTINUAR novamente.');return;}
  player=settled.player;ui.firstRomarBattle=null;
  startBattle(0,MAPS[0].monsters.find(m=>m.id===intro.enemyId),false);
}

function renderSaveEntry(){
  const saved=readCheckpoint();
  if(!saved){renderClassSelect();if(saveNotice)document.getElementById('class-select').insertAdjacentHTML('beforeend','<p>'+saveNotice+'</p>');return;}
  document.getElementById('class-select').innerHTML='<div class="class-card"><h3>Personagem salvo</h3><p>Nível '+saved.player.level+' · '+CLASSES[saved.player.classKey].name+'</p><button class="pick-btn" onclick="continueSavedGame()">CONTINUAR</button><button class="pick-btn" onclick="requestNewGame()">NOVO JOGO</button></div>';
}
function requestNewGame(){
  if(player)return;
  document.getElementById('class-select').innerHTML='<div class="class-card"><h3>Substituir o personagem salvo?</h3><p>Ao escolher uma nova classe, seu personagem anterior será substituído. Essa ação não pode ser desfeita.</p><button class="pick-btn" onclick="confirmNewGame()">CONFIRMAR NOVO JOGO</button><button class="pick-btn" onclick="cancelNewGame()">CANCELAR</button></div>';
}
function confirmNewGame(){
  if(player)return;
  saveReplacementApproved=true;renderClassSelect();
  document.getElementById('class-select').insertAdjacentHTML('beforeend','<button class="pick-btn" onclick="cancelNewGame()">CANCELAR</button>');
}
function cancelNewGame(){saveReplacementApproved=false;renderSaveEntry();}

/* Hooks explícitos: nunca salvar em render, em animações ou a cada frame.
   O depth impede que uma rotina interna confirme metade de uma operação externa. */
function checkpointAction(action,before=false){
  return function(...args){
    if(ui.pendingVictory)return false;
    if(before && !saveActionDepth)requestCheckpoint();
    saveActionDepth++;
    let completed=false;
    try{const result=action.apply(this,args);completed=true;return result;}
    finally{saveActionDepth--;if(completed && !saveActionDepth)requestCheckpoint();}
  };
}
const chooseClassWithoutSave=chooseClass;
chooseClass=function(key){
  if(player || !Object.prototype.hasOwnProperty.call(CLASSES,key))return;
  if(readCheckpoint() && !saveReplacementApproved){renderSaveEntry();return;}
  chooseClassWithoutSave(key);normalizeForgeEconomy(player);saveReplacementApproved=false;lastSavedPayload=null;requestCheckpoint();
};
lucasSceneAction=checkpointAction(lucasSceneAction);
visitForge=checkpointAction(visitForge,true);
explorarMapa=checkpointAction(explorarMapa,true);
startBattle=checkpointAction(startBattle,true);
startRomarEncounter=checkpointAction(startRomarEncounter,true);
handleVictory=pendingVictoryAction(handleVictory);
handleDefeat=checkpointAction(combatResultAction(handleDefeat));
fleeBattle=checkpointAction(fleeBattle);
finishRomarDiscovery=checkpointAction(finishRomarDiscovery);
continueRomarResult=checkpointAction(continueRomarResult);
chooseRomarFirst=checkpointAction(chooseRomarFirst);
resolveForestEvent=checkpointAction(resolveForestEvent);
equipItem=checkpointAction(equipItem);
unequipItem=checkpointAction(unequipItem);
sellItem=checkpointAction(sellItem);
confirmAlloc=checkpointAction(confirmAlloc);
resetAllocatedStats=checkpointAction(resetAllocatedStats);
chooseMagDomain=checkpointAction(chooseMagDomain);
usarConsumivelFora=checkpointAction(usarConsumivelFora);
usarTonicoFuria=checkpointAction(usarTonicoFuria);
descansar=checkpointAction(descansar);
buyShopItem=checkpointAction(buyShopItem);
buyBaseGear=checkpointAction(buyBaseGear);

// Hooks cobrem ações síncronas e ataques executados pelos callbacks existentes.
// Gravação imediata: não depende de unload/pagehide, que Safari pode omitir.
const playerAttackWithoutRitualSave=playerAttack;
const playerRitualAttackWithSave=combatResourceAction(playerAttackWithoutRitualSave);
playerAttack=function(...args){
  // Capturar antes: destruir o segundo Totem encerra o ritual nesta mesma ação.
  // Skills e ataques normais conservam seus próprios hooks, sem envolvimento duplo.
  const validRitualAttack=isShamanRitual() && !ui.locked && player.hp>0 && !!getSelectedShamanTarget();
  return (validRitualAttack ? playerRitualAttackWithSave : playerAttackWithoutRitualSave).apply(this,args);
};
usarConsumivelFora=combatResourceAction(usarConsumivelFora);
usarTonicoFuria=combatResourceAction(usarTonicoFuria);
usarSkill=combatResourceAction(usarSkill);
usarConsumivelBatalha=combatResourceAction(usarConsumivelBatalha);
resolvePlayerHit=combatResourceAction(resolvePlayerHit);
resolveEnemyAttack=combatResourceAction(resolveEnemyAttack);
romarStrike=combatResourceAction(romarStrike);

// O click propaga depois do listener que remove o card. Só persistimos confirmações.
document.addEventListener('click',event=>{
  const target=event.target;
  if(target && typeof target.closest==='function' && target.closest('.notif-continue, .event-result-card button'))requestCheckpoint();
});
renderSaveEntry();
