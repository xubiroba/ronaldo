"""Monta o corte e os stems usando a transcrição da faixa editada."""
import json
import math
from pathlib import Path
import subprocess
import sys
import wave

import imageio_ffmpeg
import numpy as np

def write_json(path, value):
    Path(path).write_text(json.dumps(value, ensure_ascii=False, indent=2)+"\n", encoding="utf-8")

transcript = json.loads(Path("audio/Transcrição editada.json").read_text(encoding="utf-8"))
words = [w for segment in transcript["segments"] for w in segment["words"]]
assert len(words) == 64
corrections = {
    16: ("perguntei,", "perguntei."),
    17: ("queria", "Queria"),
    18: ("aparecer", "parecer"),
    22: ("estava", "tava"),
    35: ("confirmei.", "confirmei:"),
    36: ("15?", "15,"),
    37: ("Um", "um"),
    38: ("5?", "cinco?"),
    45: ("perguntou.", "perguntou:"),
    46: ("Dá", "dá"),
    62: ("estava", "tava"),
}
for i, (heard, text) in corrections.items():
    assert words[i]["word"] == heard, (i, words[i])
    words[i]["word"] = text

groups = [
    (0,3),(4,5),(6,8),(9,11),(12,14),(15,16),(17,19),
    (20,23),(24,26),(27,29),(30,32),(33,35),(36,38),(39,39),
    (40,43),(44,45),(46,48),(49,50),(51,52),(53,55),(56,58),(59,60),(61,63),
]
assert [i for a,b in groups for i in range(a,b+1)] == list(range(len(words)))
pages = [[{"text":w["word"],"startMs":round(w["start"]*1000),"endMs":round(w["end"]*1000)}
          for w in words[a:b+1]] for a,b in groups]

def at(i, offset=0):
    return round(words[i]["start"]*30)+offset

anchors = [
    [0,0],[at(4,-2),36],[at(12,-3),152],[at(14),168],
    [at(15,-7),218],[at(23),264],[at(27,-2),323],[at(29),348],
    [at(31,6),378],[at(33,-2),447],[at(36),495],[at(39),544],
    [554,564],[at(44,-3),625],[at(46),686],[at(49),708],
    [at(51,-1),745],[at(52),773],[744,796],[at(61),834],
    [at(63),853],[round(words[-1]["end"]*30),875],[900,900],
]
assert all(a<c and b<d for (a,b),(c,d) in zip(anchors,anchors[1:])), anchors

def speech(a,b):
    return [[at(i),max(at(i)+1,math.ceil(words[i]["end"]*30))] for i in range(a,b+1)]

props = {"audio":"Mix final.wav","anchors":anchors,"pages":pages,
         "dialogue":{"worker":speech(36,38),"customer":speech(46,50)}}
write_json("final.json",props)

def stamp(ms):
    return f"{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}"

blocks = []
for i,page in enumerate(pages):
    begin = page[0]["startMs"]
    finish = min(page[-1]["endMs"]+110, pages[i+1][0]["startMs"] if i+1<len(pages) else 30000)
    text = " ".join(w["text"] for w in page)
    blocks.append(f"{i+1}\n{stamp(begin)} --> {stamp(finish)}\n{text}")
Path("Legendas.srt").write_text("\n\n".join(blocks)+"\n", encoding="utf-8")

rate = 48000
rng = np.random.default_rng(2502)
effects = np.zeros((30*rate,2))
output_frames, source_frames = np.array(anchors).T

def time(seconds):
    return np.arange(round(rate*seconds))/rate

def noise(count, taps):
    return np.convolve(rng.standard_normal(count),np.ones(taps)/np.sqrt(taps),mode="same")

def place(frame, signal, pan=0):
    sample = round(np.interp(frame,source_frames,output_frames)*rate/30)
    n = min(len(signal),len(effects)-sample)
    effects[sample:sample+n] += signal[:n,None]*np.sqrt([(1-pan)/2,(1+pan)/2])

def paper(frame, seconds, gain, pan):
    t = time(seconds)
    envelope = np.sin(np.pi*t/seconds)**2
    crackle = .52+.48*np.sin(2*np.pi*(29*t+70*t*t))**2
    place(frame, gain*noise(len(t),9)*envelope*crackle, pan)

def tick(frame, pitch, gain, tail, pan):
    t = time(7*tail)
    body = np.sin(2*np.pi*pitch*t)+.35*np.sin(2*np.pi*pitch*2.22*t)
    attack = np.minimum(1,1800*t)
    place(frame,gain*attack*(body*np.exp(-t/tail)+.37*noise(len(t),6)*np.exp(-t/(tail*.28))),pan)

t = time(30)
vent = .0011*np.sin(2*np.pi*(93*t+.04*np.sin(2*np.pi*.2*t)))
room = .0019*noise(len(t),180)+.0007*noise(len(t),45)+vent
place(0,room*np.interp(t,[0,.05,29.83,30],[0,1,1,0]))
for frame in [10,26,252,278,301,580,598,833,850]:
    paper(frame,.14,.016,-.17 if frame%2==0 else .18)
for frame in [17,30,268,290,314,601,859,869]:
    tick(frame,125,.017,.035,.19)
for frame in [39,344,480]:
    tick(frame,670,.022,.025,-.15)
tick(544,760,.024,.038,-.20)
tick(546,980,.016,.042,-.20)
tick(625,1190,.020,.10,.26)
tick(628,1630,.012,.085,.26)

with wave.open("audio/Efeitos e ambiência.wav","wb") as stem:
    stem.setparams((2,2,rate,0,"NONE","not compressed"))
    stem.writeframes(np.round(effects*32767).astype("<i2").tobytes())

if "--mix" in sys.argv:
    ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
    # The encode is checked again because AAC can change the true peak.
    graph = (
        "[0:a]highpass=f=75,lowpass=f=16000,acompressor=threshold=0.16:ratio=2.4:"
        "attack=7:release=100,aformat=channel_layouts=stereo,apad=whole_dur=30[voice];"
        "[voice][1:a]amix=inputs=2:duration=longest:normalize=0,"
        "loudnorm=I=-16.2:TP=-2:LRA=9,aresample=48000[out]"
    )
    subprocess.run([ffmpeg,"-hide_banner","-loglevel","error","-n",
                    "-i","audio/Locução editada.wav","-i","audio/Efeitos e ambiência.wav",
                    "-filter_complex",graph,"-map","[out]","-t","30","-c:a","pcm_s24le","public/Mix final.wav"],
                   check=True)
