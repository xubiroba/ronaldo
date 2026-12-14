import os
"""Decodifica o MP4 de ponta a ponta, mede o áudio e extrai a prancha de conferência."""
import io
import json
from pathlib import Path
import re
import subprocess
import sys

from PIL import Image, ImageDraw, ImageFont

movie = Path(sys.argv[1])
ffmpeg = sys.argv[2]
command = [ffmpeg, "-hide_banner", "-nostdin", "-xerror"]
result = subprocess.run(command + [
    "-i", str(movie), "-af", "ebur128=peak=true", "-f", "null", "NUL",
], capture_output=True, text=True, encoding="utf-8", check=True)
log = result.stderr.replace("\r", "\n")
input_streams = log.split("Stream mapping:", 1)[0]
assert "Duration: 00:00:30.00" in input_streams
assert re.search(r"Video: h264[^\n]*1080x1920[^\n]*30 fps", input_streams)
assert re.search(r"Audio: aac[^\n]*48000 Hz, stereo", input_streams)
assert int(re.findall(r"frame=\s*(\d+)", log)[-1]) == 900
summary = log[log.rfind("Summary:"):]
loudness = float(re.search(r"I:\s*(-?[\d.]+) LUFS", summary).group(1))
peak = float(re.search(r"Peak:\s*(-?[\d.]+) dBFS", summary).group(1))
assert -18 <= loudness <= -14 and peak <= -1, (loudness, peak)
print(f"900 quadros, 30,00 s, 1080 × 1920, 30 fps, {loudness:.1f} LUFS-I, {peak:.1f} dBTP")
Path("audio/Verificação FFmpeg.txt").write_text(log, encoding="utf-8")

props = json.loads(Path("final.json").read_text(encoding="utf-8"))
target, source = zip(*props["anchors"])
def mapped(frame):
    for i in range(1, len(source)):
        if frame <= source[i]:
            return round(target[i-1] + (frame-source[i-1]) * (target[i]-target[i-1])/(source[i]-source[i-1]))
    raise ValueError(frame)

samples = [(0,"Abertura"), (25,"Sacos em ação"), (95,"Áudio"), (165,"Cinquenta"), (285,"Segundo saco"),
           (363,"Replay"), (399,"50 / 15"), (513,"Dígitos"), (551,"Resposta"), (602,"Bandeja"),
           (709,"Mais dois?"), (782,"Olhar"), (853,"Os dois pães"), (899,"Último quadro")]
sheet = Image.new("RGB", (1424, 790), "#242e2b")
draw = ImageDraw.Draw(sheet)
font = ImageFont.truetype(os.path.join(os.environ.get("WINDIR", r"C:\Windows"), "Fonts", "arialbd.ttf"), 16)
for i,(anchor,label) in enumerate(samples):
    frame = 899 if anchor == 899 else mapped(anchor)
    png = subprocess.check_output(command + [
        "-loglevel","error","-ss",f"{max(0,frame-.15)/30:.9f}","-i",str(movie),
        "-frames:v","1","-vf","scale=188:334","-f","image2pipe","-c:v","png","-",
    ])
    x,y = 12+(i%7)*202, 20+(i//7)*385
    with Image.open(io.BytesIO(png)) as still:
        sheet.paste(still,(x,y))
    draw.text((x,y+340), f"{frame:03d}  {label}", fill="#fbebd3", font=font)
sheet.save("Conferência do MP4.jpg", quality=94)
