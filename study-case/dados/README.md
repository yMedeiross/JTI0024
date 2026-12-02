# Dados

Fontes: Gerencial Geral (piloto RS, Legend em SPC, IBGE por distrito, fabricante do SKU) e `dados/referencia/` (custos, fabricantes, ícone). Nunca copiar o banco; ler por SQL somente leitura.

## Regras de cálculo que valeram
- **Funil:** realizadas 11.532 → aceitaram 10.996 → consumo próprio 9.914 (concluídas) → pediam concorrente 8.097 → convertidos 4.403 (54,4%). `assert conv <= pediu_conc <= concluidas <= abordadas <= realizadas` e `abordadas == concluidas + terceiro`.
- **Base única:** o share usa as abordagens concluídas; no card de abordagens as 3 partes usam as realizadas (86,0% + 9,4% + 4,6% = 100%).
- **Share inicial = SKU pedido; final = SKU levado;** delta em p.p. SKUs sempre separados, como vêm da fonte.
- **Sell out:** 1 milheiro = 50 carteiras; "sem o projeto" devolve ao fabricante pedido a carteira JTI que cada convertido levou (o total é igual nos dois casos).
- **Projeção:** conversão travada em 40% nos três cenários; só as abordagens por dia mudam (30, 44 e 50).
- **Custo:** notas fiscais do RS (R$ 350.887, outubro e novembro) a R$ 5,70/US$ → US$ 61.559; ÷ concluídas = US$ 6,21; ÷ conversões = US$ 13,98. As notas cobrem os meses inteiros e o corte é 05/10–28/11: risco declarado na nota do slide.

## Armadilhas
- Perfil dos PDVs: `segmentacao_1` vazia em ~90% das linhas; a segmentação certa veio do Roteiro BR (`atributo_1`) e o tipo do cadastro (`hierarquia_3`). A primeira versão usava prioridade e tipo de rota e foi trocada.
- PDV sem tipo cadastrado quebrou o `assert`: criar o balde "SEM TIPO" em vez de deixar `None`.
- Uma recarga do Gerencial mudou o share do SPC Yellow (28,0 → 27,8): documentar em `docs/duvidas-frequentes.md` quando a recarga mexe em número já apresentado.
- 4 PDVs fora do RS (Blumenau/SC) entram no total de PDVs, não nos polos; o `assert` compara a soma dos polos com as lojas do RS.
