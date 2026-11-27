Add-Type -AssemblyName System.Drawing

$ErrorActionPreference = 'Stop'

$assetsDir = Join-Path (Split-Path -Parent $PSScriptRoot) 'assets'

function New-Color([int]$a, [int]$r, [int]$g, [int]$b) {
  return [System.Drawing.Color]::FromArgb($a, $r, $g, $b)
}

function Add-RadialBackground([System.Drawing.Graphics]$g, [int]$size) {
  $g.Clear((New-Color 255 6 9 19))
  $rect = New-Object System.Drawing.Rectangle(0, 0, $size, $size)
  $path = New-Object System.Drawing.Drawing2D.GraphicsPath
  $pad = [int]($size * 0.25)
  $path.AddEllipse(-$pad, -$pad, $size + ($pad * 2), $size + ($pad * 2))
  $brush = New-Object System.Drawing.Drawing2D.PathGradientBrush($path)
  $brush.CenterColor = New-Color 255 15 30 69
  $brush.SurroundColors = @((New-Color 255 6 9 19))
  $g.FillRectangle($brush, $rect)
  $brush.Dispose()
  $path.Dispose()
}

function Draw-ArgusGeometricMark(
  [System.Drawing.Graphics]$g,
  [int]$canvasSize,
  [float]$scale,
  [bool]$monochrome
) {
  $box = $canvasSize * $scale
  $ox = ($canvasSize - $box) / 2.0
  $oy = ($canvasSize - $box) / 2.0
  $u = $box / 64.0

  # Anel externo de precisão
  $ringPenColor = if ($monochrome) { New-Color 220 255 255 255 } else { New-Color 64 56 189 248 }
  $ringPen = New-Object System.Drawing.Pen($ringPenColor, [float](1.8 * $u))
  $ringRect = New-Object System.Drawing.RectangleF(
    [float]($ox + 10 * $u),
    [float]($oy + 10 * $u),
    [float](44 * $u),
    [float](44 * $u)
  )
  $g.DrawEllipse($ringPen, $ringRect)
  $ringPen.Dispose()

  # Polígono geométrico do vértice "A"
  $pts = [System.Drawing.PointF[]]@(
    (New-Object System.Drawing.PointF([float]($ox + 32.0 * $u), [float]($oy + 13.0 * $u))),
    (New-Object System.Drawing.PointF([float]($ox + 49.0 * $u), [float]($oy + 49.0 * $u))),
    (New-Object System.Drawing.PointF([float]($ox + 41.8 * $u), [float]($oy + 49.0 * $u))),
    (New-Object System.Drawing.PointF([float]($ox + 32.0 * $u), [float]($oy + 27.6 * $u))),
    (New-Object System.Drawing.PointF([float]($ox + 22.2 * $u), [float]($oy + 49.0 * $u))),
    (New-Object System.Drawing.PointF([float]($ox + 15.0 * $u), [float]($oy + 49.0 * $u)))
  )

  if ($monochrome) {
    $aBrush = New-Object System.Drawing.SolidBrush((New-Color 255 255 255 255))
  } else {
    $gradRect = New-Object System.Drawing.RectangleF(
      [float]($ox + 15 * $u),
      [float]($oy + 13 * $u),
      [float](34 * $u),
      [float](36 * $u)
    )
    $aBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
      $gradRect,
      (New-Color 255 56 189 248),
      (New-Color 255 29 78 216),
      45.0
    )
  }
  $g.FillPolygon($aBrush, $pts)
  $aBrush.Dispose()

  # Íris / Núcleo de Foco
  $irisColor = if ($monochrome) { New-Color 255 255 255 255 } else { New-Color 255 34 211 238 }
  $irisBrush = New-Object System.Drawing.SolidBrush($irisColor)
  $irisRect = New-Object System.Drawing.RectangleF(
    [float]($ox + 27.8 * $u),
    [float]($oy + 35.3 * $u),
    [float](8.4 * $u),
    [float](8.4 * $u)
  )
  $g.FillEllipse($irisBrush, $irisRect)
  $irisBrush.Dispose()

  if (-not $monochrome) {
    $coreBrush = New-Object System.Drawing.SolidBrush((New-Color 255 11 17 32))
    $coreRect = New-Object System.Drawing.RectangleF(
      [float]($ox + 30.2 * $u),
      [float]($oy + 37.7 * $u),
      [float](3.6 * $u),
      [float](3.6 * $u)
    )
    $g.FillEllipse($coreBrush, $coreRect)
    $coreBrush.Dispose()
  }
}

function Save-GeometricAsset(
  [string]$fileName,
  [int]$size,
  [bool]$withBg,
  [float]$logoScale,
  [bool]$monochrome = $false
) {
  $bmp = New-Object System.Drawing.Bitmap($size, $size, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality

  if ($withBg) {
    Add-RadialBackground $g $size
  } else {
    $g.Clear([System.Drawing.Color]::Transparent)
  }

  if ($logoScale -gt 0) {
    Draw-ArgusGeometricMark $g $size $logoScale $monochrome
  }

  $outPath = Join-Path $assetsDir $fileName
  $bmp.Save($outPath, [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose()
  $bmp.Dispose()
}

Save-GeometricAsset 'icon.png' 1024 $true 0.84
Save-GeometricAsset 'splash-icon.png' 1024 $false 0.78
Save-GeometricAsset 'android-icon-foreground.png' 1024 $false 0.66
Save-GeometricAsset 'android-icon-background.png' 1024 $true 0.0
Save-GeometricAsset 'android-icon-monochrome.png' 1024 $false 0.66 $true
Save-GeometricAsset 'favicon.png' 48 $true 0.90

Write-Output 'Geometric Argus brand assets generated successfully.'
