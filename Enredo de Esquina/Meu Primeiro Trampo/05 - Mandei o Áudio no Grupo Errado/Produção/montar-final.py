"""Monta a edição final do episódio 05 a partir da locução e da transcrição revisada."""
from pathlib import Path
import json
import re
import subprocess
import unicodedata
import wave

from imageio_ffmpeg import get_ffmpeg_exe
import numpy as np

root = Path(__file__).resolve().parent
sfx = Path(__file__).resolve().parents[4] / "blocky-studio" / "sfx"
rate = 48000
ffmpeg = get_ffmpeg_exe()
tokens = json.loads((root / "Palavras.json").read_text(encoding="utf-8"))


def clean(text):
    return re.sub(r"[^a-z0-9]", "", unicodedata.normalize("NFKD", text.lower()))


def ms_at(word, occurrence=1):
    matches = [word_token["startMs"] for word_token in tokens if clean(word_token["text"]) == clean(word)]
    return matches[occurrence - 1]


def frame(ms):
    return round(ms * 30 / 1000)


# Legendas conforme a fala ouvida. Os tempos provêm da transcrição da locução editada.
phrases = [
    "Mandei um áudio", "imitando meu chefe.", "No grupo da padaria.",
    "No intervalo,", "era para mandar", "para o meu amigo.",
    "Pão sai", "em dois minutos!",
    "Falei tão parecido", "que até eu", "fiquei com pressa.",
    "Aí li", "o nome da conversa.", "Tentei apagar.",
    "Chegou um áudio", "do meu chefe.",
    "A imitação tá boa.", "Agora olha o forno,", "que já passaram", "os dois minutos.",
    "Desde então,", "eu leio", "o nome do grupo", "duas vezes.",
]

# O reconhecimento na versão desacelerada interpolou um artigo antes de “meu”.
if [clean(token["text"]) for token in tokens[4:7]] == ["o", "meu", "chefe"]:
    del tokens[4]
tokens[0]["startMs"] = 133
pages = []
cursor = 0
for phrase in phrases:
    words = phrase.split()
    page = []
    for word in words:
        recognized = tokens[cursor]
        if clean(word) != clean(recognized["text"]):
            raise ValueError(f"Revisar palavra {cursor}: {word} / {recognized['text']}")
        page.append({**recognized, "text": word})
        cursor += 1
    pages.append(page)
assert cursor == len(tokens)

mimic = [
    [frame(token["startMs"]), max(frame(token["startMs"]) + 1, frame(token["endMs"]))]
    for page in pages[6:8] for token in page
]
boss_in = pages[16][0]["startMs"]
boss_out = pages[19][-1]["endMs"]
anchors = [
    [0, 0],
    [frame(pages[2][0]["startMs"]) - 4, 42],
    [frame(pages[3][0]["startMs"]), 104],
    [frame(pages[6][0]["startMs"]) - 4, 175],
    [frame(pages[6][0]["startMs"]), 184],
    [frame(pages[7][-1]["endMs"]), 246],
    [frame(pages[8][0]["startMs"]), 259],
    [frame(pages[11][0]["startMs"]), 334],
    [frame(pages[13][0]["startMs"]), 410],
    [frame(pages[13][-1]["startMs"]), 444],
    [frame(pages[14][0]["startMs"]) - 9, 475],
    [frame(pages[14][0]["startMs"]), 489],
    [frame(boss_in), 537],
    [frame(boss_in + 430), 549],
    [frame(ms_at("forno")), 654],
    [frame(pages[19][-1]["startMs"]), 694],
    [frame(pages[20][0]["startMs"]), 774],
    [frame(ms_at("nome", 2)), 799],
    [frame(ms_at("duas")), 855],
    [frame(pages[-1][-1]["endMs"]) + 6, 891],
    [899, 899],
    [900, 900],
]
assert all(a[0] < b[0] and a[1] < b[1] for a, b in zip(anchors, anchors[1:]))


def decode(path, audio_filter=None):
    filters = ["-af", audio_filter] if audio_filter else []
    data = subprocess.check_output([
        ffmpeg, "-v", "error", "-i", str(path), *filters,
        "-ar", str(rate), "-ac", "1", "-f", "f32le", "-",
    ])
    return np.frombuffer(data, dtype=np.float32)


def sample(ms):
    return round(ms * rate / 1000)


voice = root / "audio" / "Locução no tempo.wav"
dry = decode(voice)
phone = decode(voice, "highpass=f=410,lowpass=f=3400,equalizer=f=1550:t=q:w=1.0:g=3")
mix = np.zeros(30 * rate, dtype=np.float32)
mix[:len(dry)] = dry
start, stop = sample(boss_in - 30), sample(boss_out + 55)
fade = sample(28)
envelope = np.ones(stop - start, dtype=np.float32)
envelope[:fade] = np.linspace(0, 1, fade)
envelope[-fade:] = np.linspace(1, 0, fade)
mix[start:stop] += envelope * (phone[start:stop] * 1.14 - dry[start:stop])

for name, instant, gain in [
    ("pop_soft.wav", 45, .105),
    ("whoosh_short.wav", pages[3][0]["startMs"] - 60, .075),
    ("click.wav", pages[13][-1]["startMs"], .075),
    ("bell_pop.wav", pages[14][0]["startMs"] - 40, .105),
    ("click.wav", boss_in - 70, .065),
    ("bell_pop.wav", ms_at("forno") + 830, .070),
    ("click.wav", pages[-1][-1]["endMs"] + 200, .105),
]:
    clip = decode(sfx / name)
    at = sample(instant)
    mix[at:at + len(clip)] += gain * clip

peak = float(np.max(np.abs(mix)))
mix *= min(1.0, .89 / peak)
public_audio = root / "public" / "audio"
public_audio.mkdir(exist_ok=True)
with wave.open(str(public_audio / "05 Mix.wav"), "wb") as output:
    output.setparams((1, 2, rate, len(mix), "NONE", "not compressed"))
    output.writeframes(np.round(mix * 32767).astype("<i2").tobytes())

props = {"audio": "audio/05 Mix.wav", "anchors": anchors, "pages": pages, "mimic": mimic}
(root / "final.json").write_text(json.dumps(props, ensure_ascii=False, indent=2), encoding="utf-8")


def stamp(ms):
    return f"00:{ms // 60000:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"


entries = []
for i, page in enumerate(pages, start=1):
    start = page[0]["startMs"]
    next_start = pages[i][0]["startMs"] if i < len(pages) else 30000
    stop = min(page[-1]["endMs"] + 90, next_start)
    entries.append(f"{i}\n{stamp(start)} --> {stamp(stop)}\n" + " ".join(word["text"] for word in page))
(root / "Legendas.srt").write_text("\n\n".join(entries) + "\n", encoding="utf-8")
print(f"Mix: 30,000 s, 48 kHz, pico {20 * np.log10(np.max(np.abs(mix))):.2f} dBFS")
print(f"Voz do chefe: {boss_in - 30}–{boss_out + 55} ms | {len(pages)} páginas")
