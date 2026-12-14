from pathlib import Path
import json, re, subprocess, wave
import numpy as np
import imageio_ffmpeg

HERE = Path(__file__).resolve().parent
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
RATE = 48000
rng = np.random.default_rng(806)
mix = np.zeros((RATE * 30, 2), dtype=np.float64)

def seconds(n):
    return np.arange(round(n * RATE)) / RATE

def add(start, samples, gain=1., pan=0.):
    first = round(start * RATE)
    samples = samples[:len(mix) - first]
    mix[first:first+len(samples)] += samples[:, None] * gain * np.array([1 - pan, 1 + pan])

def decode(path):
    data = subprocess.check_output([str(FFMPEG), '-v', 'error', '-i', str(path),
                                    '-ar', str(RATE), '-ac', '1', '-f', 'f32le', '-'])
    return np.frombuffer(data, dtype='<f4')

def clock(t):
    ms = round(t*1000)
    return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}'

lines = []
pages = []
for i, start in enumerate([2.21, 5.74, 8.86, 15.59, 25.32]):
    take = HERE / f'audio/fala-{i}'
    alignment = json.loads(take.with_suffix('.json').read_text(encoding='utf-8-sig'))['alignment']
    phrase = ''.join(alignment['characters'])
    words = []
    samples = decode(take.with_suffix('.mp3'))
    rms = np.sqrt(np.mean(samples**2))
    gain = min(.67/(np.max(np.abs(samples))+1e-6), .113/(rms+1e-6))
    add(start, samples, gain, .12 if i in (1, 4) else -.12)
    for m in re.finditer(r'\S+', phrase):
        words.append(dict(text=m.group(), start=round(start+alignment['character_start_times_seconds'][m.start()], 4),
                          end=round(start+alignment['character_end_times_seconds'][m.end()-1], 4)))
    lines.append(dict(start=start, duration=len(samples)/RATE, words=words))
    if i == 0:
        pages.extend([words[:2],words[2:]])
    else:
        pages.append(words)

def tap(start, gain, freq, pan=0, duration=.15):
    t=seconds(duration)
    signal=(.67*np.sin(2*np.pi*freq*t)+.17*np.sin(2*np.pi*freq*2.73*t)+.16*rng.normal(size=len(t)))
    add(start,signal*np.exp(-30*t)*np.minimum(1,t*1100),gain,pan)

def scrape(start,duration,gain,low,high,pan):
    t=seconds(duration)
    signal=np.sin(2*np.pi*(low*t+(high-low)*t*t/(2*duration)))
    grit=rng.normal(size=len(t))
    grit=np.convolve(grit,np.ones(6)/6,mode='same')
    envelope=np.sin(np.pi*t/duration)**.65
    add(start,(.37*signal+.63*grit)*envelope*gain,1,pan)

t=seconds(30)
noise=rng.normal(size=len(t))
wind=np.convolve(noise,np.ones(140)/140,mode='same')
add(0,(wind*.04+np.sin(2*np.pi*46*t)*.003)*np.minimum(1,np.minimum(t*5,(30-t)*5)),1)
for start in (1.81,7.20,11.00,23.03,28.70):
    t=seconds(.31)
    chirp=np.sin(2*np.pi*(1850*t+585*t*t+3*np.sin(t*27)))*np.sin(np.pi*t/.31)**3
    add(start,chirp,.004,-.45)
tap(1.04,.30,635,-.18)
tap(1.13,.11,187,-.1)
scrape(13.39,.89,.078,120,83,.11)
tap(13.90,.29,121)
scrape(14.09,2.36,.067,320,515,0)
for i,start in enumerate([14.43,14.67,15.14,15.31,15.78,16.18,16.41,16.72,17.01,17.34]):
    tap(start,.10+(i%3)*.018,490+i*39,(i%4-1.5)*.13)
tap(17.06,.22,328,-.28)
tap(17.34,.18,410,-.16)
scrape(20.25,.92,.085,170,94,.22)
tap(21.08,.24,112)
scrape(21.24,.97,.048,390,485,.11)
tap(22.28,.17,690,.12)
tap(22.43,.14,845,.14)

assert np.max(np.abs(mix)) < .98, 'Pico da mix acima do limite'
with wave.open(str(HERE/'public/audio/Mix final.wav'),'wb') as output:
    output.setparams((2, 2, RATE, 0, 'NONE', 'not compressed'))
    output.writeframes((mix*32767).astype('<i2').tobytes())

(HERE/'timing.json').write_text(json.dumps(dict(lines=lines,pages=pages),ensure_ascii=False,indent=2),encoding='utf-8')
srt=[]
for i,page in enumerate(pages,1):
    srt.append(f'{i}\n{clock(page[0]["start"])} --> {clock(page[-1]["end"]+.09)}\n'+' '.join(w['text'] for w in page))
(HERE/'Legendas.srt').write_text('\n\n'.join(srt)+'\n',encoding='utf-8')
print('Mix peak dBFS',round(20*np.log10(np.max(np.abs(mix))),2))
for line in lines:
    print(line['start'],line['words'][-1]['end'],line['duration'])



