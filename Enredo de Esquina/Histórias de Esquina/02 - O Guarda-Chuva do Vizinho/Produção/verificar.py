from pathlib import Path
import json
import re
import subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFont
import imageio_ffmpeg
from faster_whisper import WhisperModel

title = "02 - O Guarda-Chuva do Vizinho"
video = f"../{title}.mp4"
ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
ffprobe = Path("node_modules/@remotion/compositor-win32-x64-msvc/ffprobe.exe")
metadata = json.loads(subprocess.check_output([ffprobe, "-v", "error", "-show_streams", "-show_format", "-of", "json", video]))
v, a = (next(s for s in metadata["streams"] if s["codec_type"] == kind) for kind in ("video","audio"))
assert (v["width"],v["height"],v["avg_frame_rate"],int(v["nb_frames"])) == (1080,1920,"30/1",900), v
assert (float(v["duration"]),float(a["duration"]),float(metadata["format"]["duration"])) == (30,30,30), metadata
decode = subprocess.run([ffmpeg,"-v","error","-xerror","-progress","pipe:1","-i",video,"-map","0:v:0","-map","0:a:0","-f","null","-"],capture_output=True,text=True,check=True)
assert int(re.findall(r"(?m)^frame=(\d+)",decode.stdout)[-1])==900
peaks = []
for src in (video, "public/audio/Mix final.wav"):
    pcm = subprocess.check_output([ffmpeg,"-v","error","-i",src,"-vn","-ac","1","-ar","16000","-t","30","-f","f32le","-"])
    y = np.frombuffer(pcm, dtype="<f4")
    assert len(y) == 480000
    assert (np.sqrt(np.mean(y.reshape(30,16000)**2,axis=1))>.004).all()
    peaks.append(round(20*np.log10(float(max(abs(y)))),1))
model = WhisperModel("small",device="cpu",compute_type="int8",cpu_threads=4,local_files_only=True)
segments,_ = model.transcribe(np.frombuffer(subprocess.check_output([ffmpeg,"-v","error","-i",video,"-vn","-ac","1","-ar","16000","-t","30","-f","f32le","-"]),dtype="<f4"),language="pt")
speech = [{"inicio":s.start,"fim":s.end,"fala":s.text.strip()} for s in segments]
assert "dinossauro" in " ".join(s["fala"] for s in speech).lower()
assert "outra esquina" in " ".join(s["fala"] for s in speech).lower()
Path("Verificação do MP4.json").write_text(json.dumps({
    "duracao":30,"quadros_decodificados":900,"largura":1080,"altura":1920,"fps":30,
    "video":v["codec_name"],"audio":a["codec_name"],"duracao_audio":float(a["duration"]),
    "auditoria_audio":"Decodificação completa e transcrição local da faixa entregue",
    "pico_mp4_e_mix_dBFS":peaks,"transcricao_mp4":speech
},ensure_ascii=False,indent=2),encoding="utf-8")

shots = [(float(sec),name) for sec,name in re.findall(r"\{t:([\d.]+),name:'([^']+)'",Path("scene.ts").read_text(encoding="utf-8-sig"))]
next_times = [s[0] for s in shots[1:]]+[30]
frame_sets = [
    ("Storyboard.jpg",[(round((a+(b-a)*.57)*30),name) for (a,name),b in zip(shots,next_times)],4),
    ("Continuidade do MP4.jpg",[(round((a+(b-a)*k)*30),f"{i+1:02d} | {label}") for i,((a,_),b) in enumerate(zip(shots,next_times)) for k,label in [(.15,"entrada"),(.85,"saída")]],6),
]
for output, items, cols in frame_sets:
    selection = "+".join(f"eq(n\\,{n})" for n,_ in items)
    w,h = 216,384
    raw = subprocess.check_output([ffmpeg,"-v","error","-i",video,"-an","-vf",f"select={selection},scale={w}:{h}","-fps_mode","vfr","-pix_fmt","rgb24","-f","rawvideo","-"])
    assert len(raw)==len(items)*w*h*3
    rows=(len(items)+cols-1)//cols
    dest=Image.new("RGB",(cols*240+22,rows*442+76),"#173033")
    d=ImageDraw.Draw(dest)
    font=ImageFont.truetype("public/fonts/Poppins-Bold.ttf",14)
    big=ImageFont.truetype("public/fonts/Poppins-Bold.ttf",23)
    d.text((20,18),"O GUARDA-CHUVA DO VIZINHO",fill="#f5d98e",font=big)
    for i,(n,name) in enumerate(items):
        x,y=22+i%cols*240,66+i//cols*442
        count=w*h*3
        dest.paste(Image.frombytes("RGB",(w,h),raw[i*count:(i+1)*count]),(x,y))
        d.text((x,y+h+6),name,fill="#f5eddd",font=font)
        d.text((x,y+h+26),f"{n/30:05.2f} s | quadro {n:03d}",fill="#adccc9",font=font)
    dest.save(output,quality=92)

