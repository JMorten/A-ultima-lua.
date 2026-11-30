// M72 — validação visual real da Cripta Sangrenta: 4 classes × 6 inimigos × 4 larguras (Chromium).
const { chromium } = require('playwright');
const fs = require('node:fs'), path = require('node:path'), http = require('node:http'), os = require('node:os');
const repo = process.argv[2], outDir = process.argv[3];
const { build } = require(path.join(repo, '_qa', 'build.cjs'));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'aul72-'));
for (const n of ['index.html','src','styles','assets','_qa']) fs.cpSync(path.join(repo,n), path.join(tmp,n), {recursive:true});
const dist = build(tmp);
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.woff':'font/woff'};
const server = http.createServer((q,r)=>{const u=decodeURIComponent(new URL(q.url,'http://x').pathname);const f=path.join(dist,u==='/'?'index.html':u);fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();}else{r.writeHead(200,{'content-type':mime[path.extname(f)]||'application/octet-stream'});r.end(d);}});});
const classes=['mago','arqueiro','guerreiro','cavaleiro'];
const enemies=['servo_vampirico','noiva_palida','cavaleiro_noite','arauto_draven','vampiro_anciao','lorde_draven'];
const widths=(process.env.ONLY?[[1366,768]]:[[320,568],[375,667],[390,844],[1366,768]]);
fs.mkdirSync(outDir,{recursive:true});
async function one(browser, port, cls, [w,h], id){
  const ctx = await browser.newContext({viewport:{width:w,height:h}});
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
  if(!await page.locator('#qa-panel details').evaluate(e=>e.open)) await page.locator('#qa-panel summary').click();
  await page.waitForFunction(()=>/nível 1/.test(document.querySelector('#qa-state')?.textContent||''));
  await page.locator('#qa-vitalidade').fill('10000'); await page.locator('#qa-apply').click();
  await page.waitForFunction(()=>/VIT 10000/.test(document.querySelector('#qa-apply-message')?.textContent||''));
  await page.locator('#qa-restore').click();
  await page.locator('#qa-map').selectOption('3');
  const name = await page.evaluate(i=>{const m=MAPS[3];return [...m.monsters,m.miniBoss,m.boss].find(e=>e.id===i)?.name;},id);
  const opt = page.locator('#qa-enemy option').filter({hasText:name});
  await page.locator('#qa-enemy').selectOption(await opt.first().getAttribute('value'));
  await page.locator('#qa-battle').click();
  await page.locator('#qa-panel details').evaluate(e=>{e.open=false;});
  await page.locator('.arena-stage').waitFor();
  await page.waitForFunction(()=>[...document.querySelectorAll('.arena-actor img')].every(i=>i.complete&&i.naturalWidth>0));
  await page.waitForFunction(()=>!document.querySelector('.battle-arena').getAnimations({subtree:true}).some(a=>a.playState==='running'&&a.effect.getTiming().iterations!==Infinity));
  const d = await page.evaluate(()=>{
    const R=e=>{const r=e.getBoundingClientRect();return {l:Math.round(r.left),t:Math.round(r.top),r:Math.round(r.right),b:Math.round(r.bottom),w:Math.round(r.width),h:Math.round(r.height)};};
    const img=document.querySelector('#portrait-enemy img');
    const st=R(document.querySelector('.arena-stage')), en=R(document.querySelector('.actor-enemy')), pl=R(document.querySelector('.actor-player'));
    const ir=R(img);
    return {id:ui.monster.id,isMini:!!ui.monster.isMiniBoss,isBoss:!!ui.monster.isBoss,hp:ui.monster.hpMax,atk:ui.monster.atk,src:img.getAttribute('src'),nat:[img.naturalWidth,img.naturalHeight],
      bg:getComputedStyle(document.querySelector('.battlefield-background')).backgroundImage.slice(0,90),fit:getComputedStyle(img).objectFit,tf:getComputedStyle(img).transform,
      stage:st,enemy:en,player:pl,img:ir,insideStage:en.l>=st.l-1&&en.r<=st.r+1&&en.t>=st.t-1&&en.b<=st.b+1,
      gapPlayerEnemy:en.l-pl.r,overflowX:document.documentElement.scrollWidth-innerWidth,
      btns:[...document.querySelectorAll('.combat-controls button')].filter(b=>b.getBoundingClientRect().height>0).map(b=>b.textContent.trim().slice(0,18))};
  });
  await page.evaluate(()=>window.scrollTo(0,0));
  const base=`${cls}-${id}-${w}`;
  await page.screenshot({path:path.join(outDir,base+'.png')});
  await ctx.close();
  return {cls,w,id,d,errors,failed:failed.filter(x=>!/\.(jpg|png)$/.test(x)||/crypt|cripta/.test(x)),failedAll:failed.length};
}
(async()=>{
  await new Promise(r=>server.listen(0,'127.0.0.1',r)); const port=server.address().port;
  const browser = await chromium.launch();
  const jobs=[]; for(const c of classes) for(const wh of widths) for(const e of enemies) jobs.push([c,wh,e]);
  const results=[]; let idx=0;
  async function worker(){ while(idx<jobs.length){ const j=jobs[idx++]; try{ results.push(await one(browser,port,...j)); }catch(e){ results.push({cls:j[0],w:j[1][0],id:j[2],fatal:String(e).slice(0,300)}); } } }
  await Promise.all([1,2,3,4].map(worker));
  fs.writeFileSync(path.join(outDir,'resultados.json'),JSON.stringify(results,null,1));
  const bad=results.filter(r=>r.fatal||r.errors.length||r.failed.length||!r.d.insideStage||r.d.overflowX>0);
  console.log('cenários',results.length,'com problema',bad.length);
  for(const b of bad.slice(0,20)) console.log(JSON.stringify(b).slice(0,400));
  await browser.close(); server.close(); fs.rmSync(tmp,{recursive:true,force:true});
})();
