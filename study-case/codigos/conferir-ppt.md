# Conferir o PPT exportado (JTI0024)

1. Subir o receptor: `python backend/testes/receber_ppt.py <pasta>` (só em 127.0.0.1:8766).
2. No navegador de teste, no idioma desejado: `fetch('http://127.0.0.1:8766/pt', {method:'POST', body: await ExportarPPT.baixar({skipDownload:true})})` (`en` depois de alternar o idioma).
3. `powershell -NoProfile -File backend/testes/conferir_ppt.ps1 <pasta>\teste-pt.pptx`, e o mesmo para `teste-en.pptx`.
4. Linhas `FORA` (texto fora do slide) ou `SOBRE` (textos sobrepostos) = corrigir; sem elas = OK. O script abre em somente leitura, sem janela, e não fecha o PowerPoint do usuário.
5. Limite: confere caixas de texto, não imagens; pedir o olho do usuário para fotos e mapa.
