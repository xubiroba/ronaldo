# Enredo de Esquina

O acervo reúne os 8 episódios de **Histórias de Esquina** e os 7 de **Meu Primeiro Trampo**, com MP4s, capas, fontes de edição, roteiros, locuções, legendas e materiais de produção disponíveis no projeto original.

- [Inventário dos 15 episódios](<Episódios.md>)
- [Índice de Histórias de Esquina](<Enredo de Esquina/Histórias de Esquina/Índice de publicação.md>)
- [Índice de Meu Primeiro Trampo](<Enredo de Esquina/Meu Primeiro Trampo/Índice de publicação.md>)
- [Identidade visual](<Enredo de Esquina/Identidade>)
- [Painel e fichas do canal](<Obsidian/Enredo de Esquina/Enredo de Esquina.md>)
- [SHA-256 dos 15 MP4s e das 15 capas](SHA256.csv)

Abra a **raiz deste repositório** como pasta de vault no Obsidian. O painel, as fichas, o calendário e os anexos ficam em Obsidian/Enredo de Esquina. Os links de mídia seguem caminhos relativos até os MP4s das séries.

## Preparar no Windows

Ambiente verificado em Windows x64 com PowerShell 7, Node.js 26.14.0, npm 11.21.3, Python 3.13.17 e Git para Windows. Os scripts de prancha usam fontes do Windows, principalmente Arial e Georgia. O primeiro preparo usa internet para obter os pacotes e o Chrome Headless Shell do Remotion. Reserve espaço para instalar as dependências na pasta de cada episódio que for editar. O FFmpeg para os scripts Python vem de imageio-ffmpeg e os utilitários dos episódios também usam o compositor instalado pelo Remotion.

Na raiz, em PowerShell:

~~~powershell
$projeto = 'Enredo de Esquina/Histórias de Esquina/01 - O Banco da Sombra/Produção'
.\preparar.ps1 -Projeto $projeto
.\renderizar.ps1 -Projeto $projeto -Composicao Banco -Quadro 45
~~~

Para Meu Primeiro Trampo:

~~~powershell
$projeto = 'Enredo de Esquina/Meu Primeiro Trampo/01 - Fechei a Padaria/Produção'
.\preparar.ps1 -Projeto $projeto -SemPython
.\renderizar.ps1 -Projeto $projeto -Composicao Padaria -Quadro 45
~~~

O preparo usa npm ci com o lockfile do episódio e instala o navegador. A opção -SemPython reutiliza a venv preparada antes, ou permite instalar só os componentes do Remotion. Para comandos de áudio e conferência dos guias, ative a venv com .\.venv\Scripts\Activate.ps1 a partir da raiz, e depois entre em Produção. O render aplica final.json quando presente e grava em saidas/. Sem -Quadro, gera um MP4 da composição. Se o guia do episódio exigir um intermediário mudo e montagem via FFmpeg, use -Mudo e siga as instruções de mux. Alguns scripts de finalização escrevem nos caminhos de entrega versionados. Use uma cópia de trabalho para refazer essas etapas e preservar os arquivos conferidos.

| Série | Composições, em ordem de episódio |
| --- | --- |
| Histórias de Esquina | Banco, GuardaChuva, Encomenda, TaOcupado, AJanela, AsSetasNaCalcada, AFilaDoVentilador, ORegulamentoDoDomino |
| Meu Primeiro Trampo | Padaria, CinquentaPaes, Prateleira, Cafe, GrupoErrado, Velorio, HojeEuSouRodrigo |

Para abrir o estúdio de um episódio, entre em Produção e execute npm.cmd run studio, quando esse script existir, ou .\node_modules\.bin\remotion.cmd studio index.tsx. Para preparar o motor compartilhado, execute .\preparar.ps1 -Projeto blocky-studio. A pasta inclui o motor, presets, fontes e SFX e scripts genéricos. As composições do canal vivem nas pastas de produção e incluem suas próprias versões de studio-src. As quatro referências ao código do estúdio que dependiam de junções agora usam cópias locais.

## Áudio e locução

Os MP4s finais tocam offline desde a primeira abertura. Após o setup inicial, os quadros e composições usam as mídias e os tempos locais. A maioria dos episódios também inclui o mix pronto em public/. Consulte o guia da respectiva Produção quando precisar reconstruir o mix com os MP3s, transcrições e alinhamentos incluídos. Uma nova transcrição com faster-whisper pode baixar o modelo na primeira execução.

Para gravar novas falas com a conta e voz autorizadas, instale a CLI oficial, execute elevenlabs auth login e conclua o login no navegador. A CLI armazena a autorização no ambiente do usuário. O script gerar-locucao.py de A Fila do Ventilador localiza a CLI no PATH e reutiliza os takes existentes. A regeneração de voz exige conexão e acesso à voz e ao modelo indicados na produção. [Documentação oficial da ElevenLabs](https://elevenlabs.io/docs/eleven-agents/operate/cli)

## Proveniência e conteúdo local

- As 16 skills instaladas no projeto estão em .agents/skills, com a motion-design instalada localmente e a Blocky 3D Story Video extraída de Roblox Animation.zip. O README original, o template, as referências e os créditos dos sons da Blocky acompanham a skill.
- A motion-design declara autoria da LottieFiles e licença MIT no próprio SKILL.md. Os avisos OFL da fonte Poppins e os créditos dos efeitos foram mantidos. Onde a origem trazia somente atribuição, ela foi preservada como fornecida.
- Os projetos, relatórios de laboratório, modelos de voz e áudios de episódios alheios do Blocky Studio ficaram de fora. O pacote inclui as fichas e os anexos do canal, e exclui as demais notas e configurações do vault, plugins alheios, dados do bot, caches, logs de render locais, credenciais, venvs, node_modules e junções externas.
- Este é um Git local sem remoto. Os binários estão no histórico comum do Git. Um push futuro transferiria os binários e consumiria espaço no provedor. A reprodução do acervo local independe desse push.

## Verificação de entrega

- Os 30 hashes em SHA256.csv coincidem com os arquivos no projeto original. Os 55 destinos locais das fichas e do painel foram conferidos no filesystem, incluindo os links de mídia.
- Em duas cópias temporárias independentes do workspace original, npm ci e TypeScript passaram. O Banco da Sombra reconstruiu o mix a partir do material incluído. Fechei a Padaria usou o Mix final.wav e o final.json existentes.
- O preparo com uma venv nova instalou as dependências Python e o navegador. Ambos os episódios renderizaram o quadro 45 pelo script fornecido. Fechei a Padaria emitia o aviso já conhecido de versão do Zod e concluiu o render. O teste cobre um quadro por série. Os MP4s finais do acervo são os masters preservados.
- A varredura de nomes e padrões de segredos, o exame dos campos de áudio codificado e a inspeção de junções foram feitos no pacote local.

