from pathlib import Path
import hashlib
import json
import re
import subprocess
import sys
import imageio_ffmpeg
import numpy as np
from PIL import Image, ImageDraw, ImageFont

root = Path(__file__).resolve().parent
ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
cuts = [0,148,222,281,343,409,496,534,577,619,669,801,900]
names = ['Três direções','A volta na esquina','Primeiro vizinho','Segunda vizinha','Terceiro vizinho',
         'A pergunta','O pacote','A menina e a placa','A casa 12','Rua da Figueira',
         'Os três apontam','A reação']
font = ImageFont.truetype(str(root/'public/fonts/Poppins-Bold.ttf'),14)

def sheet(items, output):
    columns = 6
    width, height = 186, 358
    board = Image.new('RGB',(columns*width,((len(items)+columns-1)//columns)*height),'#252827')
    draw = ImageDraw.Draw(board)
    for i,(image,label) in enumerate(items):
        x=(i%columns)*width+8
        y=(i//columns)*height+8
        board.paste(image.resize((170,302),Image.Resampling.LANCZOS),(x,y))
        for row,line in enumerate(label.splitlines()):
            draw.text((x,y+307+row*16),line,font=font,fill='#f5e1ba')
    board.save(root/output,quality=94)

if '--board' in sys.argv:
    files = sorted((root/'quadros').glob('*.jpeg')) or sorted((root/'quadros').glob('*.jpg'))
    assert len(files)==len(names), files
    sheet([(Image.open(file),f'{i+1:02d}  {names[i]}\n{cuts[i]/30:05.2f} s')
           for i,file in enumerate(files)],'Storyboard.jpg')
    sys.exit()

mp4 = root.parent/'03 - A Encomenda do Número 12.mp4'
report_path = root/'Verificação do MP4.json'
if '--voice' in sys.argv:
    def normalized(file):
        words = json.loads(file.read_text(encoding='utf-8'))
        return [re.sub(r'[^\w]', '', word['w'].casefold()) for word in words]
    original = normalized(root/'audio/transcricao.json')
    final = normalized(root/'audio/transcricao-mp4.json')
    assert original == final
    report = json.loads(report_path.read_text(encoding='utf-8'))
    assert report['sha256'] == hashlib.sha256(mp4.read_bytes()).hexdigest()
    report['palavras_confirmadas_no_AAC'] = len(final)
    report_path.write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
    print(f'{len(final)} palavras confirmadas no AAC.')
    sys.exit()

def run(*args):
    return subprocess.run([ffmpeg,'-hide_banner','-xerror','-i',str(mp4),*args],
                          check=True,stdout=subprocess.PIPE,stderr=subprocess.PIPE)
video = run('-loglevel','info','-map','0:v:0','-an','-vf',
            'blackdetect=d=0.10:pix_th=0.12,freezedetect=n=-60dB:d=0.50,scale=180:320',
            '-pix_fmt','rgb24','-f','rawvideo','-')
logs = video.stderr.decode('utf-8',errors='replace')
assert '1080x1920' in logs and '30 fps' in logs and 'Video: h264' in logs
assert 'Duration: 00:00:30.00' in logs and 'Audio: aac' in logs
frames = np.frombuffer(video.stdout,dtype=np.uint8).reshape(-1,320,180,3)
assert len(frames)==900
assert 'black_start:' not in logs and 'freeze_start:' not in logs
samples = []
for i,(first,end) in enumerate(zip(cuts,cuts[1:])):
    for portion in (.15,.85):
        frame = first+round((end-first-1)*portion)
        samples.append((Image.fromarray(frames[frame]),f'{i+1:02d}  {names[i]}\nQ{frame:03d}  {frame/30:05.2f} s'))
sheet(samples,'Continuidade.jpg')
audio = run('-map','0:a:0','-vn','-ac','1','-ar','48000','-f','f32le','-')
decoded = np.frombuffer(audio.stdout,dtype='<f4')
assert 1440000 <= len(decoded) <= 1441024
peak = np.max(np.abs(decoded))
assert peak < 1
loud = run('-map','0:a:0','-vn','-af','ebur128=peak=true','-f','null','-').stderr.decode('utf-8',errors='replace').split('Summary:')[-1]
report = {'sha256':hashlib.sha256(mp4.read_bytes()).hexdigest(),
          'resolução':'1080×1920','fps':30,'quadros_decodificados':len(frames),'duração_mp4_s':30,
          'codec_vídeo':'H.264','codec_áudio':'AAC','amostras_áudio_decodificadas_48kHz':len(decoded),
          'pico_amostra_aac_dbfs':round(float(20*np.log10(peak)),2),
          'loudness_lufs':float(re.search(r'I:\s*(-?[\d.]+) LUFS',loud)[1]),
          'true_peak_dbtp':float(re.search(r'Peak:\s*(-?[\d.]+) dBFS',loud)[1]),
          'intervalos_pretos_a_partir_de_0_1s':0,'congelamentos_a_partir_de_0_5s':0,
          'quantidade_quadros_continuidade':len(samples),
          'pico_e_efeitos_do_mix':json.loads((root/'audio/níveis.json').read_text(encoding='utf-8'))}
report_path.write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps(report,ensure_ascii=True,indent=2))


