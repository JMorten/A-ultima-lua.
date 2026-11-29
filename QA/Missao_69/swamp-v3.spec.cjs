// Read-only visual baseline: real encounters, disposable saves, no new art or gameplay.
const {test, expect} = require('playwright/test');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const repo = path.resolve(__dirname, '../..');
const enemies = ['troll_lodo','troll_apodrecido','ogro_menor','ogro_guerra','devorador_charco','senhor_pantano'];
const integrated = new Set(['troll_apodrecido','ogro_menor','ogro_guerra','devorador_charco','senhor_pantano']);
const mirrored = new Set(['troll_apodrecido','ogro_menor','ogro_guerra']);

for (const width of [320,375,390,1366]) for (const enemyId of enemies) {
  test(`${enemyId}: inventário e combate em ${width}px`, async ({page}) => {
    const errors = [], failedAssets = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('response', r => { if (r.status() >= 400) failedAssets.push(`${r.status()} ${r.url()}`); });
    await page.setViewportSize({width, height:width===320?568:width===375?667:width===1366?768:844});
    await page.route('https://fonts.googleapis.com/**', r=>r.fulfill({status:200,contentType:'text/css',body:''}));
    await page.goto('/');
    await page.locator('#qa-panel summary').click();
    await page.locator('#qa-class').selectOption('mago');
    await page.locator('#qa-new').click();
    await page.locator('#qa-confirm-new').click();
    await page.locator('#class-select button', {hasText:'CONTINUAR'}).click();
    if (!await page.locator('#qa-panel details').evaluate(e=>e.open)) await page.locator('#qa-panel summary').click();
    // Debug refreshes its fields on a 500 ms observation cycle after CONTINUAR.
    // Wait for that initial read before filling, otherwise it can overwrite the fixture.
    await expect(page.locator('#qa-state')).toContainText('Mago · nível 1');
    // Visual fixture only: keep level/attack unchanged, survive one boss counterattack.
    // QA UI records this solely in disposable localStorage; not a progression test.
    await page.locator('#qa-vitalidade').fill('10000');
    await page.locator('#qa-apply').click();
    await expect(page.locator('#qa-apply-message')).toContainText('VIT 10000');
    await page.locator('#qa-restore').click();
    expect(await page.evaluate(()=>player.hp)).toBe(40055);
    await page.locator('#qa-map').selectOption('1');
    const enemyName = await page.evaluate(id => {
      const m=MAPS[1]; return [...m.monsters,m.miniBoss,m.boss].find(e=>e.id===id)?.name;
    }, enemyId);
    const option=page.locator('#qa-enemy option').filter({hasText:enemyName});
    await page.locator('#qa-enemy').selectOption(await option.getAttribute('value'));
    await page.locator('#qa-battle').click();
    await page.locator('#qa-panel details').evaluate(e=>{e.open=false;});
    await expect(page.locator('.arena-stage')).toBeVisible();
    await page.locator('.arena-stage').scrollIntoViewIfNeeded();
    await page.waitForFunction(()=>[...document.querySelectorAll('.arena-actor img')].every(i=>i.complete&&i.naturalWidth>0));
    // Wait for the finite battle entrance, not a game-state mutation.
    await page.waitForFunction(()=>!document.querySelector('.battle-arena').getAnimations({subtree:true}).some(a=>a.playState==='running'&&a.effect.getTiming().iterations!==Infinity));
    const data=await page.evaluate(()=>{
      const rect=e=>{const r=e.getBoundingClientRect();return {left:r.left,top:r.top,right:r.right,bottom:r.bottom,width:r.width,height:r.height};};
      const img=document.querySelector('#portrait-enemy img'), mage=document.querySelector('#portrait-player img');
      const canvas=document.createElement('canvas'); canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;
      const ctx=canvas.getContext('2d',{willReadFrequently:true}); ctx.drawImage(img,0,0);
      const pixels=ctx.getImageData(0,0,canvas.width,canvas.height).data;
      let transparent=0,partial=0,opaque=0,minX=canvas.width,minY=canvas.height,maxX=-1,maxY=-1;
      for(let p=0;p<pixels.length;p+=4){const a=pixels[p+3],i=p/4,x=i%canvas.width,y=Math.floor(i/canvas.width);if(a===0)transparent++;else if(a===255)opaque++;else partial++;if(a>8){minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);}}
      const controls=[...document.querySelectorAll('.combat-controls button')].filter(b=>b.getBoundingClientRect().height>0);
      return {id:ui.monster.id,src:img.getAttribute('src'),width:img.naturalWidth,height:img.naturalHeight,
        alpha:{transparent,partial,opaque,bounds:[minX,minY,maxX,maxY]},stage:rect(document.querySelector('.arena-stage')),
        enemy:rect(document.querySelector('.actor-enemy')),mage:rect(document.querySelector('.actor-player')),
        fit:getComputedStyle(img).objectFit,position:getComputedStyle(img).objectPosition,transform:getComputedStyle(img).transform,
        reactionClasses:document.querySelector('#portrait-enemy').className,
        background:getComputedStyle(document.querySelector('.battlefield-background')).backgroundImage,
        mageSrc:mage.getAttribute('src'),overflow:document.documentElement.scrollWidth-innerWidth,
        controls:controls.map(b=>({label:b.textContent.trim(),box:rect(b),disabled:b.disabled}))};
    });
    const raw=fs.readFileSync(path.join(repo,data.src));
    data.sha256=crypto.createHash('sha256').update(raw).digest('hex');data.bytes=raw.length;
    fs.mkdirSync(path.join(__dirname,'screenshots'),{recursive:true});
    await page.screenshot({path:path.join(__dirname,'screenshots',`${enemyId}-${width}.png`)});
    fs.writeFileSync(path.join(__dirname,`${enemyId}-${width}.json`),JSON.stringify(data,null,2)+'\n');
    expect(data.id).toBe(enemyId);
    if(integrated.has(enemyId)) {
      expect(data.src).toBe(`assets/images/enemies/swamp/${enemyId}_combat_v3.png`);
      expect(data.fit).toBe('contain');
      expect(data.alpha.transparent).toBeGreaterThan(0);
      expect(data.transform === 'matrix(-1, 0, 0, 1, 0, 0)').toBe(mirrored.has(enemyId));
    }
    expect(data.background).toContain('pantano_podre_arena_v3_1.webp');
    expect(data.mageSrc).toBe('assets/images/characters/combat/mago.png');
    expect(data.overflow).toBeLessThanOrEqual(0);
    expect(data.controls.length).toBeGreaterThan(0);
    for(const b of data.controls) expect(b.box.height).toBeGreaterThanOrEqual(44);
    for(const actor of [data.enemy,data.mage]) {
      expect(actor.left).toBeGreaterThanOrEqual(data.stage.left-1);
      expect(actor.right).toBeLessThanOrEqual(data.stage.right+1);
      expect(actor.top).toBeGreaterThanOrEqual(data.stage.top-1);
      expect(actor.bottom).toBeLessThanOrEqual(data.stage.bottom+1);
    }
    if(enemyId==='troll_lodo') { expect(data.fit).toBe('contain'); expect(data.alpha.transparent).toBeGreaterThan(0); }
    const before=await page.evaluate(()=>ui.monster.hp);
    await page.getByRole('button',{name:'Atacar',exact:true}).click();
    await expect(page.getByRole('button',{name:'Atacar',exact:true})).toBeEnabled();
    expect(await page.evaluate(()=>ui.monster.hp)).toBeLessThan(before);
    expect(errors).toEqual([]);expect(failedAssets).toEqual([]);
  });
}
