import os
from pathlib import Path
from array import array
import io
import math
import re
import subprocess
import sys

from PIL import Image, ImageDraw, ImageFont

root = Path(__file__).resolve().parent
ffmpeg = sys.argv[1]
movie = Path(sys.argv[2]).resolve()
result = subprocess.run(
    [ffmpeg,"-hide_banner","-nostdin","-xerror","-i",str(movie),
     "-vf","blackdetect=d=0.03:pix_th=0.07","-af","ebur128=peak=true",
     "-f","null","NUL"],
    capture_output=True,text=True,encoding="utf-8",check=True,
)
log = result.stderr
assert "Duration: 00:00:30.00" in log
streams = log.split("Stream mapping:",1)[0]
assert re.search(r"Video: h264[^\n]*1080x1920[^\n]*30 fps",streams)
assert re.search(r"Audio: aac[^\n]*48000 Hz, stereo",streams)
assert re.search(r"frame=\s*900\b",log)
assert "black_start:" not in log
summary = log[log.rfind("Summary:"):]
loudness = float(re.search(r"I:\s*(-?[\d.]+) LUFS",summary).group(1))
peak = float(re.search(r"Peak:\s*(-?[\d.]+) dBFS",summary).group(1))
assert -18 <= loudness <= -14 and peak <= -1,(loudness,peak)
print(f"900 quadros decodificados, 30,00 s, H.264 1080 × 1920 a 30 fps, AAC estéreo 48 kHz, {loudness:.1f} LUFS-I, {peak:.1f} dBTP")

def pcm(path):
    return array("h",subprocess.check_output(
        [ffmpeg,"-v","error","-i",str(path),"-vn","-ac","1","-ar","6000","-f","s16le","-"],
    ))

source = pcm(root/"public"/"Mix final.wav")
encoded = pcm(movie)
assert len(source) == 180000
for label, second in [("abertura",.35),("flash 1",4.50),("fala do chefe",15.35),
                      ("flash 2",700/30),("última fala",27.65)]:
    start = round(second*6000)
    window = source[start:start+900]
    energy = sum(a*a for a in window)
    def correlation(shift):
        segment = encoded[start+shift:start+shift+len(window)]
        dot = sum(a*b for a,b in zip(window,segment,strict=True))
        return dot / math.sqrt(energy*sum(b*b for b in segment))
    shift = max(range(-90,91),key=correlation)
    score = correlation(shift)
    assert abs(shift) <= 6 and score > .94,(label,shift,score)
    print(f"{label}: deslocamento AAC {shift/6:.2f} ms, correlação {score:.3f}")

frames = [(0,"Abertura"),(15,"Saque"),(78,"Primeira fileira"),(135,"Flash 1"),(141,"Primeira foto"),
          (189,"O chefe tira"),(266,"Quinta"),(333,"Sábado"),(374,"Dentro do prazo"),(475,"PVPS"),
          (597,"Retirada"),(631,"Sábado vai ao fundo"),(671,"Quinta fica na frente"),(700,"Flash 2"),
          (706,"Segunda foto"),(830,"Última fala"),(858,"Pausa final"),(899,"Último quadro")]
columns = 6
sheet = Image.new("RGB",(1230,1173),"#242e2b")
draw = ImageDraw.Draw(sheet)
font = ImageFont.truetype(os.path.join(os.environ.get("WINDIR", r"C:\Windows"), "Fonts", "arialbd.ttf"),16)
for i,(frame,title) in enumerate(frames):
    grab = subprocess.check_output(
        [ffmpeg,"-hide_banner","-v","error","-ss",f"{frame/30:.8f}","-i",str(movie),
         "-frames:v","1","-vf","scale=190:338","-f","image2pipe","-c:v","png","-"],
    )
    x,y = 10+i%columns*204,10+i//columns*390
    sheet.paste(Image.open(io.BytesIO(grab)),(x,y))
    draw.text((x,y+344),f"{frame:03d}  {title}",fill="#fbebd3",font=font)
sheet.save(root/"Conferência do MP4.jpg",quality=94)
