# 04 - Tá Ocupado

Histórias de Esquina · Enredo de Esquina

O teste usa o cenário, o banco e os rigs de Nando e Beto de *O Banco da Sombra*. O insert inicial mostra o chinelo tomando a ponta do banco. A sequência volta aos dois vizinhos e acompanha o recuo da sombra e o aperto até a colocação do chinelo. Após as três réplicas, o corte em 25,57 s deixa o chinelo sozinho no assento. A pergunta final entra em 28,91 s.

## Fonte e reprodução

No Windows, execute nesta pasta. Os scripts Python do episódio usam NumPy e imageio-ffmpeg. A verificação visual também usa Pillow.

```powershell
npm ci
python preparar-audio.py
npm run typecheck
npm run render -- "Render Remotion.mp4"
./finalizar.ps1
npm run cover -- "Referência de capa.png"
python verificar.py
```

As quatro respostas da CLI oficial ElevenLabs estão em `audio/fala-*.json`, com o áudio e os tempos por caractere. A chamada usada foi `text-to-speech convert_with_timestamps`, com a voz `brasilero` (`PfNyvxvnv0GkYDDAlabC`), modelo `eleven_v4`, idioma `pt`, estabilidade 0,58 e similaridade 0,75. O SRT e as legendas embutidas saem do mesmo alinhamento. A mixagem tem ambiência baixa, dois toques de contato e atrito curto nos deslocamentos.

## Conferência

O MP4 foi decodificado de ponta a ponta. A verificação contou 900 quadros distintos e 1.440.000 amostras por canal, com pico de −2,38 dBFS. A prancha de conferência reúne 55 quadros, incluindo os dois lados dos cortes, os pontos de contato, as quatro legendas e o último quadro.

O reconhecimento automático dos takes isolados recuperou três falas literalmente e normalizou “Tá” para “Está”. A gravação foi solicitada com o texto exato. A escuta humana ainda está pendente.

A imagem `Referência de capa.png` é um quadro vertical de 1080 × 1920 sem legendas, preparado para o Bilau.
