"""Exporta, confere os 900 quadros e monta a capa sobre o primeiro quadro decodificado."""
import json
from pathlib import Path
import re
import subprocess

from imageio_ffmpeg import get_ffmpeg_exe
from PIL import Image, ImageDraw, ImageFont

root = Path(__file__).resolve().parent
title = "07 - Hoje Eu Sou o Rodrigo"
video = root.parent / (title+".mp4")
cover = root.parent / (title+".jpg")
ffmpeg = get_ffmpeg_exe()
ffprobe = root / "node_modules/@remotion/compositor-win32-x64-msvc/ffprobe.exe"

def run(*args, **kwargs):
    return subprocess.run([ffmpeg,*args],check=True,**kwargs)

run("-v","error","-y","-i",str(root/"Render.mp4"),"-i",str(root/"public/audio/Mix.wav"),
    "-map","0:v:0","-map","1:a:0","-c:v","copy","-c:a","aac","-b:a","192k",
    "-t","30.000","-movflags","+faststart",str(video))
metadata = json.loads(subprocess.check_output([
    str(ffprobe),"-v","error","-show_entries",
    "format=duration:stream=codec_name,duration,width,height,r_frame_rate,nb_frames",
    "-of","json",str(video)
]))
picture, audio = metadata["streams"]
assert metadata["format"]["duration"] == picture["duration"] == audio["duration"] == "30.000000", metadata
assert (picture["width"],picture["height"],picture["r_frame_rate"],picture["nb_frames"]) == (1080,1920,"30/1","900"), metadata
assert (picture["codec_name"],audio["codec_name"]) == ("h264","aac"), metadata
decode = run("-xerror","-v","error","-nostats","-progress","pipe:1","-i",str(video),
             "-map","0:v:0","-map","0:a:0","-f","null","-",capture_output=True,text=True)
assert re.search(r"^frame=900\s*$",decode.stdout,re.M) and "progress=end" in decode.stdout
peak = run("-hide_banner","-i",str(video),"-vn","-af","volumedetect","-f","null","-",
           capture_output=True,text=True)
match = re.search(r"max_volume:\s+(-?[\d.]+) dB",peak.stderr)
assert match and float(match[1])<0, peak.stderr
frames = [0,28,59,137,226,298,374,433,522,570,663,708,773,817,836,851,885,899]
select = "+".join(f"eq(n\\,{f})" for f in frames)
run("-v","error","-y","-i",str(video),"-vf",
    f"select={select},scale=216:384:flags=lanczos,tile=6x3:padding=10:margin=12:color=0x202723",
    "-frames:v","1","-update","1",str(root/"Conferência do MP4.jpg"))
frame = root / "Primeiro quadro.png"
run("-v","error","-y","-i",str(video),"-frames:v","1","-update","1",str(frame))
image = Image.open(frame).convert("RGB")
draw = ImageDraw.Draw(image)
draw.rounded_rectangle((68,98,1012,490),radius=32,fill="#16484d")
font_path = root / "public/fonts/Poppins-Bold.ttf"
draw.text((540,226),"QUEM É",fill="#ffefd1",font=ImageFont.truetype(str(font_path),132),anchor="mm")
draw.text((540,354),"RODRIGO?",fill="#ffefd1",font=ImageFont.truetype(str(font_path),142),anchor="mm")
image.save(cover,quality=95,subsampling=0)
assert Image.open(cover).size == (1080,1920)
metadata.update(decoded_frames=900, audio_peak_dbfs=float(match[1]), reviewed_frames=frames,
                cover_size=[1080,1920],cover_source_frame=0,render_concurrency=1)
(root/"Verificação do MP4.json").write_text(json.dumps(metadata,indent=2),encoding="utf-8")
print(json.dumps(metadata,indent=2))

