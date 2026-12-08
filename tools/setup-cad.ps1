param([switch]$SkipConverter)
$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $PSScriptRoot
Push-Location $projectRoot
try {
  $python = Join-Path $projectRoot '.venv/Scripts/python.exe'
  $uv = Get-Command uv -ErrorAction SilentlyContinue
  if (!(Test-Path -LiteralPath $python)) {
    if ($uv) { & $uv.Source --native-tls venv --python 3.12 .venv }
    else { & python -m venv .venv }
    if ($LASTEXITCODE -ne 0) { throw 'Python environment creation failed. Install Python 3.10+ or uv.' }
  }
  if ($uv) { & $uv.Source --native-tls pip install --python $python -r requirements-cad.txt }
  else { & $python -m pip install -r requirements-cad.txt }
  if ($LASTEXITCODE -ne 0) { throw 'Python dependency installation failed.' }
  if (!$SkipConverter) {
    if (![Environment]::Is64BitProcess) { throw 'The bundled LibreDWG setup requires 64-bit Windows.' }
    $directory = Join-Path $projectRoot 'tools/local'
    New-Item -ItemType Directory -Force $directory | Out-Null
    $archive = Join-Path $directory 'libredwg-0.15-win64.zip'
    if (!(Test-Path -LiteralPath $archive)) {
      Invoke-WebRequest 'https://github.com/LibreDWG/libredwg/releases/download/0.15/libredwg-0.15-win64.zip' -OutFile $archive
    }
    $expected = 'D1470A554DF855D6ADC6423E6E6DC564FF1AC64506D552C34816CE6B454E23DA'
    if ((Get-FileHash -LiteralPath $archive -Algorithm SHA256).Hash -ne $expected) {
      throw 'LibreDWG archive checksum mismatch. Installation stopped.'
    }
    Expand-Archive -LiteralPath $archive -DestinationPath (Join-Path $directory 'libredwg-0.15') -Force
  }
  Write-Output 'CAD environment ready. Run: npm.cmd run test:dwg'
} finally { Pop-Location }
