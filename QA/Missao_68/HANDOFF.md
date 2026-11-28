# HANDOFF — M68 Combate cinematográfico

Base aprovada no iPhone pelo proprietário: da6b5047b7eedc2e35e1d08f100ad641736e6eb6. Branch local feature/combate-redesign-m68. As mudanças estão no worktree combate-redesign-m68 ao lado do checkout M66.

## Escopo e fontes
Opção B. A prancha 03_combate_hibrido.png orienta a ordem visual de inimigo, palco, jogador e ações. O manual V1 foi localizado e consultado. Esta errata substitui a afirmação histórica contrária da seção 5.2 do plano. A M66 já tem commit, QA e aprovação física. A M68 aguarda auditoria.

## Implementação local
Em src/game.js, somente o template de combate apresenta os glifos, os custos e estados existentes, seis miniaturas de consumíveis, o retrato da classe e a última entrada do histórico. Em styles/game.css, o bloco M68 organiza o HUD e preserva a navegação inferior. Os arquivos novos em assets/icons e assets/images/consumables/icons somam 12.824 bytes. Os glifos são próprios e as seis miniaturas derivam dos JPEGs do jogo.

## Validação
O contrato literal do botão Atacar bloqueado falhou na primeira rodada. O conteúdo original do botão foi restaurado. Node passou 196/196 após a correção. O primeiro teste do ritual identificou que a área dos comandos precisava de rolagem própria. A versão seguinte permite rolar os comandos e também o conteúdo externo quando o orçamento vertical é excedido.

O teste novo está em tests/browser/m68-layout.spec.cjs. Scripts, logs e comparações estão em QA/Missao_68. Ao retomar, conferir as últimas linhas dos logs e o diff antes de repetir testes. Suítes iniciadas em cópias descartáveis anteriores à última mudança de CSS devam ser identificadas como intermediárias. Falta a decisão artística sobre os ícones e a aprovação desta missão no Safari físico.

## Fechamento
Rodada final da candidata em Windows com Playwright 1.62.1: Node 196/196, Chromium 123/123 (5,8 min), WebKit 123/123 (8,3 min). Zero falhas finais. Playtest físico da M68 e aprovação artística dos ícones pendentes. Branch local feature/combate-redesign-m68 em da6b504, alterações não commitadas. Próxima ação autorizada: auditoria técnica e visual da candidata. Drive: https://drive.google.com/drive/folders/1QwwyPVJXJcQ8DE3ul3Wwt2sShyPwxlML
Tamanho final dos ícones e miniaturas após separar a lâmina do botão Atacar: 13.004 bytes. Consultar RELATORIO.md e os logs com sufixo final. Os logs sem esse sufixo são intermediários.

## Retomada e publicação QA — 2026-11-28

- Candidata recuperada no worktree `combate-redesign-m68`; base confirmada: `da6b5047b7eedc2e35e1d08f100ad641736e6eb6`.
- SHA-256 de `candidata-M68.zip` confere com o valor esperado: `856DE3F44E628ADD1751F5B32B8CFEE87810E1F3BC89C1F05B30E9CF9A24365A`. Os 14 arquivos de aplicação, teste e documentação selecionados foram conferidos; pacote e evidências temporárias permaneceram fora do commit.
- Commit M68: `13958951796531405d63c72cb21b55d1aceb56e4` (`Add M68 cinematic combat presentation`). Publicado somente em `origin/feature/combate-redesign-m68`; a referência remota foi confirmada com o mesmo SHA.
- Cloudflare Pages: preview `https://feature-combate-redesign-m68.a-ultima-lua-qa.pages.dev`; deployment `fdfa62a6-9c8c-4b5f-81e3-bacc5bc7612e`, estado `success`, ambiente `preview`, branch e SHA correspondentes ao commit acima. Produção segue na branch `main`; nenhum merge ou publicação de produção foi realizado.
- Verificação HTTPS: página, dois SVGs de combate e miniaturas WebP consultadas retornaram HTTP 200 com tipos de conteúdo esperados. Smoke visual no navegador: tela inicial abriu, quatro botões de classe e QA Debug presentes, sem erros de console e sem overflow horizontal na viewport observada. Não iniciou encontro nem alterou saves.
- Testes reutilizados após correspondência byte a byte do conteúdo com o pacote: Node 196/196, Chromium 123/123 e WebKit 123/123, conforme logs finais da candidata. Não houve nova execução das suítes nesta retomada.
- Pendências: playtest humano em iPhone/Safari e aprovação visual dos ícones continuam pendentes. Próximo passo: abrir a URL de preview no iPhone e revisar legibilidade dos glifos, poções, rolagem e comportamento com a barra dinâmica do Safari.
