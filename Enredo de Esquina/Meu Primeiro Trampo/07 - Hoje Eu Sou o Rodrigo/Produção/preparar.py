"""Preserva a gravação original, monta a faixa e gera as legendas pelo alinhamento da CLI."""
import base64
import json
from pathlib import Path
import re
import subprocess

from imageio_ffmpeg import get_ffmpeg_exe
import numpy as np

root = Path(__file__).resolve().parent
ffmpeg = get_ffmpeg_exe()
data = json.loads((root / "audio/ElevenLabs.json").read_text(encoding="utf-8-sig"))
original = root / "Locução ElevenLabs.mp3"
original.write_bytes(base64.b64decode(data["audio_base64"]))
align = data["alignment"]
source = "".join(align["characters"])
rate = 0.82
split = 22.99
pause = 0.45
def remap(value):
    return value / rate + (pause if value >= split else 0)

words = [
    {"text": m.group(), "startMs": round(1000 * remap(align["character_start_times_seconds"][m.start()])),
     "endMs": round(1000 * remap(align["character_end_times_seconds"][m.end()-1]))}
    for m in re.finditer(r"\S+", source)
]
page_sizes = [1,4,2,4,4,3,3,2,1,3,2,3,3,3,1,5,4,3,4,1,4,4,3]
pages = []
position = 0
for count in page_sizes:
    pages.append(words[position:position+count])
    position += count
assert position == len(words), (position, len(words))
marks = [
    remap(t) for t in (0.45, 1.04, 3.10, 6.42, 9.10, 11.66,
                       14.84, 17.57, 18.63, 21.80, 22.94, 23.18)
]
(root / "timing.json").write_text(json.dumps(dict(words=words,pages=pages,marks=marks),ensure_ascii=False,indent=2),encoding="utf-8")
def srt_stamp(ms):
    return f"{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}"
(root / "Legendas.srt").write_text("\n\n".join(
    f"{i}\n{srt_stamp(p[0]['startMs'])} --> {srt_stamp(p[-1]['endMs'])}\n"
    + " ".join(w["text"] for w in p)
    for i,p in enumerate(pages,1)
)+"\n",encoding="utf-8")

def pcm(path, filters=None):
    cmd = [ffmpeg,"-v","error","-i",str(path)]
    if filters:
        cmd += ["-af",filters]
    cmd += ["-f","f32le","-ar","48000","-ac","1","-"]
    return np.frombuffer(subprocess.check_output(cmd),dtype="<f4")

sample_rate = 48000
mix = np.zeros(30*sample_rate,dtype="<f4")
voice_before = pcm(original, f"atrim=end={split},atempo={rate}")
voice_after = pcm(original, f"atrim=start={split},asetpts=PTS-STARTPTS,atempo={rate}")
mix[:len(voice_before)] = voice_before
offset = round((split/rate+pause)*sample_rate)
end = min(len(mix), offset+len(voice_after))
mix[offset:end] = voice_after[:end-offset]
voice_peak = float(np.max(np.abs(mix)))
mix *= .84 / voice_peak
effects = np.zeros_like(mix)
for name, start, peak, max_time in [
    ("whoosh_quick",marks[0],.026,.24),("transition",marks[1],.040,.77),
    ("click",marks[2]+.09,.037,.18),("click",marks[4]+1.01,.030,.18),
    ("whoosh_quick",marks[6]+.16,.025,.24),("clock_tick",marks[10],.036,.66)
]:
    sound = pcm(root / "audio" / (name + ".wav"))[:round(max_time*sample_rate)].copy()
    sound *= peak / max(np.max(np.abs(sound)), .0001)
    sound[-960:] *= np.linspace(1,0,960)
    index = round(start*sample_rate)
    effects[index:index+len(sound)] += sound

def db_peak(signal):
    return round(20 * float(np.log10(np.max(np.abs(signal)))),2)

result = mix + effects
report = {"voicePeakDbfs":db_peak(mix),"effectsPeakDbfs":db_peak(effects),"mixPeakDbfs":db_peak(result),
          "lastWordEndSeconds":words[-1]["endMs"]/1000,"model":"eleven_v4",
          "voice":"brasilero","language":"pt","stability":0.5,"similarity":0.75}
print(report)
(root / "audio/Níveis.json").write_text(json.dumps(report,indent=2),encoding="utf-8")
subprocess.run([ffmpeg,"-v","error","-y","-f","f32le","-ac","1","-ar","48000","-i","-",
                "-c:a","pcm_s16le",str(root/"public/audio/Mix.wav")],input=result.tobytes(),check=True)

