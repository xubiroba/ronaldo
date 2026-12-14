from pathlib import Path
import json
import math
import re
import subprocess

import imageio_ffmpeg
import numpy as np

root = Path(__file__).resolve().parent
audio = root / "audio"
ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
studio = Path(__file__).resolve().parents[4] / "blocky-studio"
words = json.loads((audio / "alinhamento-editado.json").read_text(encoding="utf-8"))["words"]

# The recognizer splits both occurrences of “vencia”. In the free pass, the
# two syllable groups span 8.42–8.82 and 10.38–10.98, respectively.
words[22]["t"] = 8.42
words[27]["t"] = 10.38
words[32]["w"] = "estavam"

def frame(seconds):
    return round(30 * seconds)

def onset(i):
    return frame(words[i]["t"])

anchors = [
    (0, 0), (onset(5), 54), (onset(11), 113), (onset(13)+2, 146),
    (onset(14), 168), (onset(16), 193), (onset(18)+1, 213),
    (onset(22)-1, 238), (onset(24), 282), (onset(28), 326),
    (onset(35), 368), (onset(37), 409), (onset(44), 463),
    (onset(47), 507), (onset(51), 605), (onset(58), 704),
    (onset(60)+3, 741), (onset(61), 773), (onset(66), 824),
    (onset(69), 850), (899, 899), (900, 900),
]
assert all(a < c and b < d for (a,b),(c,d) in zip(anchors,anchors[1:]))
groups = [
    (0,3),(4,7),(8,9),(10,13),(14,16),(17,18),(19,21),(22,23),
    (24,26),(27,28),(29,31),(32,34),(35,36),(37,40),(41,43),(44,46),
    (47,50),(51,54),(55,57),(58,60),(61,62),(63,65),(66,68),(69,70),
]
assert [i for a,b in groups for i in range(a,b+1)] == list(range(len(words)))
pages = [
    [{"text": w["w"], "startMs": round(1000*w["t"]), "endMs": round(1000*w["end"])}
     for w in words[a:b+1]]
    for a,b in groups
]
props = {
    "audio": "Mix final.wav",
    "anchors": anchors,
    "pages": pages,
    "bossSpeech": [[onset(i), max(onset(i)+1, math.ceil(30 * words[i]["end"]))]
                   for i in range(37,47)],
}
(root/"final.json").write_text(json.dumps(props,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
(audio/"palavras-conferidas.json").write_text(json.dumps(words,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")

def stamp(ms):
    return f"{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}"

blocks = []
for i, page in enumerate(pages):
    start = page[0]["startMs"]
    end = min(page[-1]["endMs"]+100, pages[i+1][0]["startMs"] if i+1<len(pages) else 30000)
    line = " ".join(word["text"] for word in page)
    blocks.append(f"{i+1}\n{stamp(start)} --> {stamp(end)}\n{line}")
(root/"Legendas.srt").write_text("\n\n".join(blocks)+"\n",encoding="utf-8")

def output_frame(source_frame):
    return float(np.interp(source_frame, [b for a,b in anchors], [a for a,b in anchors]))

rate = 48000
def decode(path, filters="anull"):
    pcm = subprocess.check_output([ffmpeg, "-v","error","-i",str(path),"-af",filters,
                                   "-ac","1","-ar",str(rate),"-f","f32le","-"])
    return np.frombuffer(pcm, dtype="<f4").copy()

def encode(path, samples):
    subprocess.run([ffmpeg,"-v","error","-y","-f","f32le","-ac","2","-ar",str(rate),
                    "-i","-","-c:a","pcm_s24le",str(path)],
                   input=samples.astype("<f4").tobytes(),check=True)

voice = decode(audio/"Locução editada.wav","highpass=f=65,acompressor=threshold=0.13:ratio=2:attack=12:release=120")
length = rate*30
assert len(voice) < length
clean = np.pad(voice, (0,length-len(voice)))
rng = np.random.default_rng(306)
t = np.arange(length)/rate
room_noise = np.interp(t,np.arange(30001)*.001,rng.normal(0,1,30001))
room = .0015*room_noise + .0007*np.sin(2*np.pi*120*t)
room *= np.minimum(1,np.minimum(t/.18,(30-t)/.39))
effects = np.column_stack((room,room))

def cue(source_frame, signal, gain, pan=0):
    start = round(output_frame(source_frame)*rate/30)
    n = min(length-start,len(signal))
    effects[start:start+n] += signal[:n,None]*gain*np.array([1-pan,1+pan])

def wrapper(duration):
    n = int(rate*duration)
    time = np.arange(n)/rate
    noise = rng.normal(size=n)
    rough = noise - np.roll(noise,2)
    crumple = np.sin(np.pi*time/duration)**1.3*(.35+.65*np.sin(2*np.pi*25*time)**4)
    return rough*crumple

shutter = decode(studio/"sfx"/"camera_shutter.wav")
shutter /= np.max(np.abs(shutter))
for source in (146,741):
    cue(source,shutter,.13,.09)
for source, gain, pan in [(3,.036,-.20),(65,.029,-.08),(84,.026,-.12),(198,.038,-.17),(217,.026,-.08)]:
    cue(source,wrapper(.16),gain,pan)
for sources in [(518,534,552,574,592),(616,636,658,677,693)]:
    for i, source in enumerate(sources):
        cue(source,wrapper(.105+.008*(i%3)),.033+.002*(i%2),-.16+.08*i)
encode(audio/"Ambiência e efeitos.wav", effects)

# Match the pilot's voice-forward mix, with controlled true-peak headroom.
combined = effects + clean[:,None]
raw = audio/"Pré-mix.wav"
encode(raw, combined)
def measure(path):
    r = subprocess.run([ffmpeg,"-hide_banner","-nostdin","-i",str(path),"-af","ebur128=peak=true",
                        "-f","null","NUL"],capture_output=True,text=True,check=True)
    summary = r.stderr[r.stderr.rfind("Summary:"):]
    return tuple(float(re.search(pattern,summary).group(1)) for pattern in
                 [r"I:\s*(-?[\d.]+) LUFS",r"Peak:\s*(-?[\d.]+) dBFS"])

integrated, peak = measure(raw)
gain = min(-16-integrated, -1.9-peak)
encode(root/"public"/"Mix final.wav", combined*10**(gain/20))
print("Raw:",integrated,peak,"Gain:",gain,"Final:",measure(root/"public"/"Mix final.wav"))
print("Anchors:",anchors)
