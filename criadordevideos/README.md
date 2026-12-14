# Criador de vídeos

Modelo de Reel vertical de 32,75 segundos em HyperFrames. A marca A Praça e o domínio praca.example são fictícios. A pasta `reels/compositions/` contém seis cenas editáveis. A página de demonstração e o símbolo da equipe estão em `reels/assets/`. A paleta e os estilos de referência ficam em `captura/extracted/`.

## Prévia e renderização

Com Node.js, npm e FFmpeg instalados, abra o PowerShell nesta pasta. A primeira execução requer internet para baixar a CLI e recursos como fontes.

~~~powershell
Set-Location reels
npm.cmd run check
npm.cmd run dev
~~~

Para exportar localmente, execute `npm.cmd run render` na mesma pasta. Revise os textos, as condições da oferta e os direitos de uso dos efeitos sonoros antes de publicar. As capturas originais, os perfis pessoais e os vídeos renderizados não fazem parte do modelo.

## Wan2GP opcional

O script `wangp-mcp.sh` requer Linux com systemd e Wan2GP instalado pelo Pinokio. Defina `PINOKIO_APP` se a instalação estiver em outro diretório. O script inicia o servidor MCP via stdio e salva as gerações em `videos/`. O acesso geral de leitura ao sistema de arquivos está desativado por padrão. O Reel funciona sem esse servidor.
