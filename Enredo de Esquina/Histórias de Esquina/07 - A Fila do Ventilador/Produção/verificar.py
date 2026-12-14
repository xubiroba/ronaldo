from pathlib import Path
import hashlib
import json
import re
import subprocess
from PIL import Image, ImageDraw
from imageio_ffmpeg import get_ffmpeg_exe

root = Path(__file__).resolve().parent
stem = root.parent.name
mp4 = root.parent / (stem + ".mp4")
cover = root.parent / (stem + ".jpg")
ffmpeg = get_ffmpeg_exe()
probe = next(root.glob("node_modules/@remotion/compositor-*/ffprobe.exe"))

def run(*args):
    return subprocess.run([str(args[0]), *map(str, args[1:])], cwd=root, check=True,
                          stdout=subprocess.PIPE, stderr=subprocess.PIPE)

info = json.loads(run(probe, "-v", "error", "-count_frames", "-show_streams", "-show_format",
                      "-of", "json", mp4).stdout)
video, audio = (next(s for s in info["streams"] if s["codec_type"] == kind)
                for kind in ("video", "audio"))
assert (video["width"], video["height"], video["r_frame_rate"], video["nb_read_frames"]) == (
    1080, 1920, "30/1", "900"), video
assert float(info["format"]["duration"]) == 30, info["format"]["duration"]
assert float(video["duration"]) == float(audio["duration"]) == 30
assert audio["sample_rate"] == "48000" and audio["channels"] == 2
decoded = run(ffmpeg, "-v", "error", "-xerror", "-i", mp4, "-map", "0:v:0",
              "-map", "0:a:0", "-f", "null", "-")
assert not decoded.stderr, decoded.stderr
audio_check = run(ffmpeg, "-hide_banner", "-i", mp4, "-vn", "-af",
                  "ebur128=peak=true", "-f", "null", "-").stderr.decode("utf8", "replace")
summary = audio_check.rsplit("Summary:", 1)[1]
true_peak = float(re.search(r"Peak:\s*([-\d.]+)\s*dBFS", summary)[1])
lufs = float(re.search(r"\bI:\s*([-\d.]+)\s*LUFS", summary)[1])
assert true_peak < 0

# Each pixel of the cover starts in the first decoded frame of the final encode.
label = ("drawtext=fontfile=public/fonts/Poppins-Bold.ttf:text=A FILA GIROU?:"
         "fontsize=105:fontcolor=0xFFE6A1:box=1:boxcolor=0x164843:"
         "boxborderw=24:x=(w-text_w)/2:y=256")
run(ffmpeg, "-v", "error", "-y", "-i", mp4, "-map", "0:v:0", "-frames:v", "1",
    "-vf", label, "-q:v", "2", cover)
assert Image.open(cover).size == (1080, 1920)

samples = [0,108,165,190,214,242,292,306,318,348,391,420,477,501,516,541,
           566,604,661,687,696,750,798,840,864,887,899]
select = "select=" + "+".join("eq(n\\," + str(n) + ")" for n in samples)
sheet = Image.new("RGB", (1080, 338*((len(samples)+5)//6)), "#163d39")
draw = ImageDraw.Draw(sheet)
frames = run(ffmpeg, "-v", "error", "-i", mp4, "-an", "-vf", select+",scale=180:320",
             "-fps_mode", "passthrough", "-pix_fmt", "rgb24", "-f", "rawvideo", "-").stdout
assert len(frames) == 180*320*3*len(samples)
for i, n in enumerate(samples):
    chunk = 180*320*3
    picture = Image.frombytes("RGB", (180,320), frames[i*chunk:(i+1)*chunk])
    xy = ((i % 6)*180, (i // 6)*338)
    sheet.paste(picture, xy)
    draw.text((xy[0]+8,xy[1]+321),f"Q{n:03} | {n/30:05.2f}s",fill="#ffe6a1")
sheet.save(root / "Conferência visual.jpg", quality=94)

report = {"duracao_s": float(info["format"]["duration"]),
          "video": video, "audio": audio, "decodificacao_completa": True,
          "lufs_integrado": lufs, "pico_verdadeiro_dbfs": true_peak,
          "quadros_revisados": samples, "capa": {"origem": "quadro 0 do MP4",
          "filtro": label, "largura": 1080, "altura": 1920,
          "sha256": hashlib.sha256(cover.read_bytes()).hexdigest()}}
(root / "Verificação do MP4.json").write_text(json.dumps(report, ensure_ascii=False, indent=2),
                                            encoding="utf8")
print(f"900 quadros decodificados em 30,00 s. Estéreo {audio['sample_rate']} Hz, "
      f"{lufs} LUFS-I, pico verdadeiro {true_peak} dBFS.")
