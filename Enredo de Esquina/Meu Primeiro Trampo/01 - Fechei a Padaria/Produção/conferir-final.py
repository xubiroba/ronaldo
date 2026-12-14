import os
"""Confere a decodificação completa e gera uma prancha do MP4 entregue."""
import re
from pathlib import Path
import subprocess
from PIL import Image, ImageDraw, ImageFont
import io
import sys

root = Path(__file__).resolve().parent
movie = root.parent / "01 - Fechei a Padaria.mp4"
ff = sys.argv[1]
result = subprocess.run(
    [ff,"-hide_banner","-nostdin","-xerror","-i",str(movie),"-af","ebur128=peak=true",
     "-f","null","NUL"],capture_output=True,text=True,encoding="utf-8",check=True
)
log = result.stderr.replace("\r","\n")
assert "Duration: 00:00:30.00" in log
input_streams = log.split("Stream mapping:", 1)[0]
assert re.search(r"Video: h264[^\n]*1080x1920[^\n]*30 fps", input_streams)
assert re.search(r"Audio: aac[^\n]*48000 Hz, stereo", input_streams)
assert re.search(r"frame=\s*900\b",log)
summary = log[log.rfind("Summary:"):]
loudness = float(re.search(r"I:\s*(-?[\d.]+) LUFS",summary).group(1))
peak = float(re.search(r"Peak:\s*(-?[\d.]+) dBFS",summary).group(1))
assert -18 <= loudness <= -14 and peak <= -1, (loudness,peak)
print(f"900 quadros, duração 30,00 s, 1080 × 1920 a 30 fps, {loudness:.1f} LUFS-I, {peak:.1f} dBTP")

frames=[(0,"Abertura"),(26,"Primeiras legendas"),(76,"Entrega"),(211,"Cliente"),(328,"Esquina"),
        (369,"Interruptor"),(401,"Fechadura"),(529,"Ligação"),(642,"Falto eu"),(728,"Vidro"),
        (803,"Quer um?"),(829,"Quero"),(862,"Então abre"),(899,"Último quadro")]
sheet = Image.new("RGB",(1424,790),"#242e2b")
draw = ImageDraw.Draw(sheet)
font = ImageFont.truetype(os.path.join(os.environ.get("WINDIR", r"C:\Windows"), "Fonts", "arialbd.ttf"),17)
for i,(f,title) in enumerate(frames):
    grab = subprocess.check_output([ff,"-hide_banner","-v","error","-ss",f"{f/30:.6f}","-i",str(movie),
                                   "-frames:v","1","-vf","scale=188:334","-f","image2pipe","-c:v","png","-"])
    x,y = 12+(i%7)*202, 20+(i//7)*385
    sheet.paste(Image.open(io.BytesIO(grab)),(x,y))
    draw.text((x,y+340),f"{f:03d}  {title}",fill="#fbebd3",font=font)
sheet.save(root / "Conferência do MP4.jpg",quality=94)
