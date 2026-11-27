# Missão 64 — Pântano Podre V3.1

## Resultado

Arena V3.1 aprovada na instrução da missão, integrada em branch isolada `feature/pantano-v3-1-qa-m64`, base `f59f5544705ac75d5dc94e5b7effc839436a8360`. Commit funcional `3e42ae1b1d1224350c5477cb421035c241ef01de`. O único ajuste funcional troca `MAPS[1].arenaBackground` para o WebP novo; os seis inimigos, HUD, mecânicas, balanceamento, persistência e outros territórios não foram editados. A arena V2, o primeiro conceito V3 e o PNG V3.1 de origem foram preservados. Não houve merge nem alteração em `main` ou produção.

Preview QA jogável: https://feature-pantano-v3-1-qa-m64.a-ultima-lua-qa.pages.dev/ . A branch remota apontou para o commit acima. O Cloudflare respondeu HTTP 200 e serviu o novo fundo, os seis sprites, `src/game.js`, `styles/game.css`, QA Debug e `index.html`; os 11 arquivos comparáveis por SHA-256 coincidiram com os assets/objetos Git locais. `index.html` continha o QA Debug. O smoke Chromium remoto criou personagem descartável, abriu o Senhor do Pântano, confirmou o fundo V3.1, imagens carregadas, ausência de overflow/erros e ataque efetivo. Evidências: `https-integrity.json`, `https.log`, `smoke-https.json`, `smoke-https.log`, `senhor-publicado-390.png`.

O painel administrativo Cloudflare pediu autenticação repetidamente. Por isso não foi obtido o ID interno do deployment nem confirmado seu estado pelo painel; a publicação do conteúdo foi verificada diretamente por HTTPS. A URL de branch é mutável em futuros pushes. Safari/iPhone físico ainda requer playtest humano.

## Arte e desempenho

| Arquivo | Dimensões | Tamanho | SHA-256 |
|---|---:|---:|---|
| `QA/Missao_64_Pantano_V31/pantano_arena_v3_1_original_aprovada.png` | 1672×941 | 2.331.166 B | `DF42A52841C05B6069161ECA7458177315F8C1A1031044344D5C5C6B3A098862` |
| `assets/images/backgrounds/pantano_podre_arena_v3_1.webp` | 1672×941 | 207.110 B | `BDFB348A393C75911D5789C9372CDB69274E5D985507D607E5AFDDB922636180` |
| Arena V2, preservada | 1086×1448 | 446.540 B | `8C7E5E65C8574965869D5756741EBB8149F3C0C1DA3DE3DCAA31B133DD410CF5` |

WebP foi codificado localmente com FFmpeg/libwebp `quality=88`, `compression_level=6`, em 1672×941, yuv420p. Redução: **91,1%** ante o PNG V3.1 e **53,6%** ante o JPEG V2. SSIM total frente ao PNG: **0,981256**. Inspeção direta de PNG e WebP não mostrou perda perceptível; os 24 cenários Chromium também renderizaram o WebP. Teste de `Image.decode()` no mesmo Chromium local, 12 amostras em memória por formato com Blob URL novo a cada amostra: PNG mediana 18,45 ms, média 20,08 ms; WebP mediana 16,60 ms, média 16,73 ms (`decode-chromium.json`). Esses tempos não medem rede, Safari, GPU móvel nem FPS de jogo. [Apple documenta suporte WebP a partir do Safari 14](https://developer.apple.com/documentation/safari-release-notes/safari-14-release-notes); o aparelho real continua pendente.

## Testes

| Teste | Resultado | Evidência |
|---|---:|---|
| `node --check src/game.js` e scripts de QA | passou | execução local |
| Node completo | 196/196 | `node.log` |
| Chromium completo | 87/87 | `chromium.log` |
| Senhor do Pântano: fases, habilidades, vitória, persistência | passou, incluído nos 87 | `chromium.log`, teste `swamp-lord-phases.spec.cjs` |
| Pântano: seis inimigos × 320, 375, 390, 1366 px | 24/24 | `swamp.log`, `screenshots/`, JSONs por cenário |
| HTTP e SHA dos assets publicados | 12/12 HTTP 200; 11/11 hashes comparáveis | `https-integrity.json` |
| Combate remoto com QA Debug | passou | `smoke-https.json` e captura |

Os 24 cenários usaram encontros reais iniciados pelo QA Debug em contextos descartáveis; verificaram arte carregada, enquadramento, orientação, `object-fit: contain`, ausência de overflow/erros e ataque. A inspeção visual incluiu Troll do Lodo em 390 px, Ogro de Guerra em 375 px, Senhor do Pântano em 320 e 1366 px, além de duas comparações lado a lado com a V2. Mago e inimigos aparecem inteiros, com pés no terreno, controles legíveis e contraste suficiente nas capturas observadas. Não houve modificação de sprite ou adição de sombra artificial; as sombras existentes e o contato com o terreno permaneceram coerentes nas amostras. Capturas automatizadas não substituem inspeção no Safari físico.

## Arquivos e pendências

Commit funcional: `src/game.js`, WebP em `assets/images/backgrounds/`, PNG aprovado preservado em `QA/Missao_64_Pantano_V31/`. Logs, scripts e capturas de auditoria permanecem no laboratório local e foram separados do commit funcional. As alterações não rastreadas de outras missões no checkout de origem foram preservadas. O runner Chromium criou também artefatos locais `QA/Missao_62_Pantano_V3/` neste novo worktree; não foram incluídos no commit.

Pendências: playtest físico no Safari/iPhone (legibilidade, fluidez, carregamento e orientação); ID/status administrativo do deployment Cloudflare. Não declarar aprovação final de produção antes disso. O teste de chefe usa QA Debug e não prova desbloqueio territorial por progressão normal. O URL de QA não publica produção.
