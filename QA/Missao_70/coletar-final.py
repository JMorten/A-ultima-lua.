import json,time,subprocess,os,statistics
from pathlib import Path
q=Path('QA/Missao_70')
while True:
 try:
  results=json.loads((q/'finais-resultados.json').read_text())
  if len(results)==5:break
 except (FileNotFoundError,json.JSONDecodeError):pass
 time.sleep(10)
env=os.environ.copy();env['NODE_PATH']='D:/Projetos/01_JOGOS/A_Ultima_Lua/tests/browser/node_modules'
with (q/'performance-aligned.log').open('w',encoding='utf8') as out:
 rc=subprocess.run(['node',str(q/'performance-aligned.cjs')],env=env,stdout=out,stderr=subprocess.STDOUT).returncode
if rc:raise SystemExit(rc)
p=json.loads((q/'performance-aligned.json').read_text())
long=json.loads((q/'performance.json').read_text())
rows={}
for phase in ['base-M69','candidata-M70']:
 loads=[x for x in p['loads'] if x['phase']==phase]
 rows[phase]={
  'medianDCLms':statistics.median(x['navigation']['domContentLoadedEventEnd'] for x in loads),
  'medianFCPms':statistics.median(next((v['ms'] for v in x['paints'] if v['name']=='first-contentful-paint'),0) for x in loads),
  'medianRequests':statistics.median(len(x['resources']) for x in loads),
  'medianTransferredBytes':statistics.median(sum(r['transfer'] for r in x['resources']) for x in loads),
  'longTasks':sum(len(x['longTasks']) for x in loads)
 }
samples=long['session']
metrics=[{v['name']:v['value'] for v in x['metrics']} for x in samples]
rows['session']={'durationSeconds':samples[-1]['elapsed'],'samples':len(samples),'heapStart':metrics[0]['JSHeapUsedSize'],'heapEnd':metrics[-1]['JSHeapUsedSize'],'heapPeak':max(x['JSHeapUsedSize'] for x in metrics),'domStart':metrics[0]['Nodes'],'domEnd':metrics[-1]['Nodes'],'domPeak':max(x['Nodes'] for x in metrics),'rendererMainThreadBusyPct':100*(metrics[-1]['TaskDuration']-metrics[0]['TaskDuration'])/(samples[-1]['elapsed']-samples[0]['elapsed'])}
(q/'metricas-resumo.json').write_text(json.dumps(rows,indent=2))
print(json.dumps(rows,indent=2),flush=True)
