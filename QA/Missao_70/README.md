# Executar e recuperar a M70

Base requerida 90e62a94842c7bed5c73f4ac8305a51265b259d2. A aprovação física da M69 e os resultados desta missão estão no HANDOFF e no relatório.

## Dependências verificadas

Node 24.22.0, Python 3.12 e Playwright 1.62.1 com Chromium 1234 e WebKit 2336 existentes. As fontes mantêm suas licenças em assets/fonts. As mudanças M70 não acrescentam dependências.

No Windows utilizado, definir NODE_PATH para D:/Projetos/01_JOGOS/A_Ultima_Lua/tests/browser/node_modules antes dos ensaios de navegador. Em outra máquina, apontar para a instalação equivalente da versão fixada. Não há instalação automática.

## Testes

controle.py roda os seis cenários históricos com um e dois workers por navegador. finais.py espera os controles, mede a sessão prolongada e executa as quatro rodadas completas. Os navegadores são executados separadamente. retomar.py é destinado a uma execução interrompida com finais-resultados.json existente; ele preserva logs e ignora os gates já aprovados. coletar-final.py espera os quatro gates e calcula o resumo das métricas.

A suíte oficial continua em tests/browser/run.cjs. validar.cjs apenas acrescenta a cobertura complementar de 24 cenários do Pântano preservada da M69 e usa portas isoladas. Definir M70_RUN com um nome novo ao executar validar.cjs manualmente para preservar capturas anteriores.

## Recuperação

O pacote contém um Git bundle incremental da candidata, o relatório e o HANDOFF finais. O arquivo de hashes externo identifica o ZIP recebido. Verificar o SHA-256 antes de extrair.

O bundle requer um repositório que já possua o commit-base indicado acima. Conferir com git cat-file -e e git bundle verify antes de importar. Em uma cópia isolada desse repositório, importar HEAD do bundle para uma branch nova de recuperação com git fetch do arquivo local, sem force e sem reutilizar uma branch existente. Criar um worktree dessa branch de recuperação. Esses passos preservam as branches de trabalho existentes.

Os logs e as capturas são entregues separadamente no Drive. Eles incluem as falhas históricas e a execução interrompida. O pacote não contém saves do proprietário.

[Pasta de evidências](https://drive.google.com/drive/folders/162Bh3Qaz5JzgUPrGqT9pggRxg05d4-9Q).
