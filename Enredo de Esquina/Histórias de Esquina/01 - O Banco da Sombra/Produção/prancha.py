import os
from pathlib import Path
import sys
from PIL import Image, ImageDraw, ImageFont

out = Path(sys.argv[1])
paths = [Path(x) for x in sys.argv[2:]]
w, h = 224, 398
columns = 5 if len(paths) <= 10 else 6
rows = (len(paths)+columns-1)//columns
sheet = Image.new('RGB',(16+columns*(w+12),18+rows*(h+32)),'#252b28')
draw = ImageDraw.Draw(sheet)
font = ImageFont.truetype(os.path.join(os.environ.get("WINDIR", r"C:\Windows"), "Fonts", "arial.ttf"),15)
for i,path in enumerate(paths):
    with Image.open(path) as frame:
        x = 12+i%columns*(w+12)
        y = 11+i//columns*(h+32)
        sheet.paste(frame.convert('RGB').resize((w,h),Image.Resampling.LANCZOS),(x,y))
        draw.text((x,y+h+5),path.stem,fill='#fff0cf',font=font)
sheet.save(out)

