from pathlib import Path
import json
import subprocess
import wave
import imageio_ffmpeg
import numpy as np

root = Path(__file__).resolve().parent
ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
rate = 48000
lead = .15
pause_at = 25.58
pause = .8
length = 30 * rate
original = root / 'Locução ElevenLabs.mp3'
asr = json.loads((root / 'audio/transcricao.json').read_text(encoding='utf-8'))
expected = (root / 'Roteiro de locução.txt').read_text(encoding='utf-8-sig').split()
assert len(expected) == len(asr) == 79
for text, observed in zip(expected, asr):
    assert text.strip(',.?:').casefold() == observed['w'].strip(',.?:').casefold()
def ms(t):
    return round(1000 * (t + lead + (pause if t >= pause_at else 0)))
words = [{'text': text, 'startMs': ms(item['t']), 'endMs': ms(item['end'])}
         for text, item in zip(expected, asr)]
bounds = [0,2,4,7,10,12,15,17,20,23,26,28,32,34,37,39,43,46,49,52,56,60,63,67,70,74,77,79]
pages = [words[a:b] for a,b in zip(bounds,bounds[1:])]
dialogue = [[words[i]['startMs'], words[i]['endMs'], who]
            for a,b,who in [(23,26,1),(28,32,2),(43,49,4),(74,79,5)]
            for i in range(a,b)]
(root / 'timing.json').write_text(json.dumps({'pages':pages,'dialogue':dialogue},ensure_ascii=False,indent=2),encoding='utf-8')
def stamp(t):
    return f'00:00:{t//1000:02},{t%1000:03}'
entries = []
for index, page in enumerate(pages):
    end = page[-1]['endMs'] + 120
    if index + 1 < len(pages):
        end = min(end, pages[index+1][0]['startMs'])
    caption = ' '.join(item['text'] for item in page)
    entries.append(f"{index+1}\n{stamp(page[0]['startMs'])} --> {stamp(end)}\n{caption}")
(root / 'Legendas.srt').write_text('\n\n'.join(entries)+'\n',encoding='utf-8')

def decode(path):
    raw = subprocess.check_output([ffmpeg,'-v','error','-i',str(path),'-f','f32le','-ar',str(rate),'-ac','1','-'])
    return np.frombuffer(raw,dtype='<f4')

voice = decode(original).copy()
split = int(pause_at*rate)
ramp = np.linspace(0, 1, 960)
voice[split-960:split] *= ramp[::-1]
voice[split:split+960] *= ramp
voice = np.concatenate([np.zeros(int(lead*rate)),voice[:split],np.zeros(int(pause*rate)),voice[split:]])
assert len(voice) < length
voice *= .76 / np.max(np.abs(voice))
voice = np.pad(voice,(0,length-len(voice)))
rng = np.random.default_rng(380)
ambience = np.convolve(rng.normal(0,1,length),np.hanning(101)/15,mode='same')*.006
time = np.arange(length)/rate
ambience *= (.8+.2*np.sin(time*1.3))*np.minimum(1,np.minimum(time*8,(30-time)*3))

def place(track, start, samples, peak):
    at = round(start * rate)
    n = min(len(samples), len(track)-at)
    track[at:at+n] += samples[:n] * peak / max(np.max(np.abs(samples)), .00001)

step_t = np.arange(int(.105*rate))/rate
for timecode in (5.01,5.24,5.47,5.72,5.97,6.20,6.46,6.71,7.03,22.69,22.94,23.19):
    grit = np.convolve(rng.normal(0,1,len(step_t)), np.ones(9)/9, mode='same')
    step = (grit*.7+np.sin(step_t*2*np.pi*107)*.42)*np.exp(-step_t*43)*(1-np.exp(-step_t*440))
    place(ambience,timecode,step,.025)
click = decode(root/'audio/pop_soft.wav')
place(ambience,18.34,click,.021)
place(ambience,23.84,click,.033)
mix = voice + ambience
assert np.max(np.abs(mix)) < .9
with wave.open(str(root/'public/audio/Mix final.wav'),'wb') as out:
    out.setparams((1,2,rate,0,'NONE','not compressed'))
    out.writeframes(np.round(mix*32767).astype('<i2').tobytes())
speech = np.abs(voice) > .015
ratio = 20*np.log10(np.sqrt(np.mean(ambience[speech]**2))/np.sqrt(np.mean(voice[speech]**2)))
(root/'audio/níveis.json').write_text(json.dumps({'effects_vs_voice_db':round(ratio,2),'mix_peak_dbfs':round(20*np.log10(np.max(np.abs(mix))),2),'duration_s':30,'voice_source_s':round(len(decode(original))/rate,3),'added_pause_s':pause},indent=2),encoding='utf-8')

