# Origem: backend/saida/mapa.py (JTI0024). Agrupa municípios atendidos em polos pela distância entre centros de caixa no SVG.
# caixas[cod] = (x0, y0, x1, y1) do caminho do município; limite de 20000 unidades do SVG (ajustar à base).
polos = []
for cod in sorted(atendidos):
    a, b, c, e = caixas[cod]
    ctr = ((a + c) / 2, (b + e) / 2)
    perto = [p for p in polos if any(((ctr[0] - q[0]) ** 2 + (ctr[1] - q[1]) ** 2) ** .5 < 20000 for q in p["ctr"])]
    novo = {"ctr": [ctr], "cx": [caixas[cod]], "cods": [cod]}
    for p in perto:  # funde todo polo próximo no novo
        novo["ctr"] += p["ctr"]; novo["cx"] += p["cx"]; novo["cods"] += p["cods"]
        polos.remove(p)
    polos.append(novo)
assert len(polos) == 3, f"esperava 3 polos, achei {len(polos)}"
# Depois: assert sum(PDVs dos polos) == lojas do RS (sem as de fora do estado)
