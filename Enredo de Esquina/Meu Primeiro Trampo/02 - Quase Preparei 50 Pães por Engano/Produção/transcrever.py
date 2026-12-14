"""Transcreve a faixa local com tempos por palavra e verifica trechos ambíguos."""
import json
from pathlib import Path
import subprocess
import sys

import imageio_ffmpeg
import numpy as np
from faster_whisper import WhisperModel

source = Path(sys.argv[1])
destination = Path(sys.argv[2])
raw = subprocess.check_output([
    imageio_ffmpeg.get_ffmpeg_exe(), "-v", "error", "-i", str(source),
    "-ac", "1", "-ar", "16000", "-f", "s16le", "-",
])
audio = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
model = WhisperModel("small", device="cpu", compute_type="int8", cpu_threads=2)

def read(samples):
    segments, _ = model.transcribe(samples, language="pt", word_timestamps=True, vad_filter=False)
    return [{"text": s.text.strip(), "words": [
        {"word": w.word.strip(), "start": w.start, "end": w.end, "probability": w.probability}
        for w in s.words
    ]} for s in segments]

segments = read(audio)
checks = [
    {"window": [start, end], "text": " ".join(s["text"] for s in read(audio[round(start*16000):round(end*16000)]))}
    for start, end in [(5.75, 8.55), (6.98, 8.50), (8.52, 12.25), (19.78, 21.37), (21.34, 24.51)]
] if "--original" in sys.argv else []
destination.write_text(json.dumps({"duration":len(audio)/16000,"segments":segments,"checks":checks},
                                  ensure_ascii=False,indent=2), encoding="utf-8")
print(" ".join(s["text"] for s in segments))
for check in checks:
    print(check)
