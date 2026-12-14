from pathlib import Path
import json
import subprocess
import numpy as np
import imageio_ffmpeg

ff = imageio_ffmpeg.get_ffmpeg_exe()
rate = 48000

def decode(path):
    raw = subprocess.check_output([ff, "-v", "error", "-i", path, "-ac", "1", "-ar", str(rate), "-f", "f32le", "-"])
    return np.frombuffer(raw, dtype="<f4")

# Split in measured pauses. Destination times leave space for the physical gags.
edits = [(0,3.75,0.18),(3.75,5.4,4.37),(5.4,8.33,6.50),
         (8.33,9.6,10.50),(9.6,12.3,12.58),(12.3,13.45,16.03),
         (13.45,15.58,18.04),(15.58,18.3,20.65),(18.3,20.96,24.53)]
source = decode("Locução ElevenLabs.mp3")
voice = np.zeros(rate*30)
for a,b,d in edits:
    segment = source[round(a*rate):round(b*rate)].copy()
    segment[:240] *= np.linspace(0,1,240)
    segment[-240:] *= np.linspace(1,0,240)
    start = round(d*rate)
    voice[start:start+len(segment)] = segment
voice *= .73 / max(abs(voice))
rain = decode("audio/rain_light.wav")
rain = np.resize(rain, rate*30).astype(float)
clock = np.arange(len(voice))/rate
shelter = np.interp(clock,[0,2.8,3.9,11.9,13,27,28,30],[.5,.52,1,1,.59,.59,.8,.8])
rain *= .019 / np.sqrt(np.mean(rain**2)) * shelter
rng = np.random.default_rng(48)
foley = np.zeros_like(voice)
def cue(at, length, strength, click=False):
    pos = round(at*rate)
    n = round(length*rate)
    t = np.arange(n)/rate
    noise = rng.normal(0,1,n)
    texture = .25*noise + .65*np.sin(2*np.pi*(111 if click else 59)*t)
    foley[pos:pos+n] += strength * texture * np.minimum(1,t*260)*np.exp(-t/(length*.21))
for at in (4.11,4.48,4.85,5.22,5.59,5.96,10.95,11.22,11.49,11.76,28.05,28.47,28.89,29.31):
    cue(at,.23,.035)
for at in (5.98,15.37,16.67,18.66):
    cue(at,.18,.09,True)
mix = voice + rain + foley
mix[-8400:] *= np.linspace(1,0,8400)
subprocess.run([ff,"-y","-v","error","-f","f32le","-ar",str(rate),"-ac","1","-i","-","-c:a","pcm_s16le","public/audio/Mix final.wav"],input=mix.astype("<f4").tobytes(),check=True)

raw = json.loads(Path("audio/transcricao.json").read_text(encoding="utf-8"))
def words(indices, correction=None):
    tokens = []
    for item in indices:
        seq = [item] if isinstance(item,int) else list(item)
        first,last = raw[seq[0]],raw[seq[-1]]
        a,_,d = next(e for e in edits if e[0]<=first["t"]<e[1])
        tokens.append(dict(text="".join(raw[i]["w"] for i in seq),startMs=round((first["t"]-a+d)*1000),endMs=round((last["end"]-a+d)*1000)))
    for i,text in (correction or {}).items():
        tokens[i]["text"]=text
    return tokens
pages = [
    words([0,1,2]),words([3,4,5,6]),words([7,(8,9),10]),words([11,12]),
    words([13,14,15]),words([16,17]),words([18,19]),words([20,21,22,23]),
    words([24,25]),words([(26,27),28,29],{0:"Debaixo",2:"toldo,"}),
    words([30,31,32]),words([33,34]),words([35,36,37]),
    words([38,39,40]),words([41,42,43],{0:"o dele",2:"perguntou:"}),
    words([44,45,46,47]),words([48,49,50,51],{1:"de dinossauro"}),
    words([52],{0:"Quero."}),words([53,54,55],{0:"Mas"}),words([56,57,58])
]
dialogue = [[w["startMs"],w["endMs"],speaker] for page,speaker in zip(pages[-5:],[2,2,1,1,1]) for w in page]
Path("timing.json").write_text(json.dumps(dict(pages=pages,dialogue=dialogue),ensure_ascii=False,indent=2),encoding="utf-8")
def srt_time(ms):
    s,m=divmod(ms,1000)
    return f"00:{s//60:02}:{s%60:02},{m:03}"
Path("Legendas.srt").write_text("\n\n".join(f"{i}\n{srt_time(p[0]['startMs'])} --> {srt_time(p[-1]['endMs'])}\n"+" ".join(w["text"] for w in p) for i,p in enumerate(pages,1)),encoding="utf-8")
def rms(a):
    return round(20*np.log10(np.sqrt(np.mean(a*a))),1)
print(dict(voz_dBFS=rms(voice[abs(voice)>.002]),chuva_dBFS=rms(rain),foley_dBFS=rms(foley),pico_dBFS=round(20*np.log10(max(abs(mix))),1),samples=len(mix)))
