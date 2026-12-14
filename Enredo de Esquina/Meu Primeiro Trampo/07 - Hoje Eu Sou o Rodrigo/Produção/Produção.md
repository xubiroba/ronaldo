# 07 - Hoje Eu Sou o Rodrigo

Meu Primeiro Trampo · Enredo de Esquina

| Tempo aproximado | Plano |
| --- | --- |
| 0,00 | Rodrigo? O cliente já está com o pão à vista. O novato e Rodrigo viram no mesmo movimento. |
| 1,27 | Volta ao começo do turno. O chefe estende o crachá provisório. |
| 3,77 | Detalhe do crachá com o nome Rodrigo. |
| 7,83 | Na primeira venda, a cliente agradece usando o nome do crachá. |
| 11,10 | Outro atendimento. O nome se repete. |
| 14,23 | Rodrigo sai do estoque com uma caixa. |
| 18,10 | Retomada do gancho. O cliente pede para cortar o pão. |
| 21,43 | Os dois estendem a mão. O cliente recolhe o pão. |
| 26,60 | O cliente confirma o nome olhando para o novato. |
| 27,97 | Olhar para o relógio e resposta. Corte seco no fim. |

A padaria e o avatar do novato vieram de uma cópia local da produção anterior. O MP3 original do ElevenLabs está preservado. A edição desacelera a locução para 0,82× com preservação de tom e acrescenta 0,45 s de pausa antes da resposta. O alinhamento por palavra saiu da mesma geração da locução, com os tempos convertidos para a edição. As legendas abertas e o SRT usam esses tempos.

A CLI ElevenLabs gerou o áudio com a voz brasilero em português, modelo `eleven_v4`, estabilidade 0,5 e similaridade 0,75. A mixagem usa efeitos curtos na virada, na volta no tempo, nas ações de balcão e no relógio. O pico dos efeitos ficou 26,45 dB abaixo do pico da locução.

## Reproduzir

1. Execute `preparar.py` no ambiente Python de produção `.venv` da raiz.
2. Rode `npm run check` e `npm run render` a partir desta pasta. Instale as dependências com `npm ci` nesta pasta.
3. Execute `python finalizar.py` com o Python que tem Pillow e `revisar-audio.py` no ambiente virtual do estúdio. A verificação escreve metadados, guarda quadros do MP4 codificado e comprova a decodificação das duas faixas.



## Conferência final

O MP4 H.264/AAC tem 30,00 s nas duas faixas, 1080 × 1920 a 30 fps e 900 quadros decodificados integralmente. O pico do áudio codificado mediu −1,5 dBFS. Uma transcrição automática independente recuperou o diálogo inteiro e grafou o final como “Até a 6!”. As legendas mantêm a fala do roteiro, “Até as seis.”, com o alinhamento fornecido pela geração. O PCM da exportação final foi comparado por SHA-256 com o da exportação transcrita.

A revisão visual usou 18 quadros do MP4 final. A sequência mostra o cliente com o pão e os dois funcionários na abertura, o crachá sendo emprestado, Rodrigo saindo com a caixa, o cliente recolhendo o pão, o olhar do novato e o relógio às 17:59 antes da resposta. A capa usa o quadro 0 decodificado, com o título sobre a faixa verde-petróleo.
