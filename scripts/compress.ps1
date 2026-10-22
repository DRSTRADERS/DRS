Add-Type -AssemblyName System.Drawing
$src = "D:\drs-traders\public\images\hero-banner.png"
$dstJpg = "D:\drs-traders\public\images\hero-banner.jpg"
$dstMobile = "D:\drs-traders\public\images\hero-banner-mobile.jpg"

$bmp = [System.Drawing.Bitmap]::FromFile($src)
$codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
$encoder = [System.Drawing.Imaging.Encoder]::Quality
$encoderParams = New-Object System.Drawing.Imaging.EncoderParameters(1)
$encoderParams.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter($encoder, [long]85)

# Save Desktop High-Res
$bmp.Save($dstJpg, $codec, $encoderParams)

# Create Mobile Optimized (Width: 1080, Height: 607)
$newWidth = 1080
$newHeight = 608
$mobileBmp = New-Object System.Drawing.Bitmap($newWidth, $newHeight)
$graph = [System.Drawing.Graphics]::FromImage($mobileBmp)
$graph.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$graph.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
$graph.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
$graph.DrawImage($bmp, 0, 0, $newWidth, $newHeight)
$graph.Dispose()

$mobileBmp.Save($dstMobile, $codec, $encoderParams)
$mobileBmp.Dispose()
$bmp.Dispose()

$fileDesk = Get-Item $dstJpg
$fileMob = Get-Item $dstMobile
Write-Host "Desktop JPG: $($fileDesk.Length) bytes ($([math]::Round($fileDesk.Length / 1024, 2)) KB)"
Write-Host "Mobile JPG:  $($fileMob.Length) bytes ($([math]::Round($fileMob.Length / 1024, 2)) KB)"
