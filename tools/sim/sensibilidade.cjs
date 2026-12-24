'use strict';
// Quanto os resultados dependem das premissas do robô? + custo real de uma derrota.
const fs = require('node:fs'), path = require('node:path');
const { createEngine } = require('./engine.cjs');
const { measure, PROFILES, CLASSES } = require('./run.cjs');
const n = 600, base = PROFILES.forjado;
const variants = {
  padrao: e => {},
  sem_buff: e => e.run('for(const k in SKILLS) SKILLS[k]=SKILLS[k].filter(s=>!s.buff)'),
  so_ataque_basico: e => e.run('for(const k in SKILLS) SKILLS[k]=[]'),
  tudo_em_dano: e => e.run("SIM_BUILDS.mago={magia:1};SIM_BUILDS.arqueiro={forca:1};SIM_BUILDS.guerreiro={forca:1};SIM_BUILDS.cavaleiro={forca:1}"),
  seis_pocoes: e => {},
};
const out = [];
for (const [name, setup] of Object.entries(variants)) {
  const e = createEngine(); setup(e);
  for (const cls of CLASSES) for (let map = 0; map < 4; map++) {
    const level = [4, 8, 12, 16][map];
    out.push({ name, cls, map, ...measure(e, { cls, map, kind: 'boss', level, ...base, potions: name === 'seis_pocoes' ? 6 : 3 }, n) });
  }
}
const e = createEngine();
const death = [4, 8, 12, 16].map((level, map) => {
  const total = e.call('simXp', level).total, lost = Math.round(total * 0.35);
  const avg = e.call('simMeta')[map].enemies.filter(x => x.kind === 'common').reduce((s, x) => s + x.xp, 0) / 4;
  let l = level; while (l > 1 && e.call('simXp', l).total > total - lost) l--;
  return { level, xpPerdido: lost, lutasParaRecuperar: Math.round(lost / avg), nivelDepois: l };
});
fs.writeFileSync(path.join(__dirname, 'sensibilidade.json'), JSON.stringify({ n, bosses: out, death }, null, 1));
console.log('chefe 1|2|3|4');
for (const v of Object.keys(variants)) for (const cls of CLASSES) console.log(v.padEnd(17), cls.padEnd(10), out.filter(x => x.name === v && x.cls === cls).map(x => Math.round(x.win * 100) + '%').join(' '));
console.table(death);
