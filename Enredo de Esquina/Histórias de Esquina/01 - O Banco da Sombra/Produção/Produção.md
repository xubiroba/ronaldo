# O Banco da Sombra

Histórias de Esquina · Enredo de Esquina · Episódio 01

## Fonte e reprodução

O cenário é autoral e usa o rig Blocky 3D e a estrutura Three.js + Remotion da produção de Meu Primeiro Trampo. A iluminação da marquise fica fixa. O recorte móvel usa uma coordenada do mundo compartilhada pela calçada, pelo banco e pelo elenco. Os dois vizinhos têm figurinos distintos, e a cadeira ocre permanece ao sol enquanto a verde é arrastada.

Execute os comandos nesta pasta.

```powershell
npm ci
npx tsc --noEmit
npx remotion render index.tsx Banco 'Render Remotion.mp4' --gl=angle --concurrency=1 --timeout=180000 --crf=17 --audio-bitrate=192k --image-format=jpeg --jpeg-quality=91
./finalizar.ps1
npx remotion still index.tsx CapaReferencia 'Referência de capa.png' --gl=angle --timeout=180000
npx remotion render index.tsx Storyboard quadros --sequence --image-format=png --scale=.35 --gl=angle --concurrency=1 --timeout=180000
python verificar.py
```

O arquivo intermediário do Remotion teve 16 ms de preenchimento AAC. O script de montagem reaplica o WAV de 30,000 s e copia o vídeo H.264 sem recodificar a imagem.

## Locução e som

- Voz exata `brasilero` (`PfNyvxvnv0GkYDDAlabC`), consultada com `voices search` e gravada em um único take com a CLI oficial local da ElevenLabs.
- Modelo `eleven_v4`, estabilidade `0.5`, similaridade `0.75`, idioma `pt`.
- O MP3 original tem 23,36 s. A montagem usa `atempo=0.83`, sem alteração de altura, e 130 ms de entrada. A última palavra termina em 27,82 s na transcrição ajustada.
- As legendas coloridas e o SRT vêm da mesma transcrição por palavra. O roteiro prevalece na grafia das contrações.
- A mixagem combina ambiência sintética de rua, passos, atrito das cadeiras e três efeitos do pacote Blocky 3D (`clock_tick`, `pop_soft` e `click`). O nível RMS da voz fica 24,53 dB acima dos efeitos no programa completo.

Para reconstruir o som a partir do MP3 e da transcrição preservados, execute `python preparar-audio.py`. A verificação usa Python com NumPy, Pillow e imageio-ffmpeg e o ffprobe distribuído no compositor Remotion.



## Conferência

A verificação decodificou o MP4 inteiro e encontrou 900 quadros diferentes em sequência e 1.440.000 amostras por canal. O AAC preserva o alinhamento com o WAV com correlação de 0,99973 e pico de −2,71 dBFS. A prancha de continuidade cobre 33 quadros, incluindo os dois lados dos cortes, as mudanças da sombra, o deslocamento da cadeira e a revelação final.

A segunda transcrição automática recuperou as falas até “sol”. No MP4, o reconhecedor juntou os sons de “Dona Cida” e escreveu “Do Nascida”. No take original reconheceu “Dona Cida”, que foi mantido nas legendas. A revisão sonora foi feita por análise do sinal e transcrição, com escuta humana ainda pendente.
