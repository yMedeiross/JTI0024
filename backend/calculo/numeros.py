"""Números do deck do Piloto RS. Cada número nasce aqui, uma vez, e vai para dados/ouro/numeros.json.

Lê o Gerencial Geral em somente leitura. Se uma conferência falha, nada é gravado.
"""
import json
import sqlite3
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
GG = (RAIZ.parent / "_GerencialGeral" / "dados").as_posix() + "/"
INI, FIM = "2026-10-05", "2026-11-28"  # corte do piloto (dado fixo)
LEGEND_DESDE = "2026-09-22"  # início do Legend no Shelf em SPC

# Projeção (premissas aprovadas em 30/11/2026)
HC_PROJ, DIAS_MES, MESES_SUBIDA = 20, 22, 3
MESES = ["dez", "jan", "fev", "mar", "abr", "mai"]
CONV_PROJ = 0.40  # conversão travada na meta (40%) nos três cenários, em todos os meses (decisão de 02/12/2026)
CENARIOS = {"abaixo": (30, CONV_PROJ), "meta": (44, CONV_PROJ), "otimista": (50, CONV_PROJ)}  # abordagens por HC-dia, conversão

con = sqlite3.connect(f"file:{GG}sistema/gerencial.db?mode=ro", uri=True)
for nome, arq in {
    "rs": "ouro/1.2.1/piloto-rs-2026/abordagem.db",
    "inv": "prata/involves.db",
    "sk": "prata/skus.db",
    "ib": "prata/ibge.db",
    "rb": "prata/roteiro_br.db",
}.items():
    con.execute(f"ATTACH 'file:{GG}{arq}?mode=ro' AS {nome}")

con.execute(
    "CREATE TEMP VIEW base AS SELECT CAST((julianday(a.data) - julianday(?)) / 7 AS INT) + 1 sem, "
    "(SELECT i.promotor FROM inv.abordagens i WHERE i.id = a.id) esp, a.* "
    f"FROM abordagens a WHERE a.projeto_tag = 'RS' AND a.data BETWEEN '{INI}' AND '{FIM}'".replace("?", f"'{INI}'")
)
AB, CP = "abordou = 'Sim'", "consumo_proprio = 'Sim'"
JTI, CONC = "produto_e = 'JTI'", "produto_e = 'Concorrente'"
CC = CONC + " AND converteu = 'Sim'"
um = lambda sql: con.execute(sql).fetchone()
todos = lambda sql: con.execute(sql).fetchall()

# --- Funil ---
realizadas, abordadas, concluidas, pediu_jti, pediu_conc, conv = um(
    f"SELECT COUNT(*), SUM({AB}), SUM({CP}), SUM({JTI}), SUM({CONC}), SUM({CC}) FROM base"
)
assert concluidas == pediu_jti + pediu_conc, "consumo próprio != JTI + concorrente"
assert conv <= pediu_conc <= concluidas <= abordadas <= realizadas
terceiro, = um(f"SELECT SUM({AB} AND consumo_proprio = 'Não') FROM base")  # aceitou a abordagem, mas compra para outra pessoa
assert abordadas == concluidas + terceiro, "aceitaram != consumo próprio + consumo de terceiro"

# --- Carteiras (as do convertido só existem no formulário) ---
cart_org, = um(f"SELECT SUM(carteiras_jti) FROM base WHERE {JTI}")
cart_conv, n_conv_form = um(
    'SELECT SUM(CAST("Quantas carteiras foram compradas?" AS REAL)), COUNT("Quantas carteiras foram compradas?") '
    'FROM (SELECT id, "Quantas carteiras foram compradas?" FROM rs.atendimento_abordagem_rs UNION ALL '
    'SELECT id, "Quantas carteiras foram compradas?" FROM rs.atendimento_abordagem_oktoberfest) f '
    f"JOIN base b ON b.id = f.id WHERE {CC}"
)
assert n_conv_form == conv, "nem todo convertido tem carteiras no formulário"

# --- Lojas, cidades, equipe ---
lojas, esp, hc_dias, dias = um("SELECT COUNT(DISTINCT ct), COUNT(DISTINCT esp), COUNT(DISTINCT data || '|' || esp), COUNT(DISTINCT data) FROM base")
cidades = todos("SELECT cidade, uf, COUNT(DISTINCT ct), COUNT(*) FROM base GROUP BY 1, 2 ORDER BY 4 DESC")
assert sum(c[3] for c in cidades) == realizadas

# --- Perfil dos PDVs: visitas (dias com abordagem aceita), segmentação do Roteiro BR (atributo_1: atacar, impulsionar,
# defender, não foco) e tipo de PDV (hierarquia_3: loja de conveniência, tabacaria, banca de jornal, bomboniere...) ---
pdv = todos(f"SELECT b.ct, COUNT(DISTINCT CASE WHEN {AB.replace('abordou', 'b.abordou')} THEN b.data END), MAX(p.atributo_1), MAX(p.hierarquia_3), MAX(b.cidade), SUM(b.{CP}) FROM base b LEFT JOIN rb.pdvs p ON p.ct = b.ct GROUP BY b.ct")
assert len(pdv) == lojas and all(p[1] >= 1 for p in pdv), "PDV sem visita com abordagem aceita"
assert todos("SELECT COUNT(*) FROM (SELECT ct FROM rb.pdvs GROUP BY ct HAVING COUNT(*) > 1)")[0][0] == 0, "PDV repetido no cadastro do Roteiro BR"
faixa_vis = lambda v: "1" if v == 1 else "2a4" if v <= 4 else "5+"
acao = lambda a: (a or "").split(" - ")[-1].strip()  # "A - ATACAR" -> "ATACAR"
seg = {k: sum(1 for p in pdv if acao(p[2]) == k) for k in ("ATACAR", "IMPULSIONAR", "DEFENDER", "NAO FOCO")}
tipos = {}
for p in pdv:
    tipos[p[3] or "SEM TIPO"] = tipos.get(p[3] or "SEM TIPO", 0) + 1  # 1 PDV sem tipo no cadastro
perfil = {
    "visitas": {"media": round(sum(p[1] for p in pdv) / len(pdv), 1), "max": max(p[1] for p in pdv),
                "faixas": {k: sum(1 for p in pdv if faixa_vis(p[1]) == k) for k in ("1", "2a4", "5+")}},
    "segmentacao": seg,
    "tipo": [{"nome": k, "n": v} for k, v in sorted(tipos.items(), key=lambda x: -x[1])],
}
# Abordagens concluídas pela segmentação e pelo tipo do PDV em que aconteceram
ab_seg, ab_tipo = {k: 0 for k in seg}, {k: 0 for k in tipos}
for p in pdv:
    ab_seg[acao(p[2])] += p[5]
    ab_tipo[p[3] or "SEM TIPO"] += p[5]
assert sum(ab_seg.values()) == sum(ab_tipo.values()) == concluidas, "abordagens por segmentação/tipo != concluídas"
perfil["abordagens"] = {"segmentacao": ab_seg, "tipo": [{"nome": t["nome"], "n": ab_tipo[t["nome"]]} for t in sorted(perfil["tipo"], key=lambda t: -ab_tipo[t["nome"]])]}
assert sum(seg.values()) == lojas, "PDV fora de atacar, impulsionar, defender e não foco"
assert sum(tipos.values()) == lojas and tipos.get("SEM TIPO", 0) <= 2
assert sum(perfil["visitas"]["faixas"].values()) == lojas
assert todos("SELECT COUNT(*) FROM (SELECT ct FROM base GROUP BY ct HAVING COUNT(DISTINCT cidade) > 1)")[0][0] == 0, "PDV em mais de uma cidade"
por_cidade = {}  # somas por cidade: o popup do mapa junta as cidades de cada polo
for _, vis, seg, tipo, cid, conc in pdv:
    d = por_cidade.setdefault(cid, {"pdvs": 0, "visitas": 0, "segmentacao": {}, "tipo": {}, "ab_segmentacao": {}, "ab_tipo": {}})
    d["pdvs"] += 1
    d["ab_segmentacao"][acao(seg)] = d["ab_segmentacao"].get(acao(seg), 0) + conc
    d["ab_tipo"][tipo or "SEM TIPO"] = d["ab_tipo"].get(tipo or "SEM TIPO", 0) + conc
    d["visitas"] += vis
    d["segmentacao"][acao(seg)] = d["segmentacao"].get(acao(seg), 0) + 1
    d["tipo"][tipo or "SEM TIPO"] = d["tipo"].get(tipo or "SEM TIPO", 0) + 1

# --- Semana a semana ---
semanas = todos(f"SELECT sem, SUM({AB}), SUM({CC}), MIN(data) FROM base GROUP BY 1 ORDER BY 1")
assert sum(s[1] for s in semanas) == abordadas and sum(s[2] for s in semanas) == conv

# --- Share da base por fabricante (regra do JTI0019: inicial = o que pediu; final = o que levou) ---
# JTI × concorrente vem do formulário (produto_e); o fabricante do concorrente vem da marca do SKU (dados/referencia/fabricantes.csv).
import csv
with open(RAIZ / "dados" / "referencia" / "fabricantes.csv", encoding="utf-8-sig") as f:
    MARCAS = sorted(((r["marca"].upper(), r["supercategoria"]) for r in csv.DictReader(f, delimiter=";")), key=lambda m: -len(m[0]))

def fabricante(sku):
    achado = next((fab for marca, fab in MARCAS if (sku or "").upper().startswith(marca)), None)
    assert achado, f"marca sem fabricante em dados/referencia/fabricantes.csv: {sku}"
    return achado if achado != "JTI" else "OUTROS"  # SKU JTI marcado como concorrente no formulário: fica à parte

share_fab = {k: {"ini": 0, "conv": 0} for k in ("JTI", "PMI", "BAT", "ILEGAL", "OUTROS")}
share_fab["JTI"]["ini"] = pediu_jti
for sku, n, c in todos(f"SELECT sku_pedido, COUNT(*), SUM(converteu = 'Sim') FROM base WHERE {CONC} GROUP BY 1"):
    share_fab[fabricante(sku)]["ini"] += n
    share_fab[fabricante(sku)]["conv"] += c
for k, v in share_fab.items():
    v["fin"] = v["ini"] + conv if k == "JTI" else v["ini"] - v["conv"]
    v["pct_ini"], v["pct_fin"] = round(100 * v["ini"] / concluidas, 1), round(100 * v["fin"] / concluidas, 1)
assert sum(v["ini"] for v in share_fab.values()) == concluidas == sum(v["fin"] for v in share_fab.values())
assert sum(v["conv"] for v in share_fab.values()) == conv
assert all(share_fab[k]["fin"] == share_fab[k]["ini"] - share_fab[k]["conv"] for k in ("PMI", "BAT", "ILEGAL")), "não conversões != solicitaram - converteram"
assert share_fab["OUTROS"]["ini"] <= 5, "muitos SKUs JTI marcados como concorrente: rever a regra"
fab = {k: share_fab[k]["conv"] for k in ("PMI", "BAT", "ILEGAL")}
cart_conc, = um(f"SELECT SUM(CAST(carteiras_conc AS REAL)) FROM base WHERE {CONC} AND converteu = 'Não'")

# --- Share por SKU e fluxo SKU pedido → SKU JTI (todos os SKUs, cada um como vem da fonte, sem juntar variações) ---
# Inicial = SKU que o consumidor pediu; final = SKU que levou (o JTI da conversão, ou o mesmo SKU pedido). Base: abordagens concluídas.
from collections import Counter
linhas_sku = todos(f"SELECT produto_e, converteu, sku_pedido, sku_comprado FROM base WHERE {AB} AND {CP}")
assert len(linhas_sku) == concluidas and all(r[2] for r in linhas_sku), "abordagem concluída sem SKU pedido"
convertidas = [r for r in linhas_sku if r[0] == "Concorrente" and r[1] == "Sim"]
assert len(convertidas) == conv and all(r[3] for r in convertidas), "convertido sem SKU JTI comprado"
sku_ini = Counter(r[2] for r in linhas_sku)
sku_fin = Counter((r[3] if (r[0] == "Concorrente" and r[1] == "Sim") else r[2]) for r in linhas_sku)
assert sum(sku_ini.values()) == sum(sku_fin.values()) == concluidas
raw_fab = lambda sku: next((fab for marca, fab in MARCAS if sku.upper().startswith(marca)), None)
assert all(raw_fab(s) for s in set(sku_ini) | set(sku_fin)), "SKU sem marca em dados/referencia/fabricantes.csv"
skus_lado = lambda jti: sorted(
    ({"sku": s, "ini": sku_ini.get(s, 0), "fin": sku_fin.get(s, 0)} for s in set(sku_ini) | set(sku_fin) if (raw_fab(s) == "JTI") == jti),
    key=lambda x: -(x["fin"] if jti else x["ini"]))
skus = {"jti": skus_lado(True), "conc": skus_lado(False)}
assert sum(x["ini"] for l in skus.values() for x in l) == concluidas

# Sankey: os 9 SKUs de concorrente e os 8 SKUs JTI com mais conversões; os demais de cada lado somados em "Outros"
fluxo = Counter((r[2], r[3]) for r in convertidas)
esq_tot, dir_tot = Counter(), Counter()
for (a, b), n in fluxo.items():
    esq_tot[a] += n
    dir_tot[b] += n
N_ESQ, N_DIR = 9, 8
top_esq, top_dir = [s for s, _ in esq_tot.most_common(N_ESQ)], [s for s, _ in dir_tot.most_common(N_DIR)]
liga = Counter()
for (a, b), n in fluxo.items():
    liga[(top_esq.index(a) if a in top_esq else N_ESQ, top_dir.index(b) if b in top_dir else N_DIR)] += n
assert sum(liga.values()) == conv
lado = lambda top, tot: [[s, tot[s]] for s in top] + [["__OUTROS__", sum(v for k, v in tot.items() if k not in top)]]
sankey = {
    "esq": lado(top_esq, esq_tot), "dir": lado(top_dir, dir_tot),
    "n_esq": len(esq_tot), "n_outros": len(esq_tot) - N_ESQ, "n_dir": len(dir_tot), "n_outros_dir": len(dir_tot) - N_DIR,
    "fluxos": [[i, j, n] for (i, j), n in sorted(liga.items())],
}
legend_sku = sum(dir_tot.get(s, 0) for s in ("CAMEL LEGEND BLUE", "CAMEL LEGEND YELLOW"))
assert 100 * legend_sku / conv > 100 / 3, "título 'mais de 1 em cada 3 conversões vai para o Legend' não se sustenta"
sankey["legend"] = legend_sku

# --- Vendas por fabricante, sem × com Embaixador (carteiras) ---
# Com = o que foi comprado (JTI: orgânico + conversões; concorrente: o que quem não converteu comprou).
# Sem = o mesmo, mais as carteiras de JTI que cada convertido levou, devolvidas ao fabricante que ele pediu (mesma quantidade).
vend = {k: {"sem": 0.0, "com": 0.0} for k in ("JTI", "PMI", "BAT", "ILEGAL")}
vend["JTI"].update(sem=cart_org, com=cart_org + cart_conv)
for sku, c in todos(f"SELECT sku_pedido, SUM(CAST(carteiras_conc AS REAL)) FROM base WHERE {CONC} AND converteu = 'Não' GROUP BY 1"):
    if fabricante(sku) in vend:
        vend[fabricante(sku)]["com"] += c or 0
        vend[fabricante(sku)]["sem"] += c or 0
cart_outros = 0.0  # convertidos que pediram um SKU JTI marcado como concorrente (já eram JTI): ficam fora da troca
for sku, c in todos(
    'SELECT b.sku_pedido, SUM(CAST(f."Quantas carteiras foram compradas?" AS REAL)) '
    'FROM (SELECT id, "Quantas carteiras foram compradas?" FROM rs.atendimento_abordagem_rs UNION ALL '
    'SELECT id, "Quantas carteiras foram compradas?" FROM rs.atendimento_abordagem_oktoberfest) f '
    f"JOIN base b ON b.id = f.id WHERE {CC} GROUP BY 1"
):
    if fabricante(sku) in vend:
        vend[fabricante(sku)]["sem"] += c or 0
    else:
        cart_outros += c or 0
assert abs(sum(v["com"] - v["sem"] for v in vend.values()) - cart_outros) < 1e-6, "a troca de carteiras não fecha"
assert vend["JTI"]["com"] - vend["JTI"]["sem"] == cart_conv

# --- Custo (notas fiscais do RS em dados/referencia/custos.csv, copiadas de config/custos.csv do JTI0019) ---
COTACAO = 5.70  # reais por dólar: taxa oficial de 2026, a mesma do JTI0019 (revisão de 23/11/2026)
with open(RAIZ / "dados" / "referencia" / "custos.csv", encoding="utf-8", newline="") as f:
    nfs = [r for r in csv.DictReader(f, delimiter=";") if r["projeto"] == "RS"]
assert nfs and all(r["meses"] == "1" for r in nfs), "nota dividida em vários meses: implementar a regra do JTI0019"
custo_brl = sum(float(r["valor"]) for r in nfs)
custo = {
    "brl": round(custo_brl), "usd": round(custo_brl / COTACAO), "cotacao": COTACAO,
    "por_abordagem_usd": round(custo_brl / COTACAO / concluidas, 2), "por_conv_usd": round(custo_brl / COTACAO / conv, 2),
    "meses": [{"mes": r["mes"], "brl": round(float(r["valor"]))} for r in nfs],
}

# --- Legend: RS × SPC (Regular + Expansão), só quem pediu concorrente ---
def legend(tags, sku, desde):
    marcas = ", ".join(f"'{t}'" for t in tags)
    p, c = um(
        f"SELECT COUNT(*), SUM(converteu = 'Sim') FROM abordagens WHERE projeto_tag IN ({marcas}) AND {CONC} "
        f"AND UPPER(proposto_sku) = '{sku}' AND data BETWEEN '{desde}' AND '{FIM}'"
    )
    return {"propostas": p, "conv": c, "pct": round(100 * c / p, 1)}

leg = {
    cor: {"rs": legend(["RS"], f"CAMEL LEGEND {cor.upper()}", INI), "spc": legend(["Regular", "Expansão"], f"CAMEL LEGEND {cor.upper()} BOX", LEGEND_DESDE)}
    for cor in ("blue", "yellow")
}
assert leg["blue"]["rs"]["pct"] > 50 and leg["blue"]["spc"]["pct"] < 30, "título do slide de Legend não se sustenta"
assert leg["yellow"]["rs"]["pct"] > leg["yellow"]["spc"]["pct"]
prop_legend = leg["blue"]["rs"]["propostas"] + leg["yellow"]["rs"]["propostas"]

# --- Projeção: sobe do ritmo de novembro até o cenário em 3 meses; alcance sobre fumantes do IBGE ---
fumantes, n_cid = um(
    "SELECT SUM(fumantes_estimados), COUNT(DISTINCT nm_mun) FROM ib.territorio_distritos "
    "WHERE uf = 'RS' AND nm_mun IN (SELECT DISTINCT cidade FROM base WHERE uf = 'RS')"
)
cid_rs = [c for c in cidades if c[1] == "RS"]
assert all(por_cidade[c[0]]["pdvs"] == c[2] for c in cid_rs), "PDVs por cidade não batem"
assert n_cid == len(cid_rs), "cidade do RS sem estimativa de fumantes"
cd_mun = dict(todos("SELECT DISTINCT nm_mun, CAST(cd_mun AS TEXT) FROM ib.territorio_distritos WHERE uf = 'RS'"))
n_nov, hd_nov, d_nov, cc_nov, cv_nov = um(
    f"SELECT COUNT(*), COUNT(DISTINCT data || '|' || esp), COUNT(DISTINCT data), SUM({CONC}), SUM({CC}) FROM base WHERE data >= '2026-11-01'"
)
partida = (hd_nov / d_nov, n_nov / hd_nov)  # HC por dia e abordagens por HC-dia de novembro; a conversão não sobe: fica na meta
proj = {}
for nome, (ab_dia, tx) in CENARIOS.items():
    ac, pontos, tot_real, tot_conv = 0, [], 0, 0
    for i in range(1, len(MESES) + 1):
        f = min(i / MESES_SUBIDA, 1)
        hc, ab = (a + (b - a) * f for a, b in zip(partida, (HC_PROJ, ab_dia)))
        t = tx
        real = hc * ab * DIAS_MES
        ac += real * concluidas / realizadas
        tot_real += real
        tot_conv += real * pediu_conc / realizadas * t
        pontos.append(round(ac))
    proj[nome] = {
        "abord_dia": ab_dia, "conversao": round(100 * tx), "pontos": pontos, "pct": round(100 * ac / fumantes, 1),
        "realizadas": round(tot_real), "pessoas": round(ac), "conv": round(tot_conv),
        "milheiros": round(tot_conv * cart_conv / conv / 50),
    }
assert proj["otimista"]["pct"] > 20, "título do slide de projeção não se sustenta"
assert proj["abaixo"]["pct"] < proj["meta"]["pct"] < proj["otimista"]["pct"]

share_ini, share_fin = 100 * pediu_jti / concluidas, 100 * (pediu_jti + conv) / concluidas
tx_conv = 100 * conv / pediu_conc
assert tx_conv > 50, "título 'converte 1 em cada 2' não se sustenta"
assert round(share_ini / 10) == 2 and round(share_fin / 10) == 6, "pictograma 2 → 6 em 10 não se sustenta"

D = {
    "periodo": {"ini": INI, "fim": FIM, "semanas": len(semanas), "dias": dias},
    "funil": {"realizadas": realizadas, "abordadas": abordadas, "concluidas": concluidas, "pediu_jti": pediu_jti,
              "pediu_conc": pediu_conc, "conv": conv, "tx_conv": round(tx_conv, 1), "tx_abord": round(100 * abordadas / realizadas, 1),
              "nao_abordadas": realizadas - abordadas, "terceiro": terceiro},
    "share": {"ini": round(share_ini, 1), "fin": round(share_fin, 1), "fabricantes": share_fab,
              "opp_ini": round(100 - share_ini, 1), "opp_fin": round(100 - share_fin, 1)},
    "volume": {"cart_org": round(cart_org), "cart_conv": round(cart_conv), "milh_org": round(cart_org / 50, 1),
               "milh_adic": round(cart_conv / 50, 1), "milh_total": round((cart_org + cart_conv) / 50, 1),
               "adic_pct": round(100 * cart_conv / cart_org), "fabricantes": fab,
               "por_fabricante": {k: {"sem_milh": round(v["sem"] / 50, 1), "com_milh": round(v["com"] / 50, 1), "delta_pct": round(100 * (v["com"] - v["sem"]) / v["sem"])} for k, v in vend.items()},
               "milh_registrado": round((cart_org + cart_conv + cart_conc) / 50, 1), "pct_total": round(100 * (cart_org + cart_conv) / (cart_org + cart_conv + cart_conc), 1)},
    "onde": {"lojas": lojas, "especialistas": esp, "hc_dia": round(hc_dias / dias, 1), "hc_plano": HC_PROJ, "perfil": perfil,
             "cidades": [{"nome": c[0], "lojas": c[2], "realizadas": c[3], "cd_mun": cd_mun[c[0]], "perfil": por_cidade[c[0]]} for c in cid_rs],
             "fora_rs": [{"nome": c[0], "uf": c[1], "lojas": c[2], "realizadas": c[3]} for c in cidades if c[1] != "RS"]},
    "semanas": [{"sem": s[0], "ini": s[3], "abordadas": s[1], "conv": s[2]} for s in semanas],
    "custo": custo,
    "skus": skus,
    "sankey": sankey,
    "legend": {**leg, "pct_propostas": round(100 * prop_legend / pediu_conc)},
    "projecao": {"fumantes": round(fumantes), "ref20": round(0.2 * fumantes), "cidades": n_cid, "hc": HC_PROJ, "dias_mes": DIAS_MES, "meses": MESES,
                 "meses_subida": MESES_SUBIDA, "cenarios": proj},
}

saida = RAIZ / "dados" / "ouro" / "numeros.json"
saida.write_text(json.dumps(D, ensure_ascii=False, indent=1), encoding="utf-8")
print(f"ok: {saida.relative_to(RAIZ)} ({realizadas} realizadas, {conv} conversões)")
