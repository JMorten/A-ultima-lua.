# Estado atual

## Missão 66 — refinamento de interface (nível A)

Branch `feature/ui-refinamento-m66`, base `e0a24d0`. Somente apresentação: `styles/game.css`, `index.html` e fontes OFL locais em `assets/fonts/`; `src/game.js`, mecânicas, saves e artes inalterados. Corrige os quatro P0 da auditoria M65 (abas fora da tela, contraste do Atacar, inventário a 320 px, zoom bloqueado) e itens de baixo risco do nível A. Node 196/196 e Chromium 87/87 antes e depois. Safari/iPhone físico, push e preview QA pendentes. Ver [relatório 66](../../QA/Missao_66_UI_Refinamento/RELATORIO_MISSAO_66.md) e [HANDOFF](../../QA/Missao_66_UI_Refinamento/HANDOFF.md).

## Missão 64 — arena V3.1 do Pântano em QA

No worktree isolado `feature/pantano-v3-1-qa-m64`, base `f59f554`, o commit funcional `3e42ae1` preservou o PNG aprovado e integrou uma derivação WebP como fundo do Pântano. Node 196/196, Chromium 87/87, seis inimigos em quatro larguras 24/24, HTTP/hashes públicos e smoke interativo remoto passaram. QA: https://feature-pantano-v3-1-qa-m64.a-ultima-lua-qa.pages.dev/ . Safari/iPhone físico e metadados administrativos Cloudflare continuam pendentes; produção não foi alterada. Ver [relatório 64](../../QA/Missao_64_Pantano_V31/RELATORIO_MISSAO_64.md). O snapshot de 2026-10-28 abaixo é histórico e não descreve este worktree.

**Snapshot operacional:** 2026-10-28 — Missão 37.
**Checkout principal em preparação:** `D:\Projetos\01_JOGOS\A_Ultima_Lua`.
**Branch:** `integration/floresta-uivante-v2`.
**HEAD protegido antes das alterações operacionais:** `9622f8e667356634337d23cca90922c3c3c9c156`.
**Base de integração:** `76ed84f74125ab6f578055226b17041c923c6e6f` (`origin/main` no clone piloto), com sete commits adicionais no piloto.
**Commit de produção:** `01b23697a876c7bbe0395e7dee4e65e364b1b72f` (merge do PR #1 na `main`).

Este arquivo descreve o checkout piloto atual. Os demais documentos deste diretório foram incorporados seletivamente da linha `docs/palacio-memoria-v1` como memória histórica e técnica. Quando houver conflito, este snapshot e o código no HEAD indicado prevalecem para o estado operacional; decisões históricas não devem ser reescritas.

## Segurança e Git

- O piloto é um repositório independente; não compartilha metadados Git com os oito worktrees antigos.
- O remoto `origin` aponta para `https://github.com/JMorten/A-ultima-lua..git` desde a Missão 24.
- A branch `integration/floresta-uivante-v2` foi publicada no GitHub na Missão 26, com upstream configurado para `origin/integration/floresta-uivante-v2`.
- A `main` está em `01b23697a876c7bbe0395e7dee4e65e364b1b72f` após o merge do PR #1; a Floresta Uivante V2 está publicada no GitHub Pages.
- O commit operacional `6e1fd80` foi concluído na Missão 23B; as Missões 23 a 35 foram concluídas, incluindo publicação e validação em produção.
- Push, pull, merge, rebase e deploy em `main` continuam sujeitos a autorização explícita.

## Conteúdo integrado

- A base `main` em `76ed84f` está incorporada integralmente.
- Os quatro commits da Floresta Uivante V2 até `25a3325` foram preservados por merge em `8f9d91c`.
- `ae350c5` integra o sistema genérico de reações de combate com a proteção ritual do Orc Xamã.
- `9622f8e` corrige os três casos de QA reproduzíveis em Chromium e WebKit.
- `6e1fd80` registra a memória operacional e a configuração do OpenCode; a branch foi publicada no GitHub com upstream configurado.
- `01b2369` mescla o PR #1 na `main` e publica a Floresta Uivante V2 no GitHub Pages.
- Validações concluídas: 196/196 Node, 83/83 Chromium, 83/83 WebKit e 9/9 no Safari físico em produção.
- Os assets ativos da Floresta, Alfa da Matilha, Romar e Lobo da Matilha estão versionados no piloto.
- Os 56 arquivos não rastreados do laboratório original não foram transferidos. Continuam preservados no worktree original e no backup da Missão 13.

## Evidência de qualidade vinculada ao HEAD

| Cobertura | Resultado preservado | Artefato |
|---|---:|---|
| Testes Node | 196/196 | `tests/browser/artifacts/mission22-preparation/node.log` |
| Chromium | 83/83 | `tests/browser/artifacts/mission20-full-approved/chromium.log` |
| WebKit | 83/83 | `tests/browser/artifacts/mission20-full-approved/webkit.log` |

Chromium e WebKit haviam sido aprovados imediatamente antes do commit `9622f8e` e foram repetidos na Missão 22 após as mudanças apenas documentais e operacionais. A suíte Node completa atual contém 196 testes; o conjunto de 138 testes da Missão 20 permanece como evidência histórica. Logs intermediários com falhas continuam preservados como diagnóstico e não substituem os resultados finais.

## Backup operacional

- Backup integral da Missão 22: `C:\Users\jeffe\Documents\Codex\backups\A-Ultima-Lua-Piloto-M22-2026-10-28`.
- O backup inclui `.git`, dependências locais ignoradas e evidências de QA.
- Origem, backup e restauração temporária foram comparados por caminho, tamanho e SHA-256.
- A restauração abriu no mesmo branch e HEAD, com árvore limpa e `git fsck --full --no-dangling` aprovado.

## OpenCode e operação local

- A configuração do projeto fica em `.opencode/opencode.jsonc`.
- Ferramentas compartilhadas devem apontar para o checkout novo, preservando relatórios históricos e o worktree CI.
- O runner Playwright gera uma cópia QA descartável em `%TEMP%` e não depende dos laboratórios antigos.
- O build QA usa `node _qa/build.cjs` e publica somente `_qa-dist`; isso não autoriza deploy.

## Pendências

1. Definir o próximo ciclo de desenvolvimento em uma branch nova, sem reutilizar a branch de integração.
2. Monitorar a produção e os saves dos jogadores após a publicação.
3. Preservar projeto original, backups e worktrees antigos.
4. Decidir as próximas prioridades de desenvolvimento antes de iniciar alterações.

## 2026-11-28 — M68 e M69

O proprietário aprovou os sete critérios da M68 após jogar no Safari de um iPhone físico. A base aprovada é `aff32b21e4b8363714067eed48593d3a9f459ca2`. A M69 aplica o manual às interfaces externas ao combate. A validação física da M69 está pendente. Consulte o [HANDOFF M69](../../QA/Missao_69/HANDOFF.md).

## Missão 70 — auditoria técnica

A M69 recebeu aprovação física dos oito critérios pelo proprietário. A M70 parte de 90e62a94842c7bed5c73f4ac8305a51265b259d2 na branch isolada feature/estabilizacao-m70. Corrige observabilidade HTTP de testes em portas alternativas e o sorteio não controlado do teste de dano normal do Lobisomem Feroz. O estado verificável de execução e publicação está no [HANDOFF M70](../../QA/Missao_70/HANDOFF.md).
