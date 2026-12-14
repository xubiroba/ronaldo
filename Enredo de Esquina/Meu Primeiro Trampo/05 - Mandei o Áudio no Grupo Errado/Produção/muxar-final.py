"""Corrige a duração do contêiner sem recodificar o vídeo."""
from pathlib import Path
import subprocess

from imageio_ffmpeg import get_ffmpeg_exe

root = Path(__file__).resolve().parent
render = root / "Render intermediário.mp4"
target = root.parent / "05 - Mandei o Áudio no Grupo Errado.mp4"
temporary = root / "MP4 conferível.mp4"
subprocess.run([
    get_ffmpeg_exe(), "-v", "error", "-y", "-i", str(render),
    "-i", str(root / "public" / "audio" / "05 Mix.wav"),
    "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "aac",
    "-b:a", "192k", "-t", "30.000", "-movflags", "+faststart", str(temporary),
], check=True)
temporary.replace(target)
render.unlink()
