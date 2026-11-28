# Matriz dos 23 problemas da auditoria M65 — situação após a Missão 66 (nível A)

Fonte: lista de problemas do relatório M65 (P0–P3), na ordem do relatório. Legenda: **Corrigido** = resolvido no escopo do nível A e medido; **Parcial** = parte resolvida, resto adiado; **Adiado** = não feito nesta missão (motivo e nível indicados); **Rejeitado** = descartado por decisão técnica. Nenhum item foi rejeitado.

Totais: 8 corrigidos, 7 parciais, 8 adiados, 0 rejeitados (= 23).

| # | Pri | Problema (M65) | Situação | O que foi feito / medição (Chromium) | Pendência e motivo |
|---|---|---|---|---|---|
| 1 | P0 | Aba Status fora da tela em todos os telefones | **Corrigido** | Navegação inferior fixa, 5 colunas iguais; 5 abas e badge de Status visíveis em 320/375/390/430; alcançáveis após rolar | Safari/iPhone físico não testado |
| 2 | P0 | Contraste do botão Atacar 2,32:1 (travado 1,25:1) | **Corrigido** | Texto `#f3e9d2` sobre `#8f2436` = 7,03:1; travado `#cdbfa6` sobre `#3a1a22` = 8,59:1, sem opacidade | — |
| 3 | P0 | Inventário com overflow horizontal a 320 px | **Corrigido** | Ações Equipar/Vender abaixo do texto, 2 colunas de 44 px; sem overflow nem botão cortado em 5 larguras | A altura total do inventário (mochila depois de paperdoll e consumíveis) não mudou: ver #19 e nível B |
| 4 | P0 | Zoom bloqueado (`user-scalable=no`) | **Corrigido** | Viewport `width=device-width, initial-scale=1, viewport-fit=cover` | — |
| 5 | P1 | Navegação rola com o conteúdo / HUD cobre abas | **Corrigido** | Em ≤700 px a navegação é `position:fixed` no rodapé; abas alcançáveis após rolar 600 px (antes: não) | Desktop mantém abas no topo (decisão do nível A) |
| 6 | P1 | Fugir com o mesmo peso de Atacar | **Parcial** | Atacar:Fugir 2:1 quando só há esses dois botões (390 px: 182×182 → 243×121) | Hierarquia completa Atacar > habilidades > poções > Fugir e intenção do inimigo: nível B (combate em tela única) |
| 7 | P1 | Barra de evento truncada | **Corrigido** | Quebra em linhas em vez de cortar; texto completo visível | Chip expansível não implementado (a quebra de linha resolve o corte) |
| 8 | P1 | Rolagem excessiva nas telas de gestão | **Parcial** | Status 320 px: 3270 → 3002 px; 375: 2752 → 2725; 390: 2740 → 2667; 430: 2685 → 2636 | Título, Mercador e Inventário seguem longos; exige reorganização de telas (nível B) |
| 9 | P1 | Resultado de batalha sem recompensas itemizadas | **Adiado** | — | HTML do cartão é gerado em `src/game.js` (proibido); modal de recompensas é nível B |
| 10 | P1 | Sem objetivo/onboarding; CTA do território abaixo das poções | **Parcial** | CTA "Explorar Território" antes das poções (390 px: topo 726 → 562 px), por CSS `order` + `:has()` | Tutorial/guia contextual: nível B. Em Safari < 15.4 a ordem antiga permanece |
| 11 | P1 | Habilidades bloqueadas e consumíveis pouco legíveis | **Parcial** | Contraste corrigido (texto ≥ 6,4:1; borda tracejada indica indisponível); azul de habilidade 4,23 → 6,74:1 | Rótulos "Menor +50", compactar bloqueadas, "Requer:" inline: strings em `game.js` |
| 12 | P1 | Fontes dependentes do Google CDN | **Corrigido** | Cinzel e EB Garamond locais em WOFF (172.000 B), `font-display:swap`, `preload`; CDN removido; licenças OFL incluídas | WOFF2 não gerado (Brotli indisponível; instalação proibida) |
| 13 | P1 | Desktop: ações abaixo da dobra e desalinhadas | **Parcial** | Controles de combate alinhados ao eixo da arena (max-width 640 px, centralizado) | Ações abaixo da dobra a 768 px de altura: nível B |
| 14 | P2 | Emojis como iconografia (137) | **Adiado** | — | Exige sprite SVG e aprovação de arte; nível B |
| 15 | P2 | Tokens e escala tipográfica sem sistema | **Parcial** | Tokens novos para contraste/foco/navegação (`--on-blood`, `--blood-text`, `--mana-text`, `--locked-*`, `--focus-ring`, `--nav-h`) | Consolidar as 69 cores e a escala de 6 passos mexe em todo o CSS: fora do "sem redesign" do nível A |
| 16 | P2 | Render total por `innerHTML` e `onclick` inline | **Adiado** | — | Está em `game.js`/`persistence.js`; nível B |
| 17 | P2 | Sem foco visível e pouca semântica | **Parcial** | `:focus-visible` global, `role="navigation"` nas abas, `role="status" aria-live="polite"` no toast | `aria-live` no log de combate e `aria-current` na aba ativa dependem de `game.js` |
| 18 | P2 | Botões +/− de atributo estreitos; Status em 1 coluna a 320 | **Corrigido** | Botões 44×44 px; grade de atributos em 2 colunas | — |
| 19 | P2 | Seções vazias ocupando espaço (Itens de missão, Materiais) | **Adiado** | — | Ocultar exige mudar HTML gerado em `game.js` |
| 20 | P2 | Sem manifest e `apple-touch-icon` | **Adiado** | — | Exige ícones novos (arte aprovada) |
| 21 | P3 | Sem áudio e vibração | **Adiado** | — | Nível C |
| 22 | P3 | Sem transições entre telas / revelação de loot | **Adiado** | — | Nível C (depende de render por região) |
| 23 | P3 | Mapa como lista de cartões | **Adiado** | — | Nível C (arte nova) |

## Itens de nível A da matriz de impacto M65 (10 dos 20 itens da matriz são nível A)

Feitos (8): navegação inferior; texto claro nos botões primários e estado travado; overflow do inventário; `user-scalable`; barra de evento; território (CTA antes das poções); fontes self-hosted; foco visível (sem `aria-live` do log e sem manifest, que dependem de `game.js` e de arte). Parciais (2): hierarquia Atacar > habilidades > poções > Fugir (só Atacar × Fugir); tokens (só os de contraste, foco e navegação).

Observação: a Fase 1 do roadmap M65 também listava rótulos completos de consumíveis, inventário com mochila primeiro/seções vazias ocultas e manifest/ícone. Não foram feitos porque exigem `src/game.js` (proibido) ou arte nova a aprovar.
