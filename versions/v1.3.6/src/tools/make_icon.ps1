Add-Type -AssemblyName System.Drawing

$outDir = Join-Path $PSScriptRoot '..\tauri-app\src-tauri\icons'
$outDir = [System.IO.Path]::GetFullPath($outDir)
New-Item -ItemType Directory -Force -Path $outDir | Out-Null

$W = 512
$bmp = [System.Drawing.Bitmap]::new($W, $W)
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$g.Clear([System.Drawing.Color]::Transparent)

$radius = 118; $dd = $radius * 2
$path = [System.Drawing.Drawing2D.GraphicsPath]::new()
$path.AddArc(0, 0, $dd, $dd, 180, 90)
$path.AddArc($W - $dd, 0, $dd, $dd, 270, 90)
$path.AddArc($W - $dd, $W - $dd, $dd, $dd, 0, 90)
$path.AddArc(0, $W - $dd, $dd, $dd, 90, 90)
$path.CloseFigure()

$rect = [System.Drawing.Rectangle]::new(0, 0, $W, $W)
$brush = [System.Drawing.Drawing2D.LinearGradientBrush]::new($rect,
  [System.Drawing.Color]::FromArgb(150, 135, 255),
  [System.Drawing.Color]::FromArgb(190, 178, 255), 45.0)
$g.FillPath($brush, $path)
$g.SetClip($path)

$white = [System.Drawing.Brushes]::White
$cx = 256; $cy = 268

for ($i = 0; $i -lt 9; $i++) {
  $ang = ($i * 40 - 90) * [math]::PI / 180
  $px = $cx + [math]::Cos($ang) * 96
  $py = $cy + [math]::Sin($ang) * 96
  $r = 60
  $g.FillEllipse($white, [float]($px - $r), [float]($py - $r), [float](2 * $r), [float](2 * $r))
}
$g.FillEllipse($white, $cx - 112, $cy - 112, 224, 224)
$g.FillEllipse($white, $cx - 150, $cy - 70, 54, 76)
$g.FillEllipse($white, $cx + 96, $cy - 70, 54, 76)

$cream = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(255, 250, 244))
$g.FillEllipse($cream, $cx - 84, $cy - 70, 168, 156)

$dark = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(58, 52, 78))
foreach ($ex in @(-34, 34)) {
  $g.FillEllipse($dark, $cx + $ex - 10, $cy - 20, 20, 34)
  $g.FillEllipse($white, $cx + $ex - 4, $cy - 14, 7, 10)
}

$pink = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(200, 255, 178, 196))
foreach ($ex in @(-58, 58)) {
  $g.FillEllipse($pink, $cx + $ex - 18, $cy + 16, 36, 22)
}

$nose = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(120, 110, 150))
$g.FillEllipse($nose, $cx - 9, $cy + 34, 18, 16)

$nx = 392; $ny = 120
$g.FillEllipse($white, $nx - 22, $ny + 30, 28, 28)
$g.FillRectangle($white, $nx - 2, $ny - 52, 10, 96)
$pts = @(
  [System.Drawing.Point]::new(($nx + 8), ($ny - 52)),
  [System.Drawing.Point]::new(($nx + 40), ($ny - 38)),
  [System.Drawing.Point]::new(($nx + 40), ($ny - 20)),
  [System.Drawing.Point]::new(($nx + 8), ($ny - 34))
)
$g.FillPolygon($white, $pts)

$g.ResetClip()
$g.Dispose()

# PNG
$pngPath = Join-Path $outDir 'icon.png'
$bmp.Save($pngPath, [System.Drawing.Imaging.ImageFormat]::Png)

# 标准尺寸 PNG
function Save-Size($size, $name) {
  $b = [System.Drawing.Bitmap]::new($bmp, $size, $size)
  $b.Save((Join-Path $outDir $name), [System.Drawing.Imaging.ImageFormat]::Png)
  $b.Dispose()
}
Save-Size 32 '32x32.png'
Save-Size 128 '128x128.png'
Save-Size 256 '128x128@2x.png'

# 256 PNG 字节（用于封装 ICO）
$b256 = [System.Drawing.Bitmap]::new($bmp, 256, 256)
$ms = [System.IO.MemoryStream]::new()
$b256.Save($ms, [System.Drawing.Imaging.ImageFormat]::Png)
$pngBytes = $ms.ToArray()
$ms.Dispose()
$b256.Dispose()

# 手工封装 PNG-in-ICO（单张 256，保留透明）
$icoPath = Join-Path $outDir 'icon.ico'
$bw = [System.IO.BinaryWriter]::new([System.IO.File]::Create($icoPath))
$bw.Write([UInt16]0)        # reserved
$bw.Write([UInt16]1)        # type icon
$bw.Write([UInt16]1)        # count
$bw.Write([Byte]0)          # width 256
$bw.Write([Byte]0)          # height 256
$bw.Write([Byte]0)          # colors
$bw.Write([Byte]0)          # reserved
$bw.Write([UInt16]1)        # planes
$bw.Write([UInt16]32)       # bitcount
$bw.Write([UInt32]$pngBytes.Length)
$bw.Write([UInt32](6 + 16))
$bw.Write($pngBytes)
$bw.Close()

$bmp.Dispose()
Write-Output "OK -> $pngPath ; icoBytes=$($pngBytes.Length)"
