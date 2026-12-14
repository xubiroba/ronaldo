"""Copia a capa para o cofre e cria apenas a ficha do episódio."""
import json
from pathlib import Path
from shutil import copy2

root = Path(__file__).resolve().parent
episode = root.parent
title = 'O Velório do Pão de Queijo'
mp4 = episode / (episode.name + '.mp4')
cover = episode / (episode.name + '.jpg')
vault = Path.home() / 'OneDrive' / 'Documentos' / 'Obsidian Vault' / 'Enredo de Esquina'
checks = json.loads((root / 'Verificação do MP4.json').read_text(encoding='utf-8'))
assert checks['decodificacao_integral'] and checks['quadros'] == 900
assert mp4.is_file() and cover.is_file()

description = 'Eu tinha guardado o último pão de queijo pro meu intervalo. Ele saiu da bandeja antes de mim. Na padaria, caiu no chão, sai da venda.'
hashtags = '#Shorts #PrimeiroEmprego #HumorBrasileiro #VidaNoTrabalho #EnredoDeEsquina'
note = f"""---
titulo_youtube: "{title}"
serie: "Meu Primeiro Trampo"
episodio: 6
producao: "Pronto"
publicacao: "A confirmar"
situacao_youtube: "Pronto para postar"
data_publicacao:
url_youtube:
---

# {title}

[[Enredo de Esquina/Enredo de Esquina|← Voltar ao painel]] · [Abrir MP4 final]({mp4.as_uri()})

## Texto para postar

**Título** — {title}

```text
{description}

{hashtags}
```

## Produção

30,00 s · 1080 × 1920 · 30 fps · 900 quadros decodificados. Voz brasilero do ElevenLabs e legendas sincronizadas.

## Capa do Short

![[Enredo de Esquina/Identidade/Capas dos episódios/{cover.name}|260]]
"""
copy2(cover,vault/'Identidade'/'Capas dos episódios'/cover.name)
card = vault/'Episódios'/f'06 · {title}.md'
card.write_text(note,encoding='utf-8')
status = episode/'STATUS - PRONTO PARA POSTAR.txt'
status.write_text(
    f'{title}\n30,00 s | 1080 × 1920 | 30 fps | 900 quadros decodificados\n'
    f'MP4: {mp4.name}\nCapa: {cover.name}\nPublicação: A confirmar\n\n{description}\n\n{hashtags}\n',
    encoding='utf-8',
)
print(card)

