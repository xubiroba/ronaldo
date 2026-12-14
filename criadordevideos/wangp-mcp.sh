#!/usr/bin/env bash
# Inicia o Wan2GP (instalado pelo Pinokio) como servidor MCP via stdio,
# para o Claude Code gerar vídeos direto pelo chat.
set -euo pipefail

PINOKIO_APP="${PINOKIO_APP:-$HOME/pinokio/api/wan2gp-amd.git}"
PROJETO="$(cd "$(dirname "$(readlink -f "$0")")" && pwd)"

# Mesmos caches que o Pinokio usa, para não baixar modelos em duplicidade.
export HF_HOME="$PINOKIO_APP/cache/HF_HOME"
export TORCH_HOME="$PINOKIO_APP/cache/TORCH_HOME"
export GRADIO_TEMP_DIR="$PINOKIO_APP/cache/GRADIO_TEMP_DIR"
# Mesmo ajuste do start.js do Pinokio para placas AMD (ROCm/MIOpen).
export MIOPEN_FIND_MODE=2

# Limites configuráveis de memória para o processo e para o sistema.
#   1. cgroup: mata o Wan2GP se a RAM/swap do próprio processo passar do teto;
#   2. vigia: mata o Wan2GP se a RAM disponível do sistema ficar abaixo do piso.
MEM_MAX="${WANGP_MEM_MAX:-12G}"
SWAP_MAX="${WANGP_SWAP_MAX:-4G}"
PISO_MB="${WANGP_MIN_AVAIL_MB:-700}"
LOG="$PROJETO/.wangp-memoria.log"

vigia() {
  local pid=$1 avail baixo=0
  while kill -0 "$pid" 2>/dev/null; do
    avail=$(awk '/^MemAvailable:/ {print int($2/1024)}' /proc/meminfo)
    if (( avail < PISO_MB )); then
      baixo=$((baixo + 1))
    else
      baixo=0
    fi
    if (( baixo >= 2 )); then
      echo "$(date '+%F %T') RAM disponível em ${avail} MB (piso ${PISO_MB} MB): Wan2GP encerrado" >>"$LOG"
      kill -KILL "$pid" 2>/dev/null || true
      return
    fi
    sleep 0.5
  done
}

mkdir -p "$PROJETO/videos"
cd "$PINOKIO_APP/app"

# O exec mantém o mesmo PID, então o vigia acompanha o próprio Wan2GP.
vigia $$ </dev/null >/dev/null 2>&1 &

exec systemd-run --user --scope --quiet \
  -p MemoryMax="$MEM_MAX" -p MemorySwapMax="$SWAP_MAX" \
  "$PINOKIO_APP/app/env/bin/python" wgp.py \
  --mcp --mcp-transport stdio \
  --output-dir "$PROJETO/videos"
