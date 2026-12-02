"""Ouro → frontend: grava frontend/dados.js (window.DADOS) para o deck abrir com duplo clique."""
import json
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
D = json.loads((RAIZ / "dados" / "ouro" / "numeros.json").read_text(encoding="utf-8"))
D["mapa"] = json.loads((RAIZ / "dados" / "ouro" / "mapa.json").read_text(encoding="utf-8"))  # polos do mapa (saida/mapa.py roda antes)
(RAIZ / "frontend" / "dados.js").write_text(f"window.DADOS = {json.dumps(D, ensure_ascii=False)};\n", encoding="utf-8")
print("ok: frontend/dados.js")
