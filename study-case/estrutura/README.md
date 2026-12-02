# Estrutura

Sem bronze/prata/carga: todas as fontes vêm do Gerencial Geral, lidas por SQL em somente leitura (`README.md` do projeto). Fluxo:

```
Gerencial Geral (SQL, só leitura) → backend/calculo/numeros.py → dados/ouro/numeros.json
  → backend/saida/{mapa,skus_fotos,dados_js}.py → frontend/dados.js
  → frontend/{index.html,deck.js,deck.css} → empacotar_html → _ParaEnvio/RS-Apresentacao-V<x>.html
```
`backend/rodar.py` roda a cadeia na ordem e para na primeira falha. A auditoria independente fica em `backend/testes/auditoria.py`.

## Skills usadas, na ordem
`briefing` → `analista` (exploratória) → `plan-screen-with-ascii` (storyboard) → `apresentacao` (HTML) → `jti-designer` e `context-studycase` (JTI0019) → `empacotar-html`.

## Aprendizados
- Etapas 1 e 2 (análise e storyboard) aprovadas antes do HTML (`_Planejamento/storyboard.md`): as mudanças pós-revisão foram de conteúdo, não de layout base.
- `_Analises/` e `_uteis/` ficam no `.gitignore` (podem ter nome de PDV); o Git leva só código, docs e referência sem pessoa.
- Planos ficam em `_Planejamento/` e o histórico de versões na tabela do `README.md`.
