from pathlib import Path
from io import BytesIO
import hashlib, json, re, subprocess

from PIL import Image, ImageDraw
import imageio_ffmpeg
import numpy as np

root = Path(__file__).resolve().parent
stem = root.parent / '08 - O Regulamento do Dominó'
mp4 = stem.with_suffix('.mp4')
ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
ffprobe = next((root / 'node_modules/@remotion').glob('compositor-*/ffprobe.exe'))

def run(binary, *args):
    return subprocess.check_output([str(binary), *map(str,args)], stderr=subprocess.PIPE)

meta = json.loads(run(ffprobe,'-v','error','-show_streams','-show_format','-of','json',mp4))
video,audio = meta['streams']
assert video['codec_name'] == 'h264' and (video['width'],video['height']) == (1080,1920)
assert video['avg_frame_rate'] == video['r_frame_rate'] == '30/1'
assert int(video['nb_frames']) == 900
assert video['duration'] == audio['duration'] == meta['format']['duration'] == '30.000000'
assert audio['codec_name'] == 'aac' and audio['channels'] == 2 and audio['sample_rate'] == '48000'
hashes = run(ffmpeg,'-v','error','-xerror','-i',mp4,'-map','0:v:0','-f','framemd5','-').decode()
frames = [line.split(',') for line in hashes.splitlines() if not line.startswith('#')]
assert len(frames) == 900
assert [int(f[2]) for f in frames] == list(range(900))
signal = np.frombuffer(run(ffmpeg,'-v','error','-xerror','-i',mp4,'-map','0:a:0','-f','f32le','-'),dtype='<f4').reshape(-1,2)
assert len(signal) >= 1440000 and len(signal) < 1441024
signal = signal[:1440000]
peak = float(20*np.log10(np.max(np.abs(signal))))
assert -8 < peak < -.8
measurement=subprocess.run([ffmpeg,'-hide_banner','-nostats','-i',str(mp4),'-map','0:a:0',
                            '-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True,check=True).stderr
summary=measurement.rsplit('Summary:',1)[-1]
loudness=float(re.search(r'I:\s+(-?[0-9.]+) LUFS',summary)[1])
true_peak=float(re.search(r'Peak:\s+(-?[0-9.]+) dBFS',summary)[1])
assert true_peak < -.6
timing=json.loads((root/'timing.json').read_text(encoding='utf-8'))
def rms(a,b):
    chunk=signal[round(a*48000):round(b*48000)]
    return float(20*np.log10(np.sqrt(np.mean(chunk**2))))
dialogue=[round(rms(line['start'],line['start']+line['duration']),2) for line in timing['lines']]
silence=rms(27.25,27.85)
assert min(dialogue)-silence > 14
assert all(w['end'] >= w['start'] for line in timing['lines'] for w in line['words'])

def grab(frame):
    png=run(ffmpeg,'-v','error','-xerror','-ss',f'{frame/30:.8f}','-i',mp4,
            '-frames:v','1','-f','image2pipe','-c:v','png','-')
    return Image.open(BytesIO(png)).convert('RGB')

first=grab(0)
assert first.tobytes()==Image.open(root/'public/Primeiro quadro.png').convert('RGB').tobytes()
with Image.open(stem.with_suffix('.jpg')) as image:
    assert image.size==(1080,1920) and image.format=='JPEG'
    cover=np.asarray(image.convert('RGB'),dtype=np.int16)
# Compare the area below the overlay, allowing for final JPEG quantization.
uncovered=np.abs(cover[460:]-np.asarray(first,dtype=np.int16)[460:])
assert uncovered.mean()<2.3
assert np.abs(cover[180:405]-np.asarray(first,dtype=np.int16)[180:405]).mean()>20

samples=[0,40,82,169,269,359,397,425,445,472,494,528,572,611,626,649,680,720,766,817,841,878,899]
sheet=Image.new('RGB',(960,1160),'#222222')
draw=ImageDraw.Draw(sheet)
for i,frame in enumerate(samples):
    x,y=(i%6)*160,(i//6)*290
    shot=grab(frame)
    shot.thumbnail((160,270),Image.Resampling.LANCZOS)
    sheet.paste(shot,(x+(160-shot.width)//2,y))
    draw.text((x+7,y+271),f'{frame:03} · {frame/30:05.2f} s',fill='white')
sheet.save(root/'Conferência visual.jpg',quality=93)
result={
    'arquivo':mp4.name,'sha256':hashlib.file_digest(mp4.open('rb'),'sha256').hexdigest(),
    'decodificacao_completa':True,'video':'H.264 1080 × 1920, 30 fps',
    'quadros':len(frames),'quadros_distintos':len({f[-1].strip() for f in frames}),
    'duracao_s':30,'audio':'AAC estéreo 48 kHz','amostras_por_canal':len(signal),
    'pico_dbfs':round(peak,2),'true_peak_dbtp':true_peak,'loudness_lufs':loudness,
    'rms_falas_dbfs':dialogue,'rms_pausa_final_dbfs':round(silence,2),
    'capa':'JPEG 1080 × 1920, quadro 0 do MP4 com sobreposição Remotion',
    'capa_erro_medio_rgb_abaixo_texto':round(float(uncovered.mean()),3),
    'quadros_revisao':samples,
}
(root/'Verificação do MP4.json').write_text(json.dumps(result,indent=2,ensure_ascii=False)+'\n',encoding='utf-8')
print(json.dumps(result,ensure_ascii=False))

