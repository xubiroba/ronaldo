from pathlib import Path
import json
import re
import subprocess
import wave
import numpy as np
from imageio_ffmpeg import get_ffmpeg_exe

ROOT = Path(__file__).resolve().parent
FPS = 30
RATE = 48000
rng = np.random.default_rng(7007)
ffmpeg = get_ffmpeg_exe()
mix = np.zeros((30 * RATE, 2), dtype=np.float32)
cues = json.loads((ROOT / "falas.json").read_text(encoding="utf-8-sig"))
timing = []
subtitles = []

def add(signal, seconds, pan=0):
    start = round(seconds * RATE)
    if start >= len(mix):
        return
    end = min(len(mix), start + len(signal))
    mix[start:end] += signal[:end-start, None] * np.array([1 - max(0, pan), 1 + min(0, pan)])

def timestamp(ms):
    return f"00:00:{ms // 1000:02},{ms % 1000:03}"

for i, cue in enumerate(cues):
    take = ROOT / "audio" / f"fala-{i}"
    data = subprocess.check_output([ffmpeg, "-v", "error", "-i", str(take.with_suffix(".mp3")),
                                    "-ar", str(RATE), "-ac", "1", "-f", "f32le", "-"])
    samples = np.frombuffer(data, dtype="<f4")
    peak = np.max(np.abs(samples))
    rms = np.sqrt(np.mean(samples[np.abs(samples) > .02] ** 2))
    add(samples * min(.73 / peak, .19 / rms), cue["start"], [0, 0, .12, -.12][i])
    aligned = json.loads(take.with_suffix(".json").read_text(encoding="utf-8"))["alignment"]
    text = "".join(aligned["characters"])
    pages = []
    words = []
    for match in re.finditer(r"\S+", text):
        words.append(dict(text=match.group(), startMs=round(1000 * (cue["start"] +
                     aligned["character_start_times_seconds"][match.start()])),
                     endMs=round(1000 * (cue["start"] +
                     aligned["character_end_times_seconds"][match.end()-1]))))
    groups = [[4, 2, 2], [3, 3], [3], [4]][i]
    offset = 0
    assert sum(groups) == len(words), words
    for count in groups:
        page = words[offset:offset+count]
        pages.append(page)
        offset += count
        subtitles.append(f"{len(subtitles)+1}\n{timestamp(page[0]['startMs'])} --> "
                         f"{timestamp(page[-1]['endMs'])}\n"
                         + " ".join(word["text"] for word in page))
    timing.append({**cue, "duration": len(samples)/RATE, "pages": pages})

def smooth_noise(duration, spacing=12):
    count = round(duration * RATE)
    grid = np.arange(0, count+spacing, spacing)
    return np.interp(np.arange(count), grid, rng.normal(0, .46, len(grid)))

t = np.arange(30 * RATE) / RATE
room = smooth_noise(30, 43)*.008 + np.sin(t*2*np.pi*63)*.003
add(room, 0)
n = 30 - 190/FPS
fan_time = np.arange(round(n * RATE)) / RATE
def sweep(relative_frame, first, last):
    progress = np.clip((relative_frame-first)/(last-first), 0, 1)
    return progress**2 * (3-2*progress)

absolute_frame = fan_time*FPS+190
fan_idle = .017 + .005*sweep(absolute_frame,190,235) - .010*sweep(absolute_frame,235,311) \
           + .010*sweep(absolute_frame,311,505) - .010*sweep(absolute_frame,505,895)
fan_sound = (smooth_noise(n, 19)*fan_idle + np.sin(fan_time*2*np.pi*116)*.009
             + np.sin(fan_time*2*np.pi*58+.28*np.sin(fan_time*4))*.010)
add(fan_sound * (1 - np.exp(-fan_time*3.5)), 190/FPS, -.30)

def tap(start, level, pan, frequency=110, duration=.22):
    t = np.arange(round(duration * RATE)) / RATE
    add(level * (np.sin(2*np.pi*frequency*t)*.33 + smooth_noise(duration, 6)*.7)
        * np.exp(-t*25) * np.minimum(t*650, 1), start, pan)

tap(190/FPS, .23, -.25, 388, .11)
for start in [294, 488, 877]:
    for i in range(3):
        tap((start+9+i)/FPS, .072+i*.009, (i-1)*.16)
        tap((start+18+i)/FPS, .075, (i-1)*.16, 98)
    paper = smooth_noise(.32, 4)
    pulse = np.sin(np.linspace(0, np.pi, len(paper))) ** 2
    add(.036 * paper * pulse, (start+4)/FPS, .10)
for start in [575, 588, 602, 616, 630, 644]:
    tap(start/FPS, .092, .28)
tap(896/FPS, .068, .23)
mix[-144:] *= np.linspace(1, 0, 144)[:,None]
assert np.max(np.abs(mix)) < .98
with wave.open(str(ROOT / "public/audio/Mix final.wav"), "wb") as wav:
    wav.setparams((2, 2, RATE, len(mix), "NONE", "not compressed"))
    wav.writeframes((mix * 32767).astype("<i2").tobytes())
(ROOT / "timing.json").write_text(json.dumps({"cues": timing}, ensure_ascii=False, indent=2), encoding="utf8")
(ROOT / "Legendas.srt").write_text("\n\n".join(subtitles)+"\n", encoding="utf8")
print([(cue["start"], cue["duration"]) for cue in timing])
print("Peak dBFS:", 20*np.log10(np.max(np.abs(mix))))



