// M73 — validação visual da Oficina/Fabricação: 4 classes × 4 larguras × (lista, confirmação, pós-fabricação). Chromium.
const { chromium } = require('playwright');
const fs = require('node:fs'), path = require('node:path'), http = require('node:http'), os = require('node:os');
const repo = process.argv[2], outDir = process.argv[3];
const { build } = require(path.join(repo, '_qa', 'build.cjs'));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'aul73-'));
for (const n of ['index.html','src','styles','assets','_qa']) fs.cpSync(path.join(repo,n), path.join(tmp,n), {recursive:true});
const dist = build(tmp);
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.woff':'font/woff'};
const server = http.createServer((q,r)=>{const u=decodeURIComponent(new URL(q.url,'http://x').pathname);const f=path.join(dist,u==='/'?'index.html':u);fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();}else{r.writeHead(200,{'content-type':mime[path.extname(f)]||'application/octet-stream'});r.end(d);}});});
const classes=['mago','arqueiro','guerreiro','cavaleiro'];
const widths=[[320,568],[375,667],[390,844],[1366,768]];
fs.mkdirSync(outDir,{recursive:true});
async function one(browser, port, cls, [w,h]){
  const ctx = await browser.newContext({viewport:{width:w,height:h},hasTouch:w<500});
  const page = await ctx.newPage();
  const errors=[], failed=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.status()>=400)failed.push(r.status()+' '+r.url());});
  await page.route('https://fonts.googleapis.com/**', r=>r.fulfill({status:200,contentType:'text/css',body:''}));
  await page.goto(`http://127.0.0.1:${port}/`);
  await page.locator('#qa-panel summary').click();
  await page.locator('#qa-class').selectOption(cls);
  await page.locator('#qa-new').click();
  await page.locator('#qa-confirm-new').click();
  await page.locator('#class-select button',{hasText:'CONTINUAR'}).click();
  await page.evaluate(()=>{
    player.defeatedBosses=[0];player.level=8;recomputeStats();
    player.forgeProgress={lucas:{version:1,discovered:true,forgeUnlocked:true,fragmentSeen:true,waitExplorations:0}};
    player.materials={sucata_ferro:12,essencia_arcana:9,lodo_viscoso:7,escamas_grande_mae:2,fragmento_refinado:1};
    player.knownRecipes=['anel_grande_mae_lua'];
    ui.mapIndex=1;ui.lucasScene='workshop';render();
  });
  const snap=async(name)=>{
    const d=await page.evaluate(()=>{
      const btns=[...document.querySelectorAll('button')].filter(b=>b.getBoundingClientRect().height>0&&/FABRICAR|CANCELAR|DESMONTAR|CONCLUIR|FINALIZAR/i.test(b.textContent));
      return {overflowX:document.documentElement.scrollWidth-innerWidth,
        minBtnH:Math.round(Math.min(...btns.map(b=>b.getBoundingClientRect().height),999)),
        nbtn:btns.length,text:document.body.innerText.includes('FABRICAR'),recipes:document.querySelectorAll('.forge-recipe').length,
        badText:/undefined|NaN|\[object/.test(document.body.innerText)};
    });
    await page.screenshot({path:path.join(outDir,`${cls}-${w}-${name}.png`),fullPage:true});
    return d;
  };
  const list=await snap('lista');
  const preview=await page.evaluate(()=>{const id='forja_arma_'+player.classKey;previewCraft(id);return !!ui.craftConfirmation;});
  const conf=await snap('confirmar');
  const result=await page.evaluate(()=>{const ok=confirmCraft();return {ok,inv:player.inventory.filter(i=>i.origin==='craft').length,mats:JSON.stringify(player.materials)};});
  const after=await snap('apos');
  const ring=await page.evaluate(()=>{previewCraft('anel_grande_mae_lua');const ok=confirmCraft();return {ok,rings:player.inventory.filter(i=>i.recipeId==='anel_grande_mae_lua').length};});
  await ctx.close();
  return {cls,w,list,conf,after,preview,result,ring,errors,failed:failed.filter(x=>!/\.(jpg|png)$/.test(x)),};
}
(async()=>{
  await new Promise(r=>server.listen(0,'127.0.0.1',r)); const port=server.address().port;
  const browser=await chromium.launch(); const out=[];
  for(const c of classes)for(const v of widths)out.push(await one(browser,port,c,v));
  await browser.close(); server.close();
  fs.writeFileSync(path.join(outDir,'resultados.json'),JSON.stringify(out,null,1));
  const bad=out.filter(r=>r.errors.length||r.failed.length||r.list.overflowX>0||r.conf.overflowX>0||!r.preview||!r.result.ok||r.list.badText||r.conf.badText||r.after.badText||r.list.recipes<2);
  console.log('cenários',out.length,'com problema',bad.length);
  for(const b of bad.slice(0,4))console.log(JSON.stringify(b).slice(0,500));
})();
