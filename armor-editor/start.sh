#!/usr/bin/env bash
set -euo pipefail
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
GAME_DIR="${1:-/mnt/f/WTOffline}"
PORT="${WTO_ARMOR_PORT:-27088}"
MOD_URL="${WTO_MOD_URL:-http://127.0.0.1:27015}"

BIN="$SCRIPT_DIR/target/release/wto-armor-editor"
if [[ ! -x "$BIN" ]]; then
  echo "[wto-armor-editor] Release binary not found, building..."
  (cd "$SCRIPT_DIR" && cargo build --release)
fi

exec "$BIN" --game "$GAME_DIR" --port "$PORT" --mod "$MOD_URL"
