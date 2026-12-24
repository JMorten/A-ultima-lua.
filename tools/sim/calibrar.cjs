'use strict';
// Busca (em memória) multiplicadores para as metas aprovadas: chefe 50%, mini-chefe 75%.
// Botões: poder, vida e defesa de cada classe; vida+ataque de cada chefe e mini-chefe.
const fs = require('node:fs'), path = require('node:path');
const { createEngine } = require('./engine.cjs');
const { measure, PROFILES, CLASSES } = require('./run.cjs');
const TARGET = { boss: 0.50, mini: 0.75 }, LEVELS = [4, 8, 12, 16], OUT = path.join(__dirname, 'calibracao.json');
function apply(p) {
  const e = createEngine();
  e.run(`(()=>{const p=${JSON.stringify(p)};
    for(const c in p.atk){ const k=CLASSES[c]; k.baseAtk*=p.atk[c]; k.atkG*=p.atk[c]; if(c==='mago'){k.baseMagia*=p.atk[c]; k.magiaG*=p.atk[c];}
      k.baseHp*=p.hp[c]; k.hpG*=p.hp[c]; k.baseDef*=p.def[c]; k.defG*=p.def[c]; }
    MAPS.forEach((m,i)=>{ for(const [g,key] of [['boss','boss'],['mini','miniBoss']]){ const s=p[g][i]; m[key].hp=Math.round(m[key].hp*s); m[key].atk=Math.round(m[key].atk*s); } });
  })()`);
  return e;
}
function evaluate(p, n, profile = 'forjado', seed0 = 0) {
  const e = apply(p), cells = [];
  for (const cls of CLASSES) for (let map = 0; map < 4; map++) for (const kind of ['mini', 'boss'])
    cells.push({ cls, map, kind, ...measure(e, { cls, map, kind, level: LEVELS[map], ...PROFILES[profile], seed0 }, n) });
  let loss = cells.reduce((s, c) => s + (c.win - TARGET[c.kind]) ** 2, 0) / cells.length;
  for (const g of ['atk', 'hp', 'def']) loss += 0.05 * Object.values(p[g]).reduce((s, v) => s + (v - 1) ** 2, 0); // prefere mudanças pequenas
  return { loss, cells };
}
const one = () => ({ mago: 1, arqueiro: 1, guerreiro: 1, cavaleiro: 1 });
function search(minutes) {
  let st = fs.existsSync(OUT) && JSON.parse(fs.readFileSync(OUT)).busca;
  if (!st) st = { p: { atk: one(), hp: one(), def: one(), mini: [1, 1, 1, 1], boss: [1, 1, 1, 1] }, step: 0.16, done: false };
  const end = Date.now() + minutes * 60000;
  const keys = [...(process.env.SO_CHEFES ? [] : ['atk', 'hp', 'def']).flatMap(g => CLASSES.map(c => [g, c])), ...[0, 1, 2, 3].flatMap(i => [['boss', i], ['mini', i]])];
  let score = evaluate(st.p, 150).loss;
  while (!st.done && Date.now() < end) {
    let moved = false;
    for (const [g, k] of keys) {
      if (Date.now() >= end) break;
      for (const d of [st.step, -st.step]) {
        const c = JSON.parse(JSON.stringify(st.p)); c[g][k] = +(c[g][k] + d).toFixed(2);
        if (c[g][k] < 0.65 || c[g][k] > 1.5) continue;
        const s = evaluate(c, 150).loss;
        if (s < score - 0.0004) { st.p = c; score = s; moved = true; break; }
      }
    }
    if (!moved && Date.now() < end) { st.step /= 2; if (st.step < 0.02) st.done = true; }
  }
  fs.writeFileSync(OUT, JSON.stringify({ busca: st }));
  console.log('done', st.done, 'step', st.step, 'loss', score.toFixed(4), JSON.stringify(st.p));
}
function report(p) {
  for (const [name, prof] of [['forjado', 'forjado'], ['sem forja', 'normal']]) {
    const r = evaluate(p, 1000, prof, 424242); console.log('==', name, '(mini/chefe)');
    for (const c of CLASSES) console.log(c.padEnd(10), [0, 1, 2, 3].map(m => r.cells.filter(x => x.cls === c && x.map === m).map(x => Math.round(x.win * 100) + '%').join('/')).join('  '));
  }
}
if (require.main === module) search(Number(process.argv[2] || 9));
module.exports = { apply, evaluate, report };
