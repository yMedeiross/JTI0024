param([string]$Arquivo, [string]$Slides = "")
# Abre uma cópia do PPT somente leitura e sem janela no PowerPoint e mede como cada texto fica. Não fecha o PowerPoint do usuário.
[Console]::OutputEncoding = [Text.Encoding]::UTF8
$copia = Join-Path $PSScriptRoot ("medir_" + [IO.Path]::GetFileName($Arquivo))
Copy-Item -LiteralPath $Arquivo -Destination $copia -Force
$pp = New-Object -ComObject PowerPoint.Application
$pres = $pp.Presentations.Open($copia, -1, 0, 0)
try {
  $W = $pres.PageSetup.SlideWidth; $H = $pres.PageSetup.SlideHeight; $k = 1920 / $W
  "slides=$($pres.Slides.Count) tamanho=${W}x${H}pt (valores em px de 1920x1080)"
  $quais = if ($Slides) { $Slides.Split(',') | ForEach-Object { [int]$_ } } else { 1..$pres.Slides.Count }
  foreach ($n in $quais) {
    $s = $pres.Slides.Item($n)
    "=== SLIDE $n ($($s.Shapes.Count) formas)"
    foreach ($f in $s.Shapes) {
      if (-not $f.HasTextFrame -or -not $f.TextFrame.HasText) { continue }
      $r = $f.TextFrame.TextRange
      $txt = ($r.Text -replace "[\r\n\v]+", " / ")
      if ($txt.Length -gt 60) { $txt = $txt.Substring(0, 60) + "..." }
      $bl = [math]::Round($r.BoundLeft * $k); $bt = [math]::Round($r.BoundTop * $k)
      $br = [math]::Round(($r.BoundLeft + $r.BoundWidth) * $k); $bb = [math]::Round(($r.BoundTop + $r.BoundHeight) * $k)
      $caixa = "caixa x=$([math]::Round($f.Left*$k)) y=$([math]::Round($f.Top*$k)) w=$([math]::Round($f.Width*$k)) h=$([math]::Round($f.Height*$k))"
      "$caixa | texto $bl,$bt-$br,$bb L=$($r.Lines().Count) n=$($r.Lines(1,100).Count) wrap=$($f.TextFrame.WordWrap) auto=$($f.TextFrame.AutoSize) pt=$($r.Font.Size) | $txt"
    }
  }
} finally { $pres.Close(); [void][Runtime.InteropServices.Marshal]::ReleaseComObject($pres) }
