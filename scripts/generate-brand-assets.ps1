Add-Type -AssemblyName System.Drawing

$ErrorActionPreference = 'Stop'

$assetsDir = Join-Path (Split-Path -Parent $PSScriptRoot) 'assets'
$sourceLogoPath = Join-Path $assetsDir 'logo-512.png'

if (-not (Test-Path $sourceLogoPath)) {
  throw "Official logo-512.png not found at $sourceLogoPath"
}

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

$srcImg = [System.Drawing.Image]::FromFile($sourceLogoPath)

function Save-CompositedAsset(
  [string]$fileName,
  [int]$size,
  [bool]$withBg,
  [float]$logoScale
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
    $drawSize = [int]([Math]::Round($size * $logoScale))
    $offset = [int]([Math]::Round(($size - $drawSize) / 2.0))
    $destRect = New-Object System.Drawing.Rectangle($offset, $offset, $drawSize, $drawSize)
    $g.DrawImage($srcImg, $destRect)
  }

  $outPath = Join-Path $assetsDir $fileName
  $bmp.Save($outPath, [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose()
  $bmp.Dispose()
}

Save-CompositedAsset 'icon.png' 1024 $true 0.86
Save-CompositedAsset 'splash-icon.png' 1024 $false 0.78
Save-CompositedAsset 'android-icon-foreground.png' 1024 $false 0.64
Save-CompositedAsset 'android-icon-background.png' 1024 $true 0.0
Save-CompositedAsset 'favicon.png' 48 $true 0.92

$srcImg.Dispose()
Write-Output 'Official Argus Web brand assets composited successfully.'
