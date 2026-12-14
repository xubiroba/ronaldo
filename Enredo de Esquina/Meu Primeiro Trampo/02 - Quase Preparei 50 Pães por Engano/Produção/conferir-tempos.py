"""Verifica a duração e o espaçamento das apresentações no contêiner MP4."""
from fractions import Fraction
import sys

import av

with av.open(sys.argv[1]) as movie:
    video, = movie.streams.video
    audio, = movie.streams.audio
    assert (video.width,video.height,video.average_rate)==(1080,1920,30)
    assert video.frames==900
    assert video.duration*video.time_base==audio.duration*audio.time_base==30
    assert video.start_time==audio.start_time==0
    pts = sorted(packet.pts*video.time_base for packet in movie.demux(video) if packet.pts is not None)
    assert pts==[Fraction(i,30) for i in range(900)]
print("900 apresentações em intervalos de 1/30 s e duração exata de 30 s nos dois streams.")
