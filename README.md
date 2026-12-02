# JTI0024 - RS Apresentação

Deck de 8 slides com o resultado e o potencial do piloto 1.2.1 no Rio Grande do Sul, para a diretoria aprovar o RS como projeto regular. Apresentado pelo gerente do Comercial RS em 02/12/2026.

**Tema de marca:** jti-geral · **Período dos dados:** 05/10 a 28/11/2026 · **Status:** em andamento

## Como rodar

```powershell
python -m venv .venv
.venv\Scripts\pip install -r requirements.txt
.venv\Scripts\python backend\rodar.py
```

Saída: `frontend/dados.js`. Para ver o deck em desenvolvimento, sirva a pasta `frontend/` (`python -m http.server --directory frontend`); o HTML empacotado abre com duplo clique. O arquivo abre direto na apresentação (F11 para tela cheia). No rodapé, ao lado do número da página: baixar o PPT editável e trocar PT/EN. Versão de envio: skill `empacotar-html` → `_ParaEnvio/<Nome>-V<X.Y.Z>.html` (versionamento em `knowledge/sistema/versionamento.md` do master).

## Dados

Todas as fontes vêm do **Gerencial Geral** (`../_GerencialGeral/dados/`), lidas em somente leitura e por SQL. O projeto não tem bronze, prata nem carga própria.

| Fonte | Onde no Gerencial Geral | Grão |
|---|---|---|
| Piloto RS - 2026 | `sistema/gerencial.db` · `abordagens`; `ouro/1.2.1/piloto-rs-2026/abordagem.db` e `pesquisas.db` | 1 abordagem; 1 entrevista |
| Legend em SPC | `sistema/gerencial.db` · `abordagens` (Regular e Expansão) | 1 abordagem |
| Fumantes por cidade | `prata/ibge.db` · `territorio_distritos` | 1 distrito |
| Fabricante do SKU | `prata/skus.db` · `skus` | 1 SKU |

Camadas, formatos e tabelas do ouro: [dados/README.md](dados/README.md). Números e decisões: [docs/duvidas-frequentes.md](docs/duvidas-frequentes.md).

## Versões entregues

| Versão | Data | Apresentação / para quem | O que mudou |
|---|---|---|---|
| V0.1.0 | 30/11/2026 | rascunho para revisão (Jaime e Jéssica) | primeira versão: 8 slides, PT/EN |
| V0.2.0 | 30/11/2026 | rascunho para revisão | visual do deck da diretoria do JTI0019: share da base por fabricante, pictograma de sell out, big numbers; fabricante pela tabela de marcas |
| V0.3.0 | 30/11/2026 | rascunho para revisão | 9 slides: slide de Share no formato do deck de gerência do JTI0019, capa e divisória em verde, mapa do RS com os municípios atendidos |
| V0.4.0 | 30/11/2026 | rascunho para revisão | capa com novos textos e verde na janela toda; fundo e gráficos animados; mapa com zoom na região atendida |
| V0.5.0 | 30/11/2026 | rascunho para revisão | revisão de vocabulário (PT/EN) e pictograma de pessoas no slide de conversão |
| V0.6.0 | 30/11/2026 | rascunho para revisão | funil desenhado, colunas solicitaram × converteram, cores no Share, fotos dos SKUs Legend, passar slide só nas extremidades |
| V0.6.1 | 30/11/2026 | rascunho para revisão | capa: fundo desfocado com véu preto, respiração mais lenta, feixe largo de contraste |
| V0.6.2 | 30/11/2026 | rascunho para revisão | capa: sem a mancha de luz atrás do texto, véu preto de 35% |
| V0.6.3 | 30/11/2026 | rascunho para revisão | Share: final da JTI em tamanho fixo e cor mais lenta; tabela preenche o slide e a nota fica no pé |
| V0.6.4 | 30/11/2026 | rascunho para revisão | desempenho em máquina fraca: fundo branco e mapa parados, menos animações, feixe da capa sem filtro |
| V0.6.5 | 30/11/2026 | rascunho para revisão | fundo em degradê; Cobertura com mapa maior e big numbers ao lado (dias de operação no lugar de semanas) |
| V0.6.6 | 30/11/2026 | rascunho para revisão | sell out: conversões × não conversões por fabricante; logos PMI e BAT corrigidas |
| V0.6.7 | 30/11/2026 | rascunho para revisão | divisória no modelo de seção do JTI0019 |
| V0.6.8 | 30/11/2026 | rascunho para revisão | slide de Legend: nome e período da pesquisa de consumidor |
| V0.6.9 | 30/11/2026 | rascunho para revisão | slide de Legend só com o atingimento; pesquisa de consumidor fora do deck |
| V0.7.0 | 30/11/2026 | rascunho para revisão | Projeção: área verde entre os cenários, eixo em abordagens concluídas e cards abaixo do gráfico |
| V0.7.1 | 30/11/2026 | rascunho para revisão | slide final "Obrigado - 1.2.1" (10 slides) |
| V0.8.0 | 30/11/2026 | rascunho para revisão | o arquivo abre direto na apresentação; botões de baixar PPT e idioma no rodapé, ao lado da página |
| V0.8.1 | 30/11/2026 | rascunho para revisão | PPT: textos quebram como na tela, big numbers com unidade sem sobrepor o título |
| V0.9.0 | 02/12/2026 | lote P da avaliação dos superiores | capa nova (1.2.1 - Rio Grande do Sul, período, Comercial & Trade); pictograma com 2 verde claro e 4 verde; projeção com conversão travada em 40%; fechamento sem "próximo passo" |
| V0.10.0 | 02/12/2026 | lote M da avaliação dos superiores | Share com 5 big numbers; funil com aceitação e consumo próprio × terceiro; perfil dos PDVs (frequência, segmentação, tipo); vendas por fabricante sem × com Embaixador; novo slide de custo (11 slides) |
| V0.10.1 | 02/12/2026 | ajustes do lote M | Share sem as colunas duplicadas; segmentação do Roteiro BR (atacar, impulsionar, defender, não foco) e tipo de PDV; slide de custo em stand by (deck volta a 10 slides) |
| V0.11.0 | 02/12/2026 | lote G da avaliação dos superiores | slide novo de share inicial e final por SKU com delta; sankey de SKUs no lugar do slide de Legend (atingimento do Legend em destaque); 11 slides. Custo e mapa seguem em stand by |
| V0.11.1 | 02/12/2026 | ajustes do lote G | share por SKU em ranking de produto (7 de cada lado, com embalagem); sankey com os 9 + 8 SKUs principais, fotos e Outros |
| V0.11.2 | 02/12/2026 | ajustes do lote G | fotos de 4 SKUs adicionadas (falta o Kent Pro Blue); sankey sem os cards de Legend, com o gráfico maior |
| V0.11.3 | 02/12/2026 | início do mapa | ícone de PDV em 3D sobre os 3 polos verdes do mapa; fotos de SKU cortadas para o mesmo tamanho (L&M Blue, Chesterfield Blue, Dunhill of London Red); foto do Kent Pro Blue |
| V0.12.0 | 02/12/2026 | mapa interativo | ícone de PDV com hover (+10%) e popup à direita com cidades, PDVs, top 3 tipos, segmentação e frequência média de cada polo |
| V0.12.1 | 02/12/2026 | popup do mapa | clique fixa o popup e outro clique solta; layout com número à esquerda, nome à direita e linhas separando os itens |
| V0.12.2 | 02/12/2026 | ajustes finais | card de Abordagens concluídas (slide 2) com consumo de terceiro e não permitiu a abordagem; tabela de share e fotos do ranking de SKUs sem sobreposição |
| V0.13.0 | 02/12/2026 | custo no sell out | slide 6 (Sell out impactado) ganha os big numbers Custo por abordagem (US$ 6,21) e Custo por conversão (US$ 13,98); o slide de custo próprio fica de fora |
| V0.13.1 | 02/12/2026 | custo no sell out | big numbers de custo sem a linha da conta (US$ ÷ abordagens ou conversões) |
| V0.14.0 | 02/12/2026 | abordagens na cobertura | card de abordagens concluídas por segmentação e tipo abaixo do mapa e nos popups por região (popup em 2 colunas); "antes" do pictograma em verde claro; "Vendas realizadas sem e com o 1.2.1" com divisor entre fabricantes |
| V1.0.0 | 02/12/2026 | versão da apresentação | V0.14.0 aprovada e fechada como V1 (HTML e PPT em PT/EN) |

## Estrutura

Segue a skill `project-structure` do agente master (Gerencial Geral → ouro → frontend; pastas com `_` são de pessoas e ficam fora do Git quando têm dado).
