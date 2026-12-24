# Simulador de combate (base da M74)
Carrega o `src/game.js` real numa VM; não copia fórmulas e não altera o jogo.
- `node tools/sim/run.cjs 600`: vitória/turnos por classe, inimigo e perfil (resultados.json)
- `node tools/sim/sensibilidade.cjs`: peso das premissas do robô e custo da derrota
- `node tools/sim/calibrar.cjs`: procura ajustes só em memória (proposta, depende de aprovação)

Premissas: robô cura abaixo de 40%, usa a habilidade mais forte, NÃO reage a golpes anunciados
(valores de chefe tendem a ser pessimistas); sem Romar, Onda Sombria, XP em dobro e armadilhas;
distribuição de pontos em `SIM_BUILDS`; equipamento gerado pelo próprio `generateItem`.
