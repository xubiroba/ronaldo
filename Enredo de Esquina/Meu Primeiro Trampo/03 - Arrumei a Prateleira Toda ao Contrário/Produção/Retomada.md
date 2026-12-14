# Arrumei a Prateleira Toda… ao Contrário

Enredo de Esquina · Meu Primeiro Trampo · 30 s · 1080 × 1920 · 30 fps

## Locução

Use o texto de [Roteiro de locução.txt](Roteiro%20de%20locução.txt) no ElevenLabs em português brasileiro. Envie o WAV ou MP3 da voz isolada, com a fala encerrando entre **28 e 29 segundos**, idealmente em **28,5 s**. Vale uma pausa curta depois de “Vencia quinta” e uma antes da última frase. A fala do chefe cabe na mesma voz do narrador, com uma mudança discreta de intenção. A última frase se refere à segunda foto.

## Planos e sincronização

Os tempos abaixo marcam os quadros de origem da montagem. Use os tempos reais de cada fala para retimar o corte e os efeitos quando a voz chegar.

| Origem | Plano | Ponto de sincronização |
|---|---|---|
| 0,00 s | Chefe encontra o pacote no fundo | Ação abre no primeiro quadro. QUINTA aparece durante o saque. |
| 1,80 s | Fileira alinhada | “eu enchi a prateleira” |
| 3,77 s | Primeira foto, com orgulho | Flash em 4,87 s para “tirei foto”. |
| 5,60 s | Chefe tira o pacote, agora com o novato no fundo | “Meu chefe puxou” |
| 7,93 s | Etiqueta QUINTA | “Vencia quinta.” |
| 9,40 s | Etiqueta SÁBADO na frente | “O da frente vencia sábado.” Segura a leitura enquanto a voz confirma o prazo. |
| 12,27 s | Chefe explica e novato acompanha | “Ele falou”. O letreiro PVPS entra em 13,63 s. |
| 16,90 s | Fileira desmontada da frente para o fundo | “Aí eu tirei tudo”. |
| 20,17 s | Remontagem em ordem inversa | Bota SÁBADO ao fundo e depois QUINTA na frente. |
| 23,47 s | Segunda foto, no mesmo enquadramento | Flash em 24,70 s para “Tirei outra foto.” |
| 25,77 s | Reação final no mesmo plano | Celular baixa e o novato encara a câmera. Segure o último olhar até o quadro 899. |

## Montagem final

1. Preserve a faixa original em uma subpasta `audio`. Rode o alinhador local em pt-BR com o Python do estúdio. Ele recebe, nessa ordem, a faixa, o TXT do roteiro, a saída JSON e `pt`. Revise no áudio os limites das palavras e qualquer trecho interpolado ou reconhecido com grafia diferente.
2. Em `final.json`, use `anchors` com pares de quadros [saída, origem], incluindo [0,0] e [900,900]. Faça os eventos do quadro de origem chegarem junto da fala que os motiva. Use `pages` com grupos de até quatro palavras e campos `text`, `startMs`, `endMs` no relógio da voz. Use `bossSpeech` com os pares de quadros [início, fim exclusivo] das palavras da fala citada. Exporte SRT com os mesmos tempos.
3. Monte o mix WAV com a voz à frente e um ambiente discreto de padaria. Aplique ruídos de embalagem no saque e na montagem. Use `camera_shutter.wav` do estúdio nos dois flashes, depois de mapear os quadros 146 e 741 para a saída. Aponte `audio` para o nome do mix em `public`. Alvos de conferência de aproximadamente −16 LUFS-I e teto de −1 dBTP.
4. Renderize para um nome exclusivo nesta pasta. Confira início, as duas datas, a ordem das fileiras, as duas fotos e o olhar final com o áudio real. Verifique 900 quadros decodificados, duração de 30 s, 1080 × 1920, 30 fps e áudio AAC.

```powershell
.\node_modules\.bin\remotion.cmd render index.tsx Prateleira 'Arrumei a Prateleira Toda ao Contrario - Final.mp4' --props=final.json --gl=angle --concurrency=1 --timeout=180000 --crf=17 --pixel-format=yuv420p
```

Para reproduzir a prancha visual, rode `npm run board` e `python storyboard.py`. A composição de storyboard amostra 24 quadros, incluindo o quadro inicial e o quadro 899. A CLI do estúdio avisa sobre a versão do Zod. O storyboard e a checagem TypeScript usam essa instalação do estúdio.

## Corte entregue

A faixa isolada recebida do dono está preservada em `audio/ElevenLabs original.mp3`, com SHA-256 idêntico ao do arquivo em Downloads. O original tem 25,08 s. O ajuste com `atempo=0.875` preserva a altura da voz e leva o fim da fala a 28,38 s. Sobram 1,62 s para a reação.

A transcrição livre e o alinhamento em português foram feitos localmente. O alinhador interpolou as duas ocorrências de “vencia”. Uma nova transcrição em janela curta, com contexto de validade, reconheceu “vencia quinta, o da frente vencia sábado, os dois ainda estavam no prazo”. Os tempos foram conferidos nessas janelas e a legenda usa “estavam” conforme a gravação. As anotações de transcrição ficam em `audio`. O texto original continua disponível para locução.

O render final usa `final.json`, com os movimentos e flashes retimados pela locução. A trilha combina ambiente baixo de padaria, ruído de embalagem e dois disparos de câmera nos quadros 135 e 700. A faixa WAV mede −16,0 LUFS-I e −2,2 dBTP. As legendas embutidas têm destaque por palavra e o arquivo `Legendas.srt` registra os mesmos grupos e tempos.

O MP4 é montado com a saída de vídeo do Remotion e o WAV de 30 s, para evitar 16 ms extras do mux padrão:

```powershell
.\node_modules\.bin\remotion.cmd render index.tsx Prateleira 'Render Remotion.mp4' --props=final.json --gl=angle --concurrency=1 --timeout=180000 --crf=17 --pixel-format=yuv420p --muted
$ffmpeg = python -c "import imageio_ffmpeg; print(imageio_ffmpeg.get_ffmpeg_exe())"
& $ffmpeg -v error -n -i 'Render Remotion.mp4' -i 'public/Mix final.wav' -map 0:v:0 -map 1:a:0 -t 30 -c:v copy -c:a aac -b:a 192k -movflags +faststart '..\03 - Arrumei a Prateleira Toda ao Contrário.mp4'
```

O [MP4 final](<../03 - Arrumei a Prateleira Toda ao Contrário.mp4>) fica na pasta do episódio. A prancha `Conferência do MP4.jpg` documenta os quadros conferidos no arquivo codificado.
