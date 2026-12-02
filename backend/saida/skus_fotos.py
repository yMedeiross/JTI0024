"""Fotos dos SKUs do ranking de share e do sankey → frontend/assets/skus/<slug>.webp e o bloco de <img> do index.html.

Fonte: JTI = embalagens do tema JTI Geral (plugin jti-consumer, assets/skus); concorrentes = _uteis/SKUs/ (fotos que o time juntou,
nome do arquivo = nome do SKU). Sem foto, o deck desenha um maço vazio. Sem as fontes na máquina, as fotos já geradas ficam.
O caminho da imagem tem de estar escrito no index.html (o empacotador só embute o que está lá), por isso o bloco entre os marcadores.
"""
import json
import re
import sys
from pathlib import Path

from PIL import Image, ImageChops

RAIZ = Path(__file__).resolve().parents[2]
SAIDA = RAIZ / "frontend" / "assets" / "skus"
INDEX = RAIZ / "frontend" / "index.html"
UTEIS = RAIZ / "_uteis" / "SKUs"
ALTURA = 220
N_RANK = 7  # SKUs de cada lado do ranking de share
# Nome do SKU na base → nome do arquivo (sem extensão) quando não é igual
ALIAS = {"CHESTERFIELD ORIGINAL TERRAS BRASILEIRAS": "Chesterfield Terras Brasileiras"}

BRANCO_NO_FUNDO = {"DUNHILL OF LONDON RED"}  # foto quadrada sem transparência, com o maço pequeno no meio


def recorta(im, sku):
    """Corta a margem transparente; nas fotos de fundo branco listadas, a margem branca. Deixa 3% de respiro."""
    caixa = im.getchannel("A").getbbox()
    if sku in BRANCO_NO_FUNDO and im.getchannel("A").getextrema()[0] == 255:
        caixa = ImageChops.difference(im.convert("RGB"), Image.new("RGB", im.size, "white")).point(lambda v: 255 if v > 12 else 0).getbbox()
    if not caixa:
        return im
    m = round(.03 * max(caixa[2] - caixa[0], caixa[3] - caixa[1]))
    return im.crop((max(caixa[0] - m, 0), max(caixa[1] - m, 0), min(caixa[2] + m, im.width), min(caixa[3] + m, im.height)))


slug = lambda s: re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")
norma = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())

D = json.loads((RAIZ / "dados" / "ouro" / "numeros.json").read_text(encoding="utf-8"))
precisa = [x["sku"] for x in D["skus"]["jti"][:N_RANK]] + [x["sku"] for x in D["skus"]["conc"][:N_RANK]]
precisa += [n for lado in ("esq", "dir") for n, _ in D["sankey"][lado] if n != "__OUTROS__"]
precisa = list(dict.fromkeys(precisa))

cache = Path.home() / ".claude" / "plugins" / "cache" / "jti-consumer" / "jti-consumer"
tema = sorted(cache.glob("*/dashboards/temas/jti-geral/assets"), key=lambda p: p.stat().st_mtime)
fotos_jti = {}
if tema:
    for r in json.loads((tema[-1] / "skus" / "skus.json").read_text(encoding="utf-8")):
        for nome in [r["nome"], r["sku_canonico"], *r.get("apelidos", [])]:
            fotos_jti[norma(nome)] = tema[-1] / r["arquivo"]
fotos_conc = {norma(p.stem): p for p in UTEIS.glob("*.*")} if UTEIS.exists() else {}

SAIDA.mkdir(parents=True, exist_ok=True)
sem_foto, feitas = [], 0
for sku in precisa:
    destino = SAIDA / f"{slug(sku)}.webp"
    origem = fotos_jti.get(norma(sku)) or fotos_conc.get(norma(ALIAS.get(sku, sku)))
    if origem:
        im = recorta(Image.open(origem).convert("RGBA"), sku)
        im.resize((round(im.width * ALTURA / im.height), ALTURA), Image.LANCZOS).save(destino, quality=88)
        feitas += 1
    elif not destino.exists():
        sem_foto.append(sku)

# Bloco de <img> do index.html: só os SKUs com foto
com_foto = [s for s in precisa if (SAIDA / f"{slug(s)}.webp").exists()]
bloco = "".join(f'  <img data-sku="{slug(s)}" src="assets/skus/{slug(s)}.webp" alt="">\n' for s in com_foto)
html = INDEX.read_text(encoding="utf-8")
ini, fim = "  <!-- skus:inicio -->\n", "  <!-- skus:fim -->\n"
assert ini in html and fim in html, "marcadores de SKUs ausentes no index.html"
a, b = html.index(ini) + len(ini), html.index(fim)
INDEX.write_text(html[:a] + bloco + html[b:], encoding="utf-8", newline="\n")
print(f"ok: {len(com_foto)} fotos de SKU ({feitas} regeradas)" + (f"; sem foto ({len(sem_foto)}): {', '.join(sem_foto)}" if sem_foto else ""))
