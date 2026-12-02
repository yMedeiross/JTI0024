# Backend

| Script | Papel |
|---|---|
| `calculo/numeros.py` | todos os números do deck, com `assert` entre partes e todo |
| `testes/auditoria.py` | recalcula por outro caminho e compara com `numeros.json` |
| `saida/mapa.py` | SVG do RS com zoom nos municípios atendidos, 3 polos e `mapa.json` |
| `saida/skus_fotos.py` | recorta e redimensiona fotos de SKU (webp, 220 px) e escreve o bloco no `index.html` |
| `saida/dados_js.py` | `numeros.json` + `mapa.json` → `frontend/dados.js` |
| `testes/receber_ppt.py` + `conferir_ppt.ps1` | receptor local (127.0.0.1:8766) do PPT gerado no navegador e checagem no PowerPoint (COM, somente leitura) |

## Aprendizados
- `rodar.py` encadeia tudo: mudar uma fonte regenera mapa, fotos e dados sem passo manual.
- **Receptor de PPT:** passo a passo em `codigos/conferir-ppt.md`. A versão inicial gravava na pasta errada; hoje a pasta é argumento.
- **Mapa sem coordenada de PDV:** as bases só têm município. Polos = municípios a menos de 20 mil unidades no SVG (Passo Fundo, Caxias do Sul e região metropolitana); `assert len(polos)==3` avisa se a base mudar (`codigos/polos-do-mapa.py`).
- O empacotador não sobrescreve: `rm` do arquivo antigo antes de gerar `_ParaEnvio/RS-Apresentacao-V<x>.html`.
- Windows: chamando Python pelo Bash com acento no caminho, a saída do empacotador mostra caracteres quebrados; é só exibição.
