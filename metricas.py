"""Planilha privada de acompanhamento por plataforma e duração."""
import csv
import math

from publicar import ROOT, DURACAO, pautas

ARQUIVO = ROOT / "privado" / "metricas.csv"
REDES = ("Shorts", "Reels", "TikTok")
CAMPOS = ("plataforma", "id", "horas", "views", "media_segundos", "compartilhamentos")


def iniciar(dados):
    ARQUIVO.parent.mkdir(exist_ok=True)
    with ARQUIVO.open("x", encoding="utf-8-sig", newline="") as f:
        tabela = csv.writer(f, delimiter=";")
        tabela.writerow(CAMPOS)
        for chave in dados:
            for rede in REDES:
                tabela.writerow([rede, chave, 48, "", "", ""])
    print("Preencha privado/metricas.csv e rode novamente.")


def calcular(row, dados):
    rede, chave = row["plataforma"], row["id"]
    if rede not in REDES or chave not in dados:
        raise ValueError("Confira plataforma e id")
    horas = int(row["horas"])
    views = int(row["views"])
    media = float(row["media_segundos"].replace(",", "."))
    envios = int(row["compartilhamentos"])
    if min(horas, views) <= 0 or not math.isfinite(media) or min(media, envios) < 0:
        raise ValueError("Confira horas, views, média e compartilhamentos")
    duracao = DURACAO * len(dados[chave]["episodios"].split())
    return rede, horas, duracao, media / duracao, chave, views, envios * 1000 / views


def main():
    dados = pautas()
    if not ARQUIVO.exists():
        iniciar(dados)
        return
    resultados = []
    with ARQUIVO.open(encoding="utf-8-sig", newline="") as f:
        leitor = csv.DictReader(f, delimiter=";")
        if leitor.fieldnames != list(CAMPOS):
            raise SystemExit("Confira o cabeçalho e o separador de privado/metricas.csv")
        for n, row in enumerate(leitor, 2):
            if not any(row[c] for c in CAMPOS[3:]):
                continue
            try:
                resultados.append(calcular(row, dados))
            except (ValueError, TypeError, AttributeError):
                print(f"Linha {n} ignorada. Confira os dados e use views acima de zero.")
    print("Rede     Janela  Vídeo  Média vista  Pauta           Views   Compart./mil")
    for rede, h, d, taxa, chave, views, envios in sorted(
            resultados, key=lambda r: (*r[:3], -r[3])):
        print(f"{rede:7} {h:5} h {d:5} s {taxa:10.1%}   {chave:12} {views:8} {envios:12.1f}")


if __name__ == "__main__":
    main()
