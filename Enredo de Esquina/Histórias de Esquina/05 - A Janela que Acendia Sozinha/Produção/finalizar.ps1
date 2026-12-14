param(
    [string]$Render = 'Render Remotion.mp4',
    [string]$Saida = '../05 - A Janela que Acendia Sozinha.mp4'
)
$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
$ffmpeg = (Get-ChildItem 'node_modules/@remotion/compositor-*/ffmpeg.exe' | Select-Object -First 1).FullName
$ffprobe = (Get-ChildItem 'node_modules/@remotion/compositor-*/ffprobe.exe' | Select-Object -First 1).FullName
$temporario = "Mux $PID.mp4"
try {
    & $ffmpeg -v error -y -i $Render -i 'public/audio/Mix final.wav' -map '0:v:0' -map '1:a:0' -c:v copy -c:a aac -b:a 192k -t 30 -movflags '+faststart' $temporario
    if ($LASTEXITCODE) { throw 'Falha na montagem do áudio e vídeo.' }
    $duration = & $ffprobe -v error -show_entries format=duration -of 'default=noprint_wrappers=1:nokey=1' $temporario
    if ($LASTEXITCODE -or $duration -ne '30.000000') { throw "Duração do arquivo: $duration" }
    Move-Item -LiteralPath $temporario -Destination $Saida -Force
} finally {
    if (Test-Path -LiteralPath $temporario) { Remove-Item -LiteralPath $temporario }
}

