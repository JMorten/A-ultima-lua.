# Missão 72 — Cripta Sangrenta — Relatório

Branch: feature/cripta-sangrenta-m72 · Base: 2d2c6ac4d3e6d48b4ab8d7e6bd03396f4bdde013

## Status honesto
IMPLEMENTADO e validado visualmente em Chromium (container). NÃO validado: suíte Node completa no Windows, suíte Chromium fixada (Playwright 1.62.1), WebKit. NÃO commitado, NÃO publicado, sem preview Cloudflare. O executor (Claude, container cloud) não tem git, shell no dispositivo, WebKit nem acesso ao Cloudflare.

## O que foi feito
- Arena + 6 sprites integrados (WebP otimizado, originais intactos em QA/Missao_72/pacote/).
  - Total 1.555.348 B vs ~15 MB dos originais. Arena 1672x941 (220.200 B); sprites ~770x1024 RGBA q86.
- Inversão aprovada: Arauto de Draven = inimigo comum (tier 3, 450/72/32, xp 245); Vampiro Ancião = minichefe (780/110/45, xp 420). Lorde Draven preservado como chefe (1080/114/48).
  - Foi apenas troca dos blocos de atributos existentes; nenhum número novo de balanceamento.
- Apresentação (COMBAT_PRESENTATION) e CSS dos 6 atores, sem espelhamento (todos olham para o jogador).
- Saves: nada da Cripta é persistido (sem estrutura de progresso); sem migração; coberto por teste.
- Testes: tests/crypt-m72.test.cjs (novo, 5) e tests/persistence.test.cjs (contagem de portraitLayout 17 -> 17+6, ids verificados; mudança explícita e esperada, não afrouxamento).

## Evidências
- Visual Chromium: 96 cenários (4 classes x 6 inimigos x 4 larguras 320/375/390/1366): 0 erros JS, 0 inimigos fora do palco, 0 overflow horizontal. Contact sheets em evidencias/; dados em cripta-visual-resultados.json; script cripta-visual.cjs.
- Node (container): 202 testes, 187 ok, 15 falhas = mesmo conjunto da linha de base (testes dependentes de git/assets ausentes no container), mais 1 teste novo que só falha por faltar os .jpg legados no container (existem no worktree).

## Para o proprietário decidir
1. Minichefe Vampiro Ancião (780/110/45) ficou muito forte frente ao chefe (1080/114/48) por ser o bloco do antigo minichefe. Requer aprovação de balanceamento.
2. Asas do Lorde Draven tocam as bordas da imagem (poucos px com alpha>8); sem corte visível nos testes.
3. Desktop 1366x768: controles ficam abaixo da dobra (comportamento já existente).
4. Playtest em iPhone/Safari físico é etapa do proprietário.

## Pendências (precisam de Windows/Codex ou autorização)
node --test (Get-ChildItem tests -Filter '*.test.cjs' | Sort-Object Name | ForEach-Object FullName)
node tests/browser/run.cjs chromium
node tests/browser/run.cjs webkit
Depois: commit + push SOMENTE em feature/cripta-sangrenta-m72, aguardar preview Cloudflare QA, smoke HTTPS do conteúdo.

## Atualização final (M73)
- Último commit aprovado da M72: 5e5b4a3e5ccf528a7976aba0f1fe827768842d81 (refino de escala -20/-20/-15/-15/-10/-5%).
- Aprovação visual: direção artística aprovada no playtest do proprietário; refino de escala validado em Chromium (96 cenários, 0 erros) e solicitado pelo proprietário.
### Ressalvas de validação (separadas)
- Resultado do GitHub Actions e preview Cloudflare não verificados pelo executor (proxy).
- WebKit pinado e iPhone físico pendentes. Lorde Draven a 1 px do jogador em 390 px (caixas sem sobreposição).
