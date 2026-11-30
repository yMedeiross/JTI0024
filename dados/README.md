# Dados

Nunca editado à mão: só o backend escreve aqui (fora a referência).

## Camadas

| Camada | Onde | Formato preferido | Quem escreve |
|---|---|---|---|
| Origem | Gerencial Geral (`../_GerencialGeral/dados/`), somente leitura, por SQL | SQLite (`.db`) | a carga diária do Gerencial Geral |
| Ouro | `dados/ouro/` | parquet, `.duckdb` ou JSON pequeno | `backend/calculo/` |
| Frontend | `frontend/dados.js` | `window.DADOS = {...}` | `backend/saida/` |
| Referência | `dados/referencia/` | CSV ou TSV pequeno, versionado | à mão, com revisão |

Este projeto não tem bronze nem prata: todas as fontes estão no Gerencial Geral. Faltou dado, coluna ou fonte? Pedir lá, não criar carga paralela aqui.

## Fontes

| Fonte | Banco no Gerencial Geral | Tabelas usadas |
|---|---|---|
| Piloto RS - 2026 | `ouro/1.2.1/piloto-rs-2026/` | <preencher ao usar> |

## Tabelas do ouro

| Tabela | Grão (o que é uma linha) | Gerada por |
|---|---|---|
| <preencher> | | |
