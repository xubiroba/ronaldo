# 07 · A Fila do Ventilador

Histórias de Esquina · Enredo de Esquina

| Quadro | Ação |
| --- | --- |
| 0 | Três fregueses já estão de lado, cada um com seu saco de pão. Todos olham para o ventilador. |
| 146 | Corte para o balcão. O padeiro se inclina e aciona o botão no quadro 190. |
| 233 | Primeiro giro e passo lateral a partir do quadro 294, à altura dos fregueses. |
| 405 | Segundo giro e passo lateral a partir do quadro 488, em ângulo alto. |
| 558 | Um cliente chega pela direita e pergunta “Essa fila anda?” |
| 721 | O último da fila vira a cabeça e responde “Pra frente, ainda não.” |
| 854 | O conjunto volta ao quadro. O terceiro passo começa no quadro 877. Corte seco após o quadro 899. |

O ventilador, o caixa e a faixa de referência no piso pertencem ao mesmo cenário Three.js em todos os planos. O ventilador está preso ao balcão e a oscilação parte do eixo acima da base. O deslocamento dos fregueses ocorre no eixo lateral, com a distância até o caixa constante. Os avatares, o toldo, os materiais e as cores seguem a padaria da série.

A locução e as duas falas usam a voz **brasilero** do ElevenLabs, com o login da CLI no Windows, `eleven_v4`, idioma `pt`, estabilidade `0.5` e similaridade `0.75`. Os quatro MP3 originais e seus alinhamentos ficam em `audio/`. As legendas usam o alinhamento por caractere para revelar as palavras no tempo de cada fala. A mix em WAV estéreo inclui o clique do ventilador, o motor em oscilação, os passos e o farfalhar das sacolas.

## Reprodução

Na pasta `Produção`, com Node, Python, numpy, Pillow e imageio-ffmpeg:

```powershell
npm.cmd ci
python preparar-audio.py
npm.cmd run typecheck
npm.cmd run render -- "Render Remotion.mp4"
python finalizar.py
python verificar.py
```

`verificar.py` decodifica as duas faixas por completo, salva uma prancha com amostras do MP4 e gera o JPG usando o primeiro quadro decodificado como entrada do FFmpeg. A tipografia da capa vem do Poppins Bold empacotado com o projeto. O MP4 é renderizado com um processo de renderização de quadros por vez.

## Verificação da entrega

O FFmpeg decodificou vídeo e áudio integralmente. O MP4 tem 900 quadros, 30 fps, 1080 × 1920 e 30,00 s nas duas faixas. A mix AAC estéreo a 48 kHz mediu −17,4 LUFS-I e −2,7 dBFS de pico verdadeiro. A prancha reúne 27 amostras do MP4, inclusive os passos e o último quadro. O reconhecimento automático confirmou o diálogo e transcreveu “tava” como “estava” na locução inicial.
