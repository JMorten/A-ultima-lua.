import os, subprocess, json, time
from pathlib import Path
qa=Path('QA/Missao_70')
env=os.environ.copy()
env['NODE_PATH']='D:/Projetos/01_JOGOS/A_Ultima_Lua/tests/browser/node_modules'
pattern='reload durante Gorthak|V2 comparação visual e trajetória em 1366px|Gorthak reações: movimento reduzido|Alfa da Matilha V2: enquadramento real em 320px|Dock Mago nível 1$|Gorthak percorre'
results=[]
for engine in ['chromium','webkit']:
 for workers in [1,2]:
  label=f'controle-{engine}-w{workers}'
  env['M70_RUN']=label
  start=time.time()
  with (qa/(label+'.log')).open('w',encoding='utf8') as log:
   rc=subprocess.run(['node',str(qa/'validar.cjs'),engine,f'--workers={workers}','-g',pattern],env=env,stdout=log,stderr=subprocess.STDOUT).returncode
  results.append(dict(label=label,exit=rc,seconds=time.time()-start))
  (qa/'controle-resultados.json').write_text(json.dumps(results,indent=2))
  print(results[-1],flush=True)
