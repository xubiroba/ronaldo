param(
    [Parameter(Mandatory)]
    [ValidateSet('instalar', 'auditar', 'video', 'voz')]
    [string]$Acao
)
$ErrorActionPreference = 'Stop'
$original = $env:Path
$runtime = Join-Path $PSScriptRoot 'privado/runtime'
$bun = Join-Path $runtime 'node_modules/bun/bin'
$node = Join-Path $runtime 'node_modules/node/bin'
$video = Join-Path $PSScriptRoot 'ferramentas/Open-Generative-AI'
$lockVideo = Join-Path $PSScriptRoot 'ferramentas/deps-video/package-lock.json'
$voz = Join-Path $PSScriptRoot 'ferramentas/VoiceStudio'

function Confirmar-Execucao {
    if ($LASTEXITCODE -ne 0) { throw "Falha no comando anterior (codigo $LASTEXITCODE)." }
}

function Instalar-DependenciasVideo {
    # O submodulo mantem os manifestos upstream. Restaure inclusive se npm falhar.
    $manifesto = Join-Path $video 'package.json'
    $lock = Join-Path $video 'package-lock.json'
    git diff --quiet HEAD -- package.json package-lock.json
    if ($LASTEXITCODE -ne 0) { throw 'Revise os manifestos alterados no submodulo antes de instalar.' }
    $originalManifesto = [IO.File]::ReadAllBytes($manifesto)
    $originalLock = [IO.File]::ReadAllBytes($lock)
    try {
        node.exe (Join-Path $PSScriptRoot 'ferramentas/deps-video/configurar.cjs')
        Confirmar-Execucao
        Copy-Item -LiteralPath $lockVideo -Destination $lock
        npm.cmd ci --include=dev --no-fund
        Confirmar-Execucao
        node.exe -e "console.log('Electron', require('electron/package.json').version); require('electron')"
        Confirmar-Execucao
    } finally {
        [IO.File]::WriteAllBytes($manifesto, $originalManifesto)
        [IO.File]::WriteAllBytes($lock, $originalLock)
    }
}

Push-Location $PSScriptRoot
try {
    if ($Acao -eq 'instalar') {
        git -c core.longpaths=true submodule update --init --recursive --depth 1 -- ferramentas/Open-Generative-AI ferramentas/VoiceStudio
        Confirmar-Execucao
        npm.cmd install --prefix $runtime bun@1.4.2 node@22 --no-audit --no-fund
        Confirmar-Execucao
        Set-Location -LiteralPath $video
        Instalar-DependenciasVideo
        npm.cmd run build:packages
        Confirmar-Execucao
    }
    if ($Acao -eq 'auditar') {
        Set-Location -LiteralPath $video
        node.exe (Join-Path $PSScriptRoot 'ferramentas/deps-video/auditar.cjs')
        Confirmar-Execucao
    } elseif ($Acao -eq 'video') {
        Set-Location -LiteralPath $video
        node.exe (Join-Path $PSScriptRoot 'ferramentas/deps-video/auditar.cjs') --local
        Confirmar-Execucao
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
