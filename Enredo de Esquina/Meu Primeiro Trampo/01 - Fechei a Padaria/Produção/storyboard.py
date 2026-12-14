import os
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

root = Path(__file__).resolve().parent
names = [
    ("00.00", "Gancho no vidro"), ("03.40", "Entrega da chave"),
    ("08.27", "Os seis pães"), ("11.30", "A esquina"),
    ("12.77", "Luz apagada"), ("14.40", "Chave na fechadura"),
    ("17.27", "Ponto de ônibus"), ("21.93", "Falto eu"),
    ("25.23", "O chefe come"), ("27.47", "Quer um?"),
]
files = sorted((root / "quadros").glob("*.png"))
assert len(files) == 19, f"Esperados 19 quadros, encontrados {len(files)}"
sheet = Image.new("RGB", (1230, 1010), "#202723")
draw = ImageDraw.Draw(sheet)
font = ImageFont.truetype(os.path.join(os.environ.get("WINDIR", r"C:\Windows"), "Fonts", "arialbd.ttf"), 17)
title_font = ImageFont.truetype(os.path.join(os.environ.get("WINDIR", r"C:\Windows"), "Fonts", "georgia.ttf"), 40)
draw.text((26, 16), "Fechei a Padaria", font=title_font, fill="#f1dbb6")
draw.text((27, 68), "MEU PRIMEIRO TRAMPO   /   STORYBOARD   /   30 SEGUNDOS", font=font, fill="#cad5c7")
for i, (time, name) in enumerate(names):
    x = 26 + (i % 5) * 239
    y = 112 + (i // 5) * 440
    with Image.open(files[i]) as im:
        sheet.paste(im.resize((220, 391), Image.Resampling.LANCZOS), (x,y))
    draw.text((x, y+398), f"{time}  {name}", font=font, fill="#f1dbb6")
sheet.save(root / "Storyboard.jpg", quality=94)
checks = Image.new("RGB", (225 * 9, 428), "#202723")
check_draw = ImageDraw.Draw(checks)
for i, (file, frame) in enumerate(zip(files[10:], [89,121,230,286,311,354,701,792,899])):
    with Image.open(file) as im:
        checks.paste(im.resize((216,384), Image.Resampling.LANCZOS), (i*225,0))
    check_draw.text((i*225+8,393), f"Quadro {frame}", font=font, fill="#f1dbb6")
checks.save(root / "Continuidade.jpg", quality=94)


