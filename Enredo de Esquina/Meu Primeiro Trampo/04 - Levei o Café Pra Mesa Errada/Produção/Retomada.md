# 04 · Levei o Café Pra Mesa Errada

Enredo de Esquina · Meu Primeiro Trampo · 30 s · 1080 × 1920 · 30 fps · 900 quadros

## Locução

O texto de gravação está em [Roteiro de locução.txt](Roteiro%20de%20locução.txt). Grave em português brasileiro no ElevenLabs e exporte a voz isolada em WAV ou MP3, com o fim da fala entre 28 e 29 s. Use a mesma voz nas falas do cliente, mudando ligeiramente a intenção. Deixe uma pausa curta antes de “Era um nove” e segure o suspense de “bem devagar”. O último segundo é reservado à placa e ao olhar do cliente.

## Montagem

Cortes secos, luz quente e planos no eixo da padaria. O gancho antecipa a bandeja suspensa e a reação do cliente. A aproximação retoma a ação alguns instantes antes. A placa tem uma única face impressa. O gerente gira essa placa 180° no plano da mesa. A piada repete o objeto erguido na vertical.

| Quadro | Plano | Âncora da voz |
|---:|---|---|
| 0 | Duas xícaras e a reação do cliente | A mesa seis pediu dois cafés |
| 89 | Aproximação confiante | Lá fui eu |
| 153 | Placa caída vista como 6 | Vi um seis |
| 225 | Cliente interrompe | Eu nem pedi café |
| 324 | Mão do gerente e começo do giro | Meu chefe girou |
| 391 | O 9 para de girar | Era um nove |
| 416 | O gerente indica a outra mesa | Transição para a correção |
| 488 | Travessia com a bandeja | Levei os dois |
| 579 | As xícaras chegam à mesa seis | Pra mesa certa |
| 649 | O cliente da nove chama de novo | Aí o moço da nove |
| 758 | O novato pergunta | Perguntei o número |
| 803 | A placa sobe devagar | Ele levantou a placa |
| 899 | Pausa com o 9 diante do rosto | Reação final |

## Reprodução

`npm install`, `npm run typecheck`, `npm run board`, `python storyboard.py` (Pillow), `npm run preview`. O storyboard e a prévia usam a composição sem sobreposição. `gancho.json` ativa o título para verificar o quadro inicial. A composição `CapaReferencia` tem uma pose separada da montagem, com espaço para o título da capa.

## Retomada após o WAV ou MP3

1. Guarde o arquivo original em `audio`. Use o alinhador local `../../../../blocky-studio/scripts/align.py` com o Python do estúdio e os argumentos áudio, roteiro, saída JSON, `pt`. Confira o texto reconhecido e as palavras interpoladas nas janelas da voz.
2. Grave `final.json` com `lowTitles: true`, `audio` apontando para o mix em `public`, `pages` de até quatro palavras com `text`, `startMs`, `endMs`, e `anchors` de pares [quadro de saída, quadro de origem], crescentes e com [0,0] e [900,900]. `dialogue` recebe trios [início, fim exclusivo, personagem], em quadros de saída. Use personagem 0 nas duas falas do cliente da nove e 1 na pergunta falada pelo novato se a tomada trouxer essa fala diretamente. Exporte SRT com os mesmos grupos e tempos.
3. Misture a voz à frente, com ambiente discreto, contato da plaquinha com a mesa e louça na entrega. Confira a virada, a entrega e a piada no áudio real. Mantenha o WAV do mix em 30 s para o mux. Renderize o vídeo no Remotion e faça o mux, verificando 900 quadros efetivamente decodificados, 30 s, 1080 × 1920, 30 fps, AAC e legibilidade da legenda no MP4.
4. Coloque o MP4 e a capa aprovada na raiz do episódio, ambos com prefixo 04. A referência PNG fica em Produção.

```powershell
.\node_modules\.bin\remotion.cmd render index.tsx Cafe 'Render Remotion.mp4' --props=final.json --muted --gl=angle --concurrency=2 --timeout=180000 --crf=17 --pixel-format=yuv420p
$ffmpeg = python -c "import imageio_ffmpeg; print(imageio_ffmpeg.get_ffmpeg_exe())"
& $ffmpeg -v error -n -i 'Render Remotion.mp4' -i 'public/Mix final.wav' -map 0:v:0 -map 1:a:0 -t 30 -c:v copy -c:a aac -b:a 192k -movflags +faststart '..\04 - Levei o Café Pra Mesa Errada.mp4'
```

## Corte final

O original do ElevenLabs foi preservado em `Locução ElevenLabs.mp3`. O arquivo tem 22,80 s. A cópia de trabalho recebeu `atempo=0.79` sem alteração de tom, com a última palavra terminando em 28,32 s. O reconhecimento local conferiu as palavras com o roteiro. O original reconheceu “pra”, e a passagem desacelerada separou o mesmo trecho em “para a”. A legenda preserva “pra” com os limites detectados para o trecho completo.

A montagem segue as âncoras de `final.json`. A animação da boca do cliente acompanha as duas falas diretas. O giro, o pouso das duas xícaras e a apresentação do nove têm efeitos no quadro correspondente. O mix mede −16,0 LUFS-I e −2,0 dBTP antes da codificação AAC. Depois da última frase o cliente termina de erguer a placa e muda o olhar sem baixar o nove.

Para refazer o preparo, execute `transcrever.py` com a cópia de trabalho e rode `finalizar.py` com o Python do estúdio. O render final desta entrega usou `--concurrency=1`. A prancha `Conferência do MP4.jpg` e o relatório `Verificação do MP4.json` vêm do arquivo final decodificado por `conferir-final.py`.
