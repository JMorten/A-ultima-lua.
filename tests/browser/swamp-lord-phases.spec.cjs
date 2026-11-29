const { isApplicationRequest } = require('./http-origin.cjs');
const { test, expect } = require('playwright/test');
const fs = require('node:fs');
const path = require('node:path');

const evidence = path.resolve(__dirname, '../../QA/Missao_62_Pantano_V3');

async function snapshot(page) {
  return page.evaluate(() => ({
    inBattle: ui.inBattle,
    locked: ui.locked,
    tab: ui.tab,
    playerHp: player.hp,
    playerXp: player.totalXp,
    defeatedBosses: [...player.defeatedBosses],
    monsterHp: ui.monster?.hp ?? null,
    monsterMax: ui.monster?.hpMax ?? null,
    eventBuffed: ui.monster?.eventBuffed ?? false,
    phase: ui.monster?.swampPhase ?? null,
    prepared: ui.monster?.swampPrepared ?? null,
    submerged: ui.monster?.submerged ?? false,
    atolado: ui.buffs.atolado?.turnsLeft ?? 0,
    log: battleLog.slice(-8),
  }));
}

test('Senhor do Pântano: fases, habilidades, vitória e persistência pela interface real', async ({ page }) => {
  test.setTimeout(240_000);
  fs.mkdirSync(evidence, { recursive: true });
  const errors = [];
  const failedAssets = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => {
    if (response.status() >= 400 && isApplicationRequest(response.url(), test.info().project.use.baseURL)) {
      failedAssets.push(`${response.status()} ${response.url()}`);
    }
  });
  await page.route('https://fonts.googleapis.com/**', route => route.fulfill({ status: 200, contentType: 'text/css', body: '' }));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.locator('#qa-panel summary').click();
  await page.locator('#qa-class').selectOption('mago');
  await page.locator('#qa-new').click();
  await page.locator('#qa-confirm-new').click();
  await page.locator('#class-select button', { hasText: 'CONTINUAR' }).click();
  if (!await page.locator('#qa-panel details').evaluate(element => element.open)) await page.locator('#qa-panel summary').click();
  await expect(page.locator('#qa-state')).toContainText('Mago · nível 1');
  await page.locator('#qa-level').fill('6');
  await page.locator('#qa-statPoints').fill('0');
  for (const id of ['forca', 'agilidade', 'magia', 'espirito', 'defesa']) await page.locator(`#qa-${id}`).fill('0');
  await page.locator('#qa-vitalidade').fill('10000');
  await page.locator('#qa-apply').click();
  await expect(page.locator('#qa-apply-message')).toContainText('Nível 6');
  await page.locator('#qa-restore').click();
  expect(await page.evaluate(() => player.hp)).toBeGreaterThan(40_000);
  await page.locator('#qa-map').selectOption('1');
  const option = page.locator('#qa-enemy option').filter({ hasText: 'Senhor do Pântano' });
  await page.locator('#qa-enemy').selectOption(await option.getAttribute('value'));
  await page.locator('#qa-battle').click();
  await page.locator('#qa-panel details').evaluate(element => { element.open = false; });
  await expect(page.locator('.arena-stage')).toBeVisible();
  await page.waitForFunction(() => [...document.querySelectorAll('.arena-actor img')].every(img => img.complete && img.naturalWidth > 0));
  const initial = await snapshot(page);
  expect(initial.phase).toBe(1);
  // A Onda Sombria começa junto com a sessão e aumenta o HP em 30%.
  expect(initial.monsterMax).toBe(initial.eventBuffed ? 1031 : 793);
  await page.locator('.arena-stage').scrollIntoViewIfNeeded();
  await page.screenshot({ path: path.join(evidence, 'senhor-fase1-390.png') });

  const milestones = new Set();
  const trace = [{ turn: 0, action: 'início', ...initial }];
  let blockedChecked = false;
  let highestPhase = 1;
  for (let turn = 1; turn <= 180; turn++) {
    const before = await snapshot(page);
    if (!before.inBattle) break;
    const action = before.submerged ? 'AGUARDAR' : 'Atacar';
    if (before.submerged && !blockedChecked) {
      await page.getByRole('button', { name: 'Atacar', exact: true }).click();
      const blocked = await snapshot(page);
      expect(blocked.monsterHp).toBe(before.monsterHp);
      expect(blocked.playerHp).toBe(before.playerHp);
      expect(blocked.locked).toBe(false);
      blockedChecked = true;
    }
    await page.getByRole('button', { name: action, exact: true }).click();
    await page.waitForFunction(() => !ui.inBattle || !ui.locked, null, { timeout: 10_000 });
    const after = await snapshot(page);
    trace.push({ turn, action, ...after });
    if (after.phase !== null) {
      expect(after.phase).toBeGreaterThanOrEqual(highestPhase);
      highestPhase = after.phase;
    }
    const recent = after.log.join(' ');
    if (after.phase === 2) milestones.add('fase2');
    if (after.phase === 3) milestones.add('fase3');
    if (recent.includes('DOMÍNIO DO CHARCO')) milestones.add('dominio');
    if (after.atolado > 0) milestones.add('atolado');
    if (after.submerged) milestones.add('submersao');
    if (recent.includes('EMBOSCADA DO ABISMO')) milestones.add('emboscada');
    if (after.prepared === 'drain') milestones.add('drenagem-preparada');
    if (recent.includes('O Senhor drena ')) milestones.add('drenagem-efetiva');
    for (const [key, name] of [['fase2', 'senhor-fase2-390.png'], ['fase3', 'senhor-fase3-390.png'], ['submersao', 'senhor-submerso-390.png'], ['drenagem-preparada', 'senhor-drenagem-390.png']]) {
      if (milestones.has(key) && !milestones.has(`${key}-captura`) && after.inBattle) {
        await page.locator('.arena-stage').scrollIntoViewIfNeeded();
        await page.screenshot({ path: path.join(evidence, name) });
        milestones.add(`${key}-captura`);
      }
    }
    if (!after.inBattle) break;
  }
  fs.writeFileSync(path.join(evidence, 'senhor-fases-telemetria.json'), JSON.stringify({ initial, milestones: [...milestones], trace }, null, 2));
  const final = await snapshot(page);
  expect(final.inBattle, `Combate não terminou após ${trace.length - 1} ações`).toBe(false);
  for (const key of ['fase2', 'fase3', 'dominio', 'atolado', 'submersao', 'emboscada', 'drenagem-preparada', 'drenagem-efetiva']) {
    expect(milestones.has(key), `Habilidade ou fase ausente: ${key}`).toBe(true);
  }
  expect(blockedChecked).toBe(true);
  expect(final.defeatedBosses).toContain(1);
  expect(final.playerXp).toBeGreaterThan(initial.playerXp);
  await expect(page.locator('.notif-card.interactive-card .notif-continue')).toBeVisible();
  await page.screenshot({ path: path.join(evidence, 'senhor-vitoria-390.png') });
  await page.locator('.notif-card.interactive-card .notif-continue').click();
  await expect(page.locator('.notif-card.interactive-card')).toHaveCount(0);
  expect((await snapshot(page)).tab).toBe('mapa');
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('a-ultima-lua.checkpoint')));
  expect(saved.player.defeatedBosses).toContain(1);
  expect(saved).not.toHaveProperty('pendingVictory');
  await page.reload();
  await page.locator('#class-select button', { hasText: 'CONTINUAR' }).click();
  const reloaded = await page.evaluate(() => JSON.parse(localStorage.getItem('a-ultima-lua.checkpoint')));
  expect(reloaded.player.defeatedBosses).toContain(1);
  expect(reloaded.player.totalXp).toBe(saved.player.totalXp);
  expect(reloaded).not.toHaveProperty('pendingVictory');
  expect(errors).toEqual([]);
  expect(failedAssets).toEqual([]);
});
