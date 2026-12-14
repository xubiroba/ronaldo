$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
$nome = '08 - O Regulamento do Dominó'
$ffmpeg = (Get-ChildItem 'node_modules/@remotion/compositor-*/ffmpeg.exe' | Select-Object -First 1).FullName
$python = "python"
$ffmpegCompleto = & $python -c "import imageio_ffmpeg; print(imageio_ffmpeg.get_ffmpeg_exe())"

& $ffmpeg -v error -y -i 'Render Remotion.mp4' -i 'public/audio/Mix final.wav' -map '0:v:0' -map '1:a:0' -c:v copy -c:a aac -b:a 192k -t 30 -movflags '+faststart' "../$nome.mp4"
if ($LASTEXITCODE) { throw 'Falha ao montar o MP4.' }

& $ffmpegCompleto -v error -y -i "../$nome.mp4" -frames:v 1 -update 1 'public/Primeiro quadro.png'
if ($LASTEXITCODE) { throw 'Falha ao extrair o primeiro quadro do MP4.' }

npm run cover -- "../$nome.jpg" --image-format=jpeg --jpeg-quality=96 --concurrency=1
if ($LASTEXITCODE) { throw 'Falha ao renderizar a capa.' }

python verificar.py
if ($LASTEXITCODE) { throw 'Falha na verificação das entregas.' }


