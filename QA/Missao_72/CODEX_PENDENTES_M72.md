# M72 — Operações pendentes para o Codex (Windows)

Motivo: o ambiente cloud do Claude (verificado em 30/11/2026) não tem: shell no Windows, WebKit, acesso a registry.npmjs.org/cdn.playwright.dev (proxy 403), conta GitHub vinculada (sem push), nem Cloudflare. Nada abaixo foi executado por ele. Balanceamento mantido; implementação não refeita.

Worktree: C:\Users\jeffe\.codex\worktrees\estabilizacao-m70\cripta-sangrenta-m72  (branch feature/cripta-sangrenta-m72)

## 1. Suítes de navegador (instalação isolada, sem tocar package.json do jogo)
```powershell
git status --short            # conferir só arquivos da M72
node tests/browser/run.cjs chromium
node tests/browser/run.cjs webkit
```
Se o runner pedir Playwright 1.62.1 ausente, instalar fora do repositório:
```powershell
$pw="$env:TEMP\pw1621"; mkdir $pw; cd $pw; npm init -y; npm i playwright@1.62.1 --save-exact
$env:PLAYWRIGHT_BROWSERS_PATH="$pw\browsers"; npx playwright install chromium webkit
# voltar ao worktree e apontar o runner (NODE_PATH=$pw\node_modules) conforme tests/browser/run.cjs
```
Rodar 2x cada (gate do M70: 124/124 em ambos). Em falha: no máx. 2 abordagens por falha; não alterar expectativa só para ficar verde; registrar evidência.

## 2. Verificações específicas M72
- Lorde Draven: asas encostam nas bordas do sprite; conferir sem corte em 320/375/390 (evidências visuais do Claude em Chromium no Drive).
- Acessibilidade dos controles: botões de ação/CONTINUAR visíveis e tocáveis nas 4 classes no mapa Cripta (em 1366x768 ficam abaixo da dobra — comportamento pré-existente).
- Rodar `node QA/Missao_72/cripta-visual.cjs` (se aplicável) em Chromium e, adaptando o launcher, WebKit.

## 3. Commit/push exclusivos na M72 (autorizado pelo proprietário, só após as suítes verdes)
```powershell
git add src/game.js styles/game.css tests/persistence.test.cjs tests/crypt-m72.test.cjs assets/images/backgrounds/cripta_sangrenta_arena_v1.webp assets/images/enemies/crypt/*_combat_v1.webp QA/Missao_72
git commit -m "M72: integra arena e sprites da Cripta Sangrenta; Arauto comum e Vampiro Anciao minichefe"
git push origin feature/cripta-sangrenta-m72
```
Não fazer merge, não tocar main/produção/outras branches.

## 4. Preview Cloudflare QA
Obter a URL do preview da branch M72 e confirmar por HTTPS: status 200; HTML contém a Cripta; os 7 .webp respondem 200 com content-type image/webp e tamanhos 156938/180104/212518/226378/236786/322424/220200 B; smoke jogável (nova partida -> mapa Cripta -> batalha). Registrar URL e SHAs no RELATORIO/HANDOFF e subir ao Drive.
