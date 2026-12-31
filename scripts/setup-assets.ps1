# Copies all 21 generated Hackotsava 2027 artworks into public/assets/
# Run from d:\Hackotsava in PowerShell:
#   powershell -ExecutionPolicy Bypass -File .\scripts\setup-assets.ps1

$ErrorActionPreference = "Stop"
$targetDir = Join-Path $PSScriptRoot "..\public\assets"
New-Item -ItemType Directory -Force -Path $targetDir | Out-Null

$artifactRoot = "C:\Users\User\.gemini\antigravity\brain\f65f275b-896a-4589-8aa3-2f3f33f787a8"

$assetMap = @{
  "parchment_texture_flat_1798189993462.jpg"      = "parchment-texture.jpg"
  "hero_backdrop_1798189959810.jpg"               = "hero-backdrop.jpg"
  "scroll_closed_1798189955950.jpg"               = "scroll-closed.jpg"
  "wax_seal_1798190007370.jpg"                    = "wax-seal.jpg"
  "hackotsava_wax_seal_1798191058049.jpg"        = "wax-seal-embossed.jpg"
  "scroll_roller_rod_1798190143247.jpg"           = "roller-rod.jpg"
  "invitation_scroll_sheet_1798190077355.jpg"     = "invitation-parchment.jpg"
  "hackotsava_2027_crest_emblem_1798190152226.jpg" = "logo.png"
  "card_weather_1798190007537.jpg"                = "card-weather.jpg"
  "card_rural_1798190006958.jpg"                  = "card-rural.jpg"
  "card_career_1798190008091.jpg"                 = "card-career.jpg"
  "ornamental_teal_wave_border_1798190206491.jpg" = "wave-border.jpg"
  "coastal_parchment_bg_1798474456139.jpg"        = "coming-soon-backdrop.jpg"
  "coastal_crimson_bg_1798475012618.jpg"          = "maroon-backdrop.jpg"
  "coastal_karnataka_sunset_bg_1798478447116.jpg"   = "glimpse-backdrop.jpg"
  "coastal_karnataka_temple_etching_1798479184137.jpg" = "glimpse-temple-sketch.jpg"
  "coastal_lighthouse_etching_1798479230034.jpg"       = "glimpse-lighthouse-sketch.jpg"
  "vintage_cinema_projector_1798721089152.jpg"         = "intro-projector.jpg"
  "vintage_35mm_cinema_texture_plate_1798722075400.jpg" = "intro-film-screen.jpg"
  "royal_indian_theatre_bg_1798724368339.jpg"           = "intro-cinema-hall.jpg"
  "hackotsava_auditorium_backdrop_1798721121129.jpg"  = "intro-theatre-seats.jpg"
}

$copied = 0
foreach ($srcName in $assetMap.Keys) {
  $srcPath = Join-Path $artifactRoot $srcName
  $dstPath = Join-Path $targetDir $assetMap[$srcName]
  if (Test-Path -LiteralPath $srcPath) {
    Copy-Item -LiteralPath $srcPath -Destination $dstPath -Force
    Write-Host "Copied $($assetMap[$srcName])" -ForegroundColor Green
    $copied++
  } else {
    Write-Warning "Missing source file: $srcPath"
  }
}

Write-Host "`nDone: $copied / $($assetMap.Count) artwork files ready in public\assets\" -ForegroundColor Cyan
Write-Host "Next steps: npm install; npm run dev" -ForegroundColor Yellow
