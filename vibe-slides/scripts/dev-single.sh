#!/usr/bin/env bash
set -euo pipefail

PORT="${1:-5173}"

is_dev_server_pid() {
  local pid="$1"
  local cmd
  cmd="$(ps -o command= -p "$pid" 2>/dev/null || true)"
  [[ "$cmd" == *"vite"* && "$cmd" != *"vite preview"* ]]
}

if command -v lsof >/dev/null 2>&1; then
  PIDS="$(lsof -ti tcp:"$PORT" -sTCP:LISTEN || true)"
  if [[ -n "$PIDS" ]]; then
    REUSE_OK=1
    for pid in $PIDS; do
      if is_dev_server_pid "$pid"; then
        echo "[dev-single] Found running Vite dev server (PID: $pid), reusing it."
      else
        REUSE_OK=0
        cmd="$(ps -o command= -p "$pid" 2>/dev/null || true)"
        echo "[dev-single] Port $PORT occupied by non-dev process (PID: $pid)."
        [[ -n "$cmd" ]] && echo "[dev-single] CMD: $cmd"
      fi
    done

    if [[ "$REUSE_OK" -eq 1 ]]; then
      echo "[dev-single] Reusing existing Vite dev server, opening browser..."
      open "http://localhost:$PORT" 2>/dev/null || xdg-open "http://localhost:$PORT" 2>/dev/null || true
      exit 0
    fi

    echo "[dev-single] Killing listeners on :$PORT and starting Vite dev..."
    kill $PIDS || true
    sleep 0.3
  fi
fi

echo "[dev-single] Starting Vite dev on http://localhost:$PORT (auto-open browser)"
exec npx vite --host --port "$PORT" --open
