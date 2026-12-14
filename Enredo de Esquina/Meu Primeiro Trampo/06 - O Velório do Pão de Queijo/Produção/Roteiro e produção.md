# O Velório do Pão de Queijo

| Tempo | Ação |
| --- | --- |
| 0–5 s | Três funcionários olham para o último pão de queijo no chão, vistos de cima. |
| 5–6,5 s | A próxima fornada já está no forno ligado. |
| 6,5–13,9 s | O novato separou o último pro intervalo. Ao alcançar a caneca, esbarra na bandeja. |
| 13,9–18,3 s | A pá recolhe o pão do chão e o descarta na lixeira. |
| 18,3–23,3 s | O novato pede um segundo de silêncio. O forno apita na pausa. |
| 23,3–26,5 s | O chefe abre o forno. “A família chegou.” |
| 26,5–30 s | O novato volta ao mesmo ar solene para escolher outro. |

## Fonte

A produção usa a base Blocky 3D Story Video. O cenário da padaria e os modelos do novato e do chefe vêm de uma cópia das fontes do episódio 05. A cena e a montagem deste episódio ficam em `scene.ts` e `index.tsx`. Os takes originais e seus alinhamentos foram preservados em `audio/`. A CLI ElevenLabs usou a voz brasilero, idioma pt, modelo eleven_v4, estabilidade 0,5 e similaridade 0,75.

`preparar-audio.py` usa os tempos por caractere do ElevenLabs para gerar `timing.json` e `Legendas.srt`. A mix mantém o ruído de sala abaixo da voz e pontua o esbarrão, o impacto, a pá, o descarte, o apito e o forno. O render usa Remotion com concorrência 1. `finalizar.py` anexa a mix, decodifica o vídeo e o áudio, confere 900 quadros e extrai o quadro 0 para compor a capa.

## Reprodução

Com as dependências do projeto instaladas, execute `python preparar-audio.py`, `npm run check`, `npm run final` e `python finalizar.py`. Os scripts Python precisam de NumPy, Pillow e imageio-ffmpeg.



