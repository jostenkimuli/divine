#!/usr/bin/env bash
# Run as the CloudPanel site user from the site root (or add to crontab):
#   bash deploy/cloudpanel/backup.sh
# Requires postgresql-client-16 (pg_dump) and tar.
set -euo pipefail

cd "$(dirname "$0")/../.."

set -a
# shellcheck disable=SC1091
. ./.env
set +a

export BACKUP_DIR="${BACKUP_DIR:-$HOME/backups/adwmi}"
export MEDIA_ROOT="${MEDIA_ROOT:-$HOME/media/uploads}"

./scripts/backup.sh
