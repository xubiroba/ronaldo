from pathlib import Path
import subprocess
import sys
from imageio_ffmpeg import get_ffmpeg_exe

root = Path(__file__).resolve().parent
source = (root / (sys.argv[1] if len(sys.argv) > 1 else "Render Remotion.mp4")).resolve()
target = root.parent / (root.parent.name + ".mp4")
temporary = target.with_suffix(".mux.mp4")
subprocess.run([get_ffmpeg_exe(), "-v", "error", "-y", "-i", str(source),
                "-i", str(root / "public/audio/Mix final.wav"), "-map", "0:v:0",
                "-map", "1:a:0", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
                "-t", "30", "-movflags", "+faststart", str(temporary)], check=True)
temporary.replace(target)
