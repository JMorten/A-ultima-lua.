# Missão 69 — Interfaces do Design System V1

## Base e aprovação

Branch feature/interfaces-redesign-m69, derivada de aff32b21e4b8363714067eed48593d3a9f459ca2. O proprietário confirmou os sete critérios da M68 no Safari físico na abertura desta missão. O playtest físico desta candidata permanece pendente.

## Interfaces

| Bloco | Implementação | Verificação |
|---|---|---|
| A · Equipamentos e inventário | Painel do personagem com moldura, detalhe da seleção marcado em ouro, slots como botões nativos com nome e estado pressionado. | Compra de poção, equipar brinco, selecionar slot, remover e vender com verificação do saldo em 320 px. |
| B · Status e habilidades | Retrato e estatísticas separados por filete, valores tabulares e símbolos do combate reutilizados por ID. Desbloqueios e custos continuam escritos. | Quatro classes nos níveis 1/6/12, distribuição via + e confirmação. |
| C · Territórios e eventos | Vinhetas com as três arenas já cadastradas, requisito e ação mantidos. O território sem arena cadastrada mantém seu símbolo. As escolhas usam o painel do manual. | Navegação pelas abas, entrada no primeiro território e conclusão de evento. |
| D · Mercador e resultados | Alinhamento das compras no fim de cada ficha, estado indisponível marcado com borda tracejada. Resultado persistente com título claro, altura limitada e CONTINUAR. | Saldo de venda, quantidade comprada, vitória real seguida de confirmação e recarga. |
| E · Menu e seleção | Molduras das cartas, identificação da classe e ação principal usam a paleta V1, com retratos e fontes locais. | Seleção das quatro classes e reabertura de personagem. |

Referências: [manual](https://drive.google.com/file/d/1aa6prPHd4qDVKhLWnJVZqR1Zpi8ZPUuf/view), [inventário, status e resultado](https://drive.google.com/file/d/1m9WQr5-BEB314EVLZ3P_7QwAj5jpa_mu/view), [territórios e eventos](https://drive.google.com/file/d/1K6D9YbhSDdXxQUKh1Jn3fwXLC_20agxN/view), [mercador e seleção](https://drive.google.com/file/d/1MdWDZ7BpvXOODemMDoIBvNVVMCvajx7S/view).

## Evidências

O diff de src/game.js contém três substituições nos templates de mapa, equipamento e habilidades do Status. A apresentação ativa da M68 usa os seletores anteriores. Na comparação Chromium a 390 × 844, o retângulo do palco nas duas versões foi x=11, y=113, largura=368 e altura=244,75 px. As pinturas, sprites, fórmulas e arquivo de persistência são os da base.

A matriz complementar percorre Inventário, Status, Mercador e Mapa em quatro classes × três níveis × cinco larguras (320, 375, 390, 430, 1366). Mede a largura tanto do documento quanto da área interna. As ações usam armazenamento de navegador descartável. A compra de poção verifica a quantidade, a venda verifica o aumento do saldo e a recarga após vitória verifica o XP. O teste de zoom usa fator 2 no Chromium. As capturas vêm de navegação real, com fixtures de nível e dinheiro. O sorteio de eventos e de recompensas pode variar entre capturas.

Os botões das telas externas e dos resultados recebem altura mínima de 44 px e foco de teclado visível. O botão de seleção usa #F3E9D2 sobre #872D36. A auditoria cobre os fluxos exercitados, sem certificação integral de acessibilidade.

Os comparativos incluem imagens originais das duas versões e as montagens lado a lado de seleção, mapa, exploração, inventário, status, loja, evento, combate e vitória. O navegador carregou CSS e JavaScript da revisão M68 para o conjunto “antes”. A revisão visual inclui o Safari físico como próxima etapa.

## Reprodução

Usar Node e Playwright 1.62.1 com Chromium e WebKit instalados. Definir NODE_PATH para o diretório node_modules da instalação local do projeto. Na raiz da candidata, executar as suítes de navegador **uma por vez**:

```powershell
node --test (Get-ChildItem tests -Filter '*.test.cjs' | Sort-Object Name | ForEach-Object FullName)
node QA/Missao_69/validar.cjs chromium
node QA/Missao_69/validar.cjs webkit
node QA/Missao_69/interfaces.cjs chromium
node QA/Missao_69/interfaces.cjs webkit
node QA/Missao_69/interfaces.cjs chromium --eventos
```

O validador reutiliza a configuração Playwright do projeto e o spec de 24 casos adicionais do Pântano usado na M68. Ele cria builds locais em disco temporário. A matriz adicional monitora erros JavaScript e respostas HTTP de erro sem filtro por porta. Os logs primários e as repetições individuais ficam identificados separadamente.

[Pasta de evidências e recuperação no Drive](https://drive.google.com/drive/folders/1clE0YO7F_8NBfJEGcL_w_kW4tFbL7zte).

## Fechamento da validação — 2026-11-29

Node 196/196. Suíte completa Chromium 121/123 na primeira rodada, seguida de 2/2 nos casos que falharam. WebKit 119/123, seguido de 4/4. As repetições usaram um único worker e navegadores separados, mantendo código, expectativas e limites de tempo. A primeira execução lançou dois navegadores com dois workers cada e produziu timeouts e uma medição de trajetória fora da expectativa. O desaparecimento das falhas na repetição indica sensibilidade à concorrência e carga, sem provar causa definitiva. Os logs das duas rodadas foram preservados.

Matriz adicional completa em Chromium e WebKit: quatro classes × níveis 1/6/12 × larguras 320/375/390/430/1366. Nenhum overflow nos fluxos exercitados. Compra, equipamento, remoção, venda, distribuição e zoom 2× passaram. Evento, vitória e recarga passaram no complemento Chromium. O palco de combate mediu exatamente o mesmo retângulo na captura M68 e M69.

O validador usa portas 4205/4206. Os coletores históricos que restringem HTTP a 4179 têm alcance reduzido nesse modo. O spec complementar de Pântano e a matriz M69 coletam falhas sem restrição àquela porta. As suítes existentes estão preservadas. A aprovação física desta candidata depende do playtest no iPhone.
