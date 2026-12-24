'use strict';
// Simulador de combate (base da M74). Carrega o src/game.js real numa VM e joga por ele:
// nenhuma fórmula é copiada. Só interface, temporizadores e sorte são substituídos.
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const code = fs.readFileSync(path.join(__dirname, '../../src/game.js'), 'utf8');

function createEngine({ save = false } = {}) {
  const el = () => ({ style: {}, dataset: {}, classList: { add() {}, remove() {}, toggle() {} }, addEventListener() {}, appendChild() {}, remove() {}, insertAdjacentHTML() {}, querySelector: () => el(), querySelectorAll: () => [], setAttribute() {} });
  const timers = [];
  const ctx = vm.createContext({ console, Date, Math: Object.create(Math), setTimeout: f => timers.push(f), clearTimeout() {}, setInterval() {}, __timers: timers,
    document: { getElementById: () => el(), querySelector: () => el(), querySelectorAll: () => [], createElement: () => el(), addEventListener() {}, body: el() } });
  vm.runInContext(code, ctx, { filename: 'game.js' });
  if (save) { // testes da Forja: camada real de gravação, com armazenamento em memória
    const store = new Map();
    ctx.localStorage = { getItem: k => store.has(k) ? store.get(k) : null, setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) };
    vm.runInContext(fs.readFileSync(path.join(__dirname, '../../src/persistence.js'), 'utf8'), ctx, { filename: 'persistence.js' });
  }
  vm.runInContext(fs.readFileSync(path.join(__dirname, 'bot.js'), 'utf8'), ctx, { filename: 'bot.js' });
  return { run: s => vm.runInContext(s, ctx), call: (fn, arg) => JSON.parse(vm.runInContext(`JSON.stringify(${fn}(${JSON.stringify(arg)}))`, ctx)) };
}
module.exports = { createEngine };
