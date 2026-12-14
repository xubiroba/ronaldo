param(
    [Parameter(Mandatory)][string]$Projeto,
    [switch]$SemPython
)
$ErrorActionPreference = 'Stop'
$projetoDir = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot $Projeto)).Path
if (-not $projetoDir.StartsWith("$PSScriptRoot\", [StringComparison]::OrdinalIgnoreCase) -or
    -not (Test-Path -LiteralPath (Join-Path $projetoDir 'package-lock.json'))) {
    throw 'Informe uma pasta de produção ou blocky-studio dentro deste repositório.'
}

Push-Location -LiteralPath $projetoDir
try {
    npm.cmd ci --no-audit --no-fund
    if ($LASTEXITCODE) { throw 'npm ci falhou.' }
    & .\node_modules\.bin\remotion.cmd browser ensure
    if ($LASTEXITCODE) { throw 'A instalação do navegador do Remotion falhou.' }
} finally {
    Pop-Location
}
if (-not $SemPython) {
    $venv = Join-Path $PSScriptRoot '.venv'
    $python = Join-Path $venv 'Scripts/python.exe'
    if (-not (Test-Path -LiteralPath $python)) {
        python -m venv $venv
        if ($LASTEXITCODE) { throw 'A criação da venv falhou.' }
    }
    & $python -m pip install -r (Join-Path $PSScriptRoot 'requirements-windows.txt')
    if ($LASTEXITCODE) { throw 'A instalação das dependências Python falhou.' }
}

