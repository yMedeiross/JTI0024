# Frontend

Motor `apresentacao.js/css` (cópia do motor do plugin) + `deck.js` (IIFE com o mapa `SLIDES`, `ORDEM` e helpers `L(pt,en)`, `fmt`, `src(id)`) + `deck.css` + `exportar-pptx.js` (dom-to-pptx). 11 slides: capa, share, SKUs, onde, conversão, sell out, sankey, potencial, projeção, fechamento, obrigado.

## O que funcionou
- **Peças repetidas** (`bn` big number, `faixa`, `rk`, `coluna`, `nota`): cada slide é uma função curta; slide novo = função + id em `ORDEM`.
- **Logos e fotos só via `<img>` no `index.html`** (div `#logos`): o empacotador embute só o que o HTML cita. `skus_fotos.py` reescreve o bloco entre os marcadores `<!-- skus:inicio/fim -->`.
- **Ranking de produto** (`.rk7`): 1º item maior, demais zebrados, embalagem à esquerda, delta em p.p. à direita.
- **Sankey de SKUs:** top 9 de concorrentes e top 8 JTI + "Outros"; foto do SKU ao lado do nome; maço vazio quando não há foto.
- **Mapa com popup** (slide "onde"): SVG do RS + ícones HTML sobre 3 polos; popup lateral com número à esquerda e rótulo à direita, linha entre itens; clique fixa, novo clique solta, Enter/Espaço também; um por vez (`codigos/popup-fixavel.js`).
- **Estado de UI some ao trocar de slide:** `ir()` dispara `CustomEvent('slide')` e o popup escuta.

## Armadilhas
- `.ap-palco` é o palco fora da tela da exportação: esconder o que é só hover (`.pdv-pop{display:none}`), senão entra no PPT e infla o overflow medido.
- Popups absolutos escondidos geravam "overflow" falso (onde:93/235); medir com eles em `display:none`.
- O cache do navegador de teste serviu um `index.html` velho e quebrou `src('PDV-ICONE')`: recarregar antes de concluir que é bug.
- Pedido de "mais texto no card" tira altura da tabela vizinha (flex:1): na V0.12.2 a tabela de share passou da borda do card quando o card de abordagens ganhou 2 linhas. Medir os dois.
- Texto longo na unidade do big number (`milheiros JTI`) quebra no inglês com 5 colunas: reduzir a unidade (`.jm-bns.q5 .jm-bn b .un`).
- Foto que encosta na moldura parece sobreposta: manter a imagem a ~85% da altura do item.
