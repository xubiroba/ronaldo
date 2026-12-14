import os
from pathlib import Path
import re
from PIL import Image, ImageDraw, ImageFont

here = Path(__file__).resolve().parent
frames = sorted((here / "quadros").glob("element-*.png"))
timeline = (here / "timeline.ts").read_text(encoding="utf-8")
numbers = [int(n) for n in re.search(r"samples=\[([\d,\s]+)\]", timeline)[1].split(",")]
names = ["Bandeja no ar", "Dois cafés para a seis", "Parece um seis", "O cliente estranha",
         "A plaquinha gira", "O chefe aponta", "Travessia", "Na mesa seis", "Agora eu quero",
         "Qual é o número?", "O nove, bem devagar"]
assert len(frames) == len(numbers), (len(frames), len(numbers))
font = ImageFont.truetype(os.path.join(os.environ.get("WINDIR", r"C:\Windows"), "Fonts", "arialbd.ttf"), 16)
title = ImageFont.truetype(os.path.join(os.environ.get("WINDIR", r"C:\Windows"), "Fonts", "georgia.ttf"), 31)

def sheet(path, heading, indices, names):
    cols = 6
    rows = (len(indices) + cols - 1) // cols
    board = Image.new("RGB", (25 + cols * 210, 97 + rows * 367), "#202723")
    d = ImageDraw.Draw(board)
    d.text((22, 14), heading, font=title, fill="#f0dcb7")
    d.text((23, 55), "ENREDO DE ESQUINA  /  MEU PRIMEIRO TRAMPO  /  EPISÓDIO 04", font=font, fill="#cad5c7")
    for i, (idx, note) in enumerate(zip(indices, names, strict=True)):
        x = 22 + (i % cols) * 210
        y = 85 + (i // cols) * 367
        with Image.open(frames[idx]) as frame:
            board.paste(frame.resize((190, 338), Image.Resampling.LANCZOS), (x, y))
        d.text((x, y + 341), f"{numbers[idx] / 30:05.2f}  {note}", font=font, fill="#f0dcb7")
    board.save(here / path, quality=94)

sheet("Storyboard.jpg", "Levei o Café Pra Mesa Errada", range(11), names)
sheet("Continuidade.jpg", "Conferência de continuidade", range(11, len(numbers)),
      [f"Quadro {n}" for n in numbers[11:]])
