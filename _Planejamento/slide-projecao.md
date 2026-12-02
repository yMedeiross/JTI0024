# Slide de projeção (esboço ASCII)

Slide único de potencial. Se a diretoria gostar, as análises são aprofundadas depois. Textos em PT; a versão EN é a que o diretor lê.

```
┌──────────────────────────────────────────────────────────────────────────────────────────────────┐
│ PROJEÇÃO                                                                              [logo JTI] │
│ Nosso projeto pode chegar a mais de 20% dos fumantes das regiões em apenas 6 meses               │
│                                                                                                  │
│  % dos fumantes das cidades atendidas (acumulado)         COMO CADA CENÁRIO FOI MONTADO          │
│                                                           20 Especialistas fixos, 22 dias/mês    │
│  22% |                                    ● 22%  Otimista                                        │
│  20% |- - - - - - - - - - - - - - - - - -●- - -           ┌─ Otimista ─────────────────────────┐ │
│  18% |                              ●   ● 19%  Meta       │ 50 abordagens por dia · 22%        │ │
│  16% |                             ●                      │ 98,8 mil fumantes abordados        │ │
│  14% |                        ●   ●   ● 14%  Abaixo       │ 47,8 mil conversões · 1.126 milh.  │ │
│  12% |                       ●   ●                        └────────────────────────────────────┘ │
│  10% |                  ●       ●                         ┌─ Meta ─────────────────────────────┐ │
│   8% |                 ●   ●                              │ 44 abordagens por dia · 19%        │ │
│   6% |            ●   ●                                   │ 87,8 mil fumantes abordados        │ │
│   4% |       ●●  ●                                        │ 29,7 mil conversões · 701 milh.    │ │
│   2% |  ●●●                                               └────────────────────────────────────┘ │
│      +---+----+----+----+----+----+                       ┌─ Abaixo da meta ───────────────────┐ │
│        dez  jan  fev  mar  abr  mai                       │ 30 abordagens por dia · 14%        │ │
│                                                           │ 62,1 mil fumantes abordados        │ │
│                                                           │ 25,6 mil conversões · 602 milh.    │ │
│                                                           └────────────────────────────────────┘ │
│                                                                                                  │
│ Como lemos: 452,6 mil fumantes estimados nas 12 cidades atendidas no RS (população do Censo 2022 │
│ × taxa de fumantes do RS na PNS 2019, IBGE). O percentual compara as abordagens a fumantes com   │
│ esse total; a mesma pessoa pode ser abordada mais de uma vez. É uma projeção, não um resultado.  │
│ Os cenários saem do ritmo de novembro e chegam ao ritmo-alvo em 3 meses.                         │
└──────────────────────────────────────────────────────────────────────────────────────────────────┘
```

## Pontos do gráfico (% acumulado dos fumantes)

| Cenário | dez | jan | fev | mar | abr | mai |
|---|---|---|---|---|---|---|
| Otimista | 2,1 | 5,1 | 9,3 | 13,5 | 17,7 | 21,8 |
| Meta | 1,9 | 4,7 | 8,4 | 12,0 | 15,7 | 19,4 |
| Abaixo da meta | 1,6 | 3,7 | 6,2 | 8,7 | 11,2 | 13,7 |

## Como cada cenário foi considerado

| | Abaixo da meta | Meta | Otimista |
|---|---|---|---|
| Especialistas (HC) | 20 | 20 | 20 |
| Abordagens por Especialista por dia | 30 | 44 | 50 |
| Conversão (sobre quem pede concorrente) | 50% | 40% | 60% |
| Abordagens em 6 meses | 72.271 | 102.134 | 114.933 |
| Abordagens a fumantes em 6 meses | 62.131 | 87.805 | 98.808 |
| Conversões em 6 meses | 25.554 | 29.729 | 47.778 |
| Volume adicional (milheiros) | 602 | 701 | 1.126 |

Base fixa do piloto: 86,0% das abordagens são a fumantes (consumo próprio), 70,2% pedem concorrente, 1,18 carteira por conversão. Ponto de partida: novembro (13,2 Especialistas por dia, 23,2 abordagens por Especialista por dia).

## Decisões e cuidados

- **Eixo Y é o acumulado de fumantes abordados**, porque o título fala em "chegar a 20% em 6 meses". As abordagens por mês ficam na tabela de cenários.
- **"Mais de 20%" só vale no cenário Otimista (21,8%).** A Meta chega a 19,4%. O "pode chegar" cobre isso, mas quem ler os cartões verá a diferença.
- **A conversão não muda o alcance**, só as conversões e o volume adicional. A Meta usa 40%, abaixo dos 52,8% de novembro.
- **Denominador:** só as 12 cidades do RS. Blumenau (SC, 16 e 17/10) conta como RS no resultado do piloto, mas não entra na projeção.
- **Os pontos do gráfico foram calculados à mão** a partir das tabelas da exploratória; na montagem do deck eles passam a sair do backend, com conferência.
