# Missão 68 — Combate cinematográfico

## Candidata local para auditoria
Base M66 aprovada no iPhone pelo proprietário, da6b5047b7eedc2e35e1d08f100ad641736e6eb6. Branch feature/combate-redesign-m68. A candidata está em alterações locais sobre essa base. O pacote candidata-M68.zip reúne os arquivos de aplicação e teste com caminhos relativos e o patch dos arquivos rastreados. SHA-256 do pacote 856DE3F44E628ADD1751F5B32B8CFEE87810E1F3BC89C1F05B30E9CF9A24365A.

## E0–E5 — Design e implementação
A base foi isolada em um novo worktree. O manual V1 e a prancha 03 orientaram o layout. A cópia PLANO_M68_secao_5_2_revisada.md corrige a informação histórica sobre a disponibilidade do manual. A opção B concentra a mudança de JavaScript no HTML produzido por renderBatalhaTab. O HUD do adversário fica acima do palco. O retrato da classe, seu HP, MP e efeitos ficam junto ao chão da arena. A ação primária usa vermelho e lâmina própria. A linha mais recente do histórico permanece disponível com o histórico recolhido. Os símbolos das doze habilidades acompanham nomes, custos e descrições ou motivos de bloqueio. Seis miniaturas WebP de 96 px derivam das poções existentes. O conjunto novo de artes de interface ocupa 13.004 bytes. Os ícones são submetidos à avaliação artística.

Os seletores CSS do redesign são limitados ao combate ativo. O diff funcional abrange src/game.js, styles/game.css, assets/icons e assets/images/consumables/icons. A configuração Playwright inclui o novo m68-layout.spec.cjs. A suíte anterior permanece íntegra. Os arquivos em QA/Missao_62_Pantano_V3 neste worktree são saídas da suíte histórica do chefe.

## E6–E8 — Interface real e acessibilidade
Matriz de Mago, Guerreiro, Cavaleiro e Arqueiro × níveis 1, 6 e 12 × cinco larguras. Cada cenário verifica três habilidades com custo visível, seis poções, abertura/fechamento do histórico, último evento e overflow horizontal. Os fluxos de chefe usam as regressões existentes. A validação complementar preparou estados descartáveis e testou recarga de habilidade, MP insuficiente, turno bloqueado, zero e uma poção, zoom de página 2×, Sobrecarga e escolha de Romar. O teste de teclado confirmou a passagem de Atacar a Fugir. Atacar apresentou contraste mínimo de 7,08:1 no gradiente ativo e 10,67:1 bloqueado.

Medidas de altura no Chromium, em pixels CSS, para o Mago de nível 12 contra o Senhor do Pântano com seis poções. O resumo do histórico, a barra de eventos, as margens, o aviso mais recente e a navegação também consomem altura.

| Viewport | Arena com HUD | Ações básicas | Habilidades | Seis poções | Histórico recolhido | Navegação | Excesso no conteúdo externo |
|---|---:|---:|---:|---:|---:|---:|---:|
| 320 × 568 | 292 | 44 | 116 | 180 | 48 | 57 | 51 |
| 375 × 667 | 360 | 44 | 92 | 156 | 48 | 57 | 1 |
| 390 × 844 | 412 | 44 | 92 | 144 | 48 | 57 | 0 |
| 430 × 844 | 412 | 44 | 78 | 144 | 48 | 57 | 0 |
| 1366 × 768 | 577 | 44 | 126 | 98 | 50 | 46 | 0 |

O conteúdo dos comandos pode rolar dentro do dock. O conteúdo externo também aceita rolagem em celular. A altura disponível varia com dvh, a barra dinâmica do navegador, o zoom, as fases e os comandos extras. Os ensaios do ritual e do chefe verificam esses comandos em estados específicos. A tabela representa a formação descrita, e o excesso externo zero pode coexistir com rolagem dentro do dock.

Na primeira rodada, o SVG dentro de Atacar alterou o contrato literal do botão bloqueado. O ícone passou ao CSS e o teste original voltou a passar. Em uma rodada intermediária, o painel dos comandos ultrapassava a área visível no ritual. O dimensionamento flexível e a rolagem interna corrigiram o problema.

## E9 — Evidências e próxima decisão
Comparativos M66 à esquerda e M68 à direita nas cinco larguras, prancha de iconografia e logs estão na pasta da M68 no Drive. Cada suíte de navegador da rodada final reúne 87 testes anteriores, 24 cenários de seis inimigos do Pântano e 12 testes de classe/nível com cinco larguras cada. O runner utilizou cópias locais descartáveis em portas próprias. Alguns coletores históricos filtram a porta 4179 e têm alcance reduzido fora dela. O ensaio complementar de acessibilidade verificou erros HTTP e recursos no encontro exercitado.

Revisar no iPhone a legibilidade dos glifos, a distinção entre poções, a rolagem vertical entre arena e dock, as barras do Safari e o gesto de pinça. A aprovação física da M66 pertence à base. O playtest da M68 está pendente. A publicação em QA requer autorização.

Rodada final da candidata em Windows com Playwright 1.62.1: Node 196/196, Chromium 123/123 (5,8 min), WebKit 123/123 (8,3 min). Zero falhas finais. Playtest físico da M68 e aprovação artística dos ícones pendentes. Branch local feature/combate-redesign-m68 em da6b504, alterações não commitadas. Próxima ação autorizada: auditoria técnica e visual da candidata. Drive: https://drive.google.com/drive/folders/1QwwyPVJXJcQ8DE3ul3Wwt2sShyPwxlML
