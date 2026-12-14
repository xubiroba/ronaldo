from pathlib import Path
import json, base64, math, re, subprocess, wave
import numpy as np
import imageio_ffmpeg

ROOT = Path(__file__).resolve().parent
rate = 48000
ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
beats = json.loads((ROOT / "beats.json").read_text(encoding="utf-8-sig"))
ends = [3.14, 7.67, 10.82, 14.02, 17.96, 22.49, 26.47, 29.85]
rng = np.random.default_rng(607)
time = np.arange(rate * 30) / rate
voice = np.zeros(time.size)
pages = []
def audio_filter(path, filters):
    return np.frombuffer(subprocess.check_output([
        ffmpeg, "-v", "error", "-i", str(path), "-af", filters, "-ac", "1",
        "-ar", str(rate), "-f", "f32le", "-"
    ]), dtype="<f4").copy()

for idx, (start, text) in enumerate(beats):
    path = ROOT / "audio" / f"fala-{idx}"
    take = json.loads(path.with_suffix(".json").read_text(encoding="utf-8-sig"))
    path.with_suffix(".mp3").write_bytes(base64.b64decode(take["audio_base64"]))
    align = take["alignment"]
    chars = "".join(align["characters"])
    starts, stops = align["character_start_times_seconds"], align["character_end_times_seconds"]
    tokens = list(re.finditer(r"\S+", chars))
    origin = starts[tokens[0].start()]
    tail = min(stops[tokens[-1].end() - 1] + .085, stops[-1])
    speed = max(1, (tail - origin) / (ends[idx] - start))
    clip = audio_filter(path.with_suffix(".mp3"), f"atrim=start={origin:.5f}:end={tail:.5f},asetpts=PTS-STARTPTS,highpass=f=75,atempo={speed:.6f}")
    clip = clip[:round((ends[idx] - start) * rate)]
    fade = min(550, len(clip)//4)
    clip[:fade] *= np.linspace(0, 1, fade)
    clip[-fade:] *= np.linspace(1, 0, fade)
    clip *= .73 / max(.45, np.max(np.abs(clip)))
    offset = round(start * rate)
    voice[offset:offset + len(clip)] = clip
    page = []
    for token in tokens:
        word = token.group()
        word_start = start + (starts[token.start()] - origin) / speed
        word_end = start + (stops[token.end()-1] - origin) / speed
        page.append({"text": word, "startMs": round(word_start * 1000), "endMs": round(word_end * 1000)})
        if len(page) == 3 or token == tokens[-1] or word.endswith((".", "?", "!")):
            pages.append(page)
            page = []
    print(f"{idx}: {start:.2f}–{start + len(clip)/rate:.2f}s, atempo {speed:.3f}, {chars.strip()}")

def add(stereo, when, sound, pan=0):
    offset = round(when * rate)
    stereo[offset:offset+len(sound)] += sound[:, None] * [1-pan, 1+pan]

pad = np.zeros_like(time)
for tone, gain in [(110,.0034),(164.8,.0027),(220.3,.0015),(293.7,.0014)]:
    pad += gain * np.sin(2*np.pi*tone*time + .34*np.sin(time*.91)) * (.66+.34*np.sin(time*.7+tone))
wind = np.convolve(rng.normal(0,1,len(time)), np.ones(90)/90, "same")
pad += .029 * wind
stereo = np.column_stack((voice + pad, voice + .91 * pad))
for when, pan in [(6.67,.18),(7.29,.13),(7.92,.06),(8.55,-.05),(9.17,-.14),(9.80,-.22),(10.42,-.29)]:
    t = np.arange(round(rate*.125))/rate
    sound = (.029 * np.sin(2*np.pi*(89*t-110*t*t))+.043*rng.normal(0,1,len(t)))*np.exp(-35*t)*np.minimum(t*200,1)
    add(stereo,when,sound,pan)
for when,duration,amp in [(15.8,.27,.028),(18.22,.32,.027),(23.02,.26,.035),(27.35,.20,.019)]:
    t = np.arange(round(rate*duration))/rate
    noise = rng.normal(0,1,len(t))
    sound = amp*(noise-np.roll(noise,1))*(np.sin(np.pi*t/duration)**2)*(.53+.47*np.sin(120*t)**2)
    add(stereo,when,sound,-.16)
for when in [3.85,5.48,29.10]:
    t=np.arange(round(rate*.35))/rate
    add(stereo,when,.010*np.sin(2*np.pi*(1710*t+510*t*t)+.41*np.sin(153*t))*np.sin(np.pi*t/.35)**4,.31)
stereo[-4800:] *= np.linspace(1,0,4800)[:,None]
out = ROOT / "public" / "audio" / "Mix final.wav"
out.parent.mkdir(exist_ok=True)
with wave.open(str(out),"wb") as wav:
    wav.setparams((2,2,rate,0,"NONE","not compressed"))
    wav.writeframes((np.clip(stereo,-.94,.94)*32767).astype("<i2").tobytes())
(ROOT / "timing.json").write_text(json.dumps({"pages":pages}, ensure_ascii=False, indent=2), encoding="utf-8")
def stamp(ms):
    seconds, milli = divmod(ms,1000)
    return f"00:00:{seconds:02d},{milli:03d}"
srt = []
for i,page in enumerate(pages):
    end = min(page[-1]["endMs"]+110, pages[i+1][0]["startMs"]) if i+1<len(pages) else page[-1]["endMs"]+110
    srt.append(f"{i+1}\n{stamp(page[0]['startMs'])} --> {stamp(end)}\n" + " ".join(w["text"] for w in page))
(ROOT / "Legendas.srt").write_text("\n\n".join(srt)+"\n", encoding="utf-8")

