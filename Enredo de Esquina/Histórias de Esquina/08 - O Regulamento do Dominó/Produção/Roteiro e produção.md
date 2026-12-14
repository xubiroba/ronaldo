# 08 · O Regulamento do Dominó

Histórias de Esquina · Enredo de Esquina

| Tempo | Ação |
| --- | --- |
| 00,00 | A mesa, as pedras e o livro REGRAS sob a perna dianteira entram juntos no quadro. |
| 01,04 | A batida de uma pedra faz o tampo oscilar. |
| 02,21–10,70 | O jogador de ocre contesta a jogada. O jogador de verde aponta que o regulamento está na mesa. |
| 11,83–14,48 | O plano baixo acompanha a mão e mostra o livro saindo do pé curto. A mesa gira sobre o eixo dos dois pés traseiros. |
| 14,48–18,75 | As peças deslizam para a borda mais baixa. Duas caem, e as mãos alcançam as demais. |
| 18,75–23,10 | O jogador de verde traz o calço de volta com o sapato e puxa as peças da borda ao nivelar o tampo. |
| 25,32 | “A mesa indeferiu.” |
| 27,90 | Depois da pausa, o adversário abaixa os olhos para o pé apoiado no regulamento. |

A esquina, a fachada, o toldo e o banco vêm da geometria do episódio 06. Os avatares usam o sistema de rostos do Blocky Studio. A direção conserva o jogador de ocre à esquerda e o de verde à direita.

Os cinco MP3 em `audio` vieram da CLI ElevenLabs, com login ativo no Windows Credential Manager. Voz `brasilero`, modelo `eleven_v4`, idioma `pt`, estabilidade 0,5 e similaridade 0,75. Os JSON preservam o alinhamento da CLI. A partir desses tempos, `preparar-audio.py` monta a voz, a ambiência e os efeitos e gera as legendas abertas e o SRT. A checagem automática reconheceu as cinco falas, com variações de grafia em “Pera” e “indeferiu” e inícios imprecisos após algumas pausas. A montagem usa os tempos dos takes da ElevenLabs.

## Reprodução no Windows

Em Produção, com as dependências locais instaladas, execute:

```powershell
python preparar-audio.py
npm run typecheck
npm run render -- "Render Remotion.mp4"
./finalizar.ps1
```

A finalização multiplexa a mix estéreo, extrai o quadro 0 do MP4 para PNG e aplica apenas o título da capa em Poppins Bold via Remotion. O script de verificação depende de Pillow, NumPy e imageio-ffmpeg no Python do sistema.

## Conferência

Decodificação completa, com 900 quadros distintos em 1080 × 1920 a 30 fps e 30,00 s de vídeo e áudio. Mix AAC estéreo a 48 kHz, −17,9 LUFS integrados e pico verdadeiro de −2,6 dBTP. A prancha de 23 imagens decodificadas do MP4 registra os enquadramentos, a remoção e a volta do calço, as peças e a reação final. A prova da capa compara o PNG com o quadro de abertura e verifica o conteúdo abaixo da sobreposição depois de gravar o JPG.

