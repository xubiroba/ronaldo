from pathlib import Path
import json
import re
import subprocess
import wave

import imageio_ffmpeg
import numpy as np

root = Path(__file__).resolve().parent
ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
rate = 48000
length = rate * 30
tempo = .83
lead = .13
transcript = json.loads((root / 'audio/transcricao.json').read_text(encoding='utf-8'))
expected = (root / 'Roteiro de locução.txt').read_text(encoding='utf-8-sig').split()
variants = {'pro': ['para', 'o'], 'pra': ['para', 'a'], 'tavam': ['estavam'], 'tá': ['está']}
def norm(word):
    return re.sub(r'[^\w]', '', word.lower())

words = []
cursor = 0
for word in expected:
    seen = norm(transcript[cursor]['w'])
    parts = [seen] if seen == norm(word) else variants[norm(word)]
    span = transcript[cursor:cursor + len(parts)]
    assert [norm(item['w']) for item in span] == parts, (word, span)
    words.append({'text': word, 'startMs': round((span[0]['t'] / tempo + lead) * 1000),
                  'endMs': round((span[-1]['end'] / tempo + lead) * 1000)})
    cursor += len(parts)
assert cursor == len(transcript)

cuts = [0,2,6,9,12,14,17,20,24,27,29,32,35,38,41,44,47,51,53,56,58,59,63]
assert cuts[-1] == len(words), (cuts[-1], len(words))
pages = [words[a:b] for a,b in zip(cuts, cuts[1:])]
dialogue = [[w['startMs'], w['endMs'], 1 if i < 58 else 2] for i,w in enumerate(words) if i >= 56]
(root / 'timing.json').write_text(json.dumps({'pages':pages,'dialogue':dialogue},ensure_ascii=False,indent=2),encoding='utf-8')

def stamp(ms):
    return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}'
srt = []
for index,page in enumerate(pages):
    start = page[0]['startMs']
    finish = page[-1]['endMs'] + 90
    if index + 1 < len(pages):
        finish = min(finish, pages[index+1][0]['startMs'])
    srt.append(f"{index+1}\n{stamp(start)} --> {stamp(finish)}\n{' '.join(w['text'] for w in page)}")
(root / 'Legendas.srt').write_text('\n\n'.join(srt)+'\n',encoding='utf-8')

def decode(source, audio_filter='anull'):
    data = subprocess.check_output([ffmpeg,'-v','error','-i',str(source),'-af',audio_filter,
                                    '-f','f32le','-ar',str(rate),'-ac','1','-'])
    return np.frombuffer(data,dtype='<f4')

voice = decode(root/'Locução ElevenLabs.mp3', f'atempo={tempo}')

track = np.zeros(length,dtype=np.float32)
offset = round(rate * lead)
gain = .73 / np.max(np.abs(voice))
track[offset:offset+len(voice)] = voice * gain
effects = np.zeros_like(track)
rng = np.random.default_rng(416)
time = np.arange(length) / rate
air = rng.normal(0,1,length)
air = np.convolve(air,np.ones(73)/73,mode='same')
envelope = np.minimum(np.minimum(time/.45,(30-time)/.65),1)
effects += (air*.018+np.sin(2*np.pi*70*time)*.002)*envelope

def cue(at, data, peak):
    start = round(at * rate)
    data = data[:length-start]
    effects[start:start+len(data)] += data * peak / max(.00001,np.max(np.abs(data)))

def scrape(seconds, frequency):
    t = np.arange(round(rate*seconds))/rate
    grain = np.convolve(rng.uniform(-1,1,len(t)),np.ones(15)/15,mode='same')
    return (grain*.57+.16*np.sin(2*np.pi*frequency*t)) * np.sin(np.pi*t/seconds)**1.25

for at,duration,freq,gain in [(5.78,.19,140,.045),(7.56,.13,172,.032),(8.12,.14,164,.033),
                              (11.89,.40,125,.048),(14.50,.53,145,.042),(18.56,.15,180,.030),
                              (19.54,1.91,101,.046),(22.22,.27,128,.043)]:
    cue(at,scrape(duration,freq),gain)
for at,name,peak in [(10.38,'clock_tick',.021),(13.93,'pop_soft',.044),(28.26,'click',.025)]:
    cue(at,decode(root/'audio'/f'{name}.wav'),peak)

mixed = track + effects
assert np.max(np.abs(mixed)) < .98
with wave.open(str(root/'public/audio/Mix final.wav'),'wb') as output:
    output.setnchannels(2)
    output.setsampwidth(2)
    output.setframerate(rate)
    output.writeframes((np.column_stack((mixed,mixed))*32767).astype('<i2').tobytes())
def db(data):
    return round(float(20*np.log10(np.sqrt(np.mean(np.square(data))))),2)
print(json.dumps({'voice_rms_dbfs':db(track),'effects_rms_dbfs':db(effects),
                  'mix_peak_dbfs':round(float(20*np.log10(np.max(np.abs(mixed)))),2),'tempo':tempo,
                  'voice_last_word_ms':words[-1]['endMs']},indent=2))



