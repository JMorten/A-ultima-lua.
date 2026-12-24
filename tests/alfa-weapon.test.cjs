const assert = require('node:assert/strict');
const { test } = require('node:test');
const { createEngine } = require('../tools/sim/engine.cjs');
const setup = cls => { const e = createEngine(); e.run(`newPlayer("${cls}");player.level=5;player.totalXp=totalXpForLevel(5);recomputeStats();player.hp=player.hpMax;player.mp=player.mpMax;simSeed(1)`); return e; };
const equip = 'player.equipment.weapon=generateBossUnique(0);recomputeStats();';

test('M74 Alfa: arma da classe é entregue uma única vez e é equipável', () => {
  for (const cls of ['mago', 'arqueiro', 'guerreiro', 'cavaleiro']) {
    const e = setup(cls);
    e.run('grantAlfaWeapon(MAPS[0].boss);grantAlfaWeapon(MAPS[0].boss);grantAlfaWeapon(MAPS[1].boss)');
    assert.equal(e.run('player.inventory.length'), 1, cls);
    assert.equal(e.run('player.inventory[0].classReq'), cls);
    assert.equal(e.run('itemMeetsRequirements(player.inventory[0])'), true, cls);
  }
});
test('M74 Alfa: buff de Arqueiro e Cavaleiro não gasta o turno somente com a arma', () => {
  for (const [cls, id, buff] of [['arqueiro', 'foco_predador', 'critBoost'], ['cavaleiro', 'postura_defensiva', 'defBoost']]) {
    for (const withWeapon of [true, false]) {
      const e = setup(cls);
      e.run((withWeapon ? equip : '') + 'startBattle(0,MAPS[0].monsters[0],false);__timers.length=0;usarSkill("' + id + '")');
      assert.equal(e.run('__timers.length'), withWeapon ? 0 : 1, cls + withWeapon);
      if (withWeapon) { assert.equal(e.run('ui.locked'), false); assert.equal(e.run('ui.buffs.' + buff + '.turnsLeft'), cls === 'arqueiro' ? 3 : 2); }
    }
  }
});
