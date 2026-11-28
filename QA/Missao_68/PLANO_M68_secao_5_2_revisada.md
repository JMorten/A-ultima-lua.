# PLANO_M68 — Redesign da interface de combate

Preparação técnica (Missão 67.1), somente leitura. Base lida: branch `feature/ui-refinamento-m66`, commit `85c63a1` (pai `e0a24d0`). Nenhum código foi alterado, nada foi instalado, commitado ou publicado.

Atualização progressiva: seção 0 e 1 prontas → seção 2 → seção 3 → seção 4 → seção 5. Estado ao fim de cada seção está marcado em "Progresso".

## Progresso

- [x] 0. Bloqueios e decisões necessárias
- [x] 1. Componentes reutilizáveis
- [x] 2. Assets e ícones
- [x] 3. Padrões CSS e layout responsivo
- [x] 4. Plano de implementação da M68
- [x] 5. Checagem final e referências visuais

## 0. Bloqueios e decisões necessárias

1. **Manual de Identidade Visual V1.0 recebido e incorporado** (PDF de 8 páginas + `MANUAL_V1.md` + 6 pranchas, salvos em `A_Ultima_Lua/Design_System/V1/manual/`). Os pontos antes marcados `[MANUAL]` foram atualizados e agora aparecem como `[MANUAL ✔]`. O manual declara que as pranchas são **referências conceituais, não assets finais nem autorização para novas mecânicas**. A M68 continua **condicionada à validação final da M66**.
2. **Autorização para editar `src/game.js` na M68.** A M66 proibiu tocar em `game.js`. O redesign do combate precisa mudar o **template HTML** de `renderBatalhaTab()` (linhas ~2979–3087) — apenas marcação, sem lógica, fórmulas, IA, RNG, cooldowns ou recompensas. Há duas opções (seção 4): **A** só CSS (sem `game.js`), resultado limitado; **B** template + CSS (recomendada). A decisão é do proprietário.
3. **Pré-requisito de Git.** A M66 ainda está sem commit no worktree. A M68 deve partir do commit M66 aprovado (Codex commita e valida primeiro). Nova branch sugerida: `feature/combate-redesign-m68`.
4. **Regras do projeto que valem na M68** (AGENTS.md): sem decisões de game design; sem Vigor/Stamina; resultados de combate exigem CONTINUAR; mobile/iPhone Safari primeiro; inimigos voltados para a esquerda e jogador à esquerda no palco (`data-actor`, `scaleX(-1)` só onde a arte exige); artes aprovadas preservadas.

## 1. Componentes existentes reutilizáveis

Tudo abaixo foi lido no código da M66. "Reuso" diz o que se mantém intacto no redesign.

| Componente | Onde (código) | Seletores/ids | Reuso na M68 |
|---|---|---|---|
| Palco da arena (fundo + atores) | `renderBatalhaTab` 3033–3047; CSS 689–820 | `.battle-arena.arena-battlefield`, `.arena-stage`, `.battlefield-background`, `.arena-actor[data-actor]`, `.combatant-artwork`, `.combatant-effects`, `.arena-global-effects` | **Manter 100%.** Todo o posicionamento por ator (`--actor-x`, `--actor-ground`, orientação por `data-actor`) é arte aprovada. Só muda a altura do palco |
| Barras HP/MP | 3048–3067; `updateArenaBarsOnly()` 1667 | `#arena-hp-player`, `#arena-hp-enemy`, `#arena-mp-player`, `*-text`, `.mini-bar`, `.mini-bar-fill`, `.hp-num` | **Manter ids** (a função atualiza por id; 7+ asserts de testes leem `#arena-hp-*-text`). Reestilizar e reposicionar |
| Chip de estado do inimigo | `enemyBehaviorChip()` 1990–2022; `.arena-enemy-chip(.warning/.danger)` | `.arena-enemy-state`, `.arena-enemy-chip` | **Manter** (17 asserts). É a "intenção do inimigo" que a M65 pediu; só ganha lugar fixo e tamanho legível |
| Chips de buff do jogador | 3010–3018 | `.arena-buffs`, `.arena-buff-chip` | Manter; ícone SVG no lugar de emoji (fase de ícones) |
| Botões de ação | 3070–3075 | `.battle-actions`, `.action-btn`, `.action-btn.secondary`, `disabled`, `data-force-disabled` | **Manter classes e `onclick`** (`playerAttack`, `fleeBattle`, `waitForSwampLord`, `attackPackWolf`). Reutiliza o 2:1 e os estados da M66 |
| Habilidades | 2991–3008, 3077 | `.skills-row`, `.skill-btn`, `.skill-detail`, `.skill-state` | Manter estrutura e `onclick="usarSkill(id)"`; compactar visual (ícone + nome + custo MP), detalhe vai para estado/tooltip |
| Poções de batalha | 3078–3084 | `.consumable-row`, `.consumable-btn`, `usarConsumivelBatalha(key)` | Manter; rótulos curtos viram ícone + contagem (nome completo em `aria-label`) |
| Histórico | 3085 | `details.combat-secondary`, `.battle-log#battle-log` | Manter; virar folha inferior/`details` recolhido de altura fixa |
| Bloqueio de turno | `ui.locked`, `setActionsLocked()` 1687–1692 | `.battle-actions button, .skills-row button, .consumable-row button` | **Não renomear essas classes** e **manter `onclick="fleeBattle()"` literal**: `setActionsLocked` desabilita por esse seletor e identifica o botão Fugir da fase 3 do Gorthak comparando o atributo `onclick` |
| Cartões de aviso | 3030–3032 | `.status-card[role=status]` | Manter; já compactados em combate (CSS 843–845) |
| Alvos do ritual do Xamã / Lobo da Matilha | `renderShamanRitualActors`, `renderPackWolfActor`, `.ritual-target-actions` | `.arena-ritual-target`, `.actor-pack-wolf` | Manter e validar (são os casos de borda do layout) |
| Animações de reação | `src/combat-animator.js` (classe `CombatReactionAnimator`, respeita `prefers-reduced-motion`) | `data-reaction` | **Não tocar.** Independente do layout |
| Layout de combate em tela única (base) | CSS 822–845: `.combat-active #content{flex column; overflow hidden}`, palco `clamp(140px,29dvh,250px)`, botões 44 px | `.combat-active …` | **Ponto de partida.** A M68 evolui esse bloco, não cria outro |
| Navegação inferior fixa + safe areas | CSS M66 (`--nav-h:56px`, `env(safe-area-inset-bottom)`) | `#tabs`, `.combat-active #content` | Manter; o dock de combate é calculado em cima dela |
| Estados desabilitados legíveis | CSS M66 | `--locked-bg/-fg`, `--disabled-fg` | Reutilizar nos novos botões |
| Tokens | `:root` M66 (+ variáveis originais do jogo) | `--on-blood`, `--blood-text`, `--mana-text`, `--focus-ring`, `--nav-h` | Base dos tokens `[MANUAL ✔]` (ver 3.1): normalizar para a paleta V1.0 só no combate; só renomear/mapear, não duplicar |

**Restrição de testes (importante).** Os testes de navegador dependem de: `.arena-stage`, `.arena-actor`, `.arena-battlefield`, `.arena-enemy-chip`, `.arena-enemy-state`, `.battle-actions`, `.skill-btn`, `.action-btn`, `.combat-controls`, `.combatant-enemy`, `.combatant-artwork`, `.combatant-effects`, `.arena-hud-grid` e `#arena-hp-{player,enemy}-text`. O redesign mantém todos; novos elementos entram como **wrappers adicionais** ou classes novas.

**O que não existe e a M68 precisa criar:** dock de ações com hierarquia (Atacar > habilidades > poções > Fugir), cabeçalho de combatente compacto com barras, ícones de habilidade/poção/estado, rótulos curtos de poção com `aria-label`, folha do histórico.

## 2. Assets e ícones necessários

### 2.1 Já existentes (reutilizáveis)

| Asset | Estado | Uso |
|---|---|---|
| Fundos de arena (`assets/images/backgrounds/*`: floresta v2, pântano v3.1 WebP, trincheiras PNG) | aprovados | palco; sem mudança |
| Sprites de combate (`assets/images/characters/combat/mago.png` 2,2 MB; avatares de inimigos em `enemies/*`) | aprovados | palco; sem mudança. O PNG do mago (2,2 MB) é candidato a WebP numa missão de performance (fora da M68) |
| Poções (`assets/images/consumables/hp_small|medium|large`, `mp_small|medium|large`, `xp_tonic`) | JPG 1254×1254, 340–470 KB cada | **grandes demais para botões**; precisam de derivados 96×96 |
| Retratos de classe (`classes/*.jpg`) | aprovados | podem virar miniatura do cabeçalho do jogador (96×96 derivado) — opcional |
| Fontes Cinzel/EB Garamond locais (M66) | prontas | tipografia `[MANUAL ✔]`: Cinzel em títulos/UI/botões, EB Garamond em descrições; manter fontes locais e licenças |

### 2.2 A produzir (lista fechada)

| # | Asset | Qtde | Tamanho/formato | Origem sugerida | Depende de |
|---|---|---|---|---|---|
| 1 | Ícones de poção derivados das 6 JPG existentes | 6 | 96×96 (exibidos a 40–48 px, @2x), WebP ≈ 4–8 KB cada (~40 KB) | recorte/redução das artes aprovadas (derivação, não arte nova) | confirmar que derivar de arte aprovada é aceito (padrão da M64 com o Pântano) |
| 2 | Ícones de habilidade | 12 (3 por classe × 4 classes) | SVG 24×24 monocromático (`currentColor`) | desenho interno simples, ou game-icons.net (CC BY 3.0, exige crédito) | `[MANUAL ✔]` §05: **ícones individuais coerentes, sem recortar mockups**; origem e licença documentadas; não depender só de cor. A prancha 03 mostra 4 habilidades (Congelar, Raio, Maldição…) que **não existem** no jogo: usar só as 3 reais por classe; **provisório: emojis** em contêiner fixo até haver ícones aprovados |
| 3 | Ícones de ação | Atacar, Fugir, Aguardar, Lobo, Histórico, Sobrecarga | 6 SVG 24×24 | idem | `[MANUAL ✔]` §05: ícones individuais coerentes com rótulo (Atacar, Fugir mostrados na prancha 03 com ícone + texto) |
| 4 | Ícones de estado | buffs (força, crítico, defesa, fratura, atolado), alerta/perigo do chip inimigo, coroa/aviso de chefe | ~8 SVG 16×16 | idem | `[MANUAL ✔]` §03: efeitos reais do inimigo e do jogador, com nome; estado nunca só por cor (ícone + texto/forma); hoje emojis (💪🎯🛡️💔⚠️👑) que variam por sistema |
| 5 | Ícones HP/MP das barras | 2 | SVG 16×16 | idem | `[MANUAL ✔]` coração/gota como na prancha 03, com texto numérico ao lado |
| 6 | Molduras/painéis do dock | 0 arquivos | **CSS puro** (bordas, gradiente, sombra interna) | — | `[MANUAL ✔]` §01: ornamentos **dourados discretos** (`#B39A65`), sem competir com a ação. As molduras ornamentadas das pranchas **não** são recortadas; entram como borda/contorno CSS. Textura só se aprovada depois |

Formato dos SVG: um **sprite único** `assets/icons/sprite.svg` com `<symbol id="i-…">`, usado por `<svg class="ico"><use href="assets/icons/sprite.svg#i-…"/></svg>` (inline `<use>` com arquivo externo funciona em Safari; validar no iPhone, plano B = sprite inline no `index.html`).

**Orçamento de peso:** ≤ 100 KB no total (poções ~40 KB + sprite ≤ 20 KB + margem). Nada de novo asset de arte de personagem.

**Acessibilidade dos ícones:** todo botão só com ícone leva `aria-label` com o nome completo (ex.: "Poção de Sangue Rubro, restaura 120 de HP, 2 restantes"); emoji/ícone decorativo `aria-hidden="true"`.

**Mapeamento poção → arquivo (confirmar no código antes de derivar):** `hp`→`hp_small`, `hp_medium`→`hp_medium`, `hp_major`→`hp_large`, `mp`→`mp_small`, `mp_medium`→`mp_medium`, `mp_major`→`mp_large`. Os nomes de exibição atuais são "Poção de Sangue Vivo/Rubro/Ancestral" e "Frasco de Éter Lunar/Essência de Éter Lunar/Éter Lunar Concentrado"; hoje o combate mostra rótulos truncados ("Menor +50", "Mana P +30").

## 3. Padrões CSS e layout responsivo

Tudo `[MANUAL ✔]` abaixo segue o Manual V1.0 §02, que declara os tokens como **proposta de normalização** (as pranchas têm paletas diferentes entre si; vale a proposta textual). Nenhuma regra muda se os valores mudarem: só os tokens.

### 3.1 Tokens (um só lugar, `:root`)

Já existem (jogo + M66): `--bg-deep #0a090d`, `--bg-panel #161219`, `--bg-panel-alt #1e1822`, `--bg-raised #241c29`, `--line #3a2b38`, `--line-soft #2a2029`, `--blood #8f2436`, `--blood-bright #c8425a`, `--bone #ddd4c0`, `--bone-dim #948a78`, `--gold #c7a45c`, `--mana #5c7fb0`, `--on-blood`, `--blood-text`, `--mana-text`, `--locked-bg/-fg`, `--disabled-fg`, `--focus-ring`, `--nav-h`.

A M68 acrescenta o que o dock exige: `--dock-gap:6px`, `--tap:44px`, `--tap-primary:52px`, `--stage-min:150px`, `--hud-h:56px`, `--radius-ui:6px`, `--ico:24px`. Escala tipográfica do combate: 16 (Atacar), 14 (habilidade/poção), 12 (estado, MP, HP), **mínimo 12 px**. `[MANUAL ✔]` não define escala numérica; vale a acima.

**Paleta V1.0 `[MANUAL ✔]` (§02) e contraste calculado** (WCAG, nesta missão):

| Token (novo, só combate) | Valor | Uso | Contraste |
|---|---|---|---|
| `--m-bg` | `#101419` | fundo | texto sobre ele 13,19:1 |
| `--m-panel` | `#202932` | painéis/dock | texto sobre ele 10,52:1 |
| `--m-gold` | `#B39A65` | ornamento, foco, seleção | 5,42:1 no painel; 6,8:1 no fundo |
| `--m-text` | `#E6D9B9` | texto principal | ver acima |
| `--m-action` | `#872D36` | botão Atacar | texto `#F3E9D2` sobre ele 7,08:1 |
| `--m-moon` | `#7299B8` | mana, habilidades, luz lunar | 4,89:1 no painel (≥ 4,5 ok; usar só ≥ 14 px) |

Pontos de atenção: (a) o manual não traz cor de texto desabilitado; o `#7A7166` da prancha dá só 3,08:1 no painel, então **mantém-se `--disabled-fg #a89c88` da M66** e deve ser re-medido sobre `#202932`; (b) sucesso/raridade (verde, roxo, dourado nas pranchas) **não** estão no manual: não adotar na M68 (fora do combate); (c) o manual manda **validar contraste real em todos os estados** na E7; (d) aplicar a paleta só dentro de `.combat-active`/dock na M68, para não alterar as demais telas (M69). Tokens atuais permanecem; os `--m-*` são acrescentados.

**Layout de referência `[MANUAL ✔]` (§03, prancha 03 "Combate híbrido", prioridade):** arena cinematográfica; jogador à esquerda voltado à direita; inimigo à direita voltado à esquerda; sprites oficiais completos com sombra de contato; topo com nome, vida, fase e efeitos reais do inimigo; faixa do jogador com retrato, vida, mana e efeitos; poções e habilidades existentes com nome e disponibilidade; **Atacar dominante, Fugir secundário**; último evento visível e histórico acessível; as cinco abas e o indicador de atributos mantidos; evitar rolagem das ações principais sem bloquear zoom nem cortar conteúdo.

### 3.2 Estrutura do combate (mobile primeiro)

`.combat-active #content` já é coluna flex sem rolagem da página. A M68 ordena quatro faixas:

```
[#event-bar]                        auto (quebra em linhas, M66)
[palco .arena-stage]                flex:1 1 auto; min-height:var(--stage-min)   ← único elemento elástico
[HUD .arena-hud-grid]               --hud-h: nome, barras HP/MP, chip de estado do inimigo (2 colunas)
[dock .combat-controls]             altura fixa, nunca rola a página
   linha 1  Atacar (2fr) | Fugir (1fr)        --tap-primary (52) / 44
   linha 2  habilidades: 3 colunas iguais      ícone + nome curto + custo MP, 52 px
   linha 3  poções: ícone 40 + contagem, até 6 → 3×2 em ≤360, 6×1 em ≥361 (44 px)
   linha 4  Histórico (details, folha recolhida)
[#tabs fixa]                        --nav-h + safe-area (M66)
```

Regras: (1) o palco é o único elemento que encolhe; (2) o dock nunca passa de ~160 px + histórico; (3) nenhum botão de ação abaixo da dobra; (4) Atacar ocupa sempre a maior área e fica no alcance do polegar (acima da nav, sem sobreposição de safe area); (5) Fugir é secundário (borda, sem preenchimento) e fica à direita de Atacar.

### 3.3 Orçamento de altura (alvo de projeto; validar na M68)

Viewport visível (já sem barras do Safari) × faixas fixas:

| Faixa | px |
|---|---:|
| barra de evento | 24 |
| HUD | 56 |
| dock (52 + 6 + 52 + 6 + 44) | 160 |
| respiros | 12 |
| navegação fixa | 56 + safe-area |
| **fixo total** | **≈ 308 + safe-area** |

Palco = visível − fixo. Em 375×~560 (iPhone SE com barras) sobra ≈ 250 px; em 390×~660 ≈ 350 px; em 320×~460 ≈ 150 px = `--stage-min` (limite de projeto; abaixo disso, o dock compacta para 2 colunas e esconde o texto de custo, mantendo ícone). O palco atual (`clamp(140px,29dvh,250px)`) já tem piso parecido (140 px), então o piso de 150 px não reduz a arte em relação a hoje. Usar `dvh` com fallback `vh` (já é o padrão do arquivo).

### 3.4 Breakpoints

Hoje o CSS tem cortes 380/420/700/701 e `max-height:650` (15 `@media`). Para o combate, **três cortes e uma altura**, reaproveitando os existentes:

| Corte | Uso |
|---|---|
| `max-width:360px` | 320: poções 3×2, nome de habilidade em 2 linhas, tipografia 12/14 |
| `max-width:700px` | layout de celular acima (padrão) |
| `min-width:701px` | desktop/tablet: palco com `max-width:640px` centralizado (M66) e dock com a mesma largura; tela de 1366×768 mostra tudo sem rolar |
| `max-height:650px` | já existe; reduz `--stage-min` e `--hud-h` |

### 3.5 Componentes (padrões de classe)

- **Botão de ação** `.action-btn` (primário sangue; `.secondary` contorno). Estados: normal, `:active` (escurece, sem `transform` que desloque o layout), `:disabled` (cores `--locked-*`, sem opacidade; M66), `:focus-visible` (`--focus-ring`).
- **Chip de habilidade** `.skill-btn`: grid `[ícone 24] [nome]` + linha `MP n`; bloqueada por nível = borda tracejada + selo "Nv. N" (substitui o texto longo "Desbloqueia no nível N", que hoje ocupa o slot inteiro); sem MP = custo em vermelho `--blood-text`; recarga = número de turnos no lugar do custo.
- **Chip de poção** `.consumable-btn`: ícone 40 + contagem em selo; nome completo e efeito só em `aria-label`; zero unidades = botão não renderizado (como hoje).
- **Barras** `.mini-bar`: 10 px de altura no HUD; texto `.hp-num` 12 px ao lado, não sobre a barra (contraste). Cor por token; HP do inimigo à direita, jogador à esquerda (espelha o palco).
- **Chip de estado** `.arena-enemy-chip`: linha única com reticências, 12 px; `warning`/`danger` mantêm as cores atuais; o texto completo vira `title`/`aria-label`. Respeita `prefers-reduced-motion` (a animação `enemyWarn` já tem regra).
- **Histórico**: `details.combat-secondary`; aberto = folha com `max-height:25dvh` e rolagem interna (já existe), nunca empurra o dock.
- **Toque**: alvo ≥ 44×44 px (Atacar 52); espaçamento ≥ 6 px; `touch-action:manipulation` nos botões de ação; sem hover como único feedback.
- **Safe areas**: dock e nav herdam `env(safe-area-inset-*)` da M66; nada novo precisa de inset além do `padding-bottom` do `#content` já calculado com `--nav-h`.
- **Movimento**: nenhuma animação nova no layout; reações continuam no `CombatReactionAnimator`.

### 3.7 Itens das pranchas que NÃO entram (manual §04 e AGENTS.md)

As pranchas são conceituais. Não implementar: atributo **Vigor** (a prancha de Status mostra "Vigor"; o projeto **proíbe Vigor/Stamina**), habilidades ilustrativas fora das 3 por classe (Congelar, Raio, Maldição), 4º botão de habilidade, botão Descansar, joystick, árvore de habilidades, recompra, territórios/itens/atributos ilustrativos, números de exemplo (PV 842, fase 3 de 4, etc.). Fase do chefe só se o dado existir em `m.bossPhase`/`m.gorthakPhase`; caso contrário não exibir.

### 3.6 Esboço CSS (não aplicado; referência para a M68)

```css
/* dock — usa as classes existentes; wrappers novos são opcionais */
.combat-active .combat-controls{
  display:grid;gap:var(--dock-gap);
  padding:6px 10px calc(var(--dock-gap));
}
.combat-active .battle-actions{grid-template-columns:minmax(0,2fr) minmax(0,1fr);}
.combat-active .battle-actions .action-btn:first-child{min-height:var(--tap-primary);font-size:16px;}
.combat-active .skills-row{grid-template-columns:repeat(3,minmax(0,1fr));}
.combat-active .consumable-row{grid-template-columns:repeat(6,minmax(0,1fr));}
@media(max-width:360px){.combat-active .consumable-row{grid-template-columns:repeat(3,minmax(0,1fr));}}
.combat-active .arena-stage{flex:1 1 auto;min-height:var(--stage-min);}
```

Observação: o `.battle-actions` com 3 botões (Aguardar do Senhor do Pântano, Lobo da Matilha do Alfa) precisa de regra própria (`:has(> :nth-child(3))` → 2 linhas) — é o caso de borda a testar primeiro.

## 4. Plano de implementação da Missão 68

**Escopo:** redesign visual/estrutural da tela de combate. **Fora do escopo:** mecânicas, balanceamento, IA, RNG, recompensas, progressão, saves, arte aprovada de personagens/arenas, demais telas (inventário, mapa, território, Status, mercador — ficam para missões seguintes), áudio, vibração, modal de recompensas.

### 4.1 Decisão de abordagem — **B aprovada tecnicamente** (alterações só na camada de apresentação de `renderBatalhaTab()`; regras de combate intactas)

Contrato obrigatório: preservar seletores, eventos (`onclick`), estados de bloqueio (`ui.locked`, `disabled`, `data-force-disabled`) e tudo que os testes usam (seção 1). Condição: **M68 só começa após a validação final da M66**.

| | A — só CSS | **B — template + CSS (recomendada)** |
|---|---|---|
| `game.js` | intocado | só o template HTML de `renderBatalhaTab()` (~110 linhas), extraído para uma função de apresentação `renderCombatDock()`; sem alterar lógica |
| Ícones de poção/habilidade | impossível limpar (emoji no texto) ou hack por `onclick^=` | `<img>`/`<svg>` + `aria-label` corretos |
| Rótulos de poção ("Menor +50") | permanecem | ícone + contagem + `aria-label` |
| Habilidade bloqueada compacta | não | sim (selo "Nv. N") |
| Risco | muito baixo | baixo: marcação apenas; testes `game.js` existentes + Chromium cobrem |
| Resultado | só reposicionamento | cumpre os itens #6, #11 da M65 |

Em B, `ui.*`, `setActionsLocked()`, `updateArenaBarsOnly()`, `usarSkill`, `playerAttack`, `fleeBattle`, `usarConsumivelBatalha` e todos os ids/classes da seção 1 permanecem exatamente como estão.

### 4.2 Etapas (ordem de execução; cada uma termina com teste e checkpoint)

| # | Etapa | Entregável | Arquivos | Critério de aceite |
|---|---|---|---|---|
| E0 | Pré-requisitos | M66 commitada e validada pelo Codex; manual V1.0 anexado; decisão A/B; branch `feature/combate-redesign-m68` a partir do commit M66 | Git | `git status` limpo na base; hash da base registrado |
| E1 | Tokens | tokens da seção 3.1 (incluindo `--m-*`) em `:root` (sem apagar os existentes) `[MANUAL ✔]` | `styles/game.css` | nenhuma mudança visual ainda; `git diff` só adiciona variáveis |
| E2 | Assets | 6 WebP 96×96 de poções em `assets/images/consumables/icons/`; `assets/icons/sprite.svg` (ícones de ação/estado/habilidade, ou emoji provisório) | `assets/` | ≤ 100 KB no total; originais intactos (comparar hash); licença/crédito se usar game-icons (CC BY 3.0) |
| E3 | Template | `renderCombatDock()` com a mesma lógica de estados (`locked`, `noMp`, `cooldown`, `disabled`, `data-force-disabled`) e as mesmas classes/ids; ícones + `aria-label` | `src/game.js` (somente template) | diff de `game.js` sem lógica; `node --check`; testes Node 196/196 |
| E4 | CSS do dock e do HUD | seções 3.2–3.5; palco elástico; 3 botões em `.battle-actions` tratados | `styles/game.css` (bloco "M68" no fim, delimitado) | sem overflow horizontal; alvos ≥ 44 px; contraste ≥ 4,5:1 nos textos de ação |
| E5 | Casos de borda | Senhor do Pântano (Aguardar), Alfa (Lobo da Matilha), Xamã (alvos do ritual), Gorthak (fase 3, Fugir negado, aviso de golpe), Mago com Sobrecarga, Romar (escolha RECUAR/CONTINUAR), cartões de resultado com CONTINUAR | `styles/game.css`, templates | cada caso visível e acionável sem rolagem da página em 375×667 |
| E6 | Testes | Node completo; Chromium completo (`tests/browser/run.cjs chromium`); novo spec de métricas de layout (sem alterar specs existentes) | `tests/browser/` (somente novo arquivo) | 196/196 e 87/87 (ou N/N atual); spec novo verde |
| E7 | Matriz visual | 4 classes × níveis 1/6/12 × larguras 320/375/390/430/1366; estados: normal, turno travado, sem MP, habilidade bloqueada, recarga, poções 0/1/6 | `evidencias/` | capturas antes/depois, mesmas ferramentas da M66 (`capture.cjs`, wrapper Playwright 1.63) |
| E8 | Acessibilidade | foco por teclado, `aria-label` dos ícones, `prefers-reduced-motion`, zoom 200% | — | nenhum botão cortado; ordem de foco = Atacar, Fugir, habilidades, poções, histórico |
| E9 | Entrega | relatório, HANDOFF, evidências no Drive (lotes ≤ 3 MB, `disableConversionToGoogleType`), bundle+patch | `QA/Missao_68_*` | commit/push/QA só com autorização explícita; iPhone/Safari físico continua pendente de aprovação humana |

### 4.3 Critérios de pronto da M68 (mensuráveis)

1. A 375×667 e 390×844, nenhum botão de combate abaixo da dobra e a página sem rolagem em combate (`scrollHeight == innerHeight`).
2. A 320×568 o dock cabe com o palco ≥ 140 px.
3. Atacar ≥ 52 px de altura e maior área do dock; demais alvos ≥ 44 px.
4. Zero overflow horizontal em 320/375/390/430/1366.
5. Contraste ≥ 4,5:1 em todo texto de ação e estado (medido como na M66).
6. Testes: Node e Chromium existentes sem regressão, incluindo `swamp-lord-phases` e `gorthak-reactions`. Não há spec de navegador dedicado ao Xamã nem ao Alfa/Lobo da Matilha: cobrir no spec novo de layout (E6) ou por captura (E7).
7. Hash de `combat-animator.js`, `persistence.js`, `gorthak-visual.js` e de todas as artes aprovadas inalterados.
8. Fontes de dados do combate (`ui`, `player`, cooldowns) inalteradas: diff de `game.js` restrito ao template.

### 4.4 Riscos e mitigação

| Risco | Mitigação |
|---|---|
| Quebrar seletores usados por testes ou por `setActionsLocked` | manter classes/ids e `onclick="fleeBattle()"` literais; rodar Chromium após E3 e após E4 |
| Fugir da fase 3 do Gorthak identificado por atributo `onclick` | não reescrever o atributo; teste dedicado |
| Palco elástico deformar atores posicionados por `--actor-x/--actor-ground` | só mudar altura do `.arena-stage`; conferir os 4 chefes e a orientação (`scaleX(-1)`) nas capturas |
| `:has()` (Safari < 15.4) | usar só como melhoria; sem ele o botão extra quebra para 2ª linha por `grid-auto-flow` |
| `<use href>` de SVG externo no Safari | plano B: sprite inline no `index.html`; validar no iPhone |
| Barra dinâmica do Safari muda a altura | `dvh` com fallback `vh`; palco elástico absorve |
| Mudança de direção artística sem aprovação | tudo visual segue o Manual V1.0 `[MANUAL ✔]`; o que as pranchas mostram e o jogo não tem (ver 3.7) não é implementado; ícones novos passam por aprovação |
| Limite de uso do agente | checkpoints por etapa (`QA/Missao_68_*/CHECKPOINT.md` com hashes, testes e próximo passo), conforme AGENTS.md §5 |

### 4.5 Estimativa

E0–E2: 0,5 dia · E3–E5: 1,5 dia · E6–E8: 1 dia · E9: 0,5 dia → **≈ 3,5 dias de trabalho** de um agente, sem contar a aprovação visual humana e o playtest no iPhone.

## 5. Checagem final, pendências e referências

### 5.1 O que falta para fechar o plano

1. ~~Anexar o Manual V1.0~~ — **feito** (pontos `[MANUAL ✔]` atualizados).
2. ~~Decidir A ou B~~ — **B aprovada** (apresentação de `renderBatalhaTab()` apenas).
3. **Validação final da M66** (Codex: suítes no Windows, commit, QA, playtest físico no iPhone). **A M68 não começa antes.**
4. Confirmar o mapeamento poção→arquivo lendo `ITEM_ART` e as definições de consumíveis em `game.js` (linhas ~245–282) antes de derivar os ícones.
5. Aprovar o estilo dos ícones (SVG próprios ou game-icons.net CC BY 3.0) antes da E2.

### 5.2 O que foi e o que não foi feito nesta missão

- Feito: leitura do código (`renderBatalhaTab`, `setActionsLocked`, `updateArenaBarsOnly`, CSS de arena/combate/M66, testes que dependem do DOM), inventário de assets, plano.
- O Manual de Identidade Visual V1 e a prancha Combate Híbrido foram localizados e consultados. A missão de planejamento não executou novos testes. Os valores desta seção são históricos. O relatório M68 contém as medições da implementação sobre da6b504, base M66 aprovada em iPhone.
- Nenhum código, dependência, commit, push ou deploy.

### 5.3 Referências visuais (Google Drive: `A_Ultima_Lua/Design_System/V1`)

Pasta: https://drive.google.com/drive/folders/1K8TAJu4UxoDOY1sEyHpViDNx01uYvxgH

- Esboço do layout de combate 390×844, 320×568 e 1366×768 (proposta, não é arte final): https://drive.google.com/file/d/1UeoMn65N8P8EQ8vFw3uwUCpefYCbXNTM/view
- Combate atual (M66), antes à esquerda e depois à direita: [390](https://drive.google.com/file/d/18A36-0XMcYVetErUzdcLLsJTZ62R-M0p/view) · [320](https://drive.google.com/file/d/1eegJTiXiN7sBjjfvPBjcYZIA8p3GOhcz/view) · [1366](https://drive.google.com/file/d/1JHVlYVXV9zlljd_VKKONwICaqCxlGlCy/view) · [turno travado 390](https://drive.google.com/file/d/1QBwTP5vbIAluPFUd_jAwzPdj6uelFIxI/view) · [Senhor do Pântano 390](https://drive.google.com/file/d/1ZY6AVZF2FH64ujmH1JWer2AAHuljdW8x/view)
- Auditoria M65 (problemas #6, #9, #11, #13): https://claude.ai/artifact/Kb9xR7wYbgKcdLrWNjvfkx
