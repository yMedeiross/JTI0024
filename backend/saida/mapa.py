"""Mapa do RS com zoom nos municípios atendidos (pintados) e o estado inteiro num quadro → frontend/assets/mapa-rs.svg (referência visual do slide "Onde atuamos").

Base: _uteis/RioGrandedoSul_MesoMicroMunicip.svg (um <path id="mun_<código IBGE>"> por município). A base fica fora do Git;
sem ela, o mapa já gerado é mantido.
"""
import json
import re
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
BASE = RAIZ / "_uteis" / "RioGrandedoSul_MesoMicroMunicip.svg"
SAIDA = RAIZ / "frontend" / "assets" / "mapa-rs.svg"

if not BASE.exists():
    assert SAIDA.exists(), f"sem a base {BASE.name} e sem mapa gerado"
    print(f"aviso: {BASE.name} não encontrado; mantido o mapa já gerado")
    sys.exit(0)

D = json.loads((RAIZ / "dados" / "ouro" / "numeros.json").read_text(encoding="utf-8"))
atendidos = {c["cd_mun"] for c in D["onde"]["cidades"]}
caminhos = re.findall(r'<path id="mun_(\d+)"[^>]*? d="([^"]+)"', BASE.read_text(encoding="iso-8859-1"))
assert len(caminhos) > 400, f"só {len(caminhos)} municípios na base"
assert atendidos <= {c for c, _ in caminhos}, f"município atendido fora do mapa: {atendidos - {c for c, _ in caminhos}}"


def caixa(d):
    """Caixa (x0, y0, x1, y1) de um caminho feito de M (absoluto), l/m (relativos) e z."""
    x = y = 0
    xs, ys, rel = [], [], False
    for cmd, nums in re.findall(r"([MmLlZz])([^MmLlZz]*)", d):
        v = [float(n) for n in re.findall(r"-?\d+\.?\d*", nums)]
        rel = cmd in "ml"
        for dx, dy in zip(v[::2], v[1::2]):
            x, y = (x + dx, y + dy) if rel else (dx, dy)
            xs.append(x), ys.append(y)
    return min(xs), min(ys), max(xs), max(ys)


caixas = {cod: caixa(d) for cod, d in caminhos}


def uniao(cs):
    cs = list(cs)
    return min(c[0] for c in cs), min(c[1] for c in cs), max(c[2] for c in cs), max(c[3] for c in cs)


# Zoom na região atendida, para o mapa ocupar a altura do card
PROPORCAO, margem = 1.6, 5000  # abaixo da proporção do quadro (cerca de 1,7): o mapa sempre ocupa a altura toda, com folga nas laterais
x0, y0, x1, y1 = uniao(caixas[c] for c in atendidos)
alt = y1 - y0 + 2 * margem
larg = max(alt * PROPORCAO, x1 - x0 + 2 * margem)
alt = larg / PROPORCAO
vx, vy = (x0 + x1 - larg) / 2, (y0 + y1 - alt) / 2
# Quadro do estado inteiro no canto inferior esquerdo, com o retângulo do zoom
ex0, ey0, ex1, ey1 = uniao(caixas.values())
il = larg * .25
ia = il * (ey1 - ey0) / (ex1 - ex0)
ix, iy = vx + 1500, vy + alt - ia - 1500
assert not any(a < ix + il and e > iy for a, _, _, e in (caixas[c] for c in atendidos)), "o quadro do estado cobre um município atendido: reposicionar"

# Sem animação no SVG: ele redesenharia todos os municípios a cada quadro
partes = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vx:.0f} {vy:.0f} {larg:.0f} {alt:.0f}">',
          "<style>.m{fill:#e3e3e3;stroke:#fff;stroke-width:220;stroke-linejoin:round}.on{fill:#00bb31;stroke:#006b27;stroke-width:320}"
          ".quadro{fill:#fff;stroke:#c8c8c8;stroke-width:300}.zona{fill:none;stroke:#006b27;stroke-width:4500}</style>",
          '<g id="uf">']
partes += [f'<path class="m" d="{d}"/>' for cod, d in caminhos if cod not in atendidos]
partes += [f'<path class="m on" d="{d}"/>' for cod, d in caminhos if cod in atendidos]
partes.append("</g>")
# Polos atendidos: municípios a menos de 20 mil unidades um do outro formam um polo (Passo Fundo, Caxias do Sul e a região metropolitana).
# O ícone de PDV não vai no SVG: o deck o põe em HTML sobre cada polo, com hover e popup. Aqui saem a posição (em % do mapa) e os dados do popup.
ic = (RAIZ / "dados" / "referencia" / "pdv-icone-3d.svg").read_text(encoding="utf-8")
iw, ih = (float(v) for v in re.search(r'viewBox="0 0 ([\d.]+) ([\d.]+)"', ic).groups())
(RAIZ / "frontend" / "assets" / "pdv-icone.svg").write_text(ic, encoding="utf-8")
cidade_de = {c["cd_mun"]: c for c in D["onde"]["cidades"]}
polos = []
for cod in sorted(atendidos):
    a, b, c, e = caixas[cod]
    ctr = ((a + c) / 2, (b + e) / 2)
    perto = [p for p in polos if any(((ctr[0] - q[0]) ** 2 + (ctr[1] - q[1]) ** 2) ** .5 < 20000 for q in p["ctr"])]
    novo = {"ctr": [ctr], "cx": [caixas[cod]], "cods": [cod]}
    for p in perto:
        novo["ctr"] += p["ctr"]
        novo["cx"] += p["cx"]
        novo["cods"] += p["cods"]
        polos.remove(p)
    polos.append(novo)
assert len(polos) == 3, f"esperava 3 polos atendidos (Passo Fundo, Caxias do Sul e região metropolitana), achei {len(polos)}"
LARG_ICONE = larg * .082
saida_polos = []
for p in polos:
    a, b, c, e = uniao(p["cx"])
    x, y = (a + c) / 2 - LARG_ICONE / 2, (b + e) / 2 - ih * LARG_ICONE / iw * .62  # o prédio fica um pouco acima do centro do polo
    assert vx < x and x + LARG_ICONE < vx + larg and vy < y and y + ih * LARG_ICONE / iw < vy + alt, "ícone fora do mapa"
    cs = sorted((cidade_de[k] for k in p["cods"]), key=lambda c: -c["perfil"]["pdvs"])
    soma = lambda chave: {k: sum(c["perfil"][chave].get(k, 0) for c in cs) for k in {k for c in cs for k in c["perfil"][chave]}}
    pdvs, tipos = sum(c["perfil"]["pdvs"] for c in cs), sorted(soma("tipo").items(), key=lambda t: -t[1])
    saida_polos.append({
        "x": round(100 * (x - vx) / larg, 2), "y": round(100 * (y - vy) / alt, 2), "w": round(100 * LARG_ICONE / larg, 2),
        "cidades": [c["nome"] for c in cs], "metropolitana": any(c["nome"] == "Porto Alegre" for c in cs),
        "pdvs": pdvs, "visitas_media": round(sum(c["perfil"]["visitas"] for c in cs) / pdvs, 1),
        "tipo": [{"nome": k, "n": v} for k, v in tipos[:3]], "tipo_outros": sum(v for _, v in tipos[3:]),
        "segmentacao": soma("segmentacao"),
        "ab_segmentacao": soma("ab_segmentacao"),
        "ab_tipo": [{"nome": k, "n": v} for k, v in sorted(soma("ab_tipo").items(), key=lambda t: -t[1])[:3]],
        "ab_total": sum(soma("ab_segmentacao").values()),
    })
assert sum(p["pdvs"] for p in saida_polos) == D["onde"]["lojas"] - sum(f["lojas"] for f in D["onde"]["fora_rs"]), "PDVs dos polos != PDVs do RS"
(RAIZ / "dados" / "ouro" / "mapa.json").write_text(json.dumps({"proporcao": round(larg / alt, 4), "icone": round(ih / iw, 4), "polos": saida_polos}, ensure_ascii=False, indent=1), encoding="utf-8")
partes.append(f'<rect class="quadro" x="{ix:.0f}" y="{iy:.0f}" width="{il:.0f}" height="{ia:.0f}" rx="1500"/>'
              f'<svg x="{ix + 1000:.0f}" y="{iy + 1000:.0f}" width="{il - 2000:.0f}" height="{ia - 2000:.0f}" viewBox="{ex0:.0f} {ey0:.0f} {ex1 - ex0:.0f} {ey1 - ey0:.0f}">'
              f'<use href="#uf"/><rect class="zona" x="{vx:.0f}" y="{vy:.0f}" width="{min(larg, ex1 - vx):.0f}" height="{alt:.0f}"/></svg>')
partes.append("</svg>")
SAIDA.write_text("\n".join(partes), encoding="utf-8")
print(f"ok: frontend/assets/mapa-rs.svg ({len(caminhos)} municípios, {len(atendidos)} atendidos, {SAIDA.stat().st_size // 1024} KB)")
