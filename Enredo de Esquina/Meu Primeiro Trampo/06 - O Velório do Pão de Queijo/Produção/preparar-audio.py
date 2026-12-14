"""Preserva os takes e usa o alinhamento da ElevenLabs para legendar e mixar."""
import base64
import json
from pathlib import Path
import re
import subprocess
import wave

from imageio_ffmpeg import get_ffmpeg_exe
import numpy as np

ROOT = Path(__file__).resolve().parent
RATE = 48000
FFMPEG = get_ffmpeg_exe()
STARTS = [.74, 6.57, 10.46, 18.24, 25.03]
mix = np.zeros(30 * RATE, dtype=np.float64)
voice = np.zeros_like(mix)
effects = np.zeros_like(mix)
pages = []
lines = []

def decode(path):
    return np.frombuffer(subprocess.check_output([
        FFMPEG, '-v', 'error', '-i', str(path), '-ar', str(RATE), '-ac', '1', '-f', 'f32le', '-'
    ]), dtype='<f4')

def add(track, at, clip):
    start = round(at * RATE)
    track[start:start + len(clip)] += clip

def timestamp(ms):
    seconds, milli = divmod(ms, 1000)
    minute, second = divmod(seconds, 60)
    return f'00:{minute:02d}:{second:02d},{milli:03d}'

for index, offset in enumerate(STARTS):
    data = json.loads((ROOT / 'audio' / f'fala-{index}.json').read_text(encoding='utf-8-sig'))
    mp3 = ROOT / 'audio' / f'fala-{index}.mp3'
    mp3.write_bytes(base64.b64decode(data['audio_base64']))
    pcm = decode(mp3)
    add(voice, offset, pcm * .61 / max(np.max(np.abs(pcm)), .001))
    a = data['alignment']
    words = [
        dict(text=word[0], startMs=round((offset+a['character_start_times_seconds'][word.start()])*1000),
             endMs=round((offset+a['character_end_times_seconds'][word.end()-1])*1000))
        for word in re.finditer(r'\S+', ''.join(a['characters']))
    ]
    lines.append(words)
    page = []
    for word in words:
        page.append(word)
        if len(page) == 4 or word['text'].endswith(('.', '?', '!')):
            pages.append(page)
            page = []
    if page:
        pages.append(page)

rng = np.random.default_rng(16)
t = np.arange(len(mix)) / RATE
noise = rng.normal(0, 1, len(t))
room = .0035*np.sin(2*np.pi*58*t) + .002*np.sin(2*np.pi*119*t)
room += .0008*np.convolve(noise,np.ones(16)/16,mode='same')
effects += room

def contact(at, duration, gain, hz, decay, texture):
    t = np.arange(round(duration * RATE)) / RATE
    grain = rng.normal(0,1,len(t))
    grain = np.convolve(grain,np.ones(5)/5,mode='same')
    transient = np.sin(2*np.pi*(hz*t-32*t*t))*(1-texture)+grain*texture
    add(effects,at,gain*transient*np.exp(-decay*t)*np.minimum(t*900,1))

contact(12.5,.25,.07,335,22,.62)
contact(13.07,.22,.085,109,28,.5)
contact(13.24,.13,.031,86,39,.47)
contact(15.08,.43,.12,114,7,.91)
contact(17.24,.20,.068,115,22,.72)
contact(23.74,.43,.11,133,8,.76)
contact(25.05,.21,.069,210,22,.85)
contact(28.85,.12,.023,415,30,.83)

for at in (22.78,23.01):
    t = np.arange(round(.14*RATE))/RATE
    add(effects,at,.073*np.sin(2*np.pi*1512*t)*np.minimum(t*800,1)*np.minimum((.14-t)*65,1))

mix[:] = voice + effects
def dbfs(clip):
    return round(20*np.log10(np.sqrt(np.mean(clip**2))),2)

with wave.open(str(ROOT / 'public' / 'Mix 06.wav'),'wb') as wav:
    wav.setparams((2,2,RATE,0,'NONE','not compressed'))
    wav.writeframes(np.repeat(np.round(mix * 32767).astype('<i2')[:,None],2,axis=1).tobytes())
srt = []
for number,page in enumerate(pages,1):
    srt.append(f"{number}\n{timestamp(page[0]['startMs'])} --> {timestamp(page[-1]['endMs'])}\n"+
               ' '.join(w['text'] for w in page))
(ROOT / 'Legendas.srt').write_text('\n\n'.join(srt)+'\n',encoding='utf-8')
(ROOT / 'timing.json').write_text(json.dumps(dict(pages=pages,lines=lines),ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps(dict(voice_rms_dbfs=dbfs(voice), effects_rms_dbfs=dbfs(effects), peak_dbfs=round(20*np.log10(max(abs(mix))),2))))

