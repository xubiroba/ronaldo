# Fechei a Padaria

Piloto de Meu Primeiro Trampo em português brasileiro. O corte tem 900 quadros a 30 fps. A composição final tem 1080 × 1920 e a prévia visual tem 540 × 960. O storyboard traz dez planos. A prancha de continuidade amostra também a saída em movimento, a volta e o último quadro.

A fachada usa a mesma geometria em todos os planos. A porta abre para dentro com a dobradiça à esquerda de quem olha da rua e a fechadura à direita. A chave de latão com etiqueta vermelha passa para o novato e reaparece na fechadura e no retorno. O chefe permanece do lado interno do vidro nos planos do gancho e do desfecho. O plano final segura o olhar antes da oferta e deixa espaço para a resposta do novato.

## Locução e montagem

A faixa isolada do ElevenLabs está preservada em audio/ElevenLabs original.mp3. O texto aprovado está em [Roteiro de locução.txt](Roteiro%20de%20locução.txt). O filme inteiro tem 30 s, com a última fala idealmente encerrando perto de 29,7 s. A interpretação é coloquial, com uma pausa curta antes de “Quer um?” e outra antes de “Então abre.” A prévia usa cartelas de ensaio provisórias. O arquivo public/Efeitos.wav é um stem de 30 s de ambiência, passos, chave, interruptor, fecho e vibração do telefone.

## Como reproduzir a montagem

1. Guarde a faixa isolada, confira o texto e alinhe em pt-BR com o ambiente Python do estúdio. O script do estúdio recebe, nessa ordem, faixa, roteiro, saída JSON e idioma pt. Revise os inícios e fins de palavra no áudio, em especial as palavras que o alinhador marcar como interpoladas ou reconhecer com outra grafia. Distribua os grupos de até quatro palavras por pausa e exporte também um SRT a partir dos tempos conferidos.
2. Gere final.json com as propriedades de index.tsx. audio é o caminho relativo à pasta public do mix. pages é uma lista de grupos de objetos com text, startMs e endMs. dialogue.boss e dialogue.worker contêm intervalos em quadros do filme, com o fim exclusivo. Preencha os intervalos a partir das falas conferidas para animar as bocas. Se necessário, anchors mapeia pares de quadro final e quadro de origem, em ordem crescente, incluindo [0,0] e [900,900]. Ajuste efeitos nos mesmos pontos se mexer no ritmo do filme.
3. Misture a voz com o stem. Deixe a voz limpa e na frente, preserve as pausas, sem música. Confira a fala de ponta a ponta, mida LUFS e true peak, use cerca de −16 LUFS integrados e teto de −1 dBTP como alvos de trabalho.
4. Instale as dependências com `npm ci` em Produção. Os avatares vêm da cópia local em `studio-src`.

```powershell
.\node_modules\.bin\remotion.cmd render index.tsx Padaria '..\01 - Fechei a Padaria.mp4' --props=final.json --gl=angle --concurrency=2 --timeout=180000 --crf=17 --pixel-format=yuv420p
```

5. Confira 1080 × 1920, 30 fps, 900 quadros decodificados sem erro e áudio até o fim. Reveja abertura, ligação, “Quer um?” e o último quadro com o áudio real. Confira o texto das legendas, a altura dentro da área segura e a sincronização. O FFmpeg do estúdio pode ser localizado com imageio_ffmpeg.get_ffmpeg_exe() no Python da venv da raiz.

## Entrega final

O [MP4 final](<../01 - Fechei a Padaria.mp4>) fica na pasta do episódio. A locução original de 24,69 s foi desacelerada com atempo=0.85 e recebeu uma pausa de 0,32 s antes de “Quer um?”. A remontagem visual usa as âncoras de final.json para gestos e cortes. Legendas.srt contém os mesmos tempos usados nas legendas embutidas. A faixa original e a prévia visual foram preservadas.

O alinhador encontrou 67 palavras sem interpolação. A transcrição livre reconheceu “falta eu” no verso que o roteiro escreve “Falto eu”. Três janelas de transcrição centradas na fala, incluindo o trecho isolado, reconheceram “Falto eu”, como no roteiro. A locução e a legenda usam a fala aprovada.

A conferência completa do MP4 decodificou 900 quadros em 30,00 s, a 30 fps e 1080 × 1920. O áudio AAC estéreo mede −16,6 LUFS integrados e −1,8 dBTP. A prancha Conferência do MP4.jpg amostra abertura, troca da chave, saída, ligação, oferta, resposta e último quadro.

## Prévia e storyboard

```powershell
npm run preview
npm run board
python storyboard.py
```

A CLI herdada emite um aviso de versão do Zod durante a renderização. A checagem TypeScript e a renderização da prévia foram concluídas com essa instalação.


