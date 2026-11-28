const {test, expect}=require('playwright/test');
const fs=require('node:fs'),path=require('node:path');
const output=path.resolve(__dirname,'../../QA/Missao_68');
const classes={mago:'Mago',guerreiro:'Guerreiro',arqueiro:'Arqueiro',cavaleiro:'Cavaleiro'};
for(const [key,label] of Object.entries(classes)) for(const level of [1,6,12]){
  test('Dock '+label+' nível '+level,async({page},info)=>{
    await page.goto('/');
    await page.getByRole('button',{name:'Escolher '+label,exact:true}).click();
    await page.evaluate(level=>{
      player.totalXp=totalXpForLevel(level);recomputeLevelFromXp();recomputeStats();
      for(const k of ['hp','mp','hp_medium','mp_medium','hp_major','mp_major'])player.consumables[k]=2;
      startBattle(1,MAPS[1].boss,true);
    },level);
    for(const width of [320,375,390,430,1366]){
      await page.setViewportSize({width,height:width===320?568:width===375?667:width===1366?768:844});
      await expect(page.locator('.combat-flask')).toHaveCount(6);
      await expect(page.locator('.skill-btn')).toHaveCount(3);
      await expect(page.locator('.combat-last-event')).toBeVisible();
      const metrics=await page.evaluate(()=>({
        overflow:document.documentElement.scrollWidth-innerWidth,
        content:document.querySelector('#content').clientHeight,
        required:document.querySelector('#content').scrollHeight,
        skills:[...document.querySelectorAll('.skill-btn')].map(e=>e.innerText),
        attack:document.querySelector('[onclick="playerAttack()"]').getBoundingClientRect().height,
        loaded:[...document.querySelectorAll('.combat-flask')].every(i=>i.complete&&i.naturalWidth)
      }));
      expect(metrics.overflow).toBeLessThanOrEqual(1);expect(metrics.attack).toBeGreaterThanOrEqual(44);
      await page.waitForFunction(()=>[...document.querySelectorAll('.combat-flask')].every(i=>i.naturalWidth>0));
      for(const label of metrics.skills)expect(label).toContain('MP');
      await page.locator('.combat-secondary summary').click();await expect(page.locator('#battle-log')).toBeVisible();
      await page.locator('.combat-secondary summary').click();
      await page.locator('.arena-stage').scrollIntoViewIfNeeded();
      fs.appendFileSync(path.join(output,info.project.name+'-layout.jsonl'),JSON.stringify({key,level,width,...metrics})+'\n');
      if(key==='mago'&&level===12)await page.screenshot({path:path.join(output,info.project.name+'-'+width+'.png')});
    }
  });
}
