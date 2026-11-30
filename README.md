# JTI0024 - RS Apresentação

<Uma frase: o que o projeto entrega e para quem (gerência, diretoria).>

**Tema de marca:** jti-geral · **Período dos dados:** <de a> · **Status:** em andamento

## Como rodar

```powershell
python -m venv .venv
.venv\Scripts\pip install -r requirements.txt
.venv\Scripts\python backend\rodar.py
```

Saída: `frontend/index.html` (abre com duplo clique). Versão de envio: skill `empacotar-html` → `_ParaEnvio/<Nome>-V<X.Y.Z>.html` (versionamento em `knowledge/sistema/versionamento.md` do master).

## Dados

Todas as fontes vêm do **Gerencial Geral** (`../_GerencialGeral/dados/`), lidas em somente leitura e por SQL. O projeto não tem bronze, prata nem carga própria.

| Fonte | Onde no Gerencial Geral | Grão |
|---|---|---|
| Piloto RS - 2026 | `ouro/1.2.1/piloto-rs-2026/<categoria>.db` | <a definir por tabela usada> |

Camadas, formatos e tabelas do ouro: [dados/README.md](dados/README.md). Números e decisões: [docs/duvidas-frequentes.md](docs/duvidas-frequentes.md).

## Versões entregues

| Versão | Data | Apresentação / para quem | O que mudou |
|---|---|---|---|
| V0.1.0 | <dd/mm/aaaa> | rascunho | <primeira versão> |

## Estrutura

Segue a skill `project-structure` do agente master (Gerencial Geral → ouro → frontend; pastas com `_` são de pessoas e ficam fora do Git quando têm dado).
