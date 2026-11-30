# M73 — Oficina do Senhor Lucas e Fabricação (branch experimental feature/forja-m73)

Base: 5e5b4a3e5ccf528a7976aba0f1fe827768842d81 (M72 aprovada). Status: EXPERIMENTAL — gates de Actions/WebKit/preview não verificados por mim (ver Ressalvas).

## Especificações históricas recuperadas (PERSISTENCE.md / PROJECT-CHECKPOINT.md)
- Lucas e a Forja já existiam: descoberta no Pântano, materiais (Sucata, Essência, Fragmento Refinado, Lodo Viscoso, Escama da Grande Mãe), desmontagem, conhecimento permanente da receita do Anel (20/30/45/65/100% por vitória elegível contra o Devorador).
- Aprovado para o Anel: slot accessory, custo-base 6 Lodos, 2 Escamas, 3 Sucatas, 2 Essências. Fragmento Refinado não obrigatório (futuro: melhorar raridade).
- NÃO aprovado (continua fora): distribuição de raridade, propriedades finais, afixos, Veneno, Paralisia, Bênção da Grande Mãe.

## Implementado
- Fabricação funcional na Oficina (Pântano), UI mobile-first no Design System V1: cartões de receita com custo atual/necessário, tela de confirmação (custo, atributos, requisitos), FABRICAR/CANCELAR, alvos de toque ≥44 px.
- Atomicidade e proteções: confirmação consumida antes de escrever; revalida receita, classe, materiais e prévia; gravação única (mesma transação da desmontagem); falha de storage preserva materiais/itens/uid; toque duplo não duplica; recusa fora da oficina; receitas por classe; Anel só após descoberta.
- Reaproveita materiais existentes; nenhum novo drop; revisitação: Lodo/Escamas só no Pântano, Sucata/Essência/Refinado vêm de desmontar equipamentos de qualquer território.
- Sem schema novo (itens com origin:"craft"); saves anteriores compatíveis; itens fabricados são desmontáveis, e desmontar rende menos que o custo (sem ciclo de lucro).

## Receitas (resultado determinístico, raridade fixa "raro", escala do Pântano; PROPOSTA — aguarda aprovação)
| Receita | Custo | Atributos |
|---|---|---|
| Varinha da Forja de Lucas (Mago) | 5 Essência + 2 Lodo | +11 Magia |
| Vestes Arcanas da Forja (Mago) | 6 Essência + 3 Lodo | +6 Magia, +19 MP, +3 Def |
| Arco da Forja (Arqueiro) | 5 Sucata + 2 Lodo | +11 Força |
| Armadura da Forja (Arqueiro/Guerreiro/Cavaleiro) | 6 Sucata + 3 Lodo | +8 Def, +22 HP |
| Espada da Forja (Guerreiro) | 5 Sucata + 2 Lodo | +9 Força, +4 Agi |
| Espada Sagrada da Forja (Cavaleiro) | 5 Sucata + 2 Lodo | +11 Força |
| **Anel da Grande Mãe Lua** (qualquer classe) | **6 Lodo + 2 Escamas + 3 Sucata + 2 Essência (aprovado)** | +6 Força, +6 Defesa, +11 HP (provisório; sem afixo/Veneno/Paralisia/Bênção) |
Requisitos: nível 5, atributo de classe como drops raros do Pântano.

## Decisões de design para aprovação
1. Atributos/custos das 8 receitas base e raridade fixa "raro" do Anel (alternativa: distribuição de raridade com Refinado).
2. Propriedades finais do Anel (Veneno/Paralisia/Bênção exigem mecânicas novas de combate).
3. Se receitas base devem ser aprendidas por descoberta em vez de liberadas com a Forja.
4. Descartado nesta missão (conforme ordem): aprimoramento, encantamento, novas regiões, aumento de dificuldade.

## Requisitos obrigatórios da M74 (registrados)
- Simulador automatizado de combates com as fórmulas reais.
- Rebalanceamento dos 4 territórios e 4 classes (considerando o poder dos itens fabricados).
- Contador persistente de comuns derrotados na Cripta para liberar o Vampiro Ancião.
- Liberação do Lorde Draven após derrotar o Vampiro Ancião.
- Vitórias necessárias definidas pela progressão anterior (proposta inicial: 15).

## Testes
- Node: 207/207 (clone da branch, container). 5 testes novos M73; 2 testes existentes atualizados de forma explícita (catálogo 1→9 receitas; "indisponível" → "craftable") por serem a mudança pretendida.
- Validação visual Chromium (container): 16 cenários (4 classes × 320/375/390/1366): lista, confirmação, pós-fabricação; 0 erros JS, 0 overflow, botões ≥44 px. Evidências: forja-visual-resultados.json e evidencias/.
- Chromium/WebKit pinados (2 execuções) e preview Cloudflare: ver Ressalvas.

## Ressalvas de validação
- Actions e preview Cloudflare não verificáveis do meu ambiente (proxy bloqueia). Preview esperado: https://feature-forja-m73.a-ultima-lua-qa.pages.dev/ (não confirmado).
- WebKit e playtest em iPhone físico pendentes.
