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
| Piloto RS - 2026 | `sistema/gerencial.db`; `ouro/1.2.1/piloto-rs-2026/` | `abordagens`; `atendimento_abordagem_rs`, `atendimento_abordagem_oktoberfest`, `pesquisa_consumidor_cigarro_sem_sabor` |
| Legend em SPC | `sistema/gerencial.db` | `abordagens` |
| Fumantes por cidade | `prata/ibge.db` | `territorio_distritos` |
| Fabricante e equipe | `prata/skus.db`; `prata/involves.db` | `skus`; `abordagens` (só contagem de pessoas, sem nome) |
| Custo do projeto | `dados/referencia/custos.csv` (cópia das 2 linhas do RS de `../JTI0019 - Legend/config/custos.csv`) | notas fiscais de outubro e novembro, em reais |

## Tabelas do ouro

| Tabela | Grão (o que é uma linha) | Gerada por |
|---|---|---|
| `numeros.json` | um arquivo com todos os números do deck (funil, share, volume, cidades, semanas, Legend, pesquisa, projeção) | `backend/calculo/numeros.py` |
