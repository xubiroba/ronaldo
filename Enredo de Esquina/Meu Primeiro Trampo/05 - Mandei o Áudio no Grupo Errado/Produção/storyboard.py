import os
from pathlib import Path
import re

from PIL import Image, ImageDraw, ImageFont

root = Path(__file__).resolve().parent
timeline = (root / "timeline.ts").read_text(encoding="utf-8")
shots = re.findall(r"still:(\d+), label:'([^']+)'", timeline)
frames = sorted((root / "quadros").glob("element-*.png"), key=lambda p: int(p.stem.split("-")[-1]))
assert len(frames) >= len(shots)
font = ImageFont.truetype(os.path.join(os.environ.get("WINDIR", r"C:\Windows"), "Fonts", "arialbd.ttf"), 16)
title = ImageFont.truetype(os.path.join(os.environ.get("WINDIR", r"C:\Windows"), "Fonts", "georgia.ttf"), 34)
board = Image.new("RGB", (1418, 954), "#202723")
draw = ImageDraw.Draw(board)
draw.text((25, 16), "Mandei o Áudio no Grupo Errado", font=title, fill="#f0dcb7")
draw.text((26, 68), "ENREDO DE ESQUINA  /  MEU PRIMEIRO TRAMPO  /  EP. 05", font=font, fill="#cad5c7")
for i, ((frame, label), path) in enumerate(zip(shots, frames)):
    x = 25 + (i % 6) * 233
    y = 105 + (i // 6) * 419
    with Image.open(path) as still:
        board.paste(still.resize((218, 388), Image.Resampling.LANCZOS), (x, y))
    clock = f"{int(frame) / 30:05.2f}".replace(".", ",")
    draw.text((x, y + 394), f"{clock}  {label}", font=font, fill="#f0dcb7")
board.save(root / "Storyboard.jpg", quality=94)

sample_line = timeline.split("export const samples")[1]
extra = [int(n) for n in re.findall(r",(\d+)", sample_line)]
assert len(frames) == len(shots) + len(extra)
continuity = Image.new("RGB", (1245, 680), "#202723")
notes = ImageDraw.Draw(continuity)
notes.text((24, 14), "Conferência de continuidade", font=title, fill="#f0dcb7")
for i, (frame, path) in enumerate(zip(extra, frames[len(shots):], strict=True)):
    x = 24 + i % 7 * 174
    y = 66 + i // 7 * 304
    with Image.open(path) as still:
        continuity.paste(still.resize((158, 281), Image.Resampling.LANCZOS), (x, y))
    notes.text((x, y + 284), f"Quadro {frame:03d}", font=font, fill="#f0dcb7")
continuity.save(root / "Continuidade.jpg", quality=94)
