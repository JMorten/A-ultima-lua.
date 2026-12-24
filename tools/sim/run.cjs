'use strict';
// Uso: node tools/sim/run.cjs [lutas-por-cenario]  -> tools/sim/resultados.json
const fs = require('node:fs'), path = require('node:path');
const { createEngine } = require('./engine.cjs');
const CLASSES = ['mago', 'arqueiro', 'guerreiro', 'cavaleiro'];
const PROFILES = {
  cru: { drops: 0, forge: false, potions: 0 },        // sem equipamento nem poções
  normal: { drops: 12, forge: false, potions: 3 },    // ~35 vitórias de loot
  forjado: { drops: 12, forge: true, potions: 3 },    // normal + 3 receitas M73 (Nv. 5+)
  farmado: { drops: 30, forge: true, potions: 3 },
};
function measure(e, scenario, n) {
  let win = 0, stall = 0, turns = 0, hp = 0;
  for (let i = 0; i < n; i++) { const r = e.call('simFight', { ...scenario, seed: 7919 * i + 17 + (scenario.seed0 || 0) }); if (r.outcome === 'win') { win++; hp += r.hpLeft; } if (r.outcome === 'stall') stall++; turns += r.turns; }
  return { win: win / n, turns: turns / n, hpLeft: win ? hp / win : 0, stall: stall / n };
}
if (require.main === module) {
  const n = Number(process.argv[2] || 400), e = createEngine(), meta = e.call('simMeta'), rows = [];
  for (const [profile, p] of Object.entries(PROFILES)) for (const cls of CLASSES) for (const m of meta) for (const en of m.enemies)
    rows.push({ profile, cls, map: m.map, id: en.id, kind: en.kind, level: en.level, ...measure(e, { cls, map: m.map, kind: en.kind, index: en.index, level: en.level, ...p }, n) });
  // Sensibilidade: chefes e mini-chefes com níveis extras.
  const extra = [];
  for (const cls of CLASSES) for (const m of meta) for (const en of m.enemies.filter(x => x.kind !== 'common')) for (const bonus of [2, 4])
    extra.push({ cls, map: m.map, id: en.id, kind: en.kind, bonus, ...measure(e, { cls, map: m.map, kind: en.kind, level: en.level + bonus, ...PROFILES.forjado }, n) });
  const xp = meta.map(m => { const need = e.call('simXp', m.unlock + 4).total - e.call('simXp', m.unlock).total; const c = m.enemies.filter(x => x.kind === 'common'); const avg = c.reduce((s, x) => s + x.xp, 0) / c.length; return { map: m.map, name: m.name, xpNeeded: need, avgXp: avg, killsFor4Levels: need / avg }; });
  fs.writeFileSync(path.join(__dirname, 'resultados.json'), JSON.stringify({ n, profiles: PROFILES, rows, extra, xp }, null, 1));
  const pct = v => Math.round(v * 100) + '%';
  for (const prof of Object.keys(PROFILES)) { console.log('\n== ' + prof + ' (common4 / mini / boss : vitória, turnos)');
    for (const cls of CLASSES) console.log(cls.padEnd(10), [0, 1, 2, 3].map(map => { const r = rows.filter(x => x.profile === prof && x.cls === cls && x.map === map); return [r[3], r[4], r[5]].map(x => pct(x.win) + '/' + x.turns.toFixed(0)).join(' '); }).join(' | ')); }
  console.log('\n== extra forjado (boss: +2, +4)');
  for (const cls of CLASSES) console.log(cls.padEnd(10), [0, 1, 2, 3].map(map => extra.filter(x => x.cls === cls && x.map === map && x.kind === 'boss').map(x => pct(x.win)).join(' ')).join(' | '));
  console.table(xp);
  console.log('stall máx', Math.max(...rows.map(r => r.stall)));
}
module.exports = { measure, PROFILES, CLASSES };
