param(
    [Parameter(Mandatory)]
    [ValidateSet('instalar', 'video', 'voz')]
    [string]$Acao
)
$ErrorActionPreference = 'Stop'
$original = $env:Path
$runtime = Join-Path $PSScriptRoot 'privado/runtime'
$bun = Join-Path $runtime 'node_modules/bun/bin'
$node = Join-Path $runtime 'node_modules/node/bin'
$video = Join-Path $PSScriptRoot 'ferramentas/Open-Generative-AI'
$voz = Join-Path $PSScriptRoot 'ferramentas/VoiceStudio'

function Confirmar-Execucao {
    if ($LASTEXITCODE -ne 0) { throw "Falha no comando anterior (codigo $LASTEXITCODE)." }
}

Push-Location $PSScriptRoot
try {
    if ($Acao -eq 'instalar') {
        git -c core.longpaths=true submodule update --init --recursive --depth 1 -- ferramentas/Open-Generative-AI ferramentas/VoiceStudio
        Confirmar-Execucao
        npm.cmd install --prefix $runtime bun@1.4.2 node@22 --no-audit --no-fund
        Confirmar-Execucao
        Set-Location -LiteralPath $video
        # Mantem o submodulo intacto e aplica correcoes locais de dependencias.
        npm.cmd install --no-save next@15.5.29 axios@1.22.0 nanoid@3.3.20 sharp@0.35.6 source-map-js@1.2.2 postcss@8.5.35 cross-spawn@7.1.2 electron-builder@26.18.0
        Confirmar-Execucao
        npm.cmd run build:packages
        Confirmar-Execucao
    }
    if ($Acao -eq 'video') {
        Set-Location -LiteralPath $video
        npm.cmd run electron:dev
        Confirmar-Execucao
    } else {
        Set-Location -LiteralPath $voz
        $env:Path = "$bun;$node;$original"
        if ($Acao -eq 'instalar') {
            bun.exe install --frozen-lockfile
            Confirmar-Execucao
            bun.exe run setup:api
        } else {
            bun.exe run dev
        }
        Confirmar-Execucao
    }
} finally {
    $env:Path = $original
    Pop-Location
}
