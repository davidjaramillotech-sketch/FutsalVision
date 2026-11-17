# Regresión de Futsal Vision. No modifica archivos del proyecto.
# Uso: powershell -NoProfile -File .claude/skills/futsal-regression-check/scripts/regresion.ps1 [-Rapida]
param([switch]$Rapida)

$ErrorActionPreference = 'Continue'
$raiz = (Resolve-Path (Join-Path $PSScriptRoot '..\..\..\..')).Path
if (-not (Test-Path (Join-Path $raiz 'package.json'))) { Write-Host "No encuentro package.json en $raiz"; exit 2 }
Set-Location $raiz
if ((Split-Path $raiz -Leaf) -ne 'FutsalVision') { Write-Host "AVISO: la carpeta es '$raiz', no FutsalVision."; }

$resultados = New-Object System.Collections.Generic.List[object]
function Paso($nombre, [scriptblock]$bloque, [scriptblock]$resumen, [bool]$critico = $true) {
  $sw = [Diagnostics.Stopwatch]::StartNew()
  $salida = & $bloque 2>&1 | Out-String
  $codigo = $LASTEXITCODE
  $sw.Stop()
  $detalle = (& $resumen $salida $codigo)
  $ok = ($codigo -eq 0)
  $resultados.Add([pscustomobject]@{ Paso = $nombre; Resultado = $(if ($ok) { 'OK' } else { 'FALLA' }); Segundos = [int]$sw.Elapsed.TotalSeconds; Detalle = $detalle })
  if (-not $ok -and $critico) { return $false }
  return $true
}
function Linea($texto, $patron) { ($texto -split "`n" | Select-String -Pattern $patron | Select-Object -Last 1 | ForEach-Object { $_.Line.Trim() }) }

$seguir = $true
$seguir = Paso 'TypeScript' { npx tsc --noEmit } { param($s, $c) if ($c -eq 0) { 'sin errores' } else { ($s -split "`n" | Select-Object -First 5) -join ' | ' } }
if ($seguir) { $seguir = Paso 'ESLint' { npx eslint } { param($s, $c) if ($c -eq 0) { 'sin errores' } else { ($s -split "`n" | Select-Object -First 5) -join ' | ' } } }
if ($seguir) { $seguir = Paso 'Unitarias' { npx vitest run } { param($s, $c) "$(Linea $s '^\s*Test Files') ; $(Linea $s '^\s*Tests\s')" } }

if ($seguir -and -not $Rapida) {
  $seguir = Paso 'Build' { npx next build } { param($s, $c) $p = [regex]::Match($s, 'Generating static pages.*?\((\d+)/(\d+)\)'); if ($p.Success) { "$($p.Groups[2].Value) páginas" } else { Linea $s 'Compiled|rror' } }
}
if ($seguir -and -not $Rapida) {
  $seguir = Paso 'Navegador (Playwright + axe)' { npx playwright test --workers=2 } { param($s, $c) $l = @($s -split "`n" | Select-String -Pattern '^\s+\d+ (failed|passed|skipped|flaky)' | ForEach-Object { $_.Line.Trim() }); $f = @($s -split "`n" | Select-String -Pattern '^\s+\d+\) \[' | ForEach-Object { $_.Line.Trim() } | Select-Object -First 3); if ($l.Count) { ($l + $f) -join ' ; ' } else { Linea $s 'passed|failed' } }
}
if (-not $Rapida) {
  $null = Paso 'npm audit' { npm audit --omit=dev } { param($s, $c) Linea $s 'vulnerabilit' } $false
  $null = Paso 'osv-scanner' { osv-scanner scan source --lockfile package-lock.json } { param($s, $c) Linea $s 'No issues|issues found|Total' } $false
  $null = Paso 'Semgrep (src, tests)' { semgrep scan --config p/typescript --config p/react --config p/secrets --metrics=off --quiet src tests } { param($s, $c) if ($c -eq 0) { 'sin hallazgos' } else { "código de salida $c" } } $false
  $null = Paso 'Gitleaks (src, tests, docs)' { foreach ($d in 'src', 'tests', 'docs') { gitleaks dir $d --no-banner --redact; if ($LASTEXITCODE -ne 0) { break } } } { param($s, $c) if ($c -eq 0) { 'sin secretos' } else { 'posibles secretos: revisar' } } $false
}

""
$resultados | Format-Table -AutoSize -Wrap | Out-String -Width 200 | Write-Host
$fallos = @($resultados | Where-Object { $_.Resultado -ne 'OK' }).Count
if ($fallos -eq 0) { Write-Host "REGRESIÓN: todo correcto." } else { Write-Host "REGRESIÓN: $fallos paso(s) con fallo." }
exit $(if ($fallos -eq 0) { 0 } else { 1 })
