param([string[]]$Arquivos)
# Para cada PPT: texto fora do slide, textos que se sobrepõem e quantas linhas têm os textos grandes e longos.
# Abre somente leitura e sem janela; não fecha o PowerPoint do usuário.
[Console]::OutputEncoding = [Text.Encoding]::UTF8
$pp = New-Object -ComObject PowerPoint.Application
foreach ($arq in $Arquivos) {
  "######## $([IO.Path]::GetFileName($arq))"
  $pres = $pp.Presentations.Open($arq, -1, 0, 0)
  try {
    $k = 1920 / $pres.PageSetup.SlideWidth
    foreach ($s in $pres.Slides) {
      $c = @()
      foreach ($f in $s.Shapes) {
        if (-not $f.HasTextFrame -or -not $f.TextFrame.HasText) { continue }
        $r = $f.TextFrame.TextRange
        $t = ($r.Text -replace "[\r\n\v]+", " / "); if ($t.Length -gt 38) { $t = $t.Substring(0, 38) + "..." }
        $c += [pscustomobject]@{ t = $t; x = [math]::Round($r.BoundLeft * $k); y = [math]::Round($r.BoundTop * $k); r = [math]::Round(($r.BoundLeft + $r.BoundWidth) * $k); b = [math]::Round(($r.BoundTop + $r.BoundHeight) * $k); L = $r.Lines().Count; n = $r.Lines(1, 100).Count; linhas = $(if ($r.Text.Length -gt 34) { $true } else { $false }); pt = $r.Characters(1,1).Font.Size }
      }
      $quebras = @(); foreach ($f in $s.Shapes) { if ($f.HasTextFrame -and $f.TextFrame.HasText) { $r = $f.TextFrame.TextRange; $q = 0; for ($i = 1; $i -le 12; $i++) { if ($r.Lines($i, 1).Length -gt 0) { $q = $i } else { break } }; $t = ($r.Text -replace "[\r\n\v]+", " "); if ($q -gt 1 -or $r.Characters(1,1).Font.Size -ge 17) { if ($t.Length -gt 38) { $t = $t.Substring(0, 38) + "..." }; $quebras += "[$q] $t" } } }
      $prob = @()
      foreach ($a in $c) { if ($a.r -gt 1920 -or $a.b -gt 1080 -or $a.x -lt 0) { $prob += "FORA $($a.x),$($a.y)-$($a.r),$($a.b) $($a.t)" } }
      for ($i = 0; $i -lt $c.Count; $i++) { for ($j = $i + 1; $j -lt $c.Count; $j++) {
          $a = $c[$i]; $z = $c[$j]
          $ox = [math]::Min($a.r, $z.r) - [math]::Max($a.x, $z.x); $oy = [math]::Min($a.b, $z.b) - [math]::Max($a.y, $z.y)
          if ($ox -gt 6 -and $oy -gt 6) { $prob += "SOBRE ${ox}x${oy} [$($a.t)] x [$($z.t)]" } } }
      "== $($s.SlideIndex): $($quebras -join ' | ')"
      $prob | Select-Object -First 14
      if ($prob.Count -gt 14) { "... +$($prob.Count - 14)" }
    }
  } finally { $pres.Close() }
}
