param(
    [Parameter(Mandatory)][string]$Projeto,
    [Parameter(Mandatory)][string]$Composicao,
    [ValidateRange(0, 2147483647)][int]$Quadro,
    [switch]$Mudo
)
$ErrorActionPreference = 'Stop'
$projetoDir = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot $Projeto)).Path
if (-not $projetoDir.StartsWith("$PSScriptRoot\", [StringComparison]::OrdinalIgnoreCase) -or
    -not (Test-Path -LiteralPath (Join-Path $projetoDir 'index.tsx'))) {
    throw 'Informe uma pasta de produção dentro deste repositório.'
}
$saida = Join-Path $PSScriptRoot 'saidas'
New-Item -ItemType Directory -Path $saida -Force | Out-Null
$opcoes = @('--gl=angle', '--timeout=180000')
Push-Location -LiteralPath $projetoDir
try {
    if (Test-Path -LiteralPath 'final.json') { $opcoes += '--props=final.json' }
    if ($PSBoundParameters.ContainsKey('Quadro')) {
        $modo = 'still'
        $arquivo = Join-Path $saida "$Composicao-$Quadro.png"
        $opcoes += "--frame=$Quadro"
    } else {
        $modo = 'render'
        $arquivo = Join-Path $saida "$Composicao.mp4"
        $opcoes += @('--concurrency=1', '--crf=17', '--pixel-format=yuv420p', '--audio-bitrate=192k')
        if ($Mudo) { $opcoes += '--muted' }
    }
    $cli = '.\node_modules\.bin\remotion.cmd'
    if (!(Test-Path -LiteralPath $cli)) { throw 'Execute preparar.ps1 primeiro.' }
    & $cli $modo index.tsx $Composicao $arquivo @opcoes
    if ($LASTEXITCODE) { throw 'O render falhou.' }
} finally {
    Pop-Location
}

