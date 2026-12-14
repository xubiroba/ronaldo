import os
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

root = Path(__file__).resolve().parent
files = sorted((root / "quadros").glob("element-*.png"))
notes = [
    "00,80  Do fundo da fileira", "03,23  A fileira perfeita", "05,00  Primeira foto",
    "07,40  O chefe confere", "08,53  Quinta", "10,87  Sábado",
    "14,97  A regra do PVPS", "18,77  Tudo pra fora", "21,53  Reposição em ordem",
    "24,83  Segunda foto", "29,97  Último olhar",
]
assert len(files) == 24, len(files)
font = ImageFont.truetype(os.path.join(os.environ.get("WINDIR", r"C:\Windows"), "Fonts", "arialbd.ttf"), 16)
title = ImageFont.truetype(os.path.join(os.environ.get("WINDIR", r"C:\Windows"), "Fonts", "georgia.ttf"), 35)
cream = "#f0dcb7"

def sheet(path, heading, subheading, images, captions, columns):
    rows = (len(images) + columns - 1) // columns
    board = Image.new("RGB", (25 + columns*221, 118 + rows*399), "#202723")
    draw = ImageDraw.Draw(board)
    draw.text((24, 16), heading, font=title, fill=cream)
    draw.text((25, 67), subheading, font=font, fill="#cad5c7")
    for i, (file, note) in enumerate(zip(images, captions, strict=True)):
        x = 25+(i % columns)*221
        y = 104+(i // columns)*399
        with Image.open(file) as still:
            board.paste(still.resize((203,361),Image.Resampling.LANCZOS),(x,y))
        draw.text((x,y+367),note,font=font,fill=cream)
    board.save(root / path, quality=94)

sheet("Storyboard.jpg", "Arrumei a Prateleira Toda… ao Contrário",
      "ENREDO DE ESQUINA  /  MEU PRIMEIRO TRAMPO  /  30 S", files[:11], notes, 6)
sheet("Continuidade.jpg", "Conferência de continuidade",
      "GANCHO  /  FOTOS  /  RETIRADA E REPOSIÇÃO  /  REAÇÃO", files[11:],
      [f"Quadro {n}" for n in [0,10,53,117,194,237,584,604,685,703,708,772,850]], 7)
