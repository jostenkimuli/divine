#!/usr/bin/env bash
set -euo pipefail

: "${DATABASE_URL:?DATABASE_URL is required}"

STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
BACKUP_DIR="${BACKUP_DIR:-./backups}"
mkdir -p "$BACKUP_DIR"

echo "Creating database backup..."
pg_dump -d "$DATABASE_URL" -Fc -f "$BACKUP_DIR/database-$STAMP.dump"

if [ -d "${MEDIA_ROOT:-.data/uploads}" ]; then
  echo "Creating media backup..."
  tar -czf "$BACKUP_DIR/media-$STAMP.tar.gz" -C "${MEDIA_ROOT:-.data/uploads}" .
fi

echo "Backup complete in $BACKUP_DIR"
