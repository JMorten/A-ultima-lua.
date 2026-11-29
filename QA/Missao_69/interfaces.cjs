// Executar a partir do worktree com Playwright 1.62.1 disponível em NODE_PATH.
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const assert = require('node:assert/strict');
const pw = require('playwright');
const root = path.resolve(__dirname, '../..');
const evidence = path.join(__dirname, 'comparativos');
const base = 'aff32b21e4b8363714067eed48593d3a9f459ca2';
const mime = {'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.woff':'font/woff','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.jpeg':'image/jpeg'};
const sizes = [[320,568],[375,667],[390,844],[430,932],[1366,768]];
const engine = process.argv[2] || 'chromium';
fs.mkdirSync(evidence,{recursive:true});
const server = http.createServer((req,res)=>{
  const name = new URL(req.url,'http://localhost').pathname.slice(1) || 'index.html';
  if(name==='favicon.ico'){res.writeHead(204).end(); return;}
  if(!/^(index\.html|(?:src|styles|assets)\/[\w./-]+)$/.test(name) || name.includes('..')){res.writeHead(404).end();return;}
  fs.readFile(path.join(root,name),(err,data)=>{
    res.writeHead(err?404:200,{'Content-Type':mime[path.extname(name)] || 'application/octet-stream'}).end(err?'':data);
  });
});
async function main(){
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const browser=await pw[engine].launch();
  try {
    for(const version of (engine==='chromium'?['antes','depois']:['depois'])){
      const classes=version==='antes'||process.argv.includes('--eventos')?['Mago']:['Mago','Arqueiro','Cavaleiro','Guerreiro'];
      for(const cls of classes) for(const level of (version==='antes'||process.argv.includes('--eventos')?[6]:[1,6,12])){
        const page=await browser.newPage({viewport:{width:390,height:844}});
        const errors=[];
        page.on('pageerror',e=>errors.push(String(e)));
        page.on('response',r=>{if(r.status()>=400) errors.push(r.status()+' '+r.url())});
        if(version==='antes') for(const file of ['styles/game.css','src/game.js']){
          const body=execFileSync('git',['show',base+':'+file],{cwd:root,maxBuffer:16000000});
          await page.route('**/'+file,route=>route.fulfill({body,contentType:mime[path.extname(file)]}));
        }
        const capture=async name=>{
          if(engine==='chromium' && cls==='Mago' && level===6){
            await page.evaluate(()=>document.fonts.ready);
            await page.screenshot({path:path.join(evidence,version+'-'+name+'.png'),animations:'disabled'});
          }
        };
        if(process.argv.includes('--eventos')){
          await page.goto('http://127.0.0.1:'+server.address().port);
          await page.getByRole('button',{name:'Escolher Mago',exact:true}).click();
          await page.locator('.enter-map-btn').first().click();
          await page.evaluate(()=>showForestEvent());
          await capture('evento');
          await page.locator('[data-choice="no"]').click();
          await page.locator('#forest-event-result button').click();
          await page.evaluate(()=>{
            player.totalXp=totalXpForLevel(12);recomputeLevelFromXp();recomputeStats();
            player.hp=player.hpMax;startBattle(0,MAPS[0].monsters[0],false);
          });
          const box=await page.locator('.arena-stage').boundingBox();
          console.log(version,'arena 390px',JSON.stringify(box));
          await capture('combate');
          for(let turn=0; turn<15; turn++){
            if(await page.locator('.notif-continue').count()) break;
            await page.getByRole('button',{name:'Atacar',exact:true}).click();
            await page.waitForFunction(()=>!ui.inBattle||!ui.locked);
          }
          assert.ok(await page.evaluate(()=>Boolean(ui.pendingVictory)));
          await capture('vitoria');
          const xp=await page.evaluate(()=>player.totalXp);
          await page.locator('.notif-continue').click();
          await page.reload();
          await page.getByRole('button',{name:'CONTINUAR',exact:true}).click();
          assert.equal(await page.evaluate(()=>player.totalXp),xp);
          assert.deepEqual(errors,[]);
          await page.close();
          console.log('OK',engine,version,'evento, vitória, confirmação e recarga');
          continue;
        }
        await page.goto('http://127.0.0.1:'+server.address().port);
        await capture('selecao');
        await page.getByRole('button',{name:'Escolher '+cls,exact:true}).click();
        await page.evaluate(level=>{player.totalXp=totalXpForLevel(level);recomputeLevelFromXp();recomputeStats();player.coins=1000;render()},level);
        for(const [width,height] of (version==='antes'?[[390,844]]:sizes)){
          await page.setViewportSize({width,height});
          for(const tab of ['mapa','inventario','loja','status']){
            await page.locator('.tab-btn[data-tab="'+tab+'"]').click();
            assert.equal(await page.locator('.tab-btn.active').getAttribute('data-tab'),tab);
            assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1 && document.querySelector('#content').scrollWidth<=document.querySelector('#content').clientWidth+1),[cls,level,width,tab].join(' '));
            if(width===390) await capture(tab);
          }
        }
        if(cls==='Mago' && level===6){
          await page.setViewportSize({width:320,height:568});
          await page.locator('.alloc-row button').filter({hasText:'+'}).first().click();
          await page.getByRole('button',{name:/Confirmar distribuição/}).click();
          await page.locator('.tab-btn[data-tab="loja"]').click();
          const potion=await page.evaluate(()=>player.consumables.hp);
          await page.locator('.buy-btn').first().click();
          assert.equal(await page.evaluate(()=>player.consumables.hp),potion+1);
          await page.evaluate(()=>buyBaseGear(0)); // inventário de teste usando fábrica do jogo
          await page.locator('.tab-btn[data-tab="inventario"]').click();
          const row=page.locator('.inv-item-row').filter({hasText:'Brinco de Osso Polido'});
          await row.getByRole('button',{name:'Equipar'}).click();
          await page.locator('.pd-slot[onclick*="earring"]').click();
          await page.getByRole('button',{name:'Remover',exact:true}).click();
          const coins=await page.evaluate(()=>player.coins);
          await row.getByRole('button',{name:'Vender'}).click();
          assert.ok(await page.evaluate(()=>player.coins)>coins);
          await page.locator('.tab-btn[data-tab="mapa"]').click();
          await page.locator('.enter-map-btn').first().click();
          await capture('exploracao');
          if(engine==='chromium'){
            const cdp=await page.context().newCDPSession(page);
            await cdp.send('Emulation.setPageScaleFactor',{pageScaleFactor:2});
            assert.ok(await page.evaluate(()=>visualViewport.scale)>=1.9);
          }
        }
        assert.deepEqual(errors,[]);
        await page.close();
        console.log('OK',engine,version,cls,level);
      }
    }
  }finally{await browser.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
