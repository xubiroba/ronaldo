from pathlib import Path
import json
import subprocess
import numpy as np
from imageio_ffmpeg import get_ffmpeg_exe
from faster_whisper import WhisperModel

root = Path(__file__).resolve().parent
mp4 = root.parent / (root.parent.name + ".mp4")
model = WhisperModel("small", device="cpu", compute_type="int8", local_files_only=True)
pcm = subprocess.check_output([get_ffmpeg_exe(), "-v", "error", "-i", str(mp4),
                               "-vn", "-ar", "16000", "-ac", "1", "-f", "f32le", "-"])
segments, _ = model.transcribe(np.frombuffer(pcm, dtype="<f4"), language="pt", word_timestamps=True,
                               vad_filter=True, condition_on_previous_text=False)
result = [{"start": s.start, "end": s.end, "text": s.text.strip(),
           "words": [{"start": w.start, "end": w.end, "word": w.word.strip()}
                     for w in s.words or []]} for s in segments]
(root / "audio" / "Conferência de fala.json").write_text(
    json.dumps(result, ensure_ascii=False, indent=2), encoding="utf8")
for segment in result:
    print(f"{segment['start']:.2f} – {segment['end']:.2f} {segment['text']}")
