"""Transcreve localmente a gravação do dono e exporta palavras com timestamps."""
import argparse
import json
from pathlib import Path
import subprocess

from faster_whisper import WhisperModel
from imageio_ffmpeg import get_ffmpeg_exe
import numpy as np

root = Path(__file__).resolve().parent
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("gravacao", type=Path)
args = parser.parse_args()
pcm = subprocess.check_output([
    get_ffmpeg_exe(), "-v", "error", "-i", str(args.gravacao),
    "-ar", "16000", "-ac", "1", "-f", "f32le", "-",
])
samples = np.frombuffer(pcm, dtype=np.float32)
print(f"Duração da locução: {len(samples) / 16000:.2f} s")
model = WhisperModel("small", device="cpu", compute_type="int8", local_files_only=True)
segments, _ = model.transcribe(samples, language="pt", word_timestamps=True,
                               condition_on_previous_text=False)
words = [
    {"text": word.word.strip(), "startMs": round(word.start * 1000), "endMs": round(word.end * 1000)}
    for segment in segments for word in (segment.words or []) if word.word.strip()
]
if not words:
    raise SystemExit("A transcrição local não encontrou palavras.")
(root / "Conferência da voz.json").write_text(json.dumps(words, ensure_ascii=False, indent=2), encoding="utf-8")
for word in words:
    print(f'{word["startMs"] / 1000:05.2f} {word["text"]}')

