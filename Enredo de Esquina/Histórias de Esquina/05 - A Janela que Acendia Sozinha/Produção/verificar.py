from pathlib import Path
import json
import subprocess
import wave

import imageio_ffmpeg
import numpy as np
from PIL import Image, ImageDraw

episode = Path("../05 - A Janela que Acendia Sozinha.mp4")
ffprobe = next(Path("node_modules").glob("@remotion/compositor-*/ffprobe.exe")).resolve()
ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
info = json.loads(subprocess.check_output([str(ffprobe), "-v", "error", "-show_streams", "-show_format", "-of", "json", str(episode)]))
video, sound = info["streams"]
assert (video["width"], video["height"], video["avg_frame_rate"], video["nb_frames"], video["codec_name"]) == (1080, 1920, "30/1", "900", "h264")
assert info["format"]["duration"] == sound["duration"] == video["duration"] == "30.000000"
assert sound["codec_name"] == "aac"
visual = subprocess.check_output([ffmpeg, "-xerror", "-v", "error", "-i", str(episode), "-an", "-f", "framemd5", "-"])
rows = [row.split(",") for row in visual.decode().splitlines() if not row.startswith("#")]
assert len(rows) == 900
assert [int(row[2]) for row in rows] == list(range(900))
assert len({row[-1] for row in rows}) > 850
pcm = subprocess.check_output([ffmpeg, "-xerror", "-v", "error", "-i", str(episode), "-vn", "-f", "s16le", "-"])
decoded = np.frombuffer(pcm, dtype="<i2").reshape(-1, 2)
with wave.open("public/audio/Mix final.wav", "rb") as source:
    assert source.getframerate() == 48000
    original = np.frombuffer(source.readframes(source.getnframes()), dtype="<i2").reshape(-1, 2)
assert len(original) == 1440000 <= len(decoded) < 1441024
correlation = np.corrcoef(original.astype(float).ravel(), decoded[:len(original)].astype(float).ravel())[0, 1]
assert correlation > .99
peak = 20*np.log10(np.max(np.abs(decoded.astype(float)))/32768)
assert peak < -.5
with Image.open("Referência de capa.png") as still:
    assert still.size == (1080,1920)

# Every second plus both sides of each cut, the placement and representative caption frames.
cuts = [158,321,421,545,729]
samples = sorted(set([*range(0,900,30), 899, 13, 44, 85, 395, 396, 409, 440, 545, 575, 610, 767, 795, 825, 842, *cuts, *(n-1 for n in cuts)]))
expression = "+".join(f"eq(n,{n})" for n in samples)
w, h = 144, 256
frames = subprocess.check_output([
    ffmpeg, "-xerror", "-v", "error", "-i", str(episode), "-an", "-vf", f"select='{expression}',scale={w}:{h}",
    "-fps_mode", "passthrough", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"
])
assert len(frames) == len(samples)*w*h*3
sheet = Image.new("RGB", (8*(w+8), ((len(samples)+7)//8)*(h+21)), "#252525")
draw = ImageDraw.Draw(sheet)
for i, n in enumerate(samples):
    x, y = i%8*(w+8), i//8*(h+21)
    size = w*h*3
    sheet.paste(Image.frombytes("RGB", (w,h), frames[i*size:(i+1)*size]), (x,y))
    draw.text((x+2,y+h+3), f"{n/30:.2f} s", fill="white")
sheet.save("Conferência visual.jpg", quality=93)
report = {
    "duration_seconds": 30,
    "video": {"width": 1080, "height": 1920, "fps": 30, "codec": "h264",
              "frames_decoded": len(rows), "unique_frames": len({row[-1] for row in rows})},
    "audio": {"codec": "aac", "sample_rate": int(sound["sample_rate"]), "samples_per_channel": len(original),
              "codec_padding_samples": len(decoded)-len(original), "correlation_with_mix": round(correlation, 6), "peak_dbfs": round(peak, 2)},
    "frames_in_visual_review": samples,
}
Path("Verificação do MP4.json").write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
print(json.dumps(report))
