const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { test } = require('node:test');

const root = path.join(__dirname, '..');
function game(){
  const element = {style:{},classList:{add(){},remove(){}},addEventListener(){},appendChild(){},remove(){}};
  const context = vm.createContext({
    console, Date, Math:Object.create(Math), setTimeout(){}, setInterval(){},
    document:{getElementById:()=>element,querySelectorAll:()=>[],createElement:()=>({...element})}
  });
  vm.runInContext(fs.readFileSync(path.join(root,'src/game.js'),'utf8'),context);
  vm.runInContext('render=()=>{}; popNotif=()=>{}; newPlayer("guerreiro"); Math.random=()=>0.99; isXpEventActive=()=>false;',context);
  return code=>vm.runInContext(code,context);
}
const webp = file => {
  const b = fs.readFileSync(path.join(root,file));
  assert.equal(b.toString('ascii',0,4),'RIFF',file); assert.equal(b.toString('ascii',8,12),'WEBP',file);
  return b;
};
const CRYPT = ['servo_vampirico','noiva_palida','cavaleiro_noite','arauto_draven','vampiro_anciao','lorde_draven'];

test('Cripta M72: Arauto é inimigo comum (tier 3) e o Vampiro Ancião é o mini-chefe; Lorde Draven segue como chefe', () => {
  const run = game();
  const m = JSON.parse(run('JSON.stringify(MAPS[3])'));
  assert.deepEqual(m.monsters.map(x=>x.id), ['servo_vampirico','noiva_palida','cavaleiro_noite','arauto_draven']);
  assert.deepEqual(m.monsters.map(x=>x.tier), [0,1,2,3]);
  assert.ok(m.monsters.every(x=>!x.isMiniBoss && !x.isBoss));
  const arauto = m.monsters[3];
  assert.deepEqual([arauto.hp,arauto.atk,arauto.def,arauto.xp,arauto.coinMin,arauto.coinMax],[450,72,32,245,90,125]);
  assert.equal(m.miniBoss.id,'vampiro_anciao'); assert.equal(m.miniBoss.isMiniBoss,true); assert.equal(m.miniBoss.name,'Vampiro Ancião');
  assert.deepEqual([m.miniBoss.hp,m.miniBoss.atk,m.miniBoss.def,m.miniBoss.xp,m.miniBoss.coinMin,m.miniBoss.coinMax],[780,110,45,420,160,220]);
  assert.equal(m.boss.id,'lorde_draven'); assert.equal(m.boss.isBoss,true);
  assert.deepEqual([m.boss.hp,m.boss.atk,m.boss.def,m.boss.xp,m.boss.coinMin,m.boss.coinMax],[1080,114,48,600,300,450]);
  assert.equal(m.unlockLevel,13);
  const ids = [...m.monsters,m.miniBoss,m.boss].map(x=>x.id);
  assert.equal(new Set(ids).size, 6); assert.deepEqual([...ids].sort(), [...CRYPT].sort());
});

test('Cripta M72: arena e seis sprites WebP existem, têm proporção esperada e orçamento mobile', () => {
  const run = game();
  const m = JSON.parse(run('JSON.stringify(MAPS[3])'));
  assert.equal(m.arenaBackground,'assets/images/backgrounds/cripta_sangrenta_arena_v1.webp');
  const arena = webp(m.arenaBackground);
  assert.ok(arena.length < 400*1024, 'arena <= 400 KB');
  // VP8 lossy: largura/altura nos bytes 26-29 (14 bits cada).
  const w = arena.readUInt16LE(26) & 0x3fff, h = arena.readUInt16LE(28) & 0x3fff;
  assert.equal(w,1672); assert.equal(h,941);
  for(const e of [...m.monsters,m.miniBoss,m.boss]){
    assert.equal(e.portraitLayout,'natural',e.id);
    assert.match(e.portrait,/^assets\/images\/enemies\/crypt\/[a-z_]+_combat_v1\.webp$/);
    const b = webp(e.portrait);
    assert.ok(b.length < 350*1024,e.id+' <= 350 KB');
    const idx = b.indexOf('VP8X'); assert.ok(idx>0,e.id+' sem canal alfa (VP8X)');
    assert.ok(b.readUInt8(idx+8) & 0x10, e.id+' sem flag de alfa');
    const cw = b.readUIntLE(idx+12,3)+1, ch = b.readUIntLE(idx+15,3)+1;
    assert.equal(ch,1024,e.id); assert.ok(cw>=765&&cw<=775,e.id+' largura '+cw);
  }
});

test('Cripta M72: originais aprovados preservados byte a byte conforme o manifesto', () => {
  const dir = path.join(root,'QA/Missao_72/pacote');
  const manifest = JSON.parse(fs.readFileSync(path.join(dir,'manifesto.json'),'utf8'));
  assert.equal(manifest.length,7);
  for(const item of manifest){
    const b = fs.readFileSync(path.join(dir,item.arquivo));
    assert.equal(b.length,item.bytes,item.arquivo);
    assert.equal(crypto.createHash('sha256').update(b).digest('hex'),item.sha256,item.arquivo);
  }
  for(const old of ['servo_vampirico','noiva_palida','cavaleiro_noite','arauto_draven','vampiro_anciao','lorde_draven'])
    assert.ok(fs.existsSync(path.join(root,'assets/images/enemies/crypt',old+'.jpg')),'retrato legado preservado: '+old);
});

test('Cripta M72: apresentação de combate e orientação (sem espelhamento) para os seis atores', () => {
  const run = game();
  for(const id of CRYPT){
    assert.ok(run('COMBAT_PRESENTATION.enemies.'+id),'COMBAT_PRESENTATION '+id);
    const p = run('COMBAT_PRESENTATION.enemies.'+id);
    assert.ok(p.x>=0.68&&p.x<=0.74&&p.h>0.55&&p.h<=0.95&&p.w<=0.55,id);
  }
  const css = fs.readFileSync(path.join(root,'styles/game.css'),'utf8');
  for(const id of CRYPT) assert.ok(css.includes('[data-actor="'+id+'"]'),'CSS '+id);
  assert.ok(!/scaleX\(-1\)[^}]*\}/.test(css.split('M72 — Cripta')[1].split('/* Face the opponent')[0]),'sem espelhamento nos atores da Cripta');
});

test('Cripta M72: compatibilidade de saves — sem novos campos; vitórias não tocam outras progressões', () => {
  const run = game();
  const before = run('JSON.stringify(player)');
  assert.ok(!/arauto|anciao|crypt|cripta/i.test(before),'save novo não referencia ids da Cripta');
  const keys = run('Object.keys(player).sort().join()');
  run('ui.mapIndex=3; startBattle=()=>{};');
  for(let i=0;i<5;i++) run('handleVictory(MAPS[3].monsters[3])');
  run('handleVictory(MAPS[3].miniBoss)');
  assert.equal(run('Object.keys(player).sort().join()'),keys,'nenhuma chave nova no personagem');
  assert.equal(run('player.defeatedBosses.includes(3)'),false,'mini-chefe não derrota o território');
  assert.equal(run('getForestProgress().commonKills'),0); assert.equal(run('getSwampProgress().commonKills'),0); assert.equal(run('getTrenchesProgress().commonKills'),0);
  run('handleVictory(MAPS[3].boss)');
  assert.equal(run('player.defeatedBosses.includes(3)'),true,'Lorde Draven segue como chefe territorial');
  // Save legado com a lógica antiga continua carregável: não há estado persistido por inimigo.
  const legacy = JSON.parse(before); legacy.defeatedBosses = [0,1,2];
  assert.doesNotThrow(()=>run('Object.assign(player,'+JSON.stringify(legacy)+'); MAPS[3].miniBoss.id'));
});
