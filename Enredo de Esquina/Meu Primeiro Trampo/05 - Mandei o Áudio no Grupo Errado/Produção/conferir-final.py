"""Confere o MP4 entregue e gera uma folha com os quadros críticos."""
from pathlib import Path
import json
import re
import subprocess

from imageio_ffmpeg import get_ffmpeg_exe

root = Path(__file__).resolve().parent
video = root.parent / "05 - Mandei o Áudio no Grupo Errado.mp4"
ffmpeg = get_ffmpeg_exe()
ffprobe = root / "node_modules" / "@remotion" / "compositor-win32-x64-msvc" / "ffprobe.exe"
metadata = json.loads(subprocess.check_output([
    str(ffprobe), "-v", "error", "-show_entries",
    "format=duration:stream=codec_name,duration,width,height,r_frame_rate,nb_frames",
    "-of", "json", str(video),
]))
picture, audio = metadata["streams"]
assert metadata["format"]["duration"] == picture["duration"] == audio["duration"] == "30.000000"
assert (picture["width"], picture["height"], picture["r_frame_rate"], picture["nb_frames"]) == (1080, 1920, "30/1", "900")
assert (picture["codec_name"], audio["codec_name"]) == ("h264", "aac")

probe = subprocess.run([
    ffmpeg, "-hide_banner", "-nostats", "-i", str(video),
    "-map", "0:v:0", "-map", "0:a:0", "-f", "null", "-",
], capture_output=True, text=True, encoding="utf-8", errors="replace", check=True).stderr

assert "Duration: 00:00:30.00" in probe, probe
assert re.search(r"Video: h264[^\n]*1080x1920[^\n]*30 fps", probe), probe
assert re.search(r"Stream #0:1[^\n]*Audio: aac", probe), probe
assert re.search(r"frame=\s*900\b", probe), probe

frames = [0, 84, 225, 402, 474, 518, 580, 652, 720, 785, 808, 899]
select = "+".join(f"eq(n\\,{frame})" for frame in frames)
filters = (
    f"select={select},scale=216:384:flags=lanczos,"
    "tile=6x2:padding=10:margin=14:color=0x202723"
)
subprocess.run([
    ffmpeg, "-v", "error", "-y", "-i", str(video),
    "-vf", filters, "-frames:v", "1", "-update", "1",
    str(root / "Conferência do MP4.jpg"),
], check=True)
print("MP4: 30,00 s, 1080 × 1920, 30 fps, 900 quadros decodificados, áudio AAC.")
print("Quadros conferidos:", ", ".join(map(str, frames)))

