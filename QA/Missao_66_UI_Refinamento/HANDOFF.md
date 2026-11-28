# HANDOFF — Missão 66 (refinamento de interface, nível A)

Documento de continuidade, atualizado ao fim da sessão de 2026-11-27/28. Quem retomar (Codex ou outro agente) deve seguir a seção "Checklist para o Codex" e atualizar este arquivo a cada etapa concluída.

## 1. Objetivo, autorizações e proibições

- Executar o nível A da auditoria de UI/UX da Missão 65: corrigir os 4 P0 e os itens de baixo risco, sem redesign.
- Autorizado: implementar correções de interface na branch isolada `feature/ui-refinamento-m66`; entregar versão jogável em QA se os testes passarem e houver acesso à infraestrutura.
- Proibido: níveis B e C; alterar `src/game.js`, mecânicas, balanceamento, saves, artes aprovadas e backups; merge; deploy em produção; exclusões; instalar dependências.
- Aprovação final: ChatGPT e o proprietário do jogo. Nenhum push, merge ou deploy foi feito.

## 2. Estado do Git

- Repositório: `D:\Projetos\01_JOGOS\A_Ultima_Lua` (`origin` = `https://github.com/JMorten/A-ultima-lua..git`).
- Worktree da missão: `C:\Users\jeffe\.codex\worktrees\pantano-v31-m64\ui-refinamento-m66`, branch `feature/ui-refinamento-m66`, criado pelo Codex em `e0a24d0358f4519f52f460775a8855ec11f376de`. O Codex não havia alterado nada ali.
- **Alterações NO WORKTREE, NÃO COMMITADAS.** O ambiente desta sessão não tinha shell nem GitHub: os arquivos foram gravados no worktree diretamente.
- O mesmo código existe como **commit `85c63a135199b517355e480dd980451ea2067fc3`** (pai `e0a24d0`, árvore `dc8e799012dff5deefa077e56b50557df66d65a1`) em `M66_entrega\m66.bundle` e `m66.patch`.
- O worktree contém, além do conteúdo do commit `85c63a1`, apenas documentação adicional desta segunda sessão: `HANDOFF.md` atualizado e `MATRIZ_23_PROBLEMAS_M65.md` (na pasta `QA/Missao_66_UI_Refinamento/`). Código (`index.html`, `styles/game.css`, `assets/fonts/*`) é idêntico ao commit; ver verificação na seção 3.
- `QA/Missao_62_Pantano_V3/` pode aparecer como não rastreado: é artefato local de outra missão, **não** faz parte da M66. Não adicionar.

## 3. Verificações de integridade (feitas em 2026-11-27)

| Verificação | Resultado |
|---|---|
| `git bundle verify m66.bundle` | OK; exige apenas `e0a24d0`; contém `refs/heads/feature/ui-refinamento-m66` = `85c63a1` |
| `m66.patch` aplicado em checkout limpo de `e0a24d0` | Aplica sem conflito (2 avisos de espaço em branco, dentro das licenças OFL); a árvore resultante (`dc8e7990…`) é **idêntica** à do commit `85c63a1` |
| SHA-256 do bundle | `2a8a666afe782af5aa57a5f69f7859a5d41c8ce5e7dd5a1a366992afa186251a` (186.318 B) |
| SHA-256 do patch | `3e5dea6146c4b19a225ee7c4a9779a8af44baba01630664e1fd71d77b8b8bc87` (259.047 B) |
| Cópia no PC (`M66_entrega`) × cópia local | Bundle, patch e zip com SHA-256 idênticos (comparados nesta sessão) |
| Worktree no PC × commit `85c63a1` | `index.html`, `styles/game.css`, `src/game.js`, as duas licenças OFL (comparados com fins de linha normalizados) e as três fontes WOFF (byte a byte): **idênticos** |
| `src/game.js` | SHA-256 `4b1f9f5b3ffa6996…` no worktree, no commit e em `e0a24d0`: **inalterado** |
| Evidências (zip) | `M66_evidencias.zip` 8.681.456 B, SHA-256 `9cff7daa18c052d1…` no PC e aqui |

Hashes completos dos arquivos (conteúdo LF): `index.html` `f14f66060da7e72b9a47e004a3c7c3ab4618abb544a7c446c9ece95de3177ad1`; `styles/game.css` `27ed4e344793c5abca8675c57374b29e8a999839d230de6a78440dcac393ce4d`; `cinzel-latin-var.woff` `d9e325bf…`; `eb-garamond-latin-var.woff` `c8b62a78…`; `eb-garamond-italic-latin-var.woff` `eae69b13…`; `game.js` `4b1f9f5b3ffa699605700f8ce7456e6f2736c4ded7ceb359f4971e8d9f6ccd6e`.

## 4. Arquivos alterados (somente apresentação)

| Arquivo | Mudança |
|---|---|
| `index.html` | viewport sem `user-scalable=no`; Google Fonts → `preload` das fontes locais; `role="navigation"` nas abas; `role="status" aria-live="polite"` no toast |
| `styles/game.css` | `@font-face` no topo; bloco "M66 — Refinamento de interface, nível A" no fim (+102 linhas) |
| `assets/fonts/*` (novos) | 3 fontes WOFF + 2 licenças OFL + README com origem |
| `docs/memoria/ESTADO_ATUAL.md` | seção da Missão 66 |
| `QA/Missao_66_UI_Refinamento/` (novos) | `RELATORIO_MISSAO_66.md`, `HANDOFF.md`, `MATRIZ_23_PROBLEMAS_M65.md` |

## 5. Fontes: licenças e tamanho dos novos assets

- Licenças incluídas no commit: `assets/fonts/OFL-Cinzel.txt` (copyright "The Cinzel Project Authors", OFL 1.1) e `assets/fonts/OFL-EBGaramond.txt` (OFL 1.1); `assets/fonts/README.md` registra origem (`google/fonts`, commit `5026800714d07231937d92eb4cceabf06e05d74e`) e o processamento (`pyftsubset`, subconjunto latino, eixo de peso variável preservado). A OFL permite embutir e redistribuir com o jogo desde que o texto da licença acompanhe as fontes, o que está feito.
- Tamanho (bytes, conteúdo LF): `cinzel-latin-var.woff` 31.148; `eb-garamond-latin-var.woff` 68.724; `eb-garamond-italic-latin-var.woff` 72.128 → **fontes 172.000 B (≈168 KB)**; licenças 4.383 + 4.398; README 865. **Total de `assets/fonts/`: 181.646 B (≈177 KB)**. No Windows (CRLF) os três textos ocupam ~200 B a mais.
- Efeito líquido: remove a dependência de rede do Google Fonts; adiciona ~177 KB ao repositório e ao deploy. CSS: `styles/game.css` +102 linhas.
- Pendente: WOFF2 (~30% menor) não foi gerado porque o compressor Brotli não existe no ambiente e instalar dependências é proibido.

## 6. Navegação fixa e safe areas do iPhone

Implementação (`styles/game.css`, bloco M66, `@media (max-width:700px)`):

- `index.html` mantém `viewport-fit=cover` (com isso o conteúdo vai até as bordas e `env(safe-area-inset-*)` passa a valer).
- `#tabs` e `.combat-active #tabs`: `position:fixed; left:0; right:0; bottom:0` com `padding: 0 env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)`. O indicador de início do iPhone fica abaixo das abas, não sobre elas, e o modo paisagem respeita as laterais.
- Compensação no conteúdo: `#content{padding-bottom:calc(var(--nav-h) + max(20px, env(safe-area-inset-bottom,0px)) + 12px)}` e, no combate, `calc(var(--nav-h) + env(safe-area-inset-bottom,0px) + 6px)`, para a última linha de conteúdo não ficar sob a barra.
- `.toast` sobe acima da barra: `bottom: calc(var(--nav-h) + max(12px, env(safe-area-inset-bottom,0px)) + 8px)`.
- As regras anteriores de safe area (título, HUD, `#content` laterais e topo, modais, toast, `romar-discovery-text`) continuam como estavam (`safe-area-inset` aparece 22 vezes no CSS: 16 já existiam em `e0a24d0` e 6 são novas, na navegação, no conteúdo do combate e no toast).

**O que NÃO está comprovado:** em Chromium no Linux `env(safe-area-inset-*)` resolve para 0, então esta validação provou o layout sem inset, não o comportamento com notch/indicador de início. Também não foi testada a barra de endereço dinâmica do Safari (que muda a altura visível ao rolar). Precisa de iPhone físico (checklist na seção 9).

## 7. Testes executados

| Teste | Antes (e0a24d0) | Depois (M66) |
|---|---:|---:|
| Node `node --test tests/*.test.cjs` | 196/196 | 196/196 |
| Chromium completo, 9 specs (inclui `swamp-lord-phases.spec.cjs`: Senhor do Pântano, fases, habilidades, vitória, persistência) | 87/87 | 87/87 |
| `git diff --check` | — | passou |
| Build QA (`_qa/build.cjs`) em cópia descartável | — | passou |
| 4 classes × níveis 1/6/12 a 390 px: overflow, botão cortado, botão de combate abaixo da dobra | — | 12/12 sem ocorrências (antes e depois) |
| Larguras 320/375/390/430/1366: overflow horizontal | não | não |

Ambiente: Linux, Node 22, Playwright 1.63.0 (o runner do projeto fixa 1.62.1; usado wrapper externo `tools/run-browser.cjs` que repete o fluxo do runner sem a checagem de versão; nenhum teste ou config do repositório foi alterado). WebKit indisponível. `romar-combat` e `romar-playtest-quest` exigem histórico Git completo (usam `git show` de commits antigos).

## 8. Matriz dos 23 problemas da M65

Detalhe em `MATRIZ_23_PROBLEMAS_M65.md`. Resumo: **8 corrigidos** (#1 abas, #2 contraste, #3 inventário 320, #4 zoom, #5 navegação fixa, #7 barra de evento, #12 fontes, #18 botões +/−), **7 parciais** (#6 hierarquia, #8 rolagem, #10 CTA/onboarding, #11 habilidades/consumíveis, #13 desktop, #15 tokens, #17 foco/semântica), **8 adiados** (#9 recompensas, #14 emojis, #16 render/onclick, #19 seções vazias, #20 manifest, #21 áudio, #22 transições, #23 mapa), **0 rejeitados**. Todos os 4 P0 estão corrigidos; os adiados dependem de `game.js`, arte nova ou do nível B/C.

## 9. Checklist para o Codex (validar, commitar, publicar em QA)

Execute no worktree `C:\Users\jeffe\.codex\worktrees\pantano-v31-m64\ui-refinamento-m66`, em PowerShell:

1. **Conferir o estado:** `git status` e `git diff --stat`. Esperado: `index.html`, `styles/game.css`, `docs/memoria/ESTADO_ATUAL.md` modificados; `assets/fonts/` e `QA/Missao_66_UI_Refinamento/` novos. `src/game.js` não pode aparecer.
2. **Opcional, conferir contra o commit pronto:** `git fetch ..\M66_entrega\m66.bundle feature/ui-refinamento-m66:refs/remotes/m66/bundle` e `git diff --stat refs/remotes/m66/bundle -- index.html styles assets` (esperado: vazio, exceto fins de linha).
3. **Rodar as suítes com o runner oficial:**
   - `node --check src/game.js`
   - `node --test (Get-ChildItem tests -Filter '*.test.cjs' | Sort-Object Name | ForEach-Object FullName)` (esperado 196/196)
   - `node tests/browser/run.cjs chromium` (esperado 87/87) e `webkit`, se disponível.
   - `git diff --check`.
4. **Commit** (somente se tudo passar): `git add index.html styles/game.css assets/fonts docs/memoria/ESTADO_ATUAL.md QA/Missao_66_UI_Refinamento` e `git commit -m "Refine UI level A (M66): bottom nav, contrast, inventory 320px, zoom, local fonts"`. Não incluir `QA/Missao_62_Pantano_V3/`. Alternativa: usar o commit do bundle (`85c63a1`) com `git cherry-pick` e depois adicionar a documentação.
5. **Publicar em QA** (exige autorização explícita do proprietário para o push desta branch): `git push -u origin feature/ui-refinamento-m66`; esperar o deploy do projeto Cloudflare `a-ultima-lua-qa`. URL esperada (padrão da M64, não verificada): `https://feature-ui-refinamento-m66.a-ultima-lua-qa.pages.dev/`.
6. **Validar a URL por HTTPS:** HTTP 200; `styles/game.css` contém "M66 — Refinamento"; `assets/fonts/cinzel-latin-var.woff` servido (31.148 B); `index.html` sem `user-scalable=no`; console sem erros.
7. **Atualizar este HANDOFF** com o SHA do commit, o resultado das suítes no Windows e a URL.
8. **Playtest no iPhone/Safari (obrigatório, proprietário):** navegação inferior com a barra do Safari e o indicador de início (safe area); abas alcançáveis em todas as telas, inclusive após rolar; barra de evento em duas linhas no combate; botão Atacar e estado travado legíveis; inventário a 320/375 (sem corte); fontes Cinzel/Garamond carregando; zoom por pinça; território com o CTA antes das poções (exige Safari ≥ 15.4 por causa de `:has()`).
9. **Não fazer** merge em `main`/`qa-preview`, deploy de produção, nível B ou C sem autorização específica.

## 10. Links das evidências no Google Drive

Pasta da missão: https://drive.google.com/drive/folders/1G5-x_pIBtpgSY_n7r4RfV3VBEgiSlhlq (`A_Ultima_Lua/QA/Missao_66_UI_Refinamento`).

Documentos e pacote git:
- Relatório: https://drive.google.com/file/d/1_bviXpuPSA2szf8T2ix3XZE-SPrzTwUu/view
- Bundle: https://drive.google.com/file/d/1L88LH0ffYPuLWucR-CNQ3dcarJFzWYTi/view
- Patch: https://drive.google.com/file/d/119jHkwxvzenNyAe-56VNXZ4Vt_8VvtD9/view
- HANDOFF (versão anterior, substituída por este): https://drive.google.com/file/d/1C1b9MquJTDLdPnapLkusaanG-Qvdcz4u/view
- (os links do HANDOFF e da matriz atualizados estão na pasta da missão; ver o resumo final da sessão)

Comparativos antes (esquerda) × depois (direita), pasta https://drive.google.com/drive/folders/1ynYmY3U9DbfPBAxBpO938a-EPpQXhx_N

| Tela | 320 | 390 | 375 | 430 | 1366 |
|---|---|---|---|---|---|
| Exploração (território) | [320](https://drive.google.com/file/d/1fmXT42IG840J4lxA7LPGzYwqRTlYQ02e/view) | [390](https://drive.google.com/file/d/1mBdklsriYAcATn_EU-wF0Vqr2ul1wuzN/view) | [375](https://drive.google.com/file/d/14C3HIxKvxjim1tZxCR6Nqjuu0xqiveuz/view) | [430](https://drive.google.com/file/d/1vPNcEdJcuWDG0VG-GPcDi4K-ccnu4xaS/view) | [1366](https://drive.google.com/file/d/12OlBG0k92ceJpQIk0TgkixeiBKdiFu0Q/view) |
| Combate | [320](https://drive.google.com/file/d/1C-p8ZWqNbXC3kx3_Sn-o4HqZ12uMbQmS/view) | [390](https://drive.google.com/file/d/1QVFc4KuQdQzyLUCy3PCjw6Y8LxMXlwOb/view) | [375](https://drive.google.com/file/d/1WO0xT9FWThJlqKbw7GsFHeusxETAqWP8/view) | [430](https://drive.google.com/file/d/1kMZXKUO_ee9iPEcSyW_mfsuKdtRDKs5F/view) | [1366](https://drive.google.com/file/d/1taAjrw6QnbTYrzrsPiZWndsT4fIEJmoz/view) |
| Combate, turno travado | [320](https://drive.google.com/file/d/1YxmKHC4hQEsNzrw312KVsOEtdnyfiqLo/view) | [390](https://drive.google.com/file/d/1BP7q73aKxsxw-7cja7kUzEQ2gnCcxQ51/view) | [375](https://drive.google.com/file/d/1c6WtTcStYIUB_fKF1Dyzf_1k34GBcoKl/view) | [430](https://drive.google.com/file/d/1AZG-NyAOIK0uSWPOdWV8M8pqfgGFQVZ1/view) | [1366](https://drive.google.com/file/d/1DwzxJ1wfOA0fUgXKDLObk2SSEOTU1VBp/view) |
| Inventário (topo) | [320](https://drive.google.com/file/d/1w-NCKtvM7y4sIWma1st-m-xpsIA3_CHH/view) | [390](https://drive.google.com/file/d/1LbOXItTjvzKj6m795e_zn86-fmzlzoiu/view) | [375](https://drive.google.com/file/d/1V5sk6MIJL5vgMSIDRDJ-5q0jtdTt04QY/view) | [430](https://drive.google.com/file/d/1E-m_JjD6P6-gUCF09NC7DzGlRMzaP4Ln/view) | [1366](https://drive.google.com/file/d/1uKb6pb50XtXC9nnozaiHMLA1WRIR2CtA/view) |
| Inventário (mochila) | [320](https://drive.google.com/file/d/18_9GIVf--qhDCxGWWEwRNJpfXFEcDpP7/view) | [390](https://drive.google.com/file/d/1GDcjyRvXmAFIdHKDvjuWVgnWdZeMSecG/view) | [375](https://drive.google.com/file/d/1jl2PLYkJxaKQPmAwO6BIcfZQGTnhZuSp/view) | [430](https://drive.google.com/file/d/1z-XdVA5Ot7bhUnDdtf31zfeQIhK_mXC4/view) | [1366](https://drive.google.com/file/d/1IjFHiU1w00IrNpCU_ZLGQB3GPosLf4ya/view) |
| Status | [320](https://drive.google.com/file/d/1svjs_gow3vxYeNMXqAke134Z1AIZlxFf/view) | [390](https://drive.google.com/file/d/1gShXjuDXGIZbizhfjIsYVidC3fmmjPw5/view) | [375](https://drive.google.com/file/d/1NW5Z2QEEFnOrIhsdcV86IrCgXwV9k-Sg/view) | [430](https://drive.google.com/file/d/1LRq0UT8AnwLDO2W-Y9ACYbIAnr-OCICu/view) | [1366](https://drive.google.com/file/d/1oSOZG1EzSXA7bB5yrAOCrR2E2BcJ4t6y/view) |

Extras: Senhor do Pântano [390](https://drive.google.com/file/d/1MB_BGY_JpIwhtQgfhdbs_vJkCx_bDDaj/view) · [1366](https://drive.google.com/file/d/1i8JEWW2eJ0faEiv_6y3CZwtwq88WiSSf/view); Mapa [320](https://drive.google.com/file/d/1H3TlihsUTwj21a_PKqch7K0VBKGzeO7O/view) · [390](https://drive.google.com/file/d/1PYPgiQUvmcazomKd9-e0m1vs7vVdM_6l/view); Mercador [320](https://drive.google.com/file/d/1OjXyinp009YJ16ybzv8tslPP5d47iWP0/view) · [390](https://drive.google.com/file/d/1L-cEK7w_ZLGFgw8E8BEAR_3i1EMOfgbH/view); Título [390](https://drive.google.com/file/d/1sYnJoaxiAxUFa2eCex_lEf9QM5vIPDuz/view).

Logs e métricas (pasta https://drive.google.com/drive/folders/1Uf_c849RT2LusSHXWyz7GyFvxqeXnTRx): [métricas antes](https://drive.google.com/file/d/1WZY96jyFnzAC4PfjCJHc47lE166_XyrV/view) · [métricas depois](https://drive.google.com/file/d/1K1SsAt_ADz79wEBhEeVH375fJscArpkK/view) · [Node antes](https://drive.google.com/file/d/1DqC0h-Mb_tyXo9JmCWkSgf0osIZ5Mmnj/view) · [Node depois](https://drive.google.com/file/d/1P2956fmhLqyTY3f6hecKrBvjEsdWzQdV/view) · [Chromium antes](https://drive.google.com/file/d/1brEovlvvsf4DyILBPlhQ6B5E0MlWamiP/view) · [Chromium depois](https://drive.google.com/file/d/1zd4l4Ipj-dk8TWCxy3bGMh-mTEk5ZGFF/view).

Não enviado ao Drive: as capturas PNG originais antes/depois (~28 MB) e os comparativos restantes (título, mapa e mercador em 375/430/1366); todos estão em `M66_entrega\M66_evidencias.zip` no PC (8.681.456 B; excede o limite do conector). A pasta `_descartar_upload_convertido_errado` contém 12 arquivos que o Drive converteu em Docs por engano num primeiro envio; foram só movidos (não apagados) e podem ser removidos por você.

## 11. Pendências e fora do escopo

- Validação em Safari/iPhone físico e WebKit; safe areas com notch real; barra dinâmica do Safari.
- Commit, push e preview QA (aguardam o Codex e autorização de push).
- Itens adiados (seção 8): `game.js` (rótulos de poções, "Requer:" inline, cartão de vitória com moedas, seções vazias do inventário, aria-live do log), arte/ícones (SVG no lugar de emojis, manifest e `apple-touch-icon`), WOFF2, ações abaixo da dobra no desktop de 768 px, consolidação total de tokens.
- Nível B e C: não iniciados, por instrução.

## Retomada no Windows — Missão 66

Branch feature/ui-refinamento-m66, base e0a24d0358f4519f52f460775a8855ec11f376de. Referência funcional do Claude 85c63a135199b517355e480dd980451ea2067fc3 recuperada do bundle. HTML, CSS, fontes, licenças, relatório original e estado de memória conferem com a referência. O HANDOFF e a matriz do Drive contêm documentação posterior. Esta seção atualiza o checklist histórico acima.

Node 196/196, Chromium 87/87 e cenários do Pântano 24/24 no Windows com Playwright 1.62.1. Matriz de 60 combinações concluída, com cinco abas e Inventário/Status sem overflow. Teste complementar em 320 px confirmou o indicador, a distribuição de pontos, Equipar e Vender com inventário descartável. Zoom 2× e três fontes locais verificados em Chromium. O ZIP de capturas, matriz e logs está na pasta da missão no Drive (ID 1e4Pc9q3No6z_BOSmOWjGjKVXLdCgscbR).

WebKit em andamento nesta entrada. A conclusão abaixo deve prevalecer. Conferir windows-browser.log antes de repetir a suíte. Publicação em QA depende de autorização posterior. Safari físico da M66 aguarda playtest.

Validação concluída no Windows. WebKit 87/87 e Chromium 87/87 com Playwright 1.62.1, incluindo as fases do Senhor do Pântano. Zero falhas nas suítes completas. A candidata está pronta para solicitar push e preview exclusivamente no Cloudflare QA. Próxima ação: obter autorização para a publicação e depois validar no Safari físico. Para identificar o commit desta entrega na branch feature/ui-refinamento-m66, executar git log -1 --format=%H -- QA/Missao_66_UI_Refinamento/RELATORIO_FINAL_WINDOWS.md.
