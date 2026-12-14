# 06 · As Setas na Calçada

Histórias de Esquina · Enredo de Esquina

**Gancho de capa** — POR QUE AQUI?

| Início | Quadro e ação |
| --- | --- |
| 00,00 | A última seta de giz já ocupa a calçada e aponta direto para a parede cega. |
| 03,00 | Uma freguesa chega ao banco. Ao fundo, perto da padaria, estão o cachorro e o pote de água. |
| 07,68 | A freguesa segue a trilha de giz a pé, contornando o banco. |
| 10,85 | Ela se abaixa. A câmera volta baixa, no eixo da visão da criança, e revela a fresta. |
| 14,05 | O bilhete dobrado aparece perto da última seta. A freguesa o tira da fresta. |
| 18,00 | Ela abre o papel. O cachorro do desenho traz a mesma coleira verde. No papel está escrito “obrigado por cuidar dele”. |
| 22,55 | A lembrança mostra a criança junto ao banco, terminando a caça e deixando o bilhete. |
| 26,55 | A freguesa entrega o bilhete à dona da padaria. A dona olha para o cachorro. |

## Locução

A última seta apontava direto pra um muro cego.

De manhã, uma freguesa viu o caminho de giz começar no banco.

Ela seguiu as setas, uma por uma.

Quando se abaixou, viu o que uma criança veria.

No vão entre o banco e o muro, tinha um bilhete dobrado.

Dentro, o desenho do cachorro da padaria. Obrigado por cuidar dele.

A criança tinha feito uma caça ao bilhete pra dona da padaria.

A freguesa entregou. A dona olhou pro cachorro.

## Direção e reprodução

A manhã tem luz quente, com a fachada, o toldo, a placa e o banco da série. Cortes secos acompanham a investigação. O ritmo desacelera no bilhete aberto. A mix combina ambiência discreta, passos, giz e papel.

Os oito takes da CLI ElevenLabs mantêm a voz brasilero, o modelo eleven_v4, idioma pt, estabilidade 0,58 e similaridade 0,75. Os tempos de palavra derivam do alinhamento da CLI com os ajustes locais da montagem. O SRT acompanha a legenda embutida.

No Windows, na pasta Produção:

```powershell
npm ci
python preparar-audio.py
npm run typecheck
npm run render -- "Render Remotion.mp4"
./finalizar.ps1
npm run cover -- "Referência de capa.png"
python verificar.py
```

A referência vertical limpa acompanha o projeto para o Bilau finalizar a capa e o Obsidian.


## Conferência de locução

A checagem automática da mix reconheceu 77 das 80 palavras com a mesma grafia. As outras saíram como “gis” e duas expansões de “pra”. A diferença mediana entre o início de palavra do reconhecedor e o alinhamento fornecido pela ElevenLabs foi de 60 ms. A legenda e a voz usam “vão” na descrição da fresta.

## Conferência do arquivo final

O H.264 foi decodificado até o fim e contou 900 quadros distintos, a 30 fps, em 1080 × 1920. O vídeo e o áudio têm 30,00 s. O AAC estéreo decodificou 1.440.000 amostras por canal. O pico foi de −2,67 dBFS. A prancha de 57 amostras documenta os cortes, o roteiro visual e as legendas do MP4.
