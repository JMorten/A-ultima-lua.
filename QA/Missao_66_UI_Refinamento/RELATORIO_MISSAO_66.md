# Missão 66 — Refinamento de interface (nível A da auditoria M65)

## Resultado

Os quatro P0 da auditoria M65 foram corrigidos e as recomendações de baixo risco do nível A foram implementadas na branch `feature/ui-refinamento-m66`, base `e0a24d0358f4519f52f460775a8855ec11f376de`. A mudança é só de apresentação: `styles/game.css` (bloco M66 delimitado + `@font-face`), `index.html` (viewport, fontes locais, rótulos ARIA) e fontes OFL em `assets/fonts/`. `src/game.js`, mecânicas, balanceamento, saves, persistência e artes não foram alterados.

| P0 da M65 | Correção | Medição antes → depois |
|---|---|---|
| Aba Status fora da tela | Navegação inferior fixa em celular (≤700 px), cinco colunas iguais | 5 abas visíveis a 320 px: não → sim; badge de Status visível a 320/375: não → sim |
| Contraste do botão Atacar 2,32:1 | Texto `--on-blood #f3e9d2`; estado travado com cor própria em vez de opacidade 0,4 | 2,32 → 7,03:1; travado: texto escuro a 40% → `#cdbfa6` sobre `#3a1a22` (8,59:1) |
| Inventário espremido/cortado a 320 px | Em celular, ações "Equipar/Vender" passam para baixo do texto, em duas colunas de 44 px | Coluna de texto do item passa de ~50 px para a largura do cartão; nenhum botão cortado em 5 larguras |
| Zoom bloqueado | `user-scalable=no` removido do viewport | `width=device-width, initial-scale=1, viewport-fit=cover` |

## Demais itens do nível A implementados

- **Navegação alcançável após rolar.** Antes, em celular, `#tabs` e `#hud` eram ambos `sticky; top:0` e o HUD (z-index 30) cobria as abas ao rolar. Teste: após rolar 600 px, aba Status alcançável: não → sim em 320/375/390/430.
- **Barra de evento** quebra em duas linhas em vez de cortar ("Próxima Bênção em…").
- **Atacar com mais peso que Fugir**: quando só existem esses dois botões, a proporção vira 2:1 (390 px: 182×182 → 243×121 px). Com um terceiro botão (Aguardar, Lobo da Matilha) o layout original é mantido.
- **Território**: objetivo da região e "Explorar Território" aparecem antes das poções (topo do CTA a 390 px: 726 → 562 px). Feito com `order` CSS somente quando a tela de território está aberta; sem `:has()` (Safari < 15.4), a ordem antiga permanece.
- **Fontes locais**: Cinzel e EB Garamond (OFL 1.1) servidas de `assets/fonts/` em WOFF com subconjunto latino (172 KB no total) e `font-display: swap`; Google Fonts removido. Origem, licença e processamento em `assets/fonts/README.md`.
- **Legibilidade de textos**: vermelho de texto `--blood-text #d65a70` (3,86 → 4,9:1), azul de habilidade `--mana-text #86a3cf` (4,23 → 6,74:1), habilidades/consumíveis/botões desabilitados sem opacidade (texto 6,4:1, borda tracejada para indicar indisponível).
- **Status**: grade de atributos em duas colunas em qualquer celular (altura a 320 px: 3270 → 3002 px); botões +/− com 44×44 px.
- **Foco visível** global (`:focus-visible`), `role="navigation"` nas abas e `role="status" aria-live="polite"` no toast.
- **Desktop**: controles de combate alinhados ao eixo da arena (antes: arena centralizada, botões à esquerda).

## Medições (Chromium, viewport 844 px de altura; desktop 1366×768)

| Métrica | 320px | 375px | 390px | 430px | 1366px |
|---|---:|---:|---:|---:|---:|
| 5 abas visíveis | não → sim | sim → sim | sim → sim | sim → sim | sim → sim |
| Badge de Status visível | não → sim | não → sim | sim → sim | sim → sim | sim → sim |
| Abas alcançáveis após rolar | não → sim | não → sim | não → sim | não → sim | sim → sim |
| Contraste Atacar | 2,32 → 7,03 | 2,32 → 7,03 | 2,32 → 7,03 | 2,32 → 7,03 | 2,32 → 7,03 |
| Atacar × Fugir (largura px) | 147×147 → 196×98 | 175×175 → 233×116 | 182×182 → 243×121 | 202×202 → 269×135 | 86×81 → 101×90 |
| Topo do CTA Explorar (px) | 745 → 601 | 726 → 582 | 726 → 562 | 705 → 542 | 628 → 571 |
| Altura Status (px) | 3270 → 3002 | 2752 → 2725 | 2740 → 2667 | 2685 → 2636 | 2318 → 2319 |
| Overflow horizontal | não → não | não → não | não → não | não → não | não → não |

As alturas de Inventário e Mercador não são comparáveis com precisão: o inventário usa itens gerados aleatoriamente e a navegação inferior acrescenta ~70 px de margem final. Em ambos os lados as fontes reais foram carregadas (Cinzel/EB Garamond locais).

Classes × níveis: Mago, Arqueiro, Guerreiro e Cavaleiro nos níveis 1, 6 e 12 (Floresta, Pântano, Trincheiras) a 390 px — 12/12 sem overflow, sem botões cortados e sem botões de combate abaixo da dobra, antes e depois. Senhor do Pântano capturado a 390 e 1366 px. Nenhum erro de página.

## Testes

| Teste | Antes (e0a24d0) | Depois (M66) |
|---|---:|---:|
| `node --check src/game.js` | — | passou (arquivo inalterado) |
| Node completo `node --test tests/*.test.cjs` | 196/196 | 196/196 |
| Chromium completo (9 specs, inclui `swamp-lord-phases.spec.cjs` — Senhor do Pântano: fases, habilidades, vitória e persistência) | 87/87 | 87/87 |
| `git diff --check` | — | passou |
| Build QA (`_qa/build.cjs`) em cópia descartável, painel QA + fontes locais carregadas | — | passou |

Adaptação de ambiente: o runner do projeto exige Playwright 1.62.1; o ambiente tinha 1.63.0 instalado e a missão proíbe instalação. Foi usado `tools/run-browser.cjs` fora do repositório, que repete o fluxo do `tests/browser/run.cjs` (cópia descartável + build QA + mesmo `playwright.config.cjs`, projeto `chromium`, 1 worker) sem a checagem de versão. Nenhum teste ou configuração do repositório foi alterado. WebKit não estava disponível e não foi executado.

## Não feito (fora do nível A seguro ou exige `game.js`/decisão)

- Rótulos de poções no combate ("Menor +50", "Mana P +30") e texto "Requer: …" em vermelho inline — estão em `src/game.js`.
- Compactar habilidades bloqueadas em selo pequeno; ocultar seções vazias de Itens de missão/Materiais; itemizar moedas no cartão de vitória — exigem mudar o HTML gerado em `game.js`.
- Substituir emojis por ícones SVG; manifest/ícone de tela inicial — exigem novos assets e aprovação de arte.
- WOFF2 (Brotli indisponível no ambiente; não instalado).
- Ações abaixo da dobra no desktop de 768 px de altura — tratado no nível B (layout de combate em tela única).

## Riscos e validação pendente

- **Safari/iPhone físico não testado.** Chromium em viewport móvel não comprova Safari. Pontos a conferir no aparelho: navegação inferior sobre a barra do Safari e o indicador de início (usa `env(safe-area-inset-bottom)`), barra de evento em duas linhas no combate, `:has()` (Safari ≥ 15.4), carregamento das fontes WOFF.
- A navegação inferior muda a posição das abas no celular (decisão do nível A aprovado na M65). O desktop mantém as abas no topo.
- Com o zoom liberado, o gesto de pinça amplia a página em navegadores que respeitavam `user-scalable=no` (o Safari iOS já ignorava a diretiva).

Evidências completas (capturas antes/depois em 5 larguras, comparativos lado a lado, métricas JSON, logs): Google Drive `A_Ultima_Lua/QA/Missao_66_UI_Refinamento`.
