"""Monta as propriedades do corte final e a legenda SRT a partir da locução editada."""
from pathlib import Path
import json
import math

ROOT = Path(__file__).resolve().parent
words = json.loads((ROOT / "aligned-final.json").read_text(encoding="utf-8"))["words"]
# O alinhador inclui o silêncio inicial na primeira palavra. O início acústico é 124 ms.
words[0]["t"] = .124

def start(i):
    return round(words[i]["t"] * 30)

def end(i):
    return round(words[i]["end"] * 30)

def between(a,b):
    return round((a+b)/2)

# Cada par liga um acontecimento reconhecível na fala ao gesto no corte de ensaio.
anchors = [
    (0,0), (between(end(3),start(4)),39), (start(9),108),
    (start(12),150), (start(18)-2,213), (start(24)-2,300),
    (start(29)-2,359), (start(31),379), (start(32)+2,392),
    (start(33)+3,428), (start(35)-4,446), (start(43),508),
    (start(47)-4,576), (start(50)+1,658), (start(52)-3,691),
    (start(54),727), (start(59)+4,755), (end(61)+2,797),
    (start(62),814), (start(64),846), (start(65),875),
    (end(66)+3,894), (900,900),
]
assert all(a<c and b<d for (a,b),(c,d) in zip(anchors,anchors[1:])), anchors

groups = [
    (0,3),(4,5),(6,9),(10,11),(12,15),(16,17),
    (18,20),(21,23),(24,26),(27,28),(29,31),(32,34),
    (35,37),(38,39),(40,43),(44,46),(47,47),(48,49),(50,51),
    (52,53),(54,56),(57,58),(59,61),(62,63),(64,64),(65,66),
]
assert [i for a,b in groups for i in range(a,b+1)] == list(range(len(words)))
pages = [
    [{"text": w["w"], "startMs": round(w["t"]*1000), "endMs": round(w["end"]*1000)}
     for w in words[a:b+1]] for a,b in groups
]

# As falas do chefe no telefone vêm da locução, com o chefe fora do quadro.
# Só a boca do intérprete que está em cena deve acompanhar a fala.
def speech(spans):
    return [[start(i), max(start(i)+1,math.ceil(words[i]["end"]*30))]
            for a,b in spans for i in range(a,b+1)]

props = {
    "audio":"Mix final.wav",
    "anchors":anchors,
    "pages":pages,
    "dialogue":{"boss":speech([(12,17),(62,63),(65,66)]),"worker":speech([(47,47),(64,64)])},
}
(ROOT / "final.json").write_text(json.dumps(props,ensure_ascii=False,indent=2),encoding="utf-8")

def stamp(ms):
    return f"{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}"

blocks = []
for i, page in enumerate(pages):
    begin = page[0]["startMs"]
    finish = min(page[-1]["endMs"]+125, pages[i+1][0]["startMs"] if i+1<len(pages) else 30000)
    text = " ".join(w["text"] for w in page)
    blocks.append(f"{i+1}\n{stamp(begin)} --> {stamp(finish)}\n{text}")
(ROOT / "Legendas.srt").write_text("\n\n".join(blocks)+"\n",encoding="utf-8")
print(anchors)

