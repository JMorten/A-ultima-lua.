const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { test } = require('node:test');

function game() {
  const el = { style: {}, classList: { add() {}, remove() {} }, addEventListener() {}, appendChild() {}, remove() {} };
  const ctx = vm.createContext({ console, Date, Math: Object.create(Math), setTimeout() {}, setInterval() {},
    document: { getElementById: () => el, querySelectorAll: () => [], createElement: () => ({ ...el }) } });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../src/game.js'), 'utf8'), ctx);
  const run = c => vm.runInContext(c, ctx);
  run('render=()=>{};popNotif=()=>{};newPlayer("cavaleiro");Math.random=()=>0.99;isXpEventActive=()=>false;ui.mapIndex=3;var starts=[];startBattle=(i,t)=>{starts.push(t.id)}');
  return run;
}

test('M74 Cripta: 14 comuns liberam o Ancião, ele libera Draven, depois 7 para repetir', () => {
  const run = game();
  for (let i = 0; i < 13; i++) run('handleVictory(MAPS[3].monsters[i%4|0])'.replace('i%4|0', String(i % 4)));
  run('desafiarMiniBossCripta();desafiarBossTerritorio(3)');
  assert.equal(run('starts.length'), 0);
  assert.match(run('renderMapaTab()'), /13\/14/);
  run('handleVictory(MAPS[3].monsters[0]);desafiarMiniBossCripta()');
  assert.equal(run('starts.join()'), 'vampiro_anciao');
  run('handleVictory(MAPS[3].miniBoss);desafiarBossTerritorio(3);desafiarMiniBossCripta()');
  assert.equal(run('starts.join()'), 'vampiro_anciao,lorde_draven');
  for (let i = 0; i < 7; i++) run('handleVictory(MAPS[3].monsters[0])');
  run('desafiarMiniBossCripta()');
  assert.equal(run('starts.length'), 3);
});

test('M74 Cripta: quem já venceu Draven mantém o acesso e save sem contador funciona', () => {
  const run = game();
  run('delete player.cryptProgress;player.defeatedBosses=[0,1,2,3];desafiarBossTerritorio(3)');
  assert.equal(run('starts.join()'), 'lorde_draven');
  assert.equal(run('getCryptProgress().commonKills'), 0);
});

test('M74 aviso da forja aparece antes do Senhor do Pântano e some com as duas peças', () => {
  const run = game();
  run('ui.mapIndex=1;player.defeatedBosses=[0];getSwampProgress().miniBossDefeated=true');
  assert.match(run('renderMapaTab()'), /forge-hint/);
  run('for(const [s,id] of [["weapon","forja_arma_cavaleiro"],["armor","forja_armadura_cavaleiro"]])player.equipment[s]={name:RECIPE_DEFS[id].result.name,slot:s}');
  assert.doesNotMatch(run('renderMapaTab()'), /forge-hint/);
});

test('M74 Cripta: o Ancião não aparece mais ao acaso na exploração', () => {
  const run = game();
  run('var rolls=[.99,0];Math.random=()=>rolls.length?rolls.shift():.99;explorarMapa(3)');
  assert.notEqual(run('starts[0]'), 'vampiro_anciao');
});
