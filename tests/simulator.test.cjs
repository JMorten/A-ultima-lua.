const assert = require('node:assert/strict');
const { test } = require('node:test');
const { createEngine } = require('../tools/sim/engine.cjs');

const fight = { cls: 'guerreiro', map: 0, kind: 'common', index: 0, level: 1, drops: 0, potions: 0, seed: 42 };
test('simulador: mesma semente, mesmo resultado', () => {
  const e = createEngine();
  assert.deepEqual(e.call('simFight', fight), e.call('simFight', fight));
});
test('simulador: nenhuma luta trava para as quatro classes e todos os inimigos', () => {
  const e = createEngine();
  for (const cls of ['mago', 'arqueiro', 'guerreiro', 'cavaleiro']) for (const m of e.call('simMeta')) for (const en of m.enemies) {
    const r = e.call('simFight', { cls, map: m.map, kind: en.kind, index: en.index, level: en.level, drops: 12, potions: 3, seed: 7 });
    assert.ok(r.outcome === 'win' || r.outcome === 'loss', `${cls} ${en.id}: ${r.outcome}`);
  }
});
