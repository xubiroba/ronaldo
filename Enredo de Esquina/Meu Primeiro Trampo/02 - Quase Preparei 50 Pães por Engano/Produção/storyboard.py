import os
from pathlib import Path
import argparse

from PIL import Image, ImageDraw, ImageFont

parser = argparse.ArgumentParser()
parser.add_argument("frames", type=Path)
parser.add_argument("output", type=Path)
args = parser.parse_args()
frames = sorted(args.frames.glob("*.png"))
assert len(frames) == 18, f"Esperados 18 quadros, encontrados {len(frames)}"

labels = [
    "00,00  Abertura", "00,60  Enchendo os sacos",
    "02,53  Áudio da cliente", "06,27  O novato ouve 50",
    "08,80  Segundo saco", "12,20  O chefe escuta",
    "18,27  Confirmação", "19,90  Pães ficam no balcão",
    "23,23  Mais dois?", "25,93  Olhar para os sacos",
    "29,97  Último quadro", "01,17  Antes do corte",
    "10,67  Segundo saco cheio", "14,80  Comparação 50 / 15",
    "18,77  Resposta da cliente", "20,77  Bandeja abastecida",
    "24,80  Pedido na retirada", "28,67  Dois pães a mais",
]
sheet = Image.new("RGB", (1428, 1358), "#202723")
draw = ImageDraw.Draw(sheet)
title = ImageFont.truetype(os.path.join(os.environ.get("WINDIR", r"C:\Windows"), "Fonts", "georgia.ttf"), 39)
body = ImageFont.truetype(os.path.join(os.environ.get("WINDIR", r"C:\Windows"), "Fonts", "arialbd.ttf"), 16)
draw.text((22, 17), "Quase Preparei 50 Pães por Engano", font=title, fill="#f1dbb6")
draw.text((23, 67), "ENREDO DE ESQUINA   /   MEU PRIMEIRO TRAMPO   /   EP. 02", font=body, fill="#cad5c7")
for i, (file, title) in enumerate(zip(frames, labels)):
    x = 22 + (i % 6) * 233
    y = 106 + (i // 6) * 415
    with Image.open(file) as still:
        sheet.paste(still.resize((216, 384), Image.Resampling.LANCZOS), (x, y))
    draw.text((x, y + 390), title, font=body, fill="#f1dbb6")
sheet.save(args.output, quality=95)
