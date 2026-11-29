import os, json, time, subprocess
from pathlib import Path
q=Path('QA/Missao_70')
env=os.environ.copy(); env['NODE_PATH']='D:/Projetos/01_JOGOS/A_Ultima_Lua/tests/browser/node_modules'
results=json.loads((q/'finais-resultados.json').read_text())
for engine in ['chromium','webkit']:
 for run in [1,2]:
  prefix=f'final-v2-{engine}-{run}'
  if any(x['label'].startswith(prefix) and x['exit']==0 for x in results):continue
  label=prefix+'-retomada'
  attempt=2
  while (q/(label+'.log')).exists():
   label=prefix+'-retomada-'+str(attempt)
   attempt+=1
  env['M70_RUN']=label
  start=time.time()
  with (q/(label+'.log')).open('w',encoding='utf8') as log:
   rc=subprocess.run(['node',str(q/'validar.cjs'),engine,'--workers=1'],env=env,stdout=log,stderr=subprocess.STDOUT).returncode
  results.append(dict(label=label,exit=rc,seconds=time.time()-start))
  (q/'finais-resultados.json').write_text(json.dumps(results,indent=2))
  print(results[-1],flush=True)
