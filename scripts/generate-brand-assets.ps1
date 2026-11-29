Add-Type -AssemblyName System.Drawing

$ErrorActionPreference = 'Stop'

$assetsDir = Join-Path (Split-Path -Parent $PSScriptRoot) 'assets'

function New-Color([int]$a, [int]$r, [int]$g, [int]$b) {
  return [System.Drawing.Color]::FromArgb($a, $r, $g, $b)
}

function Add-RoundedRectPath([float]$x, [float]$y, [float]$w, [float]$h, [float]$r) {
  $path = New-Object System.Drawing.Drawing2D.GraphicsPath
  $d = $r * 2.0
  $path.AddArc($x, $y, $d, $d, 180, 90)
  $path.AddArc($x + $w - $d, $y, $d, $d, 270, 90)
  $path.AddArc($x + $w - $d, $y + $h - $d, $d, $d, 0, 90)
  $path.AddArc($x, $y + $h - $d, $d, $d, 90, 90)
  $path.CloseFigure()
  return $path
}

function Add-ObsidianBackground([System.Drawing.Graphics]$g, [int]$size, [bool]$withSquircleBorder) {
  $g.Clear((New-Color 255 8 12 20))
  if ($withSquircleBorder) {
    $pad = [float]($size * 0.02)
    $w = [float]($size - ($pad * 2))
    $r = [float]($size * 0.24)
    $path = Add-RoundedRectPath $pad $pad $w $w $r
    $pen = New-Object System.Drawing.Pen((New-Color 255 51 65 85), [float]([Math]::Max(1.2, $size * 0.025)))
    $g.DrawPath($pen, $path)
    $pen.Dispose()
    $path.Dispose()
  }
}

function Draw-ArgusLogo10(
  [System.Drawing.Graphics]$g,
  [int]$canvasSize,
  [float]$scale,
  [bool]$monochrome
) {
  $box = $canvasSize * $scale
  $ox = ($canvasSize - $box) / 2.0
  $oy = ($canvasSize - $box) / 2.0
  $u = $box / 100.0

  # Emblema "A" Alado (#FFFFFF):
  # M50 18 L83 76 L56.2 63.2 L59.8 56.5 L61.5 59.5 L69 63.5 L50 31 L31 63.5 L38.5 59.5 L40.2 56.5 L43.8 63.2 L17 76 Z
  $wingPts = [System.Drawing.PointF[]]@(
    (New-Object System.Drawing.PointF([float]($ox + 50.0 * $u), [float]($oy + 18.0 * $u))),
    (New-Object System.Drawing.PointF([float]($ox + 83.0 * $u), [float]($oy + 76.0 * $u))),
    (New-Object System.Drawing.PointF([float]($ox + 56.2 * $u), [float]($oy + 63.2 * $u))),
    (New-Object System.Drawing.PointF([float]($ox + 59.8 * $u), [float]($oy + 56.5 * $u))),
    (New-Object System.Drawing.PointF([float]($ox + 61.5 * $u), [float]($oy + 59.5 * $u))),
    (New-Object System.Drawing.PointF([float]($ox + 69.0 * $u), [float]($oy + 63.5 * $u))),
    (New-Object System.Drawing.PointF([float]($ox + 50.0 * $u), [float]($oy + 31.0 * $u))),
    (New-Object System.Drawing.PointF([float]($ox + 31.0 * $u), [float]($oy + 63.5 * $u))),
    (New-Object System.Drawing.PointF([float]($ox + 38.5 * $u), [float]($oy + 59.5 * $u))),
    (New-Object System.Drawing.PointF([float]($ox + 40.2 * $u), [float]($oy + 56.5 * $u))),
    (New-Object System.Drawing.PointF([float]($ox + 43.8 * $u), [float]($oy + 63.2 * $u))),
    (New-Object System.Drawing.PointF([float]($ox + 17.0 * $u), [float]($oy + 76.0 * $u)))
  )

  $whiteBrush = New-Object System.Drawing.SolidBrush((New-Color 255 255 255 255))
  $g.FillPolygon($whiteBrush, $wingPts)
  $whiteBrush.Dispose()

  # Núcleo Diamante de Foco (#38BDF8):
  # M50 38.5 L58 53 L50 67.5 L42 53 Z
  $diamondPts = [System.Drawing.PointF[]]@(
    (New-Object System.Drawing.PointF([float]($ox + 50.0 * $u), [float]($oy + 38.5 * $u))),
    (New-Object System.Drawing.PointF([float]($ox + 58.0 * $u), [float]($oy + 53.0 * $u))),
    (New-Object System.Drawing.PointF([float]($ox + 50.0 * $u), [float]($oy + 67.5 * $u))),
    (New-Object System.Drawing.PointF([float]($ox + 42.0 * $u), [float]($oy + 53.0 * $u)))
  )

  $diamondColor = if ($monochrome) { New-Color 255 255 255 255 } else { New-Color 255 56 189 248 }
  $diamondBrush = New-Object System.Drawing.SolidBrush($diamondColor)
  $g.FillPolygon($diamondBrush, $diamondPts)
  $diamondBrush.Dispose()
}

function Save-Logo10Asset(
  [string]$fileName,
  [int]$size,
  [bool]$withBg,
  [float]$logoScale,
  [bool]$monochrome = $false,
  [bool]$withSquircleBorder = $false
) {
  $bmp = New-Object System.Drawing.Bitmap($size, $size, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality

  if ($withBg) {
    Add-ObsidianBackground $g $size $withSquircleBorder
  } else {
    $g.Clear([System.Drawing.Color]::Transparent)
  }

  if ($logoScale -gt 0) {
    Draw-ArgusLogo10 $g $size $logoScale $monochrome
  }

  $outPath = Join-Path $assetsDir $fileName
  $bmp.Save($outPath, [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose()
  $bmp.Dispose()
}

Save-Logo10Asset 'icon.png' 1024 $true 0.90 $false $true
Save-Logo10Asset 'splash-icon.png' 1024 $false 0.78 $false $false
Save-Logo10Asset 'android-icon-foreground.png' 1024 $false 0.68 $false $false
Save-Logo10Asset 'android-icon-background.png' 1024 $true 0.0 $false $false
Save-Logo10Asset 'android-icon-monochrome.png' 1024 $false 0.68 $true $false
Save-Logo10Asset 'favicon.png' 48 $true 0.92 $false $true

Write-Output 'Official Argus Logo #10 mobile assets generated successfully.'
