# Próximos passos

## Missão 64 — pendências atuais

1. Testar a arena V3.1 e os seis inimigos no Safari de um iPhone físico, incluindo fluidez e legibilidade.
2. Obter metadados administrativos do deployment Cloudflare quando a integração estiver disponível; o conteúdo e os hashes já foram verificados por HTTPS.
3. Decidir promoção à produção somente após o playtest humano e autorização específica. O QA está em `feature/pantano-v3-1-qa-m64`; `main` não foi alterada.

O snapshot anterior abaixo é histórico e não descreve esta branch.

**Snapshot:** 2026-10-28 — Missão 37.

## Concluído localmente

- Integração da Floresta Uivante V2 sobre a base `76ed84f`.
- Sistema genérico de reações de combate conciliado com o ritual do Orc Xamã.
- Correções de QA registradas em `9622f8e`.
- Commit operacional da memória e da configuração do OpenCode concluído em `6e1fd80`.
- Remoto substituído pela URL GitHub `https://github.com/JMorten/A-ultima-lua..git`.
- Branch `integration/floresta-uivante-v2` publicada no GitHub, com upstream configurado para `origin/integration/floresta-uivante-v2`.
- PR #1 concluído por Merge Commit tradicional em `01b2369`.
- Floresta Uivante V2 publicada no GitHub Pages: `https://jmorten.github.io/A-ultima-lua./`.
- Validações concluídas: 196/196 Node, 83/83 Chromium, 83/83 WebKit e 9/9 no Safari físico.
- Persistência localStorage preservada: chave `a-ultima-lua.checkpoint`, schema versão 5, sem migração.
- Backup integral e restauração verificável do piloto realizados na Missão 22.
- Documentação operacional incorporada seletivamente, sem merge da branch documental.

## Próxima etapa — exige autorização

1. Definir o próximo ciclo de desenvolvimento em uma branch nova.
2. Decidir as próximas prioridades antes de iniciar alterações.
3. Monitorar a produção e os saves dos jogadores.
4. Preservar backups e worktrees antigos.

A `main` está em `01b23697a876c7bbe0395e7dee4e65e364b1b72f`. A branch `integration/floresta-uivante-v2` permanece preservada como histórico.

## Preservar

- Projeto original `D:\Projetos\A-ultima-lua` e seus oito worktrees.
- Backup da Missão 13 e backup do piloto da Missão 22.
- Os 56 arquivos não rastreados da Floresta no original e no backup.
- Relatórios históricos, ainda que mencionem caminhos ou contagens antigas.
- Assets-fonte e evidências que não fazem parte do repositório operacional.

## Fora de escopo nesta preparação

- Novo desenvolvimento sem planejamento e branch dedicada.
- Alterações em Cloudflare, Wrangler ou produção.
- Transferência automática de laboratórios, caches, builds antigos ou dados locais.
- Remoção ou desregistro de qualquer worktree antigo.

## Missão 69

Auditar as cinco áreas no preview da candidata e avaliar no Safari físico o foco e os alvos dos equipamentos, a leitura dos territórios, os estados de compra e a confirmação de resultados. [HANDOFF](../../QA/Missao_69/HANDOFF.md).

## Missão 70

Conferir os quatro gates finais de navegador e as evidências da M70. A publicação em QA está autorizada somente depois desses gates. Auditar o preview e o relatório consolidado antes de decidir qualquer promoção à produção. [HANDOFF M70](../../QA/Missao_70/HANDOFF.md).
