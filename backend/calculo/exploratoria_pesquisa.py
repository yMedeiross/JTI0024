"""Análise exploratória da pesquisa "Pesquisa Consumidor - Cigarro sem Sabor" (Camel Legend, piloto RS 1.2.1).

Lê o Gerencial Geral em somente leitura e imprime tabelas de texto. Não gera número de slide.
Uso: python backend/calculo/exploratoria_pesquisa.py > _Analises/pesquisa-consumidor.txt
"""
import csv
import re
import sqlite3
import sys
from collections import Counter
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
RAIZ = Path(__file__).resolve().parents[2]
GG = (RAIZ.parent / "_GerencialGeral" / "dados").as_posix() + "/"
con = sqlite3.connect(f"file:{GG}ouro/1.2.1/piloto-rs-2026/pesquisas.db?mode=ro", uri=True)
con.row_factory = sqlite3.Row
L = [dict(r) for r in con.execute("SELECT * FROM pesquisa_consumidor_cigarro_sem_sabor")]
COLS = list(L[0])

HABITO = "Qual cigarro você costuma fumar regularmente?"
OUTRO = "Outro cigarro:"
CONHECE = "Você conhece o novo lançamento de Camel, o Camel Legend?"
DIFERENCA = "Você sabe qual a diferença entre o Camel Legend e o Camel Regular?"
EMBALAGEM = "O quanto você gosta das embalagens de Camel Legend?"
PRECO = "O que você acha do preço do cigarro Camel Legend?"
FUMOU = "Você já fumou o Camel Legend?"
NOTA = "Qual nota você daria para o cigarro Camel Legend de 0 a 10?"
VOLTA = "Você voltaria a comprar o Camel legend?"
PQ_VOLTA = "Indique por qual motivo você voltaria a fumar Camel Legend:"
PQ_NAO = "Indique por qual motivo você não voltaria a fumar o Camel Legend:"
CORE = "Você já fumou o Camel regular (Tradicional Camel Core)?"
PREF = "Em comparação com o Camel regular Azul e Amarelo, qual cigarro você prefere?"
COMUNIC = "O que você acha da comunicação visual de Camel Legend?"
CLARA = "A comunicação deixa claro que Camel Regular e Camel Legend são cigarros diferentes?"
DESEJO = "O quanto estas embalagens despertam sua vontade de comprar esses produtos?"
bloco = lambda ini, fim: COLS[COLS.index(ini):COLS.index(fim) + 1]
MOTIVOS = bloco("A comunicação visual no ponto de venda chamou minha atenção", "Outro motivo, que te fez experimentar este cigarro:")
ATRIBUTOS = bloco("É de alta qualidade", "Proporciona satisfação suficiente ao fumar")
BARREIRAS = bloco("Se o preço fosse mais atrativo do que o cigarro que eu fumo atualmente", "Nada me faria experimentar este cigarro")

with open(RAIZ / "dados" / "referencia" / "fabricantes.csv", encoding="utf-8-sig") as f:
    MARCAS = sorted(((r["marca"].upper(), r["supercategoria"]) for r in csv.DictReader(f, delimiter=";")), key=lambda m: -len(m[0]))


def fabricante(r):
    texto = r[HABITO] if r[HABITO] != "Outro" else (r[OUTRO] or "")
    return next((fab for marca, fab in MARCAS if texto.strip().upper().startswith(marca)), "Não identificado")


for r in L:
    r["fab"] = fabricante(r)
    r["provou"] = (r[FUMOU] or "").startswith("Sim")
    r["legend_habito"] = r[HABITO].startswith("Camel Legend")
    r["grupo"] = ("Fuma Legend" if r["legend_habito"] else "Outro JTI" if r["fab"] == "JTI" else r["fab"])
    r["quinzena"] = "16/10 a 31/10" if r["data"] <= "2026-10-31" else "01/11 a 15/11" if r["data"] <= "2026-11-15" else "16/11 a 28/11"

CONC = [r for r in L if r["fab"] in ("PMI", "BAT", "ILEGAL")]
PROV = [r for r in L if r["provou"]]
NUNCA = [r for r in L if (r[FUMOU] or "").startswith("Não")]


def pc(n, d):
    return "-" if not d else f"{100 * n / d:.1f}%".replace(".", ",") + (" *" if d < 30 else "")


def tabela(titulo, cab, linhas):
    dados = [cab] + [[str(v) for v in l] for l in linhas]
    larg = [max(len(r[i]) for r in dados) for i in range(len(cab))]
    print(f"\n## {titulo}")
    for n, r in enumerate(dados):
        print("  ".join(c.ljust(w) if i == 0 else c.rjust(w) for i, (c, w) in enumerate(zip(r, larg))))
        if n == 0:
            print("  ".join("-" * w for w in larg))


def distribuicao(titulo, col, base=L):
    c = Counter(r[col] for r in base if r[col] not in (None, ""))
    n = sum(c.values())
    tabela(f"{titulo} (base {n})", ["Resposta", "n", "%"], [[k, v, pc(v, n)] for k, v in c.most_common()])


def marcadas(titulo, cols, base):
    n = sum(r[cols[0]] is not None for r in base)
    linhas = sorted(((c, sum(r[c] == "Sim" for r in base)) for c in cols), key=lambda x: -x[1])
    tabela(f"{titulo} (base {n}, mais de uma resposta)", ["Item", "n", "%"], [[k, v, pc(v, n)] for k, v in linhas])


def indicadores(base):
    """Os indicadores principais de um recorte, cada um sobre quem respondeu a pergunta."""
    def p(col, cond):
        resp = [r for r in base if r[col] not in (None, "")]
        return pc(sum(cond(r[col]) for r in resp), len(resp))

    notas = [int(r[NOTA]) for r in base if r[NOTA] not in (None, "")]
    ambos = [r for r in base if r["provou"] and r[CORE] == "Sim" and r[PREF]]
    return [len(base), p(CONHECE, lambda v: v == "Sim"), p(FUMOU, lambda v: v.startswith("Sim")),
            p(PRECO, lambda v: v == "O preço é justo"), len(notas),
            "-" if not notas else f"{sum(notas) / len(notas):.1f}".replace(".", ","),
            p(NOTA, lambda v: int(v) >= 7), p(VOLTA, lambda v: v == "Sim"),
            pc(sum(r[PREF] == "Prefiro o Camel Legend" for r in ambos), len(ambos))]


CAB = ["Recorte", "Entrev.", "Conhece", "Provou", "Preço justo", "Provaram c/ nota", "Nota média", "Nota 7+", "Recompra", "Prefere Legend"]


def recorte(titulo, chave, base=L, ordem=None):
    grupos = ordem or [k for k, _ in Counter(r[chave] for r in base).most_common()]
    tabela(titulo, CAB, [[g] + indicadores([r for r in base if r[chave] == g]) for g in grupos])


print("# Pesquisa Consumidor - Cigarro sem Sabor (Camel Legend, RS)")
print(f"{len(L)} entrevistas, {min(r['data'] for r in L)} a {max(r['data'] for r in L)}, "
      f"{len({r['cidade'] for r in L})} cidades, {len({r['ct'] for r in L})} PDVs, {len({r['data'] for r in L})} dias com coleta.")
print("* = base menor que 30: citar, não concluir.")

print("\n\n# 1. Painel geral")
tabela("Indicadores por público", CAB, [["Todos"] + indicadores(L), ["Fuma concorrente"] + indicadores(CONC),
       ["Fuma JTI (inclui Legend)"] + indicadores([r for r in L if r["fab"] == "JTI"])])
recorte("Por fabricante do cigarro que costuma fumar", "grupo",
        ordem=["PMI", "BAT", "ILEGAL", "Outro JTI", "Fuma Legend", "Não identificado"])

print("\n\n# 2. Quem respondeu")
distribuicao("Cigarro que costuma fumar", HABITO)
distribuicao("Quando respondeu 'Outro' (texto livre)", OUTRO)
distribuicao("Fabricante do cigarro habitual", "fab")
distribuicao("Cidade", "cidade")
distribuicao("Quinzena", "quinzena")

print("\n\n# 3. Conhecimento, embalagem, preço e comunicação (todos)")
for t, c in [("Conhece o Camel Legend", CONHECE), ("Sabe a diferença para o Camel Regular", DIFERENCA), ("Gosta das embalagens", EMBALAGEM),
             ("Preço", PRECO), ("Comunicação visual", COMUNIC), ("Comunicação deixa clara a diferença", CLARA)]:
    distribuicao(t, c)
distribuicao("Preço, só fumantes de concorrente", PRECO, CONC)
distribuicao("Preço, quem provou", PRECO, PROV)
distribuicao("Preço, quem nunca provou", PRECO, NUNCA)

print("\n\n# 4. Experimentação")
distribuicao("Já fumou o Camel Legend", FUMOU)
distribuicao("Já fumou o Camel Legend, só fumantes de concorrente", FUMOU, CONC)
marcadas("O que fez experimentar: todos que provaram", MOTIVOS, L)
marcadas("O que fez experimentar: fumantes de concorrente", MOTIVOS, CONC)
distribuicao("Outro motivo (texto livre)", "Descreva o outro motivo que te fez experimentar este cigarro:")
marcadas("Atributos percebidos: todos que provaram", ATRIBUTOS, L)
marcadas("Atributos percebidos: fumantes de concorrente", ATRIBUTOS, CONC)

print("\n\n# 5. Avaliação de quem provou")
distribuicao("Nota de 0 a 10", NOTA)
notas = [int(r[NOTA]) for r in L if r[NOTA] not in (None, "")]
tabela(f"Faixas de nota (base {len(notas)})", ["Faixa", "n", "%"],
       [[nome, sum(a <= x <= b for x in notas), pc(sum(a <= x <= b for x in notas), len(notas))]
        for nome, a, b in [("9 e 10", 9, 10), ("7 e 8", 7, 8), ("0 a 6", 0, 6)]])
distribuicao("Voltaria a comprar", VOLTA)
distribuicao("Por que voltaria", PQ_VOLTA)
distribuicao("Por que não voltaria", PQ_NAO)
distribuicao("Por que voltaria, só fumantes de concorrente", PQ_VOLTA, CONC)
distribuicao("Por que não voltaria, só fumantes de concorrente", PQ_NAO, CONC)
recorte("Por versão provada", FUMOU, PROV, ["Sim, o azul", "Sim, o amarelo", "Sim, os dois"])

print("\n\n# 6. Legend x Camel Regular")
distribuicao("Já fumou o Camel Regular", CORE)
distribuicao("Preferência: todos que responderam (inclui quem nunca provou o Legend)", PREF)
distribuicao("Preferência: provou os dois", PREF, [r for r in PROV if r[CORE] == "Sim"])
distribuicao("Preferência: nunca provou o Legend", PREF, NUNCA)
distribuicao("Preferência: provou os dois e fuma concorrente", PREF, [r for r in PROV if r[CORE] == "Sim" and r["fab"] in ("PMI", "BAT", "ILEGAL")])
distribuicao("Preferência: provou os dois e fuma outro Camel/Winston", PREF, [r for r in PROV if r[CORE] == "Sim" and r["grupo"] == "Outro JTI"])
distribuicao("Por que é indiferente (texto livre)", "Porque para você é indiferente?")

print("\n\n# 7. Quem nunca provou")
marcadas("O que faria experimentar: todos que nunca provaram", BARREIRAS, L)
marcadas("O que faria experimentar: fumantes de concorrente", BARREIRAS, CONC)
distribuicao("As embalagens despertam vontade de comprar", DESEJO)
distribuicao("As embalagens despertam vontade, fumantes de concorrente", DESEJO, CONC)
distribuicao("Outro motivo (texto livre)", "Outro motivo:")

print("\n\n# 8. Recortes")
recorte("Por cidade", "cidade")
recorte("Por quinzena", "quinzena", ordem=["16/10 a 31/10", "01/11 a 15/11", "16/11 a 28/11"])
recorte("Por conhecimento prévio", CONHECE, ordem=["Sim", "Não"])

print("\n\n# 9. Qualidade do dado (interno)")
por_pdv = Counter(r["ct"] for r in L)
top = sum(n for _, n in por_pdv.most_common(10))
iguais = Counter((r["ct"], r["datahora"][:16]) for r in L)
tabela("Conferências", ["Item", "Valor"], [
    ["PDVs com coleta", len(por_pdv)], ["Entrevistas nos 10 PDVs com mais coleta", f"{top} ({pc(top, len(L))})"],
    ["Mesmo PDV no mesmo minuto (entrevistas a mais)", sum(n - 1 for n in iguais.values() if n > 1)],
    ["Fuma Legend, mas diz nunca ter fumado", sum(r["legend_habito"] and not r["provou"] for r in L)],
    ["Não respondeu se já fumou o Legend", sum(r[FUMOU] in (None, "") for r in L)],
    ["Respondeu preferência sem ter provado o Legend", sum(bool(r[PREF]) and not r["provou"] for r in L)],
    ["Quem provou e não marcou nenhum atributo", sum(r["provou"] and r[ATRIBUTOS[0]] is not None and all(r[c] != "Sim" for c in ATRIBUTOS) for r in L)],
])
# PDVs com 15 entrevistas ou mais: respostas muito diferentes do total pedem conferência de campo (sem nome: código interno)
grandes = [ct for ct, n in por_pdv.most_common() if n >= 15]
tabela("PDVs com 15 entrevistas ou mais (código anônimo)", CAB,
       [[f"PDV {i + 1:02d}"] + indicadores([r for r in L if r["ct"] == ct]) for i, ct in enumerate(grandes)])
assert len(PROV) + len(NUNCA) + sum(r[FUMOU] in (None, "") for r in L) == len(L)
