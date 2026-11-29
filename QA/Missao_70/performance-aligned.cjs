const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { chromium } = require('playwright');
const root = path.resolve(__dirname, '../..');
const baselineFiles = new Map(['index.html','src/game.js','src/persistence.js','styles/game.css'].map(name=>[name,execFileSync('git',['show','90e62a94842c7bed5c73f4ac8305a51265b259d2:'+name],{maxBuffer:16000000})]));
const mime = {'.js':'text/javascript','.css':'text/css','.html':'text/html','.png':'image/png','.svg':'image/svg+xml','.woff':'font/woff','.webp':'image/webp','.jpeg':'image/jpeg','.jpg':'image/jpeg'};
const server = http.createServer((req,res)=>{
  let name = new URL(req.url,'http://localhost').pathname.slice(1);
  const baseline=name.startsWith('base/');
  if(baseline)name=name.slice(5);
  name=name || 'index.html';
  if(name==='favicon.ico'){res.writeHead(204).end();return;}
  if(name.includes('..') || !/^(index\.html|(?:src|styles|assets)\/[\w./-]+)$/.test(name)){res.writeHead(404).end();return;}
  if(baseline && baselineFiles.has(name)){res.writeHead(200,{'Content-Type':mime[path.extname(name)]}).end(baselineFiles.get(name));return;}
  fs.readFile(path.join(root,name),(err,data)=>res.writeHead(err?404:200,{'Content-Type':mime[path.extname(name)] || 'application/octet-stream'}).end(err?'':data));
});
async function measure(){
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const browser=await chromium.launch();
 const output={method:'Chromium desktop com viewport 390x844; sem CPU/network throttling; recursos em HTTP local; cache frio por contexto; sem Safari físico',loads:[],session:[]};
 try{
  for(let run=0;run<6;run++){
   const context=await browser.newContext({viewport:{width:390,height:844}});
   const page=await context.newPage();
   const phase=run<3?'base-M69':'candidata-M70';
   await page.addInitScript(()=>{
    window.__m70LongTasks=[];
    new PerformanceObserver(list=>window.__m70LongTasks.push(...list.getEntries().map(x=>({start:x.startTime,duration:x.duration})))).observe({type:'longtask',buffered:true});
   });
   const cdp=await context.newCDPSession(page);
   await cdp.send('Performance.enable');
   await page.goto('http://127.0.0.1:'+server.address().port+(phase==='base-M69'?'/base/':'/'));
   await page.evaluate(()=>document.fonts.ready);
   await page.getByRole('button',{name:'Escolher Mago',exact:true}).click();
   for(const tab of ['mapa','inventario','loja','status'])await page.locator('[data-tab="'+tab+'"]').click();
   await page.waitForLoadState('networkidle');
   const loadMetrics=await page.evaluate(()=>({
    navigation:performance.getEntriesByType('navigation')[0].toJSON(),
    resources:performance.getEntriesByType('resource').map(r=>({name:new URL(r.name).pathname,transfer:r.transferSize,encoded:r.encodedBodySize,duration:r.duration})),
    paints:performance.getEntriesByType('paint').map(p=>({name:p.name,ms:p.startTime})),
    longTasks:window.__m70LongTasks,heap:performance.memory?.usedJSHeapSize
   }));
   output.loads.push({phase,...loadMetrics});
   if(false){
    const start=Date.now();
    for(let sample=0;sample<60;sample++){
     for(const tab of ['mapa','inventario','loja','status'])await page.locator('[data-tab="'+tab+'"]').click();
     const metrics=await cdp.send('Performance.getMetrics');
     output.session.push({elapsed:(Date.now()-start)/1000,metrics:metrics.metrics});
     fs.writeFileSync(path.join(__dirname,'performance-aligned.json'),JSON.stringify(output,null,2));
     await new Promise(resolve=>setTimeout(resolve,5000));
    }
   }
   await context.close();
  }
 }finally{await browser.close();}
 fs.writeFileSync(path.join(__dirname,'performance-aligned.json'),JSON.stringify(output,null,2));
}
measure().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
