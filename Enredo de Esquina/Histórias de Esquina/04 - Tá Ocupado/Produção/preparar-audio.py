from pathlib import Path
import base64
import json
import re
import subprocess
import wave

import imageio_ffmpeg
import numpy as np

root = Path(__file__).resolve().parent
ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
rate = 48000
rng = np.random.default_rng(42)
time = np.arange(rate * 30) / rate
# Barely audible street air, with no score under the stare.
noise = rng.normal(0, 1, time.size)
street = np.interp(time, time[::122], noise[::122]) * .0038
street += np.sin(2 * np.pi * 62 * time) * .0007
mix = np.column_stack((street, street))
pages = []
dialogue = []

def decode(path):
    result = subprocess.check_output([str(ffmpeg), "-v", "error", "-i", str(path), "-ac", "1", "-ar", str(rate), "-f", "f32le", "-"])
    return np.frombuffer(result, dtype="<f4")

def place(samples, start, gain, pan=0.0):
    first = round(start * rate)
    end = min(first + len(samples), len(mix))
    mix[first:end] += samples[:end-first, None] * gain * np.array([1-pan, 1+pan])

for i, (start, speaker, pan) in enumerate([(18.65, 1, .09), (20.72, 2, -.10), (22.72, 1, .09), (28.91, 2, -.10)]):
    take = json.loads((root / f"audio/fala-{i}.json").read_text(encoding="utf-8-sig"))
    mp3 = root / f"audio/fala-{i}.mp3"
    mp3.write_bytes(base64.b64decode(take["audio_base64"]))
    signal = decode(mp3).copy()
    signal[:240] *= np.linspace(0, 1, 240)
    signal[-300:] *= np.linspace(1, 0, 300)
    place(signal, start, .69 / np.max(np.abs(signal)), pan)
    alignment = take["alignment"]
    phrase = "".join(alignment["characters"])
    words = []
    for match in re.finditer(r"\S+", phrase):
        end = match.end() - (match.group()[-1] in ".?!")
        first = start + alignment["character_start_times_seconds"][match.start()]
        last = start + alignment["character_end_times_seconds"][end-1]
        words.append(dict(text=match.group(), startMs=round(1000*first), endMs=round(1000*last)))
    pages.append(words)
    dialogue.append([words[0]["startMs"], words[-1]["endMs"], speaker])
    print(phrase, words)

for name, t, level in [("pop_soft", .76, .085), ("click", 15.22, .05)]:
    signal = decode(root / f"audio/{name}.wav")
    place(signal, t, level / np.max(np.abs(signal)), .08)
for t in [4.83, 7.49, 8.15, 11.33, 12.15]:
    length = int(.19 * rate)
    x = np.arange(length) / rate
    rub = np.diff(rng.normal(0, 1, length + 1)) * np.sin(np.pi*x/.19)**2
    rub = np.convolve(rub, np.ones(8) / 8, "same")
    place(rub, t, .039)

mix[-240:] *= np.linspace(1, 0, 240)[:, None]
assert np.max(np.abs(mix)) < 1
with wave.open(str(root / "public/audio/Mix final.wav"), "wb") as out:
    out.setparams((2, 2, rate, len(mix), "NONE", "not compressed"))
    out.writeframes((mix * 32767).astype("<i2").tobytes())
(root / "timing.json").write_text(json.dumps(dict(pages=pages, dialogue=dialogue),ensure_ascii=False,indent=2),encoding="utf-8")

def srt_time(ms):
    return f"00:00:{ms//1000:02},{ms%1000:03}"

(root / "Legendas.srt").write_text("\n".join(
    f"{i+1}\n{srt_time(words[0]['startMs'])} --> {srt_time(min(30000, words[-1]['endMs']+110))}\n"
    + " ".join(word["text"] for word in words)+"\n"
    for i, words in enumerate(pages)),encoding="utf-8")
