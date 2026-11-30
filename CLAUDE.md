# JTI0024 - RS Apresentação

Projeto JTI que usa o plugin `jti-consumer` (agente master). Responder em pt-BR.

- Estrutura: skill `project-structure`. Todas as fontes vêm do Gerencial Geral (somente leitura, por SQL): não há `bronze/`, `prata/` nem `backend/carga/`. Consulta em `backend/calculo/` → `dados/ouro/` → `frontend/`; `backend/rodar.py` roda tudo na ordem.
- Números e decisões: `docs/duvidas-frequentes.md`, atualizado na mesma tarefa que muda um número.
- Planos em `_Planejamento/` (skill `to-tickets`); análises em `_Analises/`; envio em `_ParaEnvio/`.
- Tema de marca: JTI Geral (skill `jti-designer`). Visual vem do design system do tema, nunca de um dashboard antigo. Só a logo da JTI.
- Não ler `dados/` inteiro nem planilhas; usar o `dados/README.md`.
- Nada de nome de PDV, pessoa ou consumidor no Git. Segredos só no `.env`.
- "Especialista", nunca "promotor"; abordagens concluídas e não concluídas, nunca "válidas".
- Commits em Conventional Commits; push só com pedido.
