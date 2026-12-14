# Episódio 05

O MP4 final fica na pasta do episódio. O projeto contém 900 quadros em 1080 × 1920 a 30 fps. A referência frontal em PNG é uma variação do quadro 71 com espaço para o título.

## Edição da locução

O MP3 do ElevenLabs foi preservado. Duração original de 23,52 s. A cópia `audio/Locução no tempo.wav` usa atempo 0,84, com 133 ms de margem inicial e duração de 28,13 s. `Palavras.json` foi transcrito localmente dessa cópia. Em caso de ajuste de gravação, use o Python do ambiente de produção em `.venv/Scripts/python.exe` na raiz.

`montar-final.py` usa a transcrição para gerar os cortes, a boca nas palavras da imitação, as páginas de legenda e a mixagem. O áudio original e a segunda transcrição deram leituras diferentes para “olha” no áudio do chefe. A edição usa “olha”, que consta no roteiro e apareceu na transcrição da cópia desacelerada. A resposta foi filtrada como reprodução de celular no intervalo de 19,090 a 23,915 s. A faixa final termina em 30 s. Os efeitos pontuam o envio, o flashback, a tentativa de apagar, a resposta, o forno e o clique final.

## Render e conferência

Rode `npm run check`, `npm run final` e `python conferir-final.py` em Produção. O comando de render usa concorrência 1. O passo final remonta o áudio AAC a partir da mixagem de 30 s e copia o H.264 sem recodificar. A conferência compara as durações exatas do contêiner e de cada faixa. A folha `Conferência do MP4.jpg` usa quadros do arquivo codificado, incluindo o primeiro e o último.

