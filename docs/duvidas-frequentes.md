# Dúvidas frequentes

Fonte única de números e decisões do JTI0024. Atualizar na mesma tarefa que muda um número.

Os números saem de `backend/calculo/numeros.py` → `dados/ouro/numeros.json`. Leitura de 30/11/2026, base do Gerencial Geral carregada às 11:25.

## Recorte

- **Período:** 05/10 a 28/11/2026 (8 semanas, 40 dias de campo). Dado fixo.
- **O que é RS:** tudo que o Gerencial Geral classifica como RS (`projeto_tag = 'RS'`). Inclui 109 abordagens em Blumenau (SC), em 16 e 17/10, por decisão de 30/11/2026. O Oktoberfest (07 a 10/10) fica fora.
- **Público do deck:** diretoria. Termos: "Embaixador" (operação diz "Especialista"), "share da base", "meta".

## Números do piloto

| Número | Valor | Como é calculado |
|---|---|---|
| Abordagens realizadas | 11.532 | todas as linhas do RS no período |
| Pessoas abordadas | 10.996 | "Foi possível realizar a abordagem?" = Sim |
| Abordagens concluídas | 9.914 | abordou e compra para consumo próprio |
| Pediam JTI | 1.817 | origem do produto = JTI |
| Pediam concorrente | 8.097 | origem do produto = Concorrente |
| Conversões | 4.403 | pediam concorrente e a conversão foi realizada |
| Conversão | 54,4% | conversões ÷ pediam concorrente |
| Share da base inicial → final | 18,3% → 62,7% | pediam JTI ÷ concluídas → (pediam JTI + conversões) ÷ concluídas |
| Venda orgânica | 3.018 carteiras (60,4 milheiros) | carteiras de quem já pedia JTI |
| Venda do projeto | 5.188 carteiras (103,8 milheiros) | carteiras compradas nas conversões |
| Vendas adicionais | +172% | venda do projeto ÷ venda orgânica |
| PDVs, cidades do RS | 178 PDVs, 12 cidades | 4 dos PDVs são de Blumenau |
| Embaixadores por dia | 11,7 em média | pessoas distintas com abordagem no dia |

**Milheiro** = 1.000 cigarros = 50 carteiras de 20.

## Share da base por fabricante

Mesma regra do JTI0019: inicial = o que o consumidor pediu; final = o que levou; base = abordagens concluídas (9.914). JTI × concorrente vem do formulário; o fabricante do concorrente vem da marca do SKU pedido (`dados/referencia/fabricantes.csv`, cópia da tabela do agente master).

| Fabricante | Inicial | Final | Conversões perdidas |
|---|---|---|---|
| JTI | 18,3% (1.817) | 62,7% (6.220) | recebeu 4.403 |
| PMI | 51,0% (5.055) | 20,3% (2.017) | 3.038 |
| BAT | 29,3% (2.907) | 15,9% (1.575) | 1.332 |
| Ilegal | 1,3% (133) | 1,0% (102) | 31 |

- 2 abordagens têm SKU JTI marcado como concorrente no formulário (convertidas). Ficam fora das linhas de concorrente e contam no total; por isso PMI + BAT + Ilegal somam 4.401 conversões, não 4.403.
- A versão V0.1.0 usava o fabricante do cadastro de SKUs do Gerencial Geral (PMI 3.349, BAT 715). Trocado pela tabela de marcas em 30/11/2026: o cadastro não cobria Dunhill, Rothmans e Lucky Strike.
- **Pictograma do sell out:** 268,6 milheiros registrados nas abordagens concluídas (JTI orgânico + conversões + concorrente não convertido); 1 ícone ≈ 2,7 milheiros. Sem o projeto 22,5%; com o projeto 61,1%.

- **Oportunidade** (slide de Share) = soma do share dos concorrentes: 81,7% no início e 37,3% no final.
- **Atingimento por fabricante** = conversões ÷ abordagens de quem pediu o fabricante: PMI 60,1%, BAT 45,8%, Ilegal 23,3%.
- **Mapa do RS:** `backend/saida/mapa.py` mostra com zoom a região atendida (estado inteiro num quadro no canto), com os 12 municípios atendidos (código IBGE) pintados sobre a base `_uteis/RioGrandedoSul_MesoMicroMunicip.svg`. Blumenau (SC) não aparece. Os 12 municípios formam 3 polos (município a menos de 20 mil unidades do mapa de outro): Passo Fundo, Caxias do Sul e a região metropolitana de Porto Alegre. Cada polo recebe o ícone de PDV em 3D (`dados/referencia/pdv-icone-3d.svg`, cópia de `_uteis/PDV para Mapa - Icon 3d.svg`), posto em HTML sobre o mapa. No hover o ícone cresce 10% e abre à direita um popup; o clique fixa o popup e outro clique no mesmo ícone o solta (trocar de slide ou de idioma também solta; só um fica fixado por vez). O popup traz, com o número à esquerda e o nome à direita e uma linha entre os itens: cidades, PDVs, os 3 tipos de PDV mais comuns, segmentação do Roteiro BR e frequência média (visitas por PDV). Popup (soma das cidades do polo; `dados/ouro/mapa.json`): região metropolitana 146 PDVs, 3,6 visitas por PDV; Passo Fundo 20 PDVs, 1,7; Caxias do Sul 8 PDVs, 1,2. Soma 174 = 178 PDVs menos os 4 de Blumenau. No PPT vai só o ícone; o popup é do HTML.

## Decisões

- **Sem comparação com SPC**, exceto a conversão de Legend. Na comparação direta com o início do Regular, o RS fica abaixo em volume, conversão geral e abordagens por Embaixador (ver `_Analises/exploratoria.md`).
- **Legend RS × SPC:** conversão sobre quem pedia concorrente e recebeu a proposta do SKU. RS de 05/10 a 28/11; SPC = Regular + Expansão, de 22/09 a 28/11 (Shelf). Blue 51,0% × 27,6%; Yellow 39,1% × 27,8% (a base do Gerencial foi recarregada em 02/12 e o SPC do Yellow passou de 28,0% para 27,8%). Antes de setembro, no sistema anterior, o Regular convertia Legend entre 56% e 60%: fica fora do deck.
- **Qualitativo (fora do deck desde a V0.6.9, a pedido):** "Pesquisa Consumidor - Cigarro sem Sabor" (Gerencial Geral, `pesquisas.db`), 743 entrevistas no RS, 16/10 a 28/11/2026. Preço justo 86% (634 de 738, todos que responderam); voltaria a comprar 72% (289 de 399, quem provou); nota 7 ou mais 76% (304 de 402, quem provou). Fica fora: quem provou os dois prefere o Camel Regular em 63% (221 de 353). Os "66%" citados antes incluíam quem não provou o Legend. Análise completa: `_Analises/2026-11-30-pesquisa-consumidor-legend.md`.
- **Sem metas nem desempenho individual** no deck.
- **Abordagens concluídas no lugar de pessoas abordadas** (V0.6.0): funil, big numbers, projeção e fechamento usam abordagens concluídas (permitida e consumo próprio). O alcance projetado (`pessoas` no `numeros.json`) sempre foi calculado em abordagens concluídas.
- **Funil de abordagem:** concluídas 9.914 → consumidores de concorrentes 8.097 (81,7%) → convertidos 4.403 (54,4%).
- **Origem das conversões** (V0.6.6), sobre quem solicitou cada fabricante, conversões × não conversões: PMI 3.038 (60,1%) × 2.017 (39,9%); BAT 1.332 (45,8%) × 1.575 (54,2%); Ilegal 31 (23,3%) × 102 (76,7%). Só na PMI as conversões superam as não conversões.
- **Cores** no sell out: conversões sempre em verde; não conversões na cor do fabricante (PMI vermelho, BAT azul, ilegal cinza). No Share, o final da JTI é verde e o dos concorrentes, vermelho.
- **Fotos dos SKUs Legend:** `frontend/assets/skus/`, geradas de `_uteis/SKUs/`.
- **Fundo da capa** (V0.6.1): `frontend/assets/bg-verde-capa.webp` = `bg-verde-formas.webp` com desfoque gaussiano de 20 px (na tela de 1920) e véu preto de 35% (V0.6.2; antes 15%), sem mancha de luz atrás do texto. Respiração de 28 s; feixe de contraste a cada 11 s, atravessando em 2 s.
- **Desempenho** (V0.6.4, máquina fraca): fundo dos slides brancos (degradê do verde claro ao branco, V0.6.5) e mapa sem animação; brilhos tocam 2 vezes e param; pictograma de 100 carteiras revelado de uma vez; divisória com um feixe; feixe de contraste da capa pintado (sem `backdrop-filter`). Seguem contínuos: respiração e feixe da capa, as formas da divisória e a cor do share final da JTI.
- **Divisória** (V0.6.7): separador do deck de gerência do JTI0019 ("Seção" + título), no lugar da imagem verde; sem o subtítulo.
- **Vocabulário executivo** (V0.5.0): "PDVs" (EN "POS"), nunca "lojas"; "Atualmente" no lugar de "Hoje"; "A cada 10"; "Nossas Praças"; "consumidores de concorrentes"; "solicitar" e "escolher" no lugar de "pedir" e "levar"; "ante" nas comparações.
- **Visual:** componentes do deck da diretoria do JTI0019 (manchete H1/H2, big numbers, share da base por fabricante, pictograma de sell out, colunas), no tema JTI Geral. "Atingimento" = conversões ÷ pedidos de concorrente, como no JTI0019.

## Lote M (V0.10.0, 02/12/2026)

- **Funil de abordagem:** realizadas 11.532 → aceitaram 10.996 (95,4%; 536 não aceitaram) → consumo próprio 9.914 (90,2% dos que aceitaram; 1.082 são consumo de terceiro) → pediam concorrente 8.097 (81,7%; 1.817 já pediam JTI) → convertidos 4.403 (54,4%; 3.694 não converteram). Consumo próprio + terceiro = aceitaram (conferido no cálculo e na auditoria). No card "Abordagens concluídas" do slide 2 as três partes têm a mesma base, as 11.532 realizadas: concluídas 86,0%, consumo de terceiro 9,4% (1.082) e não permitiu a abordagem 4,6% (536), somando 100%.
- **Perfil dos PDVs (178):** frequência = visitas realizadas por PDV, contando os dias com abordagem aceita: média 3,3, de 1 a 13 (1 visita: 58; 2 a 4: 71; 5 ou mais: 49). Segmentação = classificação do Roteiro BR (`atributo_1`): atacar 67 (A e B), impulsionar 1 (C), defender 103 (E e F), não foco 7 (G e H). Tipo de PDV = `hierarquia_3` do cadastro: loja de conveniência, tabacaria e mini mercado são os três maiores; os demais (supermercado, banca de jornal, padaria, posto, bomboniere, bares) ficam em "Outros", detalhados na nota do slide. A versão V0.10.0 usava prioridade (alta/baixa) e tipo de rota (pré-venda/van), trocados em 02/12/2026.
- **Abordagens concluídas por segmentação e tipo do PDV** (V0.14.0, card abaixo do mapa e popups por região): cada abordagem concluída leva a classificação do PDV em que aconteceu; soma 9.914 nos dois recortes (conferido no cálculo). Segmentação: defender 6.805 (69%), atacar 2.595 (26%), não foco 508 (5%), impulsionar 6. Tipo: loja de conveniência 7.096 (72%), tabacaria 1.700 (17%), mini mercado 511 (5%), outros 607 (6%). Por região: metropolitana 9.251, Passo Fundo 503, Caxias do Sul 74; as 86 restantes são dos 4 PDVs de Blumenau (SC), fora do mapa.
- **Vendas por fabricante, sem × com Embaixador** (milheiros; no slide, "Vendas realizadas sem e com o 1.2.1" desde a V0.14.0): JTI 60,4 → 164,1 (+172%); PMI 127,4 → 55,5 (−56%); BAT 76,7 → 45,6 (−41%); Ilegal 4,1 → 3,4 (−17%). O total é o mesmo nos dois lados (268,6 milheiros). **Premissa:** quem converteu levou JTI no lugar do concorrente que pediu, então "sem Embaixador" devolve ao fabricante pedido as carteiras de JTI que ele levou; as 2 conversões de SKU JTI marcado como concorrente ficam fora da troca.
- **Custo (desde 02/12/2026, V0.13.0):** aparece só como dois big numbers, Custo por abordagem e Custo por conversão, no slide 6 (Sell out impactado); o slide de custo próprio está no código, fora da ordem. Notas fiscais do RS de outubro (R$ 175.887) e novembro (R$ 175.000) = R$ 350.887, copiadas de `config/custos.csv` do JTI0019 para `dados/referencia/custos.csv`. Dólar a R$ 5,70: US$ 61.559; por abordagem concluída US$ 6,21; por conversão US$ 13,98. As notas cobrem outubro e novembro inteiros e as abordagens vão de 05/10 a 28/11.
- **Slide de Share:** os 5 big numbers trazem abordagens concluídas, conversões, atingimento, PDVs e Embaixadores por dia (média do período, 12); a tabela ficou só com share inicial, final e delta (V0.10.1).

## Lote G (V0.11.0, 02/12/2026)

- **Share por SKU** (slide novo, depois do Share): ranking de produto com embalagem (modelo do design system JTI Geral). Dois rankings de 7 SKUs: JTI pelo share final e concorrentes pelo share inicial, cada um com inicial → final e delta, e a linha "Demais" (13 SKUs JTI: 7,5% → 13,6%; 76 de concorrentes: 44,6% → 21,1%). Inicial = SKU que o consumidor pediu; final = SKU que levou. Base: 9.914 abordagens concluídas. Cada SKU como vem da fonte, sem juntar variações. Maior ganho: Camel Legend Blue, de 1,9% para 13,6%. Maior perda: L&M First Cut Blue, de 11,3% para 5,1%.
- **Sankey de SKUs** (substitui o slide de Legend): fluxo do SKU de concorrente pedido para o SKU JTI levado, nas 4.403 conversões, com a embalagem de cada SKU. Aparecem pelo nome os 9 SKUs de concorrentes e os 8 SKUs JTI com mais conversões; os demais somam "Outros" (70 SKUs de concorrentes, 1.951 conversões; 11 SKUs JTI, 426). Camel Legend (Blue 1.158 + Yellow 369) = 1.527 conversões, 34,7% (a manchete "mais de 1 em cada 3" tem `assert`). Maior fluxo: L&M First Cut Blue → Camel Legend Blue, 524.
- **Fotos dos SKUs:** `backend/saida/skus_fotos.py` gera `frontend/assets/skus/<slug>.webp` e o bloco de `<img>` do `index.html`. JTI: embalagens do tema JTI Geral. Concorrentes: `_uteis/SKUs/`, com o nome do arquivo igual ao do SKU ("Chesterfield Terras Brasileiras" foi ligada ao "Chesterfield Original Terras Brasileiras"). Sem foto, o deck desenha um maço vazio (hoje todos os SKUs nomeados têm foto). O script corta a margem transparente de cada foto para os maços saírem do mesmo tamanho. Para completar, pôr a foto em `_uteis/SKUs/` e rodar `python backend/rodar.py`.
- **Atingimento do Legend** (RS × SPC: Blue 51,0% × 27,6%; Yellow 39,1% × 27,8%) saiu do deck em 02/12/2026, a pedido: os dois cards do pé do sankey foram removidos. Os números continuam no cálculo (`numeros.json`, chave `legend`). O Legend segue em destaque no sankey (fluxos em verde) e na manchete.

## Projeção

- **Premissas:** 20 Embaixadores fixos, 22 dias por mês, dezembro a maio. O ritmo sai do de novembro (13,2 por dia, 23,2 abordagens por Embaixador por dia) e chega ao do cenário em 3 meses, em linha reta.
- **Cenários (abordagens por Embaixador por dia):** Abaixo da meta 30; Meta 44; Otimista 50. **Conversão travada em 40% (a meta) nos três cenários e em todos os meses** (decisão de 02/12/2026; antes: 50%, 40% e 60%, subindo do ritmo de novembro). O alcance em abordagens concluídas e % não mudou; conversões e milheiros projetados mudaram.
- **Fumantes das cidades:** 452.625 nas 12 cidades do RS = população de 20 anos ou mais do Censo 2022 × taxa de fumantes do RS na PNS 2019 (IBGE). Blumenau não entra.
- **Alcance em 6 meses:** Abaixo da meta 13,7%; Meta 19,4%; Otimista 21,8%. São abordagens a fumantes sobre o total estimado; a mesma pessoa pode ser abordada mais de uma vez.
- **"Mais de 20%"** no título vale só no cenário Otimista. 20% dos fumantes adultos = 90.525 abordagens concluídas (linha tracejada do gráfico, V0.7.0).
- **Gráfico** (V0.7.0): abordagens concluídas acumuladas por mês; a área verde vai de Abaixo da meta a Otimista.

## Conferência

`backend/testes/auditoria.py` refaz o funil, as carteiras e o share final direto dos dois formulários de abordagem do RS (o de Blumenau usa o formulário do Oktoberfest), sem a base unificada, e compara com o `numeros.json`. Se diferir, o `rodar.py` para antes de gerar o `dados.js`.
