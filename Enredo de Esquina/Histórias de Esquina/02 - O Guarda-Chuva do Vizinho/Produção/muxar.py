from pathlib import Path
import subprocess
import sys
import imageio_ffmpeg

render = Path(sys.argv[1])
final = Path("../02 - O Guarda-Chuva do Vizinho.mp4")
subprocess.run([
    imageio_ffmpeg.get_ffmpeg_exe(),"-y","-v","error","-i",str(render),
    "-i","public/audio/Mix final.wav","-map","0:v:0","-map","1:a:0",
    "-c:v","copy","-c:a","aac","-b:a","192k","-t","30","-movflags","+faststart",str(final),
],check=True)
