'use strict';
// Mede o jogo como está (sem ajustes em memória) -> verificacao.json
const fs = require('node:fs'), path = require('node:path');
const { createEngine } = require('./engine.cjs');
const { measure, PROFILES, CLASSES } = require('./run.cjs');
const e = createEngine(), meta = e.call('simMeta'), LEVELS = [4, 8, 12, 16], out = { cells: [], minCommon: {} };
for (const profile of ['forjado', 'normal']) for (const cls of CLASSES) for (let map = 0; map < 4; map++) {
  for (const kind of ['mini', 'boss']) out.cells.push({ profile, cls, map, kind, ...measure(e, { cls, map, kind, level: LEVELS[map], ...PROFILES[profile], seed0: 31337 }, 2000) });
  for (const en of meta[map].enemies.filter(x => x.kind === 'common')) { const w = measure(e, { cls, map, kind: 'common', index: en.index, level: en.level, ...PROFILES[profile], seed0: 5 }, 600).win; out.minCommon[profile] = Math.min(out.minCommon[profile] ?? 1, w); }
}
fs.writeFileSync(path.join(__dirname, 'verificacao.json'), JSON.stringify(out));
for (const profile of ['forjado', 'normal']) { console.log('==', profile, '(mini/chefe); pior comum', Math.round(out.minCommon[profile] * 100) + '%');
  for (const c of CLASSES) console.log(c.padEnd(10), [0, 1, 2, 3].map(m => out.cells.filter(x => x.profile === profile && x.cls === c && x.map === m).map(x => Math.round(x.win * 100) + '%').join('/')).join('  ')); }
const b = out.cells.filter(x => x.profile === 'forjado'); for (const k of ['mini', 'boss']) console.log(k, 'média', Math.round(b.filter(x => x.kind === k).reduce((s, x) => s + x.win, 0) / 16 * 100));
