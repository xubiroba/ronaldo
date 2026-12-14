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
# Low street ambience under the narration.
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

for i, (start, speaker, pan) in enumerate([(.43, 1, 0), (5.68, 1, 0), (13.27, 1, 0), (18.24, 1, 0), (24.51, 1, 0)]):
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
    groups = [(4, 3, 3), (5, 3, 3), (3, 3, 3), (2, 4, 4), (4, 4, 4, 2)][i]
    if sum(groups) != len(words):
        raise ValueError(f"Check caption groups for take {i}: {phrase}")
    offset = 0
    for count in groups:
        pages.append(words[offset:offset+count])
        offset += count
    dialogue.append([words[0]["startMs"], words[-1]["endMs"], speaker])
    print(phrase, words)

# Street rumble swells with the real bus. Repeat the pass in the closing angle.
for start, duration, level in [(0, 4.1, .026), (13.12, 10.5, .058), (24.27, 5.73, .053)]:
    x = np.arange(round(rate * duration)) / rate
    envelope = np.sin(np.pi * x / duration) ** 1.6
    speed = 42*x + 28*duration/np.pi*(1-np.cos(np.pi*x/duration))
    engine = (.62*np.sin(2*np.pi*speed) + .22*np.sin(4*np.pi*speed)) * envelope
    tire = np.convolve(rng.normal(0, 1, len(x)), np.ones(42)/42, 'same')
    place(engine + .53*tire*envelope, start, level, .15)

for t in [7.82, 8.18, 8.53, 8.90, 9.25, 9.60, 9.96, 10.30]:
    x = np.arange(5760) / rate
    foot = np.convolve(rng.normal(0, 1, len(x)), np.ones(12)/12, 'same')
    place(foot*np.sin(np.pi*x/.12)**2, t, .051, -.12)

x = np.arange(3000) / rate
place(np.sin(2*np.pi*725*x)*np.exp(-x*88), 13.2, .021)
mix[-240:] *= np.linspace(1, 0, 240)[:, None]
assert np.max(np.abs(mix)) < 1
with wave.open(str(root / "public/audio/Mix final.wav"), "wb") as out:
    out.setparams((2, 2, rate, len(mix), "NONE", "not compressed"))
    out.writeframes((mix * 32767).astype("<i2").tobytes())
(root / "timing.json").write_text(json.dumps(dict(pages=pages, dialogue=dialogue),ensure_ascii=False,indent=2),encoding="utf-8")

def srt_time(ms):
    return f"00:00:{ms//1000:02},{ms%1000:03}"

(root / "Legendas.srt").write_text("\n".join(
    f"{i+1}\n{srt_time(words[0]['startMs'])} --> {srt_time(min(pages[i+1][0]['startMs'] if i+1<len(pages) else 30000, words[-1]['endMs']+110))}\n"
    + " ".join(word["text"] for word in words)+"\n"
    for i, words in enumerate(pages)),encoding="utf-8")

