# O Guarda-Chuva do Vizinho

Episódio 02 de Histórias de Esquina. Gancho para a thumbnail de Bilau **PEGUEI O ERRADO!**. A referência limpa mostra a surpresa do rapaz e o avesso estampado, em 1080 × 1920.

## Direção

O exterior preto disfarça a troca. A câmera desce na esquina para revelar o forro amarelo em terceira pessoa, com o rosto do rapaz abaixo dos dinossauros. O menino espera sob o toldo com o guarda-chuva menor. A troca acontece em plano a dois e a vantagem de tamanho vira a piada. Os dois voltam a caminhar para a rua após a resposta.

Cortes secos, aproximações curtas, antecipação na abertura e pausas na reação. O cenário adapta a esquina do episódio 01. Os avatares e a composição reutilizam a base dos Shorts de Meu Primeiro Trampo. A malha animada dos guarda-chuvas, a estampa e a chuva em cena foram feitas no Three.js. As falas e os movimentos avançam por quadro no Remotion.

## Voz e efeitos

Take único via CLI oficial ElevenLabs, voz brasilero, modelo eleven_v4, estabilidade 0,5 e similaridade 0,75. O MP3 original está preservado. A edição redistribui pausas entre frases, preservando a velocidade da fala. As legendas partem da transcrição com tempos de palavra, revisada contra o roteiro. A síntese de passos e cliques pontua a corrida e a abertura.

No mix PCM antes da codificação, voz a −19,0 dBFS RMS nos pontos ativos, chuva a −36,9 dBFS RMS, passos e cliques a −50,7 dBFS RMS no programa completo. Pico de −2,4 dBFS. O som de chuva foi extraído do pacote Blocky 3D fornecido. Fonte e atribuição [Light rain falling at night in Hawaii, Sassaby, CC0](https://freesound.org/people/Sassaby/sounds/400178).

## Fonte e conferência

- A composição **GuardaChuva** entrega o vídeo com legendas e faixa de áudio. **CapaReferencia** exporta o quadro 246 limpo. **Storyboard** e **Continuidade** registram os pontos de inspeção da cena.
- **Storyboard.jpg** mostra os 11 planos do MP4. **Continuidade do MP4.jpg** mostra a entrada e a saída de cada plano.
- **Verificação do MP4.json** registra o teste de decodificação e a transcrição da faixa entregue. A avaliação de áudio foi feita por decodificação, medição e transcrição local.
- Para reconstruir o mix e as legendas com os arquivos incluídos, execute `python preparar-audio.py`. Para verificar o MP4, execute `python verificar.py`.
As dependências são instaladas com npm ci na pasta de Produção. A fonte studio-src está incluída no episódio. Nesta instalação o Remotion sinaliza a versão do Zod. A composição e a checagem TypeScript executam no ambiente atual.

O AAC do render intermediário acrescentou 16 ms ao contêiner. A faixa PCM de 30,000 s foi codificada separadamente e multiplexada com cópia do H.264. O FFprobe confirma 30,000 s nas duas faixas e no contêiner. O pico da saída decodificada é −2,5 dBFS na medição mono a 16 kHz. A transcrição automática apresentou variações em ‘toldo’ e ‘O de dinossauro’, com legendas revisadas pelo roteiro. A verificação sonora foi instrumental, sem escuta humana.
