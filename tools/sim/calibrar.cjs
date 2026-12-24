'use strict';
// Procura ajustes (só em memória; o jogo não é alterado) para uma faixa-alvo de dificuldade.
// Alvos propostos, no nível recomendado com equipamento 'forjado': chefe 65%, mini-chefe 85%.
const fs = require('node:fs'), path = require('node:path');
const { createEngine } = require('./engine.cjs');
const { measure, PROFILES, CLASSES } = require('./run.cjs');
const TARGET = { boss: 0.65, mini: 0.85 }, LEVELS = [4, 8, 12, 16];
function apply(p) {
  const e = createEngine();
  e.run(`(()=>{const p=${JSON.stringify(p)};
    for(const c in p.cls){ CLASSES[c].baseAtk*=p.cls[c]; CLASSES[c].atkG*=p.cls[c]; if(c==='mago'){CLASSES[c].baseMagia*=p.cls[c]; CLASSES[c].magiaG*=p.cls[c];} }
    MAPS.forEach((m,i)=>{ for(const [k,key] of [['boss','boss'],['mini','miniBoss']]){ const s=p[k][i]; m[key].hp=Math.round(m[key].hp*s); m[key].atk=Math.round(m[key].atk*s); } });
  })()`);
  return e;
}
function evaluate(p, n, seedBase = 0, profile = 'forjado') {
  const e = apply(p), cells = [];
  for (const cls of CLASSES) for (let map = 0; map < 4; map++) for (const kind of ['mini', 'boss'])
    cells.push({ cls, map, kind, ...measure(e, { cls, map, kind, level: LEVELS[map], ...PROFILES[profile], seed0: seedBase }, n) });
  const loss = cells.reduce((s, c) => s + (c.win - TARGET[c.kind]) ** 2, 0) / cells.length
    + 0.02 * Object.values(p.cls).reduce((s, v) => s + (v - 1) ** 2, 0) * 10;
  return { loss, cells };
}
const clone = o => JSON.parse(JSON.stringify(o));
let best = { cls: { mago: 1, arqueiro: 1, guerreiro: 1, cavaleiro: 1 }, mini: [1, 1, 1, 1], boss: [1, 1, 1, 1] };
const before = evaluate(best, 600);
let score = evaluate(best, 200).loss;
for (const step of [0.12, 0.06, 0.03]) {
  for (let pass = 0; pass < 4; pass++) {
    let moved = false;
    const keys = [...CLASSES.map(c => ['cls', c]), ...[0, 1, 2, 3].flatMap(i => [['boss', i], ['mini', i]])];
    for (const [g, k] of keys) for (const d of [step, -step]) {
      const cand = clone(best); cand[g][k] = +(cand[g][k] + d).toFixed(2);
      if (cand[g][k] < 0.7 || cand[g][k] > 1.4) continue;
      const s = evaluate(cand, 200).loss;
      if (s < score - 0.0005) { best = cand; score = s; moved = true; break; }
    }
    if (!moved) break;
  }
}
const after = evaluate(best, 600), normal = evaluate(best, 600, 0, 'normal');
fs.writeFileSync(path.join(__dirname, 'calibracao.json'), JSON.stringify({ alvos: TARGET, niveis: LEVELS, ajustes: best, antes: before.cells, depois: after.cells, depoisSemForja: normal.cells }, null, 1));
console.log(JSON.stringify(best));
for (const [name, r] of [['antes', before], ['depois', after], ['sem forja', normal]]) {
  console.log('==', name, 'loss', r.loss.toFixed(3), '(mini/boss por território)');
  for (const c of CLASSES) console.log(c.padEnd(10), [0, 1, 2, 3].map(m => r.cells.filter(x => x.cls === c && x.map === m).map(x => Math.round(x.win * 100) + '%').join('/')).join('  '));
}
