"""Transcrição independente da faixa de áudio que foi muxada no MP4."""
import json
from pathlib import Path
import subprocess

from faster_whisper import WhisperModel
from imageio_ffmpeg import get_ffmpeg_exe
import numpy as np

root = Path(__file__).resolve().parent
video = root.parent / "07 - Hoje Eu Sou o Rodrigo.mp4"
samples = np.frombuffer(subprocess.check_output([
    get_ffmpeg_exe(), "-v", "error", "-i", str(video), "-vn",
    "-ar", "16000", "-ac", "1", "-f", "f32le", "-"
]),dtype=np.float32)
model = WhisperModel("small", device="cpu", compute_type="int8", local_files_only=True,cpu_threads=6)
segments,_ = model.transcribe(samples,language="pt",word_timestamps=True,condition_on_previous_text=False)
words = [{"text": w.word.strip(), "start": w.start, "end": w.end}
         for seg in segments for w in seg.words or []]
(root/"audio/Transcrição do MP4.json").write_text(json.dumps(words,ensure_ascii=False,indent=2),encoding="utf-8")
print(" ".join(w["text"] for w in words))


print("Final:",json.dumps(words[-8:],ensure_ascii=True))
