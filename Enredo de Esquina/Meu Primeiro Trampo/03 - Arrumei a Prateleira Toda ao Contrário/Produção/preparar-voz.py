from pathlib import Path
import subprocess
import json
import numpy as np
import imageio_ffmpeg
from faster_whisper import WhisperModel

root = Path(__file__).resolve().parent
ff = imageio_ffmpeg.get_ffmpeg_exe()
original = root / "audio" / "ElevenLabs original.mp3"
edited = root / "audio" / "Locução editada.wav"
subprocess.run([ff, "-v", "error", "-n", "-i", str(original),
                "-af", "atempo=0.875", "-ar", "48000", str(edited)], check=True)
pcm = subprocess.check_output([ff, "-v", "error", "-i", str(edited),
                               "-ar", "16000", "-ac", "1", "-f", "f32le", "-"])
audio = np.frombuffer(pcm, dtype=np.float32)
model = WhisperModel("small", device="cpu", compute_type="int8")
notes = []
for start, end in [(0, len(audio) / 16000), (8.17,9.55), (9.7,11.65)]:
    result, _ = model.transcribe(audio[round(start * 16000):round(end * 16000)],
                                 word_timestamps=True, language="pt",
                                 condition_on_previous_text=False)
    for segment in result:
        notes.append(f"{start+segment.start:.3f}–{start+segment.end:.3f} {segment.text.strip()}")
        notes.extend(f"  {start+w.start:.3f} {start+w.end:.3f} {w.word.strip()}" for w in segment.words)
(root / "audio" / "Transcrição automática.txt").write_text("\n".join(notes)+"\n", encoding="utf-8")
