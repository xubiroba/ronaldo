# 03 · A Encomenda do Número 12

Enredo de Esquina · Histórias de Esquina · 30,00 s · 1080 × 1920 · 30 fps

A Rua da Figueira é onde o entregador encontra a casa 12. A encomenda também diz 12, mas o endereço é Rua do Forno. Os três palpites saem em direções distintas. Na despedida, os vizinhos finalmente apontam juntos para a rua lateral, à direita do quadro.

| Tempo | Plano |
|---|---|
| 00,00 | Entregador com a encomenda e os três palpites em segundo plano. |
| 04,93 | A câmera acompanha o entregador pelo passeio de pedra. |
| 07,40 | O vizinho de camisa listrada aponta à direita em diagonal. |
| 09,37 | A vizinha de roxo aponta na direção contrária. |
| 11,43 | O vizinho de mostarda indica o caminho atrás do entregador. |
| 13,63 | A menina chega, olha para o entregador e pede o nome da rua. |
| 16,53 | O rótulo da encomenda mostra Rua do Forno e número 12. |
| 17,80 | A menina estende o braço para a placa. |
| 19,23 | O letreiro da casa confirma o número 12. |
| 20,63 | A placa revela Rua da Figueira. |
| 22,30 | O entregador se despede e os três vizinhos apontam juntos para a lateral. |
| 26,70 | A câmera se aproxima do rosto para “Agora eu tô com medo”. |

O bairro usa a padaria de fachada creme e toldo verde-petróleo, o muro ocre, a calçada de pedra e o banco de madeira do primeiro episódio como base. Os avatares seguem o rig Blocky 3D dos Shorts de Meu Primeiro Trampo. Os cortes secos alternam conjuntos, reações e detalhes. Os braços antecipam as falas, e piscadas e pequenos movimentos de cabeça sustentam as pausas.

## Referência para Bilau

**QUAL É A RUA?** Entregador de frente com a caixa, vizinhos em direções conflitantes e a placa verde-petróleo ao fundo. O PNG deixa a área superior livre para o gancho e aceita montagem tipográfica independente.

## Voz, mixagem e reprodução

O take completo em MP3 foi gerado com `npx @elevenlabs/cli@latest`, voz `brasilero` (`PfNyvxvnv0GkYDDAlabC`), `eleven_v4`, `stability=0.5` e `similarity_boost=0.75`. A primeira chamada entregou somente a primeira linha do texto multilinha. A chamada seguinte enviou o roteiro numa linha e gerou o único take completo. Os dois retornos foram preservados. A montagem adiciona 0,15 s de entrada e 0,80 s na pausa que antecede a última frase, sem alterar a velocidade das palavras. O som usa ar de rua, passos discretos e dois acentos do pacote Blocky 3D. O SRT e as legendas na tela seguem a transcrição local palavra por palavra.

```powershell
npm ci
python transcrever.py 'Locução ElevenLabs.mp3'
python preparar.py
.\node_modules\.bin\remotion.cmd render index.tsx Storyboard quadros --sequence --image-format=jpeg --scale=0.28 --gl=angle --concurrency=1
python verificar.py --board
.\node_modules\.bin\remotion.cmd still index.tsx CapaReferencia 'Referência de capa.png' --gl=angle
.\node_modules\.bin\remotion.cmd render index.tsx Encomenda 'Render Remotion.mp4' --muted --gl=angle --concurrency=1 --timeout=180000 --crf=17 --pixel-format=yuv420p
$ffmpeg = python -c "import imageio_ffmpeg; print(imageio_ffmpeg.get_ffmpeg_exe())"
& $ffmpeg -i 'Render Remotion.mp4' -i 'public/audio/Mix final.wav' -map 0:v:0 -map 1:a:0 -t 30 -c:v copy -c:a aac -b:a 192k -movflags +faststart '../03 - A Encomenda do Número 12.mp4'
python verificar.py
python transcrever.py '../03 - A Encomenda do Número 12.mp4' 'audio/transcricao-mp4.json'
python verificar.py --voice
```

O Python usa NumPy, Pillow, imageio-ffmpeg e faster-whisper. O remux insere a faixa AAC a partir do WAV de 30 s com duração exata do contêiner. A prancha de continuidade tem dois quadros de cada plano extraídos do MP4 final. A verificação de voz compara a transcrição do AAC com a do take original.

