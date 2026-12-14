from pathlib import Path
import json
import math
import re
import subprocess

import imageio_ffmpeg
import numpy as np

root = Path(__file__).resolve().parent
ff = imageio_ffmpeg.get_ffmpeg_exe()
sfx = Path(__file__).resolve().parents[4] / "blocky-studio" / "sfx"
words = json.loads((root/"audio/transcricao.json").read_text(encoding="utf-8"))
expected = (root/"Roteiro de locução.txt").read_text(encoding="utf-8").split()
# A transcrição do MP3 reconhece a contração "pra". A análise mais
# lenta divide o mesmo trecho em "para a". Preserve a união dos tempos.
if [word["w"] for word in words[41:43]] == ["para", "a"]:
    original = json.loads((root/"audio/transcricao-original.json").read_text(encoding="utf-8"))
    assert original[41]["w"] == "pra"
    words[41:43] = [{"w": "pra", "t": words[41]["t"], "end": words[42]["end"]}]
normalize = lambda w: re.sub(r"[^\w]", "", w.lower()).replace("6", "seis").replace("9", "nove")
assert [normalize(w["w"]) for w in words] == [normalize(w) for w in expected], words
for word, display in zip(words, expected, strict=True):
    word["w"] = display.replace("“", "").replace("”", "")

def onset(i):
    return round(30 * words[i]["t"])

anchors = [
    (0, 0), (onset(6), 89), (onset(11), 153), (onset(17), 207),
    (onset(20)+8, 225), (onset(23), 247), (onset(27)-4, 324),
    (onset(29)+2, 352), (onset(37), 391), (onset(37)+9, 416),
    (onset(38)+2, 488), (onset(41), 579), (onset(43)+8, 617),
    (onset(44), 649), (onset(49), 681), (onset(52), 709),
    (onset(57), 758), (onset(60), 803), (onset(61)+3, 819),
    (round(words[-1]["end"]*30)+3, 875), (900, 900),
]
assert all(a<c and b<d for (a,b),(c,d) in zip(anchors,anchors[1:])), anchors
cuts = [0,3,6,9,11,14,17,20,23,27,30,33,35,38,41,44,47,49,52,55,57,60,63,66]
assert len(words)==cuts[-1]
pages = [
    [{"text":w["w"],"startMs":round(1000*w["t"]),"endMs":round(1000*w["end"])} for w in words[a:b]]
    for a,b in zip(cuts,cuts[1:])
]
dialogue = [
    [onset(i),max(onset(i)+1,math.ceil(w["end"]*30)),0]
    for i,w in enumerate(words) if 23<=i<=26 or 52<=i<=56
]
props = {"audio":"Mix final.wav","anchors":anchors,"pages":pages,"dialogue":dialogue,"lowTitles":True}
(root/"final.json").write_text(json.dumps(props,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")

def stamp(ms):
    return f"{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}"

blocks = []
for i, page in enumerate(pages):
    start = page[0]["startMs"]
    following = pages[i+1][0]["startMs"] if i+1<len(pages) else 30000
    end = min(page[-1]["endMs"]+100,following)
    line = " ".join(word["text"] for word in page)
    blocks.append(f"{i+1}\n{stamp(start)} --> {stamp(end)}\n{line}")
(root/"Legendas.srt").write_text("\n\n".join(blocks)+"\n",encoding="utf-8")

rate = 48000
length = rate*30

def decode(path, filters="anull"):
    pcm = subprocess.check_output([ff,"-v","error","-i",str(path),"-af",filters,
                                   "-ac","1","-ar",str(rate),"-f","f32le","-"])
    return np.frombuffer(pcm, dtype="<f4")

def encode(path, samples):
    subprocess.run([ff,"-v","error","-y","-f","f32le","-ac","2","-ar",str(rate),
                    "-i","-","-c:a","pcm_s24le",str(path)],
                   input=samples.astype("<f4").tobytes(),check=True)

def measure(path):
    result = subprocess.run([ff,"-hide_banner","-nostdin","-i",str(path),"-af","ebur128=peak=true",
                              "-f","null","NUL"],capture_output=True,text=True,check=True)
    summary = result.stderr[result.stderr.rfind("Summary:"):]
    return tuple(float(re.search(pattern,summary).group(1)) for pattern in
                 [r"I:\s*(-?[\d.]+) LUFS",r"Peak:\s*(-?[\d.]+) dBFS"])

voice = decode(root/"audio/Locução editada.wav",
               "highpass=f=65,acompressor=threshold=0.13:ratio=2:attack=12:release=120")
assert len(voice)<length
rng = np.random.default_rng(404)
t = np.arange(length)/rate
room = .0016*np.interp(t,np.arange(30001)*.001,rng.normal(0,1,30001))
room += .00068*np.sin(2*np.pi*120*t)
room *= np.clip(np.minimum(t/.20,(30-t)/.46),0,1)
mix = np.column_stack((room,room)) + np.pad(voice,(0,length-len(voice)))[:,None]

def place(source_frame, signal, gain, pan=0):
    frame = np.interp(source_frame,[b for a,b in anchors],[a for a,b in anchors])
    start = round(frame*rate/30)
    n = min(length-start,len(signal))
    mix[start:start+n] += signal[:n,None]*gain*np.array([1-pan,1+pan])

def cue(source_frame,name,gain,pan=0):
    signal = decode(sfx/f"{name}.wav")
    place(source_frame,signal/np.max(np.abs(signal)),gain,pan)

def impact(duration, tones, roughness, decay):
    t = np.arange(round(rate*duration))/rate
    noise = rng.normal(size=len(t))
    wave = sum(np.sin(2*np.pi*t*freq)*level for freq,level in tones)
    wave += roughness*(noise-np.roll(noise,3))
    return np.minimum(t/.003,1)*np.exp(-decay*t)*wave

cue(225,"pop_soft",.020,.10)
slide = impact(.24,[(187,.35),(483,.28)],.45,15)
place(356,slide,.026,.16)
cue(391,"click",.037,.06)
for step in [505,532,555]:
    place(step,impact(.13,[(78,.7),(124,.2)],.13,25),.026,-.2)
for landing, pan in [(603,-.18),(617,.08)]:
    place(landing,impact(.20,[(952,.65),(1717,.34),(2456,.18)],.09,29),.065,pan)
cue(681,"pop_soft_in",.024,.14)
cue(875,"click",.018,.10)

raw = root/"audio/Pré-mix.wav"
out = root/"public/Mix final.wav"
encode(raw,mix)
integrated,peak = measure(raw)
gain = min(-16-integrated,-1.8-peak)
encode(out,mix*10**(gain/20))
print("Âncoras:",anchors)
print("Fim da última palavra:",words[-1]["end"])
print("Mix (LUFS-I, dBTP):",measure(out))
