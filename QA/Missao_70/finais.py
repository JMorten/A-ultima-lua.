import os,json,time,subprocess
from pathlib import Path
qa=Path('QA/Missao_70')
env=os.environ.copy()
env['NODE_PATH']='D:/Projetos/01_JOGOS/A_Ultima_Lua/tests/browser/node_modules'
while True:
 try:
  controls=json.loads((qa/'controle-resultados.json').read_text())
  if len(controls)==4:break
 except (FileNotFoundError,json.JSONDecodeError):pass
 time.sleep(6)
results=[dict(label='performance',exit=0,source='performance.json')]
for engine in ['chromium','webkit']:
 for run in [1,2]:
  label=f'final-v2-{engine}-{run}'
  env['M70_RUN']=label
  started=time.time()
  with (qa/(label+'.log')).open('w',encoding='utf8') as log:
   rc=subprocess.run(['node',str(qa/'validar.cjs'),engine,'--workers=1'],env=env,stdout=log,stderr=subprocess.STDOUT).returncode
  results.append(dict(label=label,exit=rc,seconds=time.time()-started))
  (qa/'finais-resultados.json').write_text(json.dumps(results,indent=2))
  print(results[-1],flush=True)
