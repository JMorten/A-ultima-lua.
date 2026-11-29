# M70 — Auditoria e estabilização

Base 90e62a94842c7bed5c73f4ac8305a51265b259d2. Branch feature/estabilizacao-m70. Worktree isolado criado, leitura e escrita verificadas.

O proprietário aprovou os oito critérios da M69 após playtest físico no iPhone. Fonte: abertura da M70. Autorizados correções técnicas, testes e push da candidata apenas após os gates. Publicação exclusivamente QA.

Estado inicial: em investigação. M69 teve Chromium 2 falhas e WebKit 4 falhas na rodada paralela, todas aprovadas na repetição isolada. Testes existentes preservados. Próximas etapas: diagnóstico controlado, coletores HTTP, auditoria funcional e métricas, duas rodadas finais por navegador.

## Checkpoint de execução

Controle dos seis cenários concluído nas quatro condições, 24/24 aprovados. Chromium w1 69,44 s; w2 55,46 s. WebKit w1 83,10 s; w2 66,75 s. Todos os navegadores executados separadamente.

Node 197/197, incluindo a regressão da origem HTTP. Em andamento: perfil de cinco minutos, seguido automaticamente pelas quatro rodadas completas com um worker. Script finais.py pertence à M70. Aguardar finais-resultados.json com cinco entradas e conferir logs. Não repetir as rodadas aprovadas.

O primeiro perfil foi iniciado enquanto o coletor era refinado: a coleta inicial de base usou interceptação de respostas. Para comparar transferência em condições homogêneas, executar performance-aligned.cjs depois das suítes; essa segunda coleta usa os dois conjuntos por HTTP local e não repete a sessão longa. Preservar ambos os JSONs e registrar a diferença metodológica.

## Correção de teste e reinício dos gates

Foi encontrada uma nova falha comprovada: o primeiro ataque do teste de reação do Lobisomem Feroz poderia sortear crítico, apesar da expectativa fixa de dano normal. Corrigido o controle de RNG apenas no contexto descartável e substituída a liberação artificial de ui.locked pela espera do botão disponível. Jogo permanece com hashes da base.

Rodada inicial interrompida e preservada em interrompida-chromium-1.log. Uma falha de encoding do script de edição foi corrigida sem alteração parcial do teste. O log regressao-rng.log corresponde a cinco repetições anteriores à correção; regressao-rng-corrigida.log contém a versão corrigida.

Aguardar quatro rodadas final-v2, duas consecutivas por navegador, antes de publicar. Os controles de concorrência prévios continuam válidos para as seis falhas da M69. performance-aligned.cjs será executado automaticamente por coletar-final.py após os quatro gates.

## Gate final 1/4

Chromium rodada final-v2-chromium-1 aprovada, 124/124, duração Playwright 9,1 minutos. O processo externo terminou com código 0. A segunda rodada está em execução. O encerramento da primeira rodada confirma também o coletor em porta alternativa e o cenário corrigido do Lobisomem Feroz. Conferir finais-resultados.json antes de retomar ou publicar.

## Recuperação após troca de ambiente

A atualização do ambiente interrompeu os processos antes de concluir a segunda rodada Chromium. Get-CimInstance confirmou ausência dos processos da missão. O log parcial termina no cenário 102 e foi mantido. A rodada final-v2-chromium-1 concluída com 124/124 continua válida, sem alteração de conteúdo funcional ou de testes desde então.

retomar.py lê os resultados já concluídos e executa somente os gates faltantes com sufixo -retomada, preservando logs parciais. Depois de finalizar, executar coletar-final.py para concluir as métricas comparáveis. O processo de coleta anterior também deixou de estar ativo. Publicação permanece condicionada aos quatro gates completos.

## Gates finais 2/4

Chromium final-v2-chromium-1 124/124 (9,1 min) e final-v2-chromium-2-retomada 124/124 (9,0 min), ambos exit 0. As duas execuções completas do conteúdo corrigido passaram. Entre elas houve uma execução interrompida pela atualização do ambiente, registrada como parcial, sem alteração de código. WebKit rodada 1 iniciada; aguardar suas duas execuções antes do commit/push.

Pasta de entrega M70 no Drive confirmada por criação do conector: https://drive.google.com/drive/folders/162Bh3Qaz5JzgUPrGqT9pggRxg05d4-9Q . Upload dos artefatos finais ainda pendente dos gates. Configuração QA conferida em cloudflare-config.json; preview automático habilitado, produção vinculada a main. As referências protegidas existentes no remoto estão em remotas-protegidas-antes.txt; main e qa-preview foram encontradas, release/trincheiras-rc1 não apareceu na consulta.

## Gates finais 3/4

WebKit final-v2-webkit-1-retomada concluído com 124/124, exit 0, aproximadamente 11 minutos. Chromium já tem as duas rodadas completas aprovadas. Segunda rodada WebKit em execução; manter a execução isolada até o último resultado. Os arquivos efetivos de browser estão em browsers-execucao.json; browsers.json registra a leitura do ambiente restrito e não os binários das suítes autorizadas. O coletor de métricas foi reiniciado no ambiente das suítes para manter o mesmo cache de browser.

## Gates finais 4/4

Chromium 124/124 em duas rodadas completas e WebKit 124/124 em duas rodadas completas, todos exit 0. Coleta alinhada concluída e métricas em metricas-resumo.json. O ensaio longo durou 307,5 s, com 60 amostras, heap JS pico 2,72 MiB. Aprovação física M69 registrada; M70 teve testes automáticos e auditoria de código.

Próxima ação autorizada: conferir sintaxe, diff e índice, registrar commit apenas da M70, push de feature/estabilizacao-m70, confirmar preview automático e smoke HTTPS. Relatório recomenda APTO para QA com as ressalvas documentadas. Nenhum arquivo src/styles/assets/index foi alterado.
