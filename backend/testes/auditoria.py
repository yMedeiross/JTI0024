"""Auditoria independente: refaz os números principais direto do formulário do RS (ouro do Gerencial Geral),
sem a base unificada usada no cálculo, e compara com dados/ouro/numeros.json."""
import json
import sqlite3
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
GG = (RAIZ.parent / "_GerencialGeral" / "dados").as_posix() + "/"
D = json.loads((RAIZ / "dados" / "ouro" / "numeros.json").read_text(encoding="utf-8"))

con = sqlite3.connect(f"file:{GG}ouro/1.2.1/piloto-rs-2026/abordagem.db?mode=ro", uri=True)
# O RS tem dois formulários de abordagem (o de Blumenau, 16 e 17/10, usa o formulário do Oktoberfest).
FORMS = ("atendimento_abordagem_rs", "atendimento_abordagem_oktoberfest")
ONDE = f"WHERE data BETWEEN '{D['periodo']['ini']}' AND '{D['periodo']['fim']}'"
conta = lambda cond="1": sum(con.execute(f"SELECT COUNT(*) FROM {t} {ONDE} AND ({cond})").fetchone()[0] for t in FORMS)
soma = lambda col: sum(con.execute(f'SELECT SUM(CAST("{col}" AS REAL)) FROM {t} {ONDE}').fetchone()[0] or 0 for t in FORMS)

ORIGEM, CONVERTEU = '"Confirme a origem do produto:"', '"A conversão foi realizada com sucesso?"'
esperado = {
    "realizadas": conta(),
    "abordadas": conta("\"Foi possível realizar a abordagem?\" = 'Sim'"),
    "concluidas": conta("\"Está comprando para consumo próprio?\" = 'Sim'"),
    "terceiro": conta("\"Foi possível realizar a abordagem?\" = 'Sim' AND \"Está comprando para consumo próprio?\" = 'Não'"),
    "pediu_jti": conta(f"{ORIGEM} = 'JTI'"),
    "pediu_conc": conta(f"{ORIGEM} = 'Concorrente'"),
    "conv": conta(f"{ORIGEM} = 'Concorrente' AND {CONVERTEU} = 'Sim'"),
}
for chave, valor in esperado.items():
    assert D["funil"][chave] == valor, f"{chave}: deck {D['funil'][chave]} != formulário {valor}"
assert D["volume"]["cart_conv"] == round(soma("Quantas carteiras foram compradas?"))
assert D["volume"]["cart_org"] == round(soma("Quantas carteiras JTI foram compradas:"))
assert D["share"]["fin"] == round(100 * (esperado["pediu_jti"] + esperado["conv"]) / esperado["concluidas"], 1)
print(f"auditoria ok: {len(esperado) + 3} números conferem com o formulário")
