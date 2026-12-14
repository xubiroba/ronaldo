# Quase Preparei 50 Pães por Engano

Enredo de Esquina · Meu Primeiro Trampo · Episódio 02  
Remotion `CinquentaPaes` · 1080 × 1920 · 30 fps · 900 quadros

## Locução

Copie o conteúdo de [Roteiro de locução.txt](Roteiro%20de%20locução.txt) para o ElevenLabs. O texto tem 62 palavras e a meta é uma faixa isolada de 28–29 s em WAV ou MP3. Diga “um cinco” como dois dígitos separados. Faça uma pausa curta antes de “Isso”, outra depois de “mais dois?” e deixe o sorriso concluir a cena depois de “preparado”. A leitura pode ser toda feita pela voz do narrador, com inflexão leve na pergunta da cliente.

## Encenação

O corte abre nos sacos e volta para a chegada do áudio. Os gráficos mostram primeiro o 50 entendido pelo novato e depois o contraste no replay. Ele escreve “Quinze, 1–5?” e recebe a resposta antes da retirada. Os pães extras vão para uma bandeja no balcão e reaparecem no pedido de mais dois. A decisão de confirmar a quantidade e os dígitos aparece na conversa.

A geometria da padaria, os materiais, a iluminação, os avatares e a tipografia derivam do piloto. O balcão e os adereços de encomenda são próprios deste episódio. Os cortes são secos, com aproximações suaves e antecipações curtas. O plano final segura o olhar e o sorriso.

## Montagem com a faixa aprovada

1. Preserve a faixa enviada nesta pasta em `audio/`. Alinhe em pt-BR com `../../../../blocky-studio/scripts/align.py`, executado pelo Python da venv do estúdio. Confira os tempos de fala e mantenha uma janela de reação após a última palavra.
2. Gere `final.json` com os campos da composição em `index.tsx`. Preencha `pages` com grupos de até quatro palavras nos tempos conferidos em ms e derive o SRT dos mesmos tempos. Preencha `dialogue.worker` e `dialogue.customer` com intervalos de fala em quadros para as bocas na confirmação e na retirada. As cartelas de ensaio dão lugar às legendas sincronizadas. Em `anchors`, use pares crescentes de quadros [montagem, encenação], incluindo [0,0] e [900,900], para casar os cortes e gestos com a voz.
3. Monte um stem exclusivo de efeitos e ambiência de padaria neste diretório. Use papel, telefone, bandeja e campainha onde houver ação correspondente. Mantenha a voz à frente, com alvo de −16 LUFS integrados e teto de −1 dBTP. Salve o mix de 30 s em `public/` e aponte `audio` para ele.
4. Execute o render abaixo neste diretório. Confira abertura, troca 50/15, resposta no telefone, continuidade dos sacos e pães, último quadro e 900 quadros decodificados em 30,00 s. Revise todas as legendas e meça o áudio no MP4.

```powershell
.\node_modules\.bin\remotion.cmd render index.tsx CinquentaPaes 'Quase Preparei 50 Pães por Engano.mp4' --props=final.json --gl=angle --concurrency=1 --timeout=180000 --crf=17 --pixel-format=yuv420p
```

A composição visual abre com `npm run studio`. As dependências são instaladas com npm ci na pasta de Produção. A fonte studio-src está incluída no episódio. O storyboard sai de `npm run board` e `python storyboard.py quadros Storyboard.jpg`.

## Montagem final

A cópia `audio/ElevenLabs original.mp3` tem o mesmo SHA-256 do envio. A faixa de 24,53 s foi editada com `atempo=0.88` e ganhou 450 ms após o replay e 370 ms depois do pedido de mais dois. A última palavra termina em torno de 28,38 s. A transcrição local foi refeita sobre a cópia editada e forneceu os tempos das legendas e das falas em cena. A legenda incorpora “um áudio”, que entrou na gravação. A leitura automática de “queria parecer rápido” saiu como “queria aparecer rápido”, inclusive em trechos isolados. A legenda segue a grafia do roteiro nesse ponto.

`finalizar.py` produz as propriedades da composição, o SRT e o stem. O mix combina a faixa editada com ambiência de padaria, papel, toques do telefone, bandeja e campainha, sem música. `conferir.py` decodifica os streams e gera a amostra visual do MP4. `conferir-tempos.py` verifica as durações e os tempos de apresentação pelo contêiner.

O Remotion acrescentou 16 ms ao stream AAC do primeiro export. O MP4 entregue foi remultiplexado com o WAV de 30 s, copiando o H.264 já renderizado. O contêiner final tem 30 s exatos em ambos os streams e 900 quadros com apresentações a cada 1/30 s. A decodificação integral passou com áudio final de −16,8 LUFS integrados e −2,5 dBTP. A comparação do áudio AAC com o WAV encontrou deslocamento zero em três janelas, no início, no meio e no fim. A amostra de 14 quadros do arquivo final está em `Conferência do MP4.jpg`.

```powershell
$ff = python -c "import imageio_ffmpeg; print(imageio_ffmpeg.get_ffmpeg_exe())"
& $ff -n -i 'Quase Preparei 50 Pães por Engano.mp4' -i 'public/Mix final.wav' -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -t 30 -movflags +faststart '..\02 - Quase Preparei 50 Pães por Engano.mp4'
```

O [MP4 final](<../02 - Quase Preparei 50 Pães por Engano.mp4>) fica na pasta do episódio.

