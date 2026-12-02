"""Análise exploratória: Piloto RS × início do Regular SPC (mesmas 8 semanas de vida).

Lê o Gerencial Geral em somente leitura e imprime tabelas de texto. Não gera número de slide.
Uso: python backend/calculo/exploratoria.py > _Analises/exploratoria.txt
"""
import sqlite3
import sys
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
GG = (Path(__file__).resolve().parents[3] / "_GerencialGeral" / "dados").as_posix() + "/"

# Semana 1 começa na segunda-feira. Regular a partir de março (fevereiro foi só ação de Carnaval).
JANELAS = {"RS": ("RS", "2026-10-05", "2026-11-29"), "REG": ("Regular", "2026-03-02", "2026-04-26")}

con = sqlite3.connect(f"file:{GG}sistema/gerencial.db?mode=ro", uri=True)
for nome, arq in {
    "rs": "ouro/1.2.1/piloto-rs-2026/abordagem.db",
    "reg": "ouro/1.2.1/regular-spc-2026/abordagem.db",
    "inv": "prata/involves.db",
    "sk": "prata/skus.db",
}.items():
    con.execute(f"ATTACH 'file:{GG}{arq}?mode=ro' AS {nome}")

con.execute(
    "CREATE TEMP VIEW base AS "
    + " UNION ALL ".join(
        f"SELECT '{g}' g, CAST((julianday(a.data) - julianday('{ini}')) / 7 AS INT) + 1 sem, "
        f"(SELECT i.promotor FROM inv.abordagens i WHERE i.id = a.id) esp, a.* "
        f"FROM abordagens a WHERE a.projeto_tag = '{tag}' AND a.data BETWEEN '{ini}' AND '{fim}'"
        for g, (tag, ini, fim) in JANELAS.items()
    )
)
# Carteiras compradas por quem converteu só existem no formulário (ouro do projeto).
con.execute(
    'CREATE TEMP VIEW cart_conv AS '
    'SELECT id, CAST("Quantas carteiras foram compradas?" AS REAL) c FROM rs.atendimento_abordagem_rs '
    'UNION ALL SELECT id, CAST("Quantas carteiras foram compradas?" AS REAL) FROM reg.atendimento_jti_itc'
)

CONC = "produto_e = 'Concorrente'"
CONV = "converteu = 'Sim'"
JTI = "produto_e = 'JTI'"
AB = "abordou = 'Sim'"
CP = "consumo_proprio = 'Sim'"
CC = f"{CONC} AND {CONV}"


def tabela(titulo, sql, cab):
    linhas = con.execute(sql).fetchall()
    fmt = lambda v: "-" if v is None else (f"{v:,.1f}" if isinstance(v, float) else f"{v:,}" if isinstance(v, int) else str(v))
    dados = [cab] + [[fmt(v) for v in l] for l in linhas]
    larg = [max(len(r[i]) for r in dados) for i in range(len(cab))]
    print(f"\n## {titulo}")
    for n, r in enumerate(dados):
        print("  ".join(c.ljust(w) if i == 0 else c.rjust(w) for i, (c, w) in enumerate(zip(r, larg))))
        if n == 0:
            print("  ".join("-" * w for w in larg))
    return linhas


pct = lambda a, b: f"ROUND(100.0 * ({a}) / NULLIF({b}, 0), 1)"
S = lambda cond: f"SUM({cond})"

tabela(
    "1. Funil (8 semanas de vida)",
    f"SELECT g, COUNT(*), {S(AB)}, {pct(S(AB), 'COUNT(*)')}, "
    f"{S(CP)}, {S(JTI)}, {S(CONC)}, {S(CC)}, "
    f"{pct(S(CC), S(CONC))} FROM base GROUP BY g",
    ["grupo", "realizadas", "abordou", "% abord", "consumo próprio", "pediu JTI", "pediu conc", "convertidos", "% conv"],
)

funil = con.execute(f"SELECT g, {S(CP)}, {S(JTI)} + {S(CONC)} FROM base GROUP BY g").fetchall()
for g, cp, soma in funil:
    assert cp == soma, f"{g}: consumo próprio ({cp}) != JTI + concorrente ({soma})"

tabela(
    "2. Semana a semana",
    f"SELECT g, sem, MIN(b.data), COUNT(*), COUNT(DISTINCT b.ct), COUNT(DISTINCT esp), COUNT(DISTINCT b.data), "
    f"{pct(S(JTI), S(CP))}, {S(CONC)}, {S(CC)}, {pct(S(CC), S(CONC))} "
    f"FROM base b GROUP BY g, sem",
    ["grupo", "sem", "início", "realizadas", "lojas", "especialistas", "dias", "% share inicial JTI", "pediu conc", "convertidos", "% conv"],
)

tabela(
    "3. Tamanho e produtividade",
    f"WITH d AS (SELECT g, b.data, esp p, COUNT(*) n, {S(CC)} cv FROM base b "
    f"GROUP BY 1, 2, 3) "
    f"SELECT d.g, t.lojas, t.esp, COUNT(DISTINCT d.data), COUNT(*), ROUND(1.0 * SUM(n) / COUNT(*), 1), "
    f"ROUND(1.0 * SUM(cv) / COUNT(*), 1), ROUND(1.0 * SUM(n) / t.lojas, 1), ROUND(1.0 * SUM(cv) / t.lojas, 1) "
    f"FROM d JOIN (SELECT g, COUNT(DISTINCT b.ct) lojas, COUNT(DISTINCT esp) esp FROM base b "
    f"GROUP BY g) t ON t.g = d.g GROUP BY d.g",
    ["grupo", "lojas", "especialistas", "dias ativos", "especialista-dias", "abord/esp-dia", "conv/esp-dia", "abord/loja", "conv/loja"],
)

tabela(
    "4. Share JTI inicial × final (base: consumo próprio com marca)",
    f"SELECT g, {S(JTI)} + {S(CONC)}, {pct(S(JTI), f'{S(JTI)} + {S(CONC)}')}, "
    f"{pct(f'{S(JTI)} + {S(CC)}', f'{S(JTI)} + {S(CONC)}')}, "
    f"ROUND(100.0 * {S(CC)} / ({S(JTI)} + {S(CONC)}), 1) FROM base GROUP BY g",
    ["grupo", "base", "% inicial", "% final", "ganho p.p."],
)

tabela(
    "5. Volume adicional (carteiras; milheiro = 50 carteiras)",
    f"SELECT g, SUM(CASE WHEN {JTI} THEN carteiras_jti END), SUM(CASE WHEN {CONC} AND {CONV} THEN c.c END), "
    f"ROUND(100.0 * SUM(CASE WHEN {CONC} AND {CONV} THEN c.c END) / SUM(CASE WHEN {JTI} THEN carteiras_jti END), 1), "
    f"ROUND(SUM(CASE WHEN {JTI} THEN carteiras_jti END) / 50, 1), ROUND(SUM(CASE WHEN {CONC} AND {CONV} THEN c.c END) / 50, 1), "
    f"ROUND(100.0 * SUM(CASE WHEN {CONC} AND {CONV} THEN c.c END) / "
    f"(SUM(CASE WHEN {JTI} THEN carteiras_jti END) + SUM(CASE WHEN {CONC} AND {CONV} THEN c.c END)), 1), "
    f"SUM(CASE WHEN {CONC} AND NOT {CONV} THEN CAST(carteiras_conc AS REAL) END) "
    f"FROM base b LEFT JOIN cart_conv c ON c.id = b.id GROUP BY g",
    ["grupo", "cart. JTI orgânicas", "cart. convertidas", "adicional s/ orgânico %", "milheiros org.", "milheiros adic.", "% do total JTI", "cart. que ficaram no conc."],
)

for g in JANELAS:
    tabela(
        f"6. Conversão por SKU proposto · {g}",
        f"SELECT proposto_sku, COUNT(*), {S(CONV)}, {pct(S(CONV), 'COUNT(*)')} FROM base "
        f"WHERE g = '{g}' AND {CONC} AND proposto_sku IS NOT NULL GROUP BY 1 ORDER BY 2 DESC LIMIT 12",
        ["SKU proposto", "propostas", "convertidos", "% conv"],
    )

tabela(
    "7. De qual fabricante veio (pediu concorrente)",
    f"SELECT g, COALESCE(s.fabricante, '(sem cadastro)'), COUNT(*), {S(CONV)}, {pct(S(CONV), 'COUNT(*)')} "
    f"FROM base b LEFT JOIN sk.skus s ON s.sku = b.sku_pedido WHERE {CONC} GROUP BY 1, 2 ORDER BY 1, 3 DESC",
    ["grupo", "fabricante", "pediu", "convertidos", "% perda"],
)

tabela(
    "8. RS · concorrentes mais pedidos",
    f"SELECT sku_pedido, COUNT(*), {S(CONV)}, {pct(S(CONV), 'COUNT(*)')} FROM base WHERE g = 'RS' AND {CONC} "
    f"GROUP BY 1 ORDER BY 2 DESC LIMIT 12",
    ["SKU pedido", "pediu", "convertidos", "% conv"],
)

tabela(
    "9. RS · por cidade",
    f"SELECT cidade, COUNT(DISTINCT ct), COUNT(*), {S(CONC)}, {S(CC)}, {pct(S(CC), S(CONC))}, "
    f"{pct(S(JTI), f'{S(JTI)} + {S(CONC)}')}, {pct(f'{S(JTI)} + {S(CC)}', f'{S(JTI)} + {S(CONC)}')} "
    f"FROM base WHERE g = 'RS' GROUP BY 1 ORDER BY 3 DESC",
    ["cidade", "lojas", "realizadas", "pediu conc", "convertidos", "% conv", "% share ini", "% share fin"],
)

tabela(
    "10. Motivo da não conversão (% dentro do grupo)",
    f"SELECT g, motivo_nao_conversao, COUNT(*), ROUND(100.0 * COUNT(*) / SUM(COUNT(*)) OVER (PARTITION BY g), 1) FROM base "
    f"WHERE {CONC} AND NOT {CONV} GROUP BY 1, 2 ORDER BY 1, 3 DESC",
    ["grupo", "motivo", "n", "%"],
)

for dim in ("faixa", "genero"):
    tabela(
        f"11. Conversão por {dim}",
        f"SELECT g, {dim}, {S(CONC)}, {S(CC)}, {pct(S(CC), S(CONC))} FROM base "
        f"WHERE {dim} IS NOT NULL GROUP BY 1, 2 ORDER BY 1, 2",
        ["grupo", dim, "pediu conc", "convertidos", "% conv"],
    )

tabela(
    "12. RS · como conheceu a marca (quem já pediu JTI)",
    f"SELECT conheceu_jti, COUNT(*), ROUND(100.0 * COUNT(*) / SUM(COUNT(*)) OVER (), 1) FROM base "
    f"WHERE g = 'RS' AND {JTI} GROUP BY 1 ORDER BY 2 DESC",
    ["como conheceu", "n", "%"],
)

tabela(
    "13. RS · lojas por número de semanas atendidas",
    f"WITH l AS (SELECT ct, COUNT(DISTINCT sem) s, COUNT(*) n, {S(CC)} cv, {S(CONC)} cc FROM base WHERE g = 'RS' GROUP BY 1) "
    f"SELECT s, COUNT(*), SUM(n), {pct('SUM(cv)', 'SUM(cc)')} FROM l GROUP BY 1",
    ["semanas", "lojas", "realizadas", "% conv"],
)

tabela(
    "14. Só SKUs Camel propostos (comparação de mesmo portfólio)",
    f"SELECT g, COUNT(*), {S(CONV)}, {pct(S(CONV), 'COUNT(*)')} FROM base WHERE {CONC} AND proposto_sku LIKE 'CAMEL%' GROUP BY g",
    ["grupo", "propostas Camel", "convertidos", "% conv"],
)

tabela(
    "15. Camel Legend em todas as operações (período inteiro, fora da janela)",
    f"SELECT projeto_tag, proposto_sku, MIN(data), COUNT(*), {S(CONV)}, {pct(S(CONV), 'COUNT(*)')} FROM abordagens "
    f"WHERE {CONC} AND proposto_sku LIKE '%LEGEND%' GROUP BY 1, 2 ORDER BY 1, 2",
    ["operação", "SKU proposto", "desde", "propostas", "convertidos", "% conv"],
)

tabela(
    "16. RS · mesmas lojas, semanas 1-4 × 5-8 (lojas atendidas nas duas metades)",
    f"WITH l AS (SELECT ct FROM base WHERE g = 'RS' GROUP BY ct HAVING MIN(sem) <= 4 AND MAX(sem) >= 5) "
    f"SELECT CASE WHEN sem <= 4 THEN 'sem 1-4' ELSE 'sem 5-8' END, COUNT(DISTINCT ct), COUNT(*), "
    f"{pct(S(JTI), f'{S(JTI)} + {S(CONC)}')}, {pct(S(CC), S(CONC))}, {pct(f'{S(JTI)} + {S(CC)}', f'{S(JTI)} + {S(CONC)}')} "
    f"FROM base WHERE g = 'RS' AND ct IN (SELECT ct FROM l) GROUP BY 1",
    ["metade", "lojas", "realizadas", "% share inicial JTI", "% conv", "% share final JTI"],
)

# HC = Especialistas distintos com abordagem no dia. Especialista-dia = 1 Especialista em 1 dia.
ED = (
    "WITH ed AS (SELECT g, sem, data, esp, COUNT(*) n, COUNT(DISTINCT ct) lojas, "
    f"{S(CONC)} cc, {S(CC)} cv FROM base GROUP BY g, sem, data, esp) "
)
COLS_HC = (
    "COUNT(DISTINCT data), ROUND(1.0 * COUNT(*) / COUNT(DISTINCT data), 1), SUM(n), "
    "ROUND(1.0 * SUM(n) / COUNT(DISTINCT data), 1), ROUND(1.0 * SUM(n) / COUNT(*), 1), "
    "ROUND(1.0 * SUM(cc) / COUNT(*), 1), ROUND(1.0 * SUM(cv) / COUNT(*), 1), ROUND(1.0 * SUM(lojas) / COUNT(*), 2)"
)
CAB_HC = ["dias", "HC médio/dia", "realizadas", "realizadas/dia", "realizadas/HC-dia", "pediu conc/HC-dia", "conv/HC-dia", "lojas/HC-dia"]

tabela("17. HC por dia e média por Especialista (8 semanas)", ED + f"SELECT g, {COLS_HC} FROM ed GROUP BY g", ["grupo"] + CAB_HC)
tabela("18. HC por dia e média por Especialista, por semana", ED + f"SELECT g, sem, {COLS_HC} FROM ed GROUP BY g, sem", ["grupo", "sem"] + CAB_HC)
import statistics

print("\n## 19. Distribuição das abordagens por HC-dia")
for g in JANELAS:
    ns = [r[0] for r in con.execute(ED + "SELECT n FROM ed WHERE g = ?", (g,))]
    q1, med, q3 = statistics.quantiles(ns, n=4)
    print(f"{g}: HC-dias {len(ns)} · mín {min(ns)} · P25 {q1:.0f} · mediana {med:.0f} · P75 {q3:.0f} · máx {max(ns)} · com menos de 10: {sum(n < 10 for n in ns)}")

tabela(
    "20. Abordagens por loja-dia e duração do turno (primeira à última abordagem do HC no dia)",
    "WITH t AS (SELECT b.g, b.data, b.esp, COUNT(*) n, COUNT(DISTINCT b.ct) lojas, "
    "(julianday(MAX(i.datahora)) - julianday(MIN(i.datahora))) * 24 h "
    "FROM base b JOIN inv.abordagens i ON i.id = b.id GROUP BY 1, 2, 3) "
    "SELECT g, ROUND(AVG(h), 1), ROUND(SUM(n) / SUM(h), 1), ROUND(1.0 * SUM(n) / SUM(lojas), 1) FROM t GROUP BY g",
    ["grupo", "horas entre 1ª e última", "realizadas/hora", "realizadas/loja-dia"],
)

# Projeção: 20 HC fixos, 22 dias por mês (terça a sábado). As taxas do funil são as do piloto.
DIAS_MES, HC_PROJ = 22, 20
tot, conc, conv, cart, cp, org = con.execute(
    f"SELECT COUNT(*), {S(CONC)}, {S(CC)}, SUM(CASE WHEN {CC} THEN c.c END), {S(CP)}, "
    f"SUM(CASE WHEN {JTI} THEN carteiras_jti END) FROM base b LEFT JOIN cart_conv c ON c.id = b.id WHERE g = 'RS'"
).fetchone()
hcd, dias = con.execute("SELECT COUNT(DISTINCT data || esp), COUNT(DISTINCT data) FROM base WHERE g = 'RS'").fetchone()
print("\n## 21. Projeção mensal (20 HC fixos, 22 dias/mês)")
print(f"Taxas do piloto: {conc / tot:.1%} das realizadas pedem concorrente · {cp / tot:.1%} são consumo próprio · "
      f"{cart / conv:.2f} carteira por conversão · {org / tot:.3f} carteira orgânica por realizada")
print(f"{'cenário':<22}{'HC':>5}{'abord/HC-dia':>14}{'% conv':>8}{'realizadas':>12}{'consumidores':>14}{'conversões':>12}{'cart. adic.':>13}{'milheiros':>11}{'adic. s/ org.':>15}")
cenarios = [("Piloto (média real)", hcd / dias, tot / hcd, conv / conc), ("A: 30 abord · 50%", HC_PROJ, 30, 0.50),
            ("B: 44 abord · 40%", HC_PROJ, 44, 0.40), ("C: 50 abord · 60%", HC_PROJ, 50, 0.60)]
for nome, hc, ab, tx in cenarios:
    real = hc * ab * DIAS_MES
    cv = real * conc / tot * tx
    ca = cv * cart / conv
    print(f"{nome:<22}{hc:>5.1f}{ab:>14.1f}{tx:>8.1%}{real:>12,.0f}{real * cp / tot:>14,.0f}{cv:>12,.0f}{ca:>13,.0f}{ca / 50:>11,.1f}{ca / (real * org / tot):>15.0%}")

# Curva mensal: histórico real (out, nov) + 6 meses projetados. Premissa: sobe em linha reta do ritmo
# de novembro até o cenário em 3 meses e depois fica estável.
MESES_SUBIDA, MESES_PROJ = 3, ["dez", "jan", "fev", "mar", "abr", "mai"]
hist = con.execute(
    f"SELECT substr(data, 6, 2), COUNT(*), {S(CC)}, COUNT(DISTINCT data || esp), COUNT(DISTINCT data), {S(CONC)} "
    "FROM base WHERE g = 'RS' GROUP BY 1 ORDER BY 1"
).fetchall()
print("\n## 22. Curva mensal (realizadas | conversões)")
print("Histórico: " + " · ".join(f"mês {m}: {n:,} realizadas, {cv:,} conversões, {hd / d:.1f} HC/dia, {n / hd:.1f} abord/HC-dia, {cv / cc:.1%} conv" for m, n, cv, hd, d, cc in hist))
_, n0, cv0, hd0, d0, cc0 = hist[-1]
ini = (hd0 / d0, n0 / hd0, cv0 / cc0)
print(f"{'cenário':<22}" + "".join(f"{m:>16}" for m in MESES_PROJ) + f"{'total 6 meses':>18}")
for nome, alvo in [("Abaixo da meta", (20, 30, 0.50)), ("Meta", (20, 44, 0.40)), ("Otimista", (20, 50, 0.60))]:
    linha, tr, tc = "", 0, 0
    for i in range(1, len(MESES_PROJ) + 1):
        f = min(i / MESES_SUBIDA, 1)
        hc, ab, tx = (a + (b - a) * f for a, b in zip(ini, alvo))
        real = hc * ab * DIAS_MES
        cv = real * conc / tot * tx
        tr, tc = tr + real, tc + cv
        linha += f"{f'{real:,.0f} | {cv:,.0f}':>16}"
    print(f"{nome:<22}{linha}{f'{tr:,.0f} | {tc:,.0f}':>18}  ({tc * cart / conv / 50:,.0f} milheiros)")

# Fumantes estimados (IBGE: Censo 2022 × prevalência da PNS 2019) nas cidades do piloto.
con.execute(f"ATTACH 'file:{GG}prata/ibge.db?mode=ro' AS ib")
tabela(
    "23. RS · alcance sobre os fumantes estimados da cidade (IBGE)",
    "WITH f AS (SELECT nm_mun, SUM(populacao) pop, SUM(pop_20_mais) p20, SUM(fumantes_estimados) fum FROM ib.territorio_distritos "
    "WHERE uf IN ('RS', '43', 43) GROUP BY 1), "
    f"a AS (SELECT cidade, COUNT(DISTINCT ct) lojas, COUNT(*) n, {S(CP)} cp, {S(CC)} cv FROM base WHERE g = 'RS' GROUP BY 1) "
    "SELECT a.cidade, a.lojas, f.pop, ROUND(f.fum), ROUND(100.0 * f.fum / f.p20, 1), a.cp, ROUND(100.0 * a.cp / f.fum, 2), a.cv, "
    "ROUND(100.0 * a.cv / f.fum, 2) FROM a LEFT JOIN f ON f.nm_mun = a.cidade ORDER BY a.n DESC",
    ["cidade", "lojas", "população", "fumantes estimados", "% dos adultos 20+", "fumantes abordados", "% dos fumantes", "convertidos", "% convertidos"],
)
fum, = con.execute("SELECT SUM(fumantes_estimados) FROM ib.territorio_distritos WHERE uf = 'RS' AND nm_mun IN (SELECT DISTINCT cidade FROM base WHERE g = 'RS')").fetchone()
cp_rs, = con.execute(f"SELECT {S(CP)} FROM base WHERE g = 'RS' AND uf = 'RS'").fetchone()
print(f"Total das cidades do RS: {fum:,.0f} fumantes estimados · {cp_rs:,} fumantes abordados no piloto ({cp_rs / fum:.1%})")
