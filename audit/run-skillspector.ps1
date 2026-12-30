param(
  [string]$QuarantineRoot = (Join-Path $PSScriptRoot '..\skills-quarantine'),
  [string]$OutDir = (Join-Path $PSScriptRoot 'skillspector'),
  [string[]]$Names = @()
)
# Runs NVIDIA SkillSpector (--no-llm static analysis) over each quarantined repo.
# Never executes anything from the quarantined folders; only passes the path to the scanner.
$ErrorActionPreference = 'Continue'
New-Item -ItemType Directory -Force -Path $OutDir | Out-Null
$exe = Join-Path $env:USERPROFILE '.local\bin\skillspector.exe'
if (-not (Test-Path $exe)) {
  $cmd = Get-Command skillspector -ErrorAction SilentlyContinue
  if ($cmd) { $exe = $cmd.Source } else { Write-Output 'SKILLSPECTOR_NOT_FOUND'; exit 3 }
}
Write-Output "skillspector: $exe"
$ver = & $exe --version 2>&1
Write-Output "version: $ver"

$dirs = Get-ChildItem -LiteralPath $QuarantineRoot -Directory | Where-Object { $_.Name -notmatch '^_' } | Sort-Object Name
$Names = @($Names | ForEach-Object { $_ -split ',' } | ForEach-Object { $_.Trim() } | Where-Object { $_ })
if ($Names.Count -gt 0) { $dirs = $dirs | Where-Object { $Names -contains $_.Name } }
foreach ($r in $dirs) {
  $reportPath = Join-Path $OutDir ($r.Name + '.json')
  $metaPath = Join-Path $OutDir ($r.Name + '.meta.txt')
  if ((Test-Path $reportPath) -and ((Get-Item $reportPath).Length -gt 200)) { Write-Output ("SKIP (exists) {0}" -f $r.Name); continue }
  $sw = [System.Diagnostics.Stopwatch]::StartNew()
  $lines = & $exe scan $r.FullName --no-llm --format json 2>&1
  $exitCode = $LASTEXITCODE
  $text = ($lines | ForEach-Object { "$_" }) -join "`n"
  try { [IO.File]::WriteAllText($reportPath, $text) } catch { Write-Output "WRITE FAILED $($r.Name): $($_.Exception.Message)" }
  $elapsed = [math]::Round($sw.Elapsed.TotalSeconds, 1)
  [IO.File]::WriteAllText($metaPath, "exit=$exitCode elapsedSec=$elapsed bytes=$($text.Length)")
  Write-Output ("{0,-55} exit={1} sec={2} bytes={3}" -f $r.Name, $exitCode, $elapsed, $text.Length)
}
Write-Output '--- DONE ---'
