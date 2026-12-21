#!/usr/bin/env bash
set -euo pipefail

: "${DATABASE_URL:?DATABASE_URL is required}"

DUMP_FILE="${1:?Usage: ./scripts/restore.sh <database-dump> [media-archive]}"
if [ ! -f "$DUMP_FILE" ]; then
  echo "Dump file not found: $DUMP_FILE" >&2
  exit 1
fi

echo "Restoring database from $DUMP_FILE..."
pg_restore -d "$DATABASE_URL" --clean --if-exists --no-owner --no-privileges "$DUMP_FILE"

if [ -n "${2:-}" ]; then
  MEDIA_ROOT="${MEDIA_ROOT:-.data/uploads}"
  mkdir -p "$MEDIA_ROOT"
  echo "Restoring media from $2..."
  tar -xzf "$2" -C "$MEDIA_ROOT"
fi

echo "Restore complete."
