const assert = require('node:assert/strict');
const { test } = require('node:test');
const { createEngine } = require('../tools/sim/engine.cjs');
function workshop(cls, frags) {
  const e = createEngine({ save: true });
  e.run(`newPlayer("${cls}");player.level=5;player.totalXp=totalXpForLevel(5);recomputeStats();grantAlfaWeapon(MAPS[0].boss);
    player.equipment.weapon=player.inventory.shift();player.materials={fragmento_refinado:${frags}};
    player.forgeProgress={lucas:{discovered:true,forgeUnlocked:true}};
    ui.mapIndex=1;ui.lucasScene='workshop';ui.inBattle=false;ui.monster=null;ui.locked=false;recomputeStats()`);
  return e;
}
const up = 'previewUpgrade(player.equipment.weapon.uid);confirmUpgrade()';

test('M74 aprimoramento: +1 a +3 consome fragmentos, atualiza a arma equipada e persiste', () => {
  const e = workshop('cavaleiro', 4);
  const atk = e.run('player.atk');
  for (const [name, w, left] of [['+1', 12, 3], ['+2', 13, 2], ['+3', 14, 0]]) {
    assert.equal(e.run(up), true);
    assert.ok(e.run('player.equipment.weapon.name').endsWith(name));
    assert.equal(e.run('player.equipment.weapon.atk'), w);
    assert.equal(e.run('player.materials.fragmento_refinado'), left);
  }
  assert.equal(e.run('player.atk'), atk + 3);
  assert.equal(e.run('upgradeQuote(player.equipment.weapon.uid)'), null);
  const saved = JSON.parse(e.run('localStorage.getItem(SAVE_KEY)')).player;
  assert.equal(saved.equipment.weapon.upgrade, 3);
  assert.equal(e.run('normalizeCheckpoint(JSON.parse(localStorage.getItem(SAVE_KEY))).player.equipment.weapon.atk'), 14);
});
test('M74 aprimoramento: sem material, fora da oficina, item comum ou toque duplo não consomem', () => {
  const e = workshop('mago', 0);
  assert.equal(e.run(up), false);
  e.run('player.materials.fragmento_refinado=5;ui.lucasScene=null');
  assert.equal(e.run(up), false);
  e.run("ui.lucasScene='workshop';previewUpgrade(player.equipment.weapon.uid);confirmUpgrade()");
  assert.equal(e.run('confirmUpgrade()'), false);
  assert.equal(e.run('player.materials.fragmento_refinado'), 4);
  e.run("player.inventory.push({uid:'x',slot:'weapon',classReq:'mago',name:'Comum',rarity:'épico',magia:9})");
  assert.equal(e.run("upgradableItem('x')"), null);
});
