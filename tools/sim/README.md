# Simulador de combate (base da M74)
Carrega o `src/game.js` real numa VM; não copia fórmulas e não altera o jogo.
- `node tools/sim/run.cjs 600`: vitória/turnos por classe, inimigo e perfil (resultados.json)
- `node tools/sim/sensibilidade.cjs`: peso das premissas do robô e custo da derrota
- `node tools/sim/calibrar.cjs 9`: busca (retomável) dos multiplicadores que levaram aos valores atuais; apague calibracao.json antes de recomeçar
- `node tools/sim/verificar.cjs`: mede o jogo como está (verificacao.json)

Premissas: robô cura abaixo de 40%, usa a habilidade mais forte, NÃO reage a golpes anunciados
(valores de chefe tendem a ser pessimistas); sem Romar, Onda Sombria, XP em dobro e armadilhas;
distribuição de pontos em `SIM_BUILDS`; Arqueiro e Cavaleiro não gastam turno com buff; forja só a partir do nível 5; equipamento gerado pelo próprio `generateItem`.
