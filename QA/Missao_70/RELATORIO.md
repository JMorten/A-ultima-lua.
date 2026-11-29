# M70 — Auditoria técnica e estabilização

## Referência e escopo

Base 90e62a94842c7bed5c73f4ac8305a51265b259d2, branch feature/estabilizacao-m70. O proprietário aprovou os oito critérios da M69 no Safari de um iPhone físico na abertura desta missão. O worktree foi criado de forma isolada e testado com gravação do HANDOFF.

## Achados e tratamento

| Gravidade | Achado | Evidência e tratamento |
|---|---|---|
| P2 | Coletores HTTP históricos ignoravam portas alternativas | qa.spec.cjs, post-playtest.spec.cjs e swamp-lord-phases.spec.cjs fixavam a origem 127.0.0.1:4179. Corrigidos para seguir baseURL. Helper pure function, regressão Node em quatro portas e regressão navegador com recurso 404 controlado. |
| P2 | Execução M69 com dois navegadores simultâneos apresentou seis falhas | Cinco falhas envolviam o limite total do teste ou espera por UI; o screenshot do Batedor falhou ao capturar o elemento. Os seis casos passaram individualmente e nos controles M70 de um/dois workers, com cada navegador separado. Causa raiz da rodada histórica permanece inconclusiva. |
| P2 | Peso e decodificação das artes em aparelhos reais | Acervo com 114 arquivos e 97.084.531 bytes. Há PNGs próximos de 3 MB por ator/totem, além de canvases de leitura de alpha nos testes. O total do acervo não representa o download inicial. Medições de recursos carregados estão no perfil. Otimização artística fica sujeita a comparação visual futura. |
| P3 | Checkpoint compartilhado e trechos históricos de memória descrevem estados antigos | PROJECT-CHECKPOINT.md tem data 13/10/2026; os adendos das missões têm evidência posterior. Histórico preservado e aprovação M69 registrada no HANDOFF M70. |
| P3 | Seletores inline e dependências globais tornam refatorações sensíveis | A aplicação estática depende de onclick, funções globais e ordem de scripts. Contratos preservados. Nenhuma mudança arquitetural foi necessária para a correção comprovada. |

A auditoria não identificou P0/P1 comprovado até este checkpoint. A lista de achados deve ser lida com os resultados finais anexados ao encerramento.

## Revisão funcional

| Sistema | Revisão de implementação e cobertura |
|---|---|
| Ataques e habilidades | playerAttack/usarSkill validam ui.inBattle e ui.locked antes da ação. resolvePlayerHit bloqueia a ação e callbacks verificam identidade do monstro. Os specs exercitam ações reais, custos, estados, reação e cancelamento. |
| Chefes | Specs de Gorthak, Xamã, Alfa e Senhor do Pântano cobrem fases, totens, imunidade, retaliação, despertar, vitória e reload. QA Debug serve para preparar o encontro; testes Node de progressão cobrem gates reais. |
| Eventos e exploração | resolveForestEvent retira a referência ao evento antes de resolver recompensa, impedindo nova resolução do mesmo evento. As cenas interativas exigem confirmação. Testes incluem Romar/Lucas e recarga. |
| Equipamentos e comércio | equipItem/sellItem procuram a instância por uid; após consumo, a ação duplicada sobre o uid anterior não encontra o item. buyShopItem verifica o saldo a cada compra. Testes cobrem classe, duas mãos, requisitos, orçamento de atributos e persistência. |
| Vitória e derrota | pendingVictoryAction impede resolver novamente um monstro já resolvido. A confirmação grava o envelope antes de publicar o estado final. Os testes incluem reload antes/depois da confirmação e falhas de armazenamento. |
| Saves | normalizeCheckpoint aceita schemas 0–5, valida tipos, uid único, atributos, recursos e progressão. Migrações, backup de reconciliação e falha de quota têm testes. Nenhum perfil ou save do proprietário foi aberto. |

## Qualidade e segurança

O runtime usa scripts locais e não introduz pacotes npm no jogo. O pacote de QA fixa Playwright 1.62.1 e reutilizou a instalação existente. Fontes locais e licenças estão em assets/fonts. Não se demonstrou necessidade de biblioteca adicional.

Os nomes de itens são usados em HTML e atributos inline após leitura de save local. As rotas usuais geram esses nomes a partir das tabelas do jogo. A auditoria não identificou canal remoto de entrada desses valores. Uma futura importação de saves de terceiros deverá delimitar a confiança e sanitização. Alterar amplamente templates nesta missão acrescentaria risco sem uma exploração remota demonstrada.

O build QA copia somente src/styles/assets e injeta Debug na saída descartável. Os testes de build verificam que a fonte de produção não inclui o Debug. Resultados de testes e artefatos temporários ficam fora do commit funcional.

## Diagnóstico da M69

Chromium teve timeout ao reabrir Gorthak e falha de captura do Batedor. WebKit teve limites de tempo durante preparação do Alfa, preparação de Gorthak com movimento reduzido, abertura do histórico no dock e sequência de fases de Gorthak. Esses locais são diferentes; não se atribui uma única causa ao jogo apenas porque falharam na mesma execução.

M70 reproduziu os seis cenários em ordem controlada, sem alterar timeouts, seletores de asserção ou regras. Resultados e duração estão em controle-resultados.json. A execução com um worker é o modo de referência das rodadas finais. Uma aprovação posterior não apaga as falhas históricas.

## Instruções

Node 24.22.0 e Playwright 1.62.1 existentes. NODE_PATH deve apontar para o node_modules já instalado do projeto. Comandos na raiz do checkout M70:

- node --test (Get-ChildItem tests -Filter '*.test.cjs' | Sort-Object Name | ForEach-Object FullName)
- python QA/Missao_70/controle.py
- python QA/Missao_70/finais.py

controle.py executa os cenários intermitentes em cada navegador com um e dois workers, separadamente. finais.py espera os controles, coleta perfil e executa duas rodadas completas consecutivas em Chromium, depois duas em WebKit, com um worker. Logs e resultados JSON são cumulativos da execução. Não executar esses scripts simultaneamente com outro agente ou outro ensaio de navegador.

## Limites das medições

O notebook é um Acer Nitro AN515-58 com Intel i5-12450H, 12 threads e aproximadamente 24 GiB de RAM. O perfil usa Chromium desktop em viewport 390x844 e HTTP local. Não simula CPU/GPU ou rede do iPhone. Heap JavaScript exclui texturas, memória GPU e parte do processo. Tarefas longas usam PerformanceObserver e métricas de CPU do processo de renderização usam o protocolo Chromium. WebKit automatizado também não substitui o Safari físico.

Arquivos executados pelo jogo permanecem idênticos à base segundo integridade.json. Como a correção altera somente QA, não se atribui ganho de performance do jogo a essa mudança.

### Revisão adicional

battleLog é limitado a 40 entradas em logPush. O orçamento de atributos e a compatibilidade de schemas têm regressões Node existentes. O pacote browser fixa a dependência direta Playwright; a reprodutibilidade também depende dos browsers instalados e do ambiente Node, registrados em ambiente.json. Esta missão reutilizou as dependências locais, sem introduzir biblioteca no runtime.

## P2 adicional — RNG não controlado em teste de reação

Na primeira rodada completa M70, forest-v2.spec.cjs esperou reaction=damage mas recebeu reaction=critical. O jogo usa CRIT_BASE_CHANCE=0,15 e o primeiro golpe do teste usava o sorteio original. A expectativa falhava quando o crítico legítimo era sorteado. Evidência em interrompida-chromium-1.log e no error-context.md preservado em final-chromium-1/test-results.

Correção restrita ao teste: sorteio 0,99 antes do golpe normal, seguido de 0,001 para o crítico. As expectativas dos dois tipos de reação permanecem iguais. O teste passou a esperar o botão Atacar ficar disponível entre os golpes, em lugar de esperar 900 ms e atribuir ui.locked=false manualmente. Cinco repetições adicionais da versão anterior passaram, o que confirma que a ocorrência não era constante. Cinco repetições da versão corrigida foram solicitadas antes da validação final v2.

A primeira tentativa de aplicar a alteração por script falhou ao ler UTF-8 com o encoding padrão do Windows. O comando de regressão daquela tentativa executou o teste anterior, e seu log foi preservado com esse alcance. A aplicação seguinte usou UTF-8 explícito. A primeira rodada completa foi interrompida para preservar a evidência e evitar validar uma mistura de versões. As quatro rodadas finais usam o prefixo final-v2.

## Métricas da sessão prolongada

O ensaio Chromium realizou 240 trocas de aba em 307,5 segundos, com 60 amostras. Heap JavaScript do renderizador: início 2,20 MiB, final 2,25 MiB e pico 2,72 MiB. Nodes registrados pelo CDP: início 1.917, final 2.699 e pico 5.247. Essa contagem inclui objetos ainda sujeitos à coleta de lixo e não demonstra vazamento por si só. A thread principal esteve ocupada em aproximadamente 1,67% do intervalo observado; o número não equivale ao consumo total de CPU do sistema.

As medições de transferência da primeira coleta de base usaram interceptação. A coleta performance-aligned usa servidor HTTP local para ambos os conjuntos e terá seus próprios números no resumo final. Nenhum ganho de runtime será atribuído às mudanças dos testes.

A comparação de arquivos index.html, src/game.js, src/persistence.js, src/combat-animator.js, src/gorthak-visual.js e styles/game.css contra a base consta em integridade.json. Todos coincidem.

## Oportunidades de otimização

png-memoria.json calcula largura × altura × 4 como estimativa de bitmap RGBA, sem afirmar alocação real de GPU. Fotografias/cenas de Romar em 1672 × 941 exigiriam aproximadamente 6,0 MiB por bitmap RGBA, independentemente dos 2,5–2,8 MB comprimidos. Um eventual trabalho de otimização deverá comparar versões derivadas com as artes aprovadas e medir navegação no iPhone. Essa decisão fica registrada como oportunidade, porque a coleta atual de heap não mede esses bitmaps.

As mudanças desta candidata se restringem à suíte e à documentação. As comparações visuais anteriores continuam correspondendo ao mesmo conteúdo de jogo. A aprovação física informada pelo proprietário corresponde à M69, e os números M70 são de testes automáticos e revisão de código.

### Rótulos históricos

O título HTML ainda contém VS 1.17.1, enquanto regras e documentação usam VS 1.18. Classificação P3 de documentação/versionamento: branch e commit identificam com precisão a candidata. O rótulo foi preservado nesta estabilização para evitar uma alteração de versão fora do objetivo aprovado.

## Encerramento dos gates e métricas comparáveis

| Execução final | Resultado | Duração externa |
|---|---:|---:|
| Chromium 1 | 124/124 | 549,87 s |
| Chromium 2 retomada | 124/124 | 544,07 s |
| WebKit 1 | 124/124 | 662,99 s |
| WebKit 2 | 124/124 | 634,82 s |

Todos os processos terminaram com código 0. A primeira execução anterior à correção de RNG e a execução interrompida pelo ambiente permanecem documentadas e preservadas. As rodadas completas corrigidas não tiveram falhas nem testes removidos.

| Mediana de três cargas frias locais | Base M69 | Candidata M70 |
|---|---:|---:|
| DOMContentLoaded | 67,3 ms | 53,7 ms |
| Primeira pintura de conteúdo | 160 ms | 136 ms |
| Requisições de recursos observadas | 23 | 23 |
| Transferência observada de recursos | 5.889.909 bytes | 5.894.722 bytes |
| Tarefas longas nas três cargas | 1 | 1 |

A segunda coleta alinhou os dois conjuntos por HTTP local e aguardou networkidle antes de ler os recursos. Os arquivos executados pelo jogo são iguais nas duas versões; as diferenças de tempo e transferência entre essas poucas amostras não demonstram otimização. Os JSONs preservam todos os valores. O heap da sessão longa é apenas JavaScript do renderizador, e as medições não representam um iPhone nem a memória total do navegador.

## Recomendação técnica

APTO para preview QA da estabilização. Foram corrigidos dois problemas P2 comprovados na infraestrutura de teste, com regressões e quatro gates completos aprovados. Nenhum P0/P1 foi identificado no escopo examinado. A causa definitiva dos seis erros históricos simultâneos da M69 continua inconclusiva; os controles separados com um/dois workers e as rodadas finais não os reproduziram.

Ressalvas remanescentes: desempenho em CPU/GPU e rede do iPhone não foi perfilado; os números são locais em desktop. O acervo contém imagens grandes, cuja eventual otimização requer comparação visual própria. Rótulos e documentação histórica têm divergências registradas. A auditoria não autoriza promoção à produção.
