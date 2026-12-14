from pathlib import Path
import subprocess
import json
import sys
import numpy as np
import imageio_ffmpeg
from faster_whisper import WhisperModel

source=Path(sys.argv[1])
data=subprocess.check_output([imageio_ffmpeg.get_ffmpeg_exe(),"-v","error","-i",str(source),"-ac","1","-ar","16000","-f","f32le","-"])
audio=np.frombuffer(data,dtype="<f4")
model=WhisperModel("small",device="cpu",compute_type="int8",cpu_threads=4)
segments,_=model.transcribe(audio,language="pt",word_timestamps=True,condition_on_previous_text=False)
words=[{"w":w.word.strip(),"t":w.start,"end":w.end} for s in segments for w in s.words]
print(len(audio)/16000)
for i,w in enumerate(words):
    print(i,w)
output=Path(sys.argv[2]) if len(sys.argv)>2 else Path("audio/transcricao.json")
output.write_text(json.dumps(words,ensure_ascii=False,indent=2),encoding="utf-8")
