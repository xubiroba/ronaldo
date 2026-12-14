"""Gera a ambiência e os efeitos originais, separados da locução."""
from pathlib import Path
import wave
import json
import sys
import numpy as np

ROOT = Path(__file__).resolve().parent
final = "--final" in sys.argv
anchors = json.loads((ROOT / "final.json").read_text(encoding="utf-8"))["anchors"] if final else [(0,0),(900,900)]
final_frames, source_frames = np.array(anchors).T

def frame_at(source):
    return np.interp(source,source_frames,final_frames)

RATE = 48000
rng = np.random.default_rng(2026)
bed = np.zeros((30 * RATE, 2))

def time(seconds):
    return np.arange(round(seconds * RATE)) / RATE

def noise(count, smoothing):
    return np.convolve(rng.standard_normal(count), np.ones(smoothing) / np.sqrt(smoothing), mode="same")

def place(frame, sound, pan=0):
    start = round(frame_at(frame) * RATE / 30)
    stereo = np.array([np.sqrt((1-pan)/2), np.sqrt((1+pan)/2)])
    bed[start:start+len(sound)] += sound[:, None] * stereo

def foley(frame, pitch, tail, level, pan=0):
    t = time(tail * 7)
    decay = np.exp(-t / tail)
    strike = noise(len(t), 9) * np.exp(-t / (tail * .27))
    body = .62 * np.sin(2*np.pi*pitch*t) + .16 * np.sin(2*np.pi*pitch*2.63*t)
    attack = np.minimum(1, t * 2000)
    place(frame, level * (strike*.30 + body*decay) * attack, pan)

# Rua e interior. A rua sobe de leve quando a cliente atravessa a calçada.
t = time(30)
street = noise(len(t), 280) * .0035 + noise(len(t), 46) * .0011
envelope = np.interp(t, frame_at(np.array([0,.12,1.3,6.9,7.5,14.3,15,22.9,23.2,29.9,30])*30)/30,
                     [0,.7,.4,.4,.8,.8,1,1,.65,.65,0])
motor = np.sin(2*np.pi*(58*t + 7*np.sin(t*.23))) * .0017
place(0,(street+motor)*envelope)
for idx, frame in enumerate([232,250,267,285,306,326,347,706,719]):
    foley(frame, 87 + idx % 3 * 6, .022, .035, -.18 + idx%3*.18)
foley(108, 2180, .035, .041)
foley(381, 745, .013, .080, .24)
foley(413, 119, .058, .090, .16)
foley(426, 2510, .021, .046, .17)
foley(438, 698, .038, .082, .17)
for frame in [501,510]:
    t = time(.145)
    tone = (np.sin(2*np.pi*172*t) + .52*np.sin(2*np.pi*344*t))*.035
    place(frame, tone*np.sin(np.pi*t/.145)**2, -.1)
dest = ROOT / ("audio/Efeitos-final.wav" if final else "public/Efeitos.wav")
with wave.open(str(dest), "wb") as output:
    output.setparams((2,2,RATE,0,"NONE","not compressed"))
    output.writeframes(np.round(np.clip(bed, -1, 1) * 32767).astype("<i2").tobytes())
print(dest)

