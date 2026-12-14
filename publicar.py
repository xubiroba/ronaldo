"""Prepara kits locais de publicação para os masters de 30 s do acervo."""
import argparse
import csv
import re
import shutil
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent
SERIES = {"h": "Histórias de Esquina", "t": "Meu Primeiro Trampo"}
DURACAO = 30
# Topo do recorte no segundo 6 de cada master, em pixels.
TOPO = {"t05": 410, "t02": 290, "t01": 480, "h06": 780, "h07": 760,
        "t07": 440, "t03": 480, "t06": 750}


def pautas():
    with (ROOT / "pautas.csv").open(encoding="utf-8-sig") as f:
        dados = {}
        for row in csv.DictReader(f, delimiter=";"):
            chave = row["id"]
            ids = row["episodios"].split()
            if (not re.fullmatch("[a-z0-9-]+", chave) or chave in dados
                    or len(ids) not in (1, 3) or len(set(ids)) != len(ids)
                    or not all(row.values())):
                raise ValueError(f"Pauta inválida ou repetida: {chave}")
            dados[chave] = row
        return dados


def master(codigo):
    if not re.fullmatch("[ht][0-9]{2}", codigo):
        raise ValueError(f"Código inválido: {codigo}")
    pasta = ROOT / "Enredo de Esquina" / SERIES[codigo[0]]
    arquivos = list(pasta.glob(f"{codigo[1:]} - */*.mp4"))
    if len(arquivos) != 1:
        raise ValueError(f"Esperado um MP4 para {codigo}, encontrados {len(arquivos)}")
    return arquivos[0]


def tempo(ms):
    segundos, mil = divmod(ms, 1000)
    minutos, seg = divmod(segundos, 60)
    horas, minuto = divmod(minutos, 60)
    return f"{horas:02}:{minuto:02}:{seg:02},{mil:03}"


def milissegundos(valor):
    h, m, s, ms = map(int, re.split("[:,]", valor))
    return ((h * 60 + m) * 60 + s) * 1000 + ms


def legendas(videos):
    blocos = []
    for i, video in enumerate(videos):
        srt = video.parent / "Produção" / "Legendas.srt"
        for bloco in re.split(r"\n\s*\n", srt.read_text(encoding="utf-8-sig").strip()):
            _, faixa, fala = bloco.split("\n", 2)
            inicio, fim = map(milissegundos, faixa.split(" --> "))
            if not 0 <= inicio < fim <= DURACAO * 1000:
                raise ValueError(f"Tempo inválido em {video.stem}: {faixa}")
            base = i * DURACAO * 1000
            faixa = f"{tempo(base + inicio)} --> {tempo(base + fim)}"
            blocos.append(f"{len(blocos)+1}\n{faixa}\n{fala}")
    return "\n\n".join(blocos) + "\n"


def ffmpeg(*args):
    exe = shutil.which("ffmpeg")
    if not exe:
        from imageio_ffmpeg import get_ffmpeg_exe
        exe = get_ffmpeg_exe()
    subprocess.run([exe, "-nostdin", "-v", "error", "-n", *args], check=True)


def montar(videos, destino):
    entradas = [item for v in videos for item in ("-i", v)]
    if len(videos) == 1:
        opcoes = ["-map", "0:v:0", "-map", "0:a:0", "-c", "copy"]
    else:
        filtros = []
        pares = ""
        for i in range(len(videos)):
            filtros.append(f"[{i}:v]setsar=1,setpts=PTS-STARTPTS[v{i}]")
            filtros.append(f"[{i}:a]aformat=sample_rates=48000:channel_layouts=stereo,"
                           f"atrim=duration={DURACAO},asetpts=PTS-STARTPTS[a{i}]")
            pares += f"[v{i}][a{i}]"
        filtros.append(f"{pares}concat=n={len(videos)}:v=1:a=1[v][a]")
        opcoes = ["-filter_complex", ";".join(filtros), "-map", "[v]", "-map", "[a]",
                  "-c:v", "libx264", "-preset", "veryfast", "-crf", "17", "-pix_fmt",
                  "yuv420p", "-c:a", "aac", "-b:a", "192k"]
    ffmpeg(*entradas, *opcoes, "-map_metadata", "-1", "-map_chapters", "-1",
           "-movflags", "+faststart", destino)


def capa(pauta, videos, pasta, fonte):
    if len(videos) == 1:
        with Image.open(videos[0].with_suffix(".jpg")) as original:
            original.convert("RGB").save(pasta / "capa.jpg", quality=95)
        return
    fundo = "#092c2b"
    amarelo = "#ffcf52"
    img = Image.new("RGB", (1080, 1920), fundo)
    draw = ImageDraw.Draw(img)
    for i, (video, y) in enumerate(zip(videos, [0, 900, 1416])):
        quadro = pasta / "frame.png"
        topo = TOPO.get(pauta["episodios"].split()[i], 600)
        ffmpeg("-ss", "6", "-i", video, "-frames:v", "1", "-vf", f"crop=1080:504:0:{topo}", quadro)
        with Image.open(quadro) as frame:
            img.paste(frame, (0, y))
        quadro.unlink()
        draw.rounded_rectangle((64, y+350, 180, y+437), 18, fill=amarelo)
        draw.text((122, y+392), f"0{i+1}", font=ImageFont.truetype(fonte, 54),
                  anchor="mm", fill=fundo)
    for linha, y, cor in [("ENREDO DE ESQUINA   /   90 S", 580, amarelo),
                          (pauta["linha1"].upper(), 690, "white"),
                          (pauta["linha2"].upper(), 802, amarelo)]:
        tamanho = 38 if y == 580 else 108
        while draw.textlength(linha, font=ImageFont.truetype(fonte, tamanho)) > 940:
            tamanho -= 2
        draw.text((540, y), linha, font=ImageFont.truetype(fonte, tamanho), fill=cor, anchor="mm")
    img.save(pasta / "capa.jpg", quality=95)


def textos(pauta, videos):
    titulo = f"{pauta['linha1']} {pauta['linha2']}"
    pergunta = pauta["pergunta"]
    cenas = "\n".join(f"{i*DURACAO//60:02}:{i*DURACAO%60:02} {v.stem[5:]}"
                      for i, v in enumerate(videos))
    tags = " ".join("#" + SERIES[s].replace(" ", "") for s in SERIES
                    if any(c.startswith(s) for c in pauta["episodios"].split()))
    return f"""# YouTube Shorts

{titulo}

{cenas}

{pergunta}
{tags}

# Instagram Reels

{titulo}

{pergunta}

#EnredoDeEsquina {tags} #Animação

# TikTok

{pergunta} {tags} #Humor
"""


def gerar(pauta, fonte, previa):
    videos = [master(c) for c in pauta["episodios"].split()]
    raiz = ROOT / "saidas" / ("previas" if previa else "kits")
    destino = raiz / pauta["id"]
    if destino.exists():
        raise FileExistsError(f"{destino.relative_to(ROOT)} já existe. Renomeie para preservar.")
    raiz.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=raiz) as tmp:
        pasta = Path(tmp) / "kit"
        pasta.mkdir()
        (pasta / "legendas.srt").write_text(legendas(videos), encoding="utf-8")
        (pasta / "postagens.md").write_text(textos(pauta, videos), encoding="utf-8")
        capa(pauta, videos, pasta, fonte)
        if not previa:
            montar(videos, pasta / "video.mp4")
        pasta.rename(destino)
    print(destino.relative_to(ROOT))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("ids", nargs="*", help="IDs de pautas.csv. Sem IDs, lista as opções.")
    parser.add_argument("--previa", action="store_true", help="Gera tudo menos o MP4.")
    parser.add_argument("--fonte", default="arialbd.ttf", help="Fonte TTF da coletânea")
    args = parser.parse_args()
    dados = pautas()
    if not args.ids:
        for chave, p in dados.items():
            print(f"{chave:12} {p['linha1']} {p['linha2']}")
    for chave in args.ids:
        if chave not in dados:
            parser.error(f"Pauta desconhecida: {chave}")
    for chave in dict.fromkeys(args.ids):
        gerar(dados[chave], args.fonte, args.previa)


if __name__ == "__main__":
    try:
        main()
    except (ValueError, OSError, subprocess.CalledProcessError) as erro:
        raise SystemExit(str(erro)) from erro
