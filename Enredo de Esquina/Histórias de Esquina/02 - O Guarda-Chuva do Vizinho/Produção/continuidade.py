from PIL import Image,ImageDraw
import glob
files=sorted(glob.glob("quadros/*.jpeg")+glob.glob("quadros/*.jpg"))
for start in (0,12):
    pages=files[start:start+12]
    out=Image.new("RGB",(1104,356*((len(pages)+5)//6)), "#172320")
    d=ImageDraw.Draw(out)
    for i,path in enumerate(pages):
        im=Image.open(path);im.thumbnail((180,320))
        x,y=(i%6)*184,(i//6)*356
        out.paste(im,(x,y))
        d.text((x+8,y+327),f"{start+i+1:02}",fill="white")
    out.save(f"Continuidade {start//12+1}.jpg",quality=91)
