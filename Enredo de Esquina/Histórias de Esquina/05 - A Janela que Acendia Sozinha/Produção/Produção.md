# 05 · A Janela que Acendia Sozinha

Histórias de Esquina · Enredo de Esquina  
30,00 s · 1080 × 1920 · 30 fps

## Roteiro

| Tempo do plano | Imagem | Locução |
|---|---|---|
| 00,00 | Dois reflexos dourados atravessam a vitrine escura. A placa FECHADO está pendurada no vidro. | Todo dia, às seis, aquela janela acendia por três segundos. |
| 05,27 | Nando muda de lado para observar a padaria. O relógio marca 05:59. | A padaria já estava fechada. Nando resolveu esperar do outro lado. |
| 10,70 | Por cima do ombro de Nando, o relógio passa de 05:59 a 06:00. Ele vira a cabeça na direção do motor. | Quando deu seis, |
| 14,03 | O primeiro ônibus aparece com os faróis acesos e faz a curva. | o primeiro ônibus dobrou a esquina. |
| 18,17 | O vidro devolve dois pontos de luz. Eles deslizam e somem. Os pães e o interior continuam escuros. | Os faróis se refletiram no vidro. Lá dentro, continuou escuro. |
| 24,30 | O plano aberto repete a passagem. O ônibus e a vitrine compartilham o quadro enquanto o reflexo cruza a janela. | Da rua dava pra ver os dois juntos. Era só o reflexo dos faróis. |

## Imagem e som

A fachada creme, o toldo verde-petróleo, o muro ocre, a calçada, o banco e o avatar de Nando vêm da esquina usada no episódio 04. O rig Blocky 3D da série mantém as proporções, o rosto e o figurino. A luz fria do início da manhã e os pontos quentes dos faróis dão contraste ao mistério. A câmera usa avanços suaves e cortes secos entre detalhe, observador, ônibus e plano aberto. O mesmo movimento do reflexo se repete nas três aparições.

O plano de vidro recebe os dois brilhos com um shader de superfície. A iluminação do interior e a exposição do cenário ficam fixas durante a passagem. O motor cresce sob a curva e recua junto com o ônibus. Passos e ambiência ocupam as pausas da narração. Cada palavra destacada usa o alinhamento por caractere retornado pela ElevenLabs.

Voz brasileira **brasilero** (`PfNyvxvnv0GkYDDAlabC`), modelo `eleven_v4`, idioma `pt`, estabilidade 0,58 e similaridade 0,75, como no episódio 04. Os cinco takes preservados em `audio` foram obtidos com `text-to-speech convert_with_timestamps` na CLI oficial Windows. A mix final é estéreo a 48 kHz.

## Capa para Bilau

**ACENDIA ÀS SEIS**  
O PNG vertical é um quadro limpo da abertura, com os dois pontos dourados no vidro e a placa FECHADO legível. A tipografia da capa e a ficha no Obsidian ficam com Bilau.

## Reprodução

Execute na pasta Produção. Os scripts Python usam NumPy, Pillow e imageio-ffmpeg.

```powershell
npm ci
python preparar-audio.py
npm run typecheck
npm run render -- "Render Remotion.mp4"
./finalizar.ps1
npm run cover -- "Referência de capa.png"
python verificar.py
```

A verificação gera uma prancha com quadros de cada etapa e um JSON com a contagem decodificada, a duração do MP4 e a comparação do AAC com o WAV da mix.

A transcrição automática da mix recuperou as 54 palavras do roteiro e registrou um «o» adicional antes de «escuro». Nas palavras correspondentes, a diferença mediana entre o término medido pela transcrição e o alinhamento das legendas foi de 40 ms. A conferência de fala é automática.
