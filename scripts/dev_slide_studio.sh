#!/usr/bin/env sh
set -eu

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
TARGET="$SCRIPT_DIR/../web"

if [ ! -d "$TARGET" ]; then
  echo "Expected slide studio worktree was not found: $TARGET" >&2
  echo "Start the UI from this repository root (containing the web/ directory)." >&2
  exit 1
fi

cd "$TARGET"

if [ ! -f ".env.local" ]; then
  echo ".env.local not found in $TARGET. The OpenAI provider mode requires OPENAI_API_KEY." >&2
  echo "Create web/.env.local and set OPENAI_API_KEY, then run again." >&2
fi

exec node ./node_modules/.bin/next dev
