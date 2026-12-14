"""Monta, decodifica e confere o MP4. Extrai o primeiro quadro para a capa."""
from io import BytesIO
import hashlib
import json
import re
from pathlib import Path
import subprocess

import imageio_ffmpeg
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent
TITLE = ROOT.parent.name
MP4 = ROOT.parent / (TITLE + '.mp4')
JPG = MP4.with_suffix('.jpg')
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
FFPROBE = next((ROOT / 'node_modules' / '@remotion').glob('compositor-*/ffprobe.exe'))

def run(binary, *args):
    return subprocess.check_output([str(binary), *map(str, args)])

run(FFMPEG, '-v','error','-y','-i',ROOT/'intermediario.mp4','-i',ROOT/'public'/'Mix 06.wav',
    '-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-b:a','192k','-t','30.000',
    '-movflags','+faststart',MP4)
meta = json.loads(run(FFPROBE,'-v','error','-show_streams','-show_format','-of','json',MP4))
video,audio = meta['streams']
assert video['codec_name']=='h264' and (video['width'],video['height'])==(1080,1920)
assert video['r_frame_rate']==video['avg_frame_rate']=='30/1'
assert video['duration']==audio['duration']==meta['format']['duration']=='30.000000'
assert audio['codec_name']=='aac' and audio['channels']==2 and audio['sample_rate']=='48000'
hashes = run(FFMPEG,'-v','error','-xerror','-i',MP4,'-map','0:v:0','-f','framemd5','-')
frames = [line.split(b',') for line in hashes.splitlines() if not line.startswith(b'#')]
assert [int(frame[2]) for frame in frames]==list(range(900))
signal = np.frombuffer(run(FFMPEG,'-v','error','-xerror','-i',MP4,'-map','0:a:0','-f','f32le','-'),dtype='<f4').reshape(-1,2)
assert 1440000 <= len(signal) < 1441024
peak = 20*np.log10(np.max(np.abs(signal)))
assert -10 < peak < -1
meter = subprocess.run([FFMPEG,'-hide_banner','-nostats','-i',str(MP4),'-map','0:a:0',
                        '-af','ebur128=peak=true','-f','null','-'],
                       capture_output=True,text=True,check=True).stderr.rsplit('Summary:',1)[-1]
loudness = float(re.search(r'I:\s+(-?[0-9.]+) LUFS',meter)[1])
true_peak = float(re.search(r'Peak:\s+(-?[0-9.]+) dBFS',meter)[1])
assert true_peak < -1

def frame_at(frame):
    png = run(FFMPEG,'-v','error','-ss',f'{frame/30:.8f}','-i',MP4,
              '-frames:v','1','-f','image2pipe','-c:v','png','-')
    return Image.open(BytesIO(png)).convert('RGB')

first = frame_at(0)
first.save(ROOT/'Primeiro quadro.png')
cover = first.copy()
draw = ImageDraw.Draw(cover)
font = ImageFont.truetype(str(ROOT/'public'/'fonts'/'Poppins-Bold.ttf'),99)
draw.rounded_rectangle((47,202,1033,387),radius=19,fill='#124b50')
draw.text((540,294),'O ÚLTIMO CAIU!',fill='#fff2d6',font=font,anchor='mm')
cover.save(JPG,quality=97,subsampling=0)
with Image.open(JPG) as image:
    assert image.format=='JPEG' and image.size==(1080,1920)
    delta = np.abs(np.asarray(image,dtype=np.int16)[400:]-np.asarray(first,dtype=np.int16)[400:])
    assert delta.mean()<2.3

samples = [0,102,171,248,333,375,383,391,409,460,475,517,525,570,624,666,691,718,744,765,812,848,877,899]
sheet = Image.new('RGB',(960,4*306),'#202729')
labels = ImageDraw.Draw(sheet)
for index,frame in enumerate(samples):
    x,y=(index%6)*160,(index//6)*306
    shot=frame_at(frame)
    shot.thumbnail((158,281),Image.Resampling.LANCZOS)
    sheet.paste(shot,(x+1,y))
    labels.text((x+7,y+283),f'{frame:03} / {frame/30:05.2f} s',fill='white')
sheet.save(ROOT/'Conferência do MP4.jpg',quality=93)
short = signal[int(21.9*48000):int(22.7*48000)]
pause_rms = 20*np.log10(np.sqrt(np.mean(short**2)))
with MP4.open('rb') as handle:
    checksum = hashlib.file_digest(handle,'sha256').hexdigest()
result = dict(arquivo=MP4.name,sha256=checksum,decodificacao_integral=True,
    quadros=len(frames),quadros_distintos=len({frame[-1].strip() for frame in frames}),
    duracao_s=30,video='H.264 1080 × 1920, 30 fps',audio='AAC estéreo 48 kHz',
    pico_dbfs=round(float(peak),2),loudness_lufs=loudness,true_peak_dbtp=true_peak,rms_pausa_dbfs=round(float(pause_rms),2),
    capa='JPEG 1080 × 1920, quadro 0 com sobreposição',quadros_revisao=samples)
(ROOT/'Verificação do MP4.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(json.dumps(result,ensure_ascii=False))



