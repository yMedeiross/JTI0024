"""Recebe, só em 127.0.0.1:8766, o PPT gerado no navegador de teste e grava na pasta dada (padrão: a temporária do sistema).

Uso: python backend/testes/receber_ppt.py <pasta>
No navegador de teste: fetch('http://127.0.0.1:8766/pt', { method: 'POST', body: await ExportarPPT.baixar({ skipDownload: true }) })
Grava teste-pt.pptx (ou teste-en.pptx para /en). Depois: backend/testes/conferir_ppt.ps1 <arquivos>.
"""
import sys
import tempfile
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path

PASTA = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(tempfile.gettempdir())


class R(BaseHTTPRequestHandler):
    def _cab(self, cod=204):
        self.send_response(cod)
        self.send_header("Access-Control-Allow-Origin", "http://localhost:8765")
        self.send_header("Access-Control-Allow-Headers", "content-type")
        self.send_header("Access-Control-Allow-Methods", "POST")
        self.end_headers()

    def do_OPTIONS(self):
        self._cab()

    def do_POST(self):
        nome = "teste-" + ("en" if self.path.endswith("en") else "pt") + ".pptx"
        (PASTA / nome).write_bytes(self.rfile.read(int(self.headers["Content-Length"])))
        self._cab()


HTTPServer(("127.0.0.1", 8766), R).serve_forever()
