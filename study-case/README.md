# Study case · JTI0024 - RS Apresentação

**Projeto:** deck de 11 slides (HTML único + PPT editável, PT/EN, 1920×1080) com o resultado e o potencial do piloto 1.2.1 no Rio Grande do Sul, para a diretoria (lê só inglês) aprovar o RS como projeto regular.
**Tema:** jti-geral · **Dados:** 05/10 a 28/11/2026 · **Apresentado:** 02/12/2026 · **Última versão:** V0.13.1 (fechar como V1 depende da aprovação do usuário)

## Linha do tempo
| Quando | O que aconteceu |
|---|---|
| 30/11 | Briefing, análise exploratória, storyboard e 8 slides (V0.1 a V0.8), com o visual do deck da diretoria do JTI0019 |
| 01–02/12 | A revisão dos superiores vira 15 mudanças, organizadas em lotes P, M e G; cada lote é uma versão aprovada antes do próximo |
| 02/12 | Sankey de SKUs, ranking de share com embalagem, mapa com 3 polos e popup fixável, custo como 2 big numbers (V0.9 a V0.13) |

## Índice
[estrutura](estrutura/README.md) · [frontend](frontend/README.md) · [backend](backend/README.md) · [dados](dados/README.md) · [tecnologias](tecnologias/README.md) · [regras](regras/README.md) · [marca-e-analise](marca-e-analise/README.md) · [codigos](codigos/)

## Principais aprendizados
1. **Mudanças em lotes P/M/G, uma versão por lote:** 15 pedidos viraram versões revisáveis uma a uma, sem refazer o que já estava aprovado (histórico em `_Planejamento/briefing.md`).
2. **Número nunca digitado no JS:** `numeros.py` → `numeros.json` → `dados.js`, com `assert` de que as partes somam o todo (funil, PDVs dos polos, tipos de PDV). O `assert` do tipo de PDV falhou com `None` e levou ao balde "SEM TIPO".
3. **PPT editável precisa de conferência própria:** o DOM pode estar certo e o PPT, não. Receptor local + PowerPoint COM em somente leitura (`backend/testes/`) acharam texto fora do slide e sobreposições.
4. **O navegador de teste não faz hover real:** hover foi validado por foco e clique, e o usuário foi avisado para testar com mouse.
5. **Stand by é válido:** o slide de custo e o mapa ficaram em espera por decisão do usuário; o custo acabou como 2 big numbers em outro slide, e o código do slide próprio ficou fora da `ORDEM`.

## O que levar para o master
1. Fluxo de revisão em lotes P/M/G com versão por lote → `knowledge/sistema/`.
2. Receptor de PPT + `conferir_ppt.ps1` (texto fora/sobreposto no PowerPoint) → `dashboards/slides/` e skill `apresentacao`.
3. Ranking de produto com embalagem (`rk7`) e sankey de SKUs com foto → `design-system.md` do jti-geral.
4. Popup de mapa fixável (hover + clique + teclado) → `dashboards/core/` ou `ui-ux-jti`.
5. Mapa do RS com polos por proximidade (`mapa.py`) → receita do `agente-bi`.
6. Evento `slide` no motor `apresentacao.js` (soltar estados ao trocar de slide) → `dashboards/slides/`.
7. Vocabulário "Embaixador" para a diretoria e "abordagens concluídas": já estão no glossário; só confirmado.
