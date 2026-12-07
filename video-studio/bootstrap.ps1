param([string]$PythonPath)
$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
if (-not $PythonPath) {
    $taskPythonCandidates = @(
        $env:REMOTION_PYTHON,
        (Join-Path $PSScriptRoot '..\.venv\Scripts\python.exe'),
        (Join-Path $env:USERPROFILE '.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe'),
        (Get-Command python -ErrorAction SilentlyContinue).Source
    )
    $PythonPath = $taskPythonCandidates | Where-Object { $_ -and (Test-Path -LiteralPath $_) -and $_ -notlike '*WindowsApps*' } | Select-Object -First 1
}
if (-not $PythonPath) { throw 'Install Python 3.10+ or provide -PythonPath.' }
if (-not (Test-Path -LiteralPath '.venv\Scripts\python.exe')) {
    & $PythonPath -m venv .venv
    if ($LASTEXITCODE -ne 0) { throw 'Creating Python environment failed.' }
}
& '.\.venv\Scripts\python.exe' -m pip install -r requirements.txt
if ($LASTEXITCODE -ne 0) { throw 'Installing speech dependencies failed.' }
npm ci
if ($LASTEXITCODE -ne 0) { throw 'Installing Remotion failed.' }
Write-Output 'Dependencies ready. Read ../docs/TASKS.md for course production tasks. Run npm run check to validate the scaffold.'
