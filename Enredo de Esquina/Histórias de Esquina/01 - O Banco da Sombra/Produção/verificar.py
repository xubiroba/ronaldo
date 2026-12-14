from pathlib import Path
import json
import subprocess
import wave

import imageio_ffmpeg
import numpy as np
from PIL import Image

root = Path(__file__).resolve().parent
movie = root.parent / '01 - O Banco da Sombra.mp4'
ff = imageio_ffmpeg.get_ffmpeg_exe()
probe = next((root / 'node_modules/@remotion').glob('compositor-*/ffprobe.exe'))
metadata = json.loads(subprocess.check_output([str(probe),'-v','error','-show_streams','-show_format','-of','json',str(movie)]))
video, audio = [next(s for s in metadata['streams'] if s['codec_type']==kind) for kind in ('video','audio')]
assert video['codec_name'] == 'h264' and audio['codec_name'] == 'aac'
assert (video['width'],video['height'],video['r_frame_rate'],video['avg_frame_rate']) == (1080,1920,'30/1','30/1')
assert float(video['duration']) == float(audio['duration']) == float(metadata['format']['duration']) == 30
assert video['start_time'] == audio['start_time'] == '0.000000'

def extract(*args):
    return subprocess.check_output([ff,'-v','error','-xerror','-i',str(movie),*args,'-'])

small_w, small_h = 144, 256
pixels = extract('-map','0:v:0','-vf',f'scale={small_w}:{small_h}','-an','-pix_fmt','rgb24','-f','rawvideo')
frames = np.frombuffer(pixels,dtype=np.uint8).reshape(-1,small_h,small_w,3)
assert len(frames)==900 and int(video['nb_frames'])==900
assert np.min(frames.mean(axis=(1,2,3)))>30
duplicates = np.flatnonzero(np.all(frames[1:]==frames[:-1],axis=(1,2,3)))+1
assert not len(duplicates), duplicates
continuity = [0,71,139,140,215,216,299,300,325,385,413,414,435,485,513,533,534,566,589,602,603,628,649,671,677,678,740,779,780,825,846,847,899]
directory = root/'continuidade'
directory.mkdir(exist_ok=True)
for index in continuity:
    Image.fromarray(frames[index]).save(directory/f'{index:03d}.png')

signal = np.frombuffer(extract('-map','0:a:0','-vn','-ac','2','-ar','48000','-f','f32le'),dtype='<f4').reshape(-1,2)
with wave.open(str(root/'public/audio/Mix final.wav'),'rb') as track:
    master = np.frombuffer(track.readframes(track.getnframes()),dtype='<i2').reshape(-1,2) / 32768
assert len(master)==30*48000 and len(signal)>=len(master)
signal = signal[:len(master)]
correlation = float(np.corrcoef(signal[:,0],master[:,0])[0,1])
assert correlation > .985
assert np.max(np.abs(signal)) < .99
assert np.count_nonzero(np.max(np.abs(signal.reshape(30,-1,2)),axis=(1,2))>.001)==30
report={
  'dimensions':[video['width'],video['height']], 'fps':30, 'frames_decoded':len(frames),
  'duration_s':float(video['duration']), 'video_codec':video['codec_name'],
  'audio_codec':audio['codec_name'], 'audio_sample_rate':48000,
  'audio_samples_program':len(signal), 'audio_pcm_master_correlation':round(correlation,5),
  'audio_peak_dbfs':round(float(20*np.log10(np.max(np.abs(signal)))),2),
  'consecutive_identical_frames':len(duplicates), 'continuity_frames':continuity,
  'mix':json.loads((root/'audio/Níveis.json').read_text(encoding='utf-8-sig')),
}
(root/'Verificação do MP4.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(json.dumps(report,ensure_ascii=False,indent=2))

