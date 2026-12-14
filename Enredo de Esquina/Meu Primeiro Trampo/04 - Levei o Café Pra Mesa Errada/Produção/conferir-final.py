import os
from fractions import Fraction
from pathlib import Path
import hashlib
import json
import subprocess
import sys

import av
import imageio_ffmpeg
from PIL import Image, ImageDraw, ImageFont

root = Path(__file__).resolve().parent
video = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else root.parent / "04 - Levei o Café Pra Mesa Errada.mp4"
original = root/"Locução ElevenLabs.mp3"
voice_hash = hashlib.sha256(original.read_bytes()).hexdigest()
assert voice_hash == "b180092fa7a9a18807fc56c0c723152d59a60bac6ed601fa2cd13a2981d2f44b"
samples = {
    0:"Gancho", 100:"Aproximação", 190:"Leitura invertida", 334:"Recusa",
    419:"Giro da placa", 478:"9 revelado", 496:"Gerente aponta", 525:"Travessia",
    570:"Cafés na mesa 6", 639:"Cliente levanta a mão", 682:"Novo pedido",
    742:"O novato pergunta", 808:"Placa sobe", 849:"Fim da fala", 899:"Último olhar",
}

with av.open(str(video)) as file:
    assert file.duration == 30_000_000
    stream = file.streams.video[0]
    audio = file.streams.audio[0]
    assert (stream.width,stream.height,stream.average_rate,stream.frames)==(1080,1920,30,900)
    assert stream.duration * stream.time_base == 30
    assert audio.duration * audio.time_base == 30
    assert audio.codec_context.name=="aac" and audio.channels==2 and audio.rate==48000
    stills={}
    count=0
    for index, frame in enumerate(file.decode(video=0)):
        assert frame.pts*frame.time_base == Fraction(index,30), (index,frame.pts)
        if index in samples:
            stills[index]=frame.to_image().resize((198,352),Image.Resampling.LANCZOS)
        count+=1
    assert count == 900

with av.open(str(video)) as file:
    assert sum(frame.samples for frame in file.decode(audio=0)) >= 30*48000

board = Image.new("RGB",(1100,1255),"#202723")
draw = ImageDraw.Draw(board)
heading = ImageFont.truetype(os.path.join(os.environ.get("WINDIR", r"C:\Windows"), "Fonts", "georgia.ttf"),32)
label = ImageFont.truetype(os.path.join(os.environ.get("WINDIR", r"C:\Windows"), "Fonts", "arialbd.ttf"),15)
draw.text((22,15),"Levei o Café Pra Mesa Errada",font=heading,fill="#f0dcb7")
draw.text((23,60),"EPISÓDIO 04  /  CONFERÊNCIA DO MP4 FINAL  /  900 QUADROS",font=label,fill="#cbd7c9")
for position,(frame, note) in enumerate(samples.items()):
    x=22+(position%5)*216
    y=91+(position//5)*386
    board.paste(stills[frame],(x,y))
    draw.text((x,y+356),f"{frame:03}  {note}",font=label,fill="#f0dcb7")
board.save(root/"Conferência do MP4.jpg",quality=94)

ffmpeg=imageio_ffmpeg.get_ffmpeg_exe()
result=subprocess.run([ffmpeg,"-hide_banner","-nostdin","-i",str(video),"-vn","-af","ebur128=peak=true",
                       "-f","null","NUL"],capture_output=True,text=True,check=True)
report={
    "arquivo":str(video),"duracao_s":30.0,"largura":1080,"altura":1920,"fps":30,
    "quadros_decodificados":count,"ultimo_quadro":899,"audio":"AAC estéreo 48 kHz",
    "sha256_locucao_original":voice_hash,
    "sonoridade":result.stderr[result.stderr.rfind("Summary:"):].strip(),
}
(root/"Verificação do MP4.json").write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
print(json.dumps(report,ensure_ascii=False,indent=2))
