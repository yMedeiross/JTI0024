# Tecnologias

| Tecnologia | Primeira vez? | Vale repetir? |
|---|---|---|
| dom-to-pptx (`exportar-pptx.js`) para PPT editável | não (motor do plugin) | sim, com conferência no PowerPoint por COM |
| PowerPoint COM (`New-Object -ComObject`) em somente leitura | sim | sim: acha texto fora do slide e sobreposição que o DOM não mostra |
| SVG de municípios (base IBGE meso/micro) + polos por distância | sim | sim, para mapa de região atendida sem coordenada |
| Pillow para recorte/redimensão de embalagens (webp) | sim | sim; recortar a margem transparente e deixar 3% de respiro |
| Servidor local `python -m http.server` via `.claude/launch.json` | não | sim, mas recarregar a página: o cache serviu HTML velho |
| Navegador embutido do app para medir DOM | sim | sim; não simula hover real |
