"""Roda o pipeline na ordem. Se um passo falha, para e nada adiante sai."""
import subprocess
import sys
from pathlib import Path

BACKEND = Path(__file__).parent

# Caminhos relativos a backend/, na ordem: calculo -> testes -> saida.
PASSOS: list[str] = ["calculo/numeros.py", "testes/auditoria.py", "saida/mapa.py", "saida/dados_js.py", "saida/skus_fotos.py"]

for passo in PASSOS:
    print(f"== {passo}")
    subprocess.run([sys.executable, str(BACKEND / passo)], check=True)
print(f"{len(PASSOS)} passo(s) concluído(s).")
