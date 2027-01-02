#!/usr/bin/env bash
# Run as the CloudPanel site user from the site root:
#   cd /home/<site-user>/htdocs/<domain>
#   bash deploy/cloudpanel/deploy.sh
set -euo pipefail

cd "$(dirname "$0")/../.."

# CloudPanel manages Node versions per site user through nvm.
if [ -s "$HOME/.nvm/nvm.sh" ]; then
  # shellcheck disable=SC1091
  source "$HOME/.nvm/nvm.sh"
  nvm use 22 >/dev/null 2>&1 || true
fi

if [ ! -f .env ]; then
  echo "Missing .env in $(pwd). Copy .env.example and fill in every placeholder first." >&2
  exit 1
fi

set -a
# shellcheck disable=SC1091
. ./.env
set +a

NODE_MAJOR="$(node -v | sed -E 's/^v([0-9]+).*/\1/')"
if [ "$NODE_MAJOR" -lt 22 ]; then
  echo "Node 22+ is required (found $(node -v)). Select the site's Node version in CloudPanel or run 'nvm use 22'." >&2
  exit 1
fi

for name in DATABASE_URL APP_URL ADMIN_EMAIL ADMIN_PASSWORD ENCRYPTION_KEY; do
  if [ -z "${!name:-}" ]; then
    echo "$name is missing from .env." >&2
    exit 1
  fi
done

case "$APP_URL" in
  *localhost*|*127.0.0.1*)
    echo "WARNING: APP_URL ($APP_URL) points to localhost. Set APP_URL to your public https:// domain in .env so links, metadata and password-reset emails use your domain." >&2
    ;;
esac

# Standalone server.js changes cwd to .next/standalone, so MEDIA_ROOT must be absolute.
if [ -z "${MEDIA_ROOT:-}" ]; then
  export MEDIA_ROOT="$HOME/media/uploads"
fi
if [[ "$MEDIA_ROOT" != /* ]]; then
  echo "MEDIA_ROOT must be an absolute path (standalone server changes cwd). Example: MEDIA_ROOT=/home/<SITE_USER>/media/uploads" >&2
  exit 1
fi
mkdir -p "$MEDIA_ROOT"

if ! [[ "$ENCRYPTION_KEY" =~ ^[0-9a-fA-F]{64}$ ]]; then
  echo "ENCRYPTION_KEY must be 64 hexadecimal characters (openssl rand -hex 32)." >&2
  exit 1
fi

export NODE_ENV=production
export HOSTNAME=127.0.0.1
export PORT="${APP_PORT:-${PORT:-3000}}"
export APP_PORT="$PORT"

echo "Installing dependencies (including devDependencies needed for the build)..."
npm ci --include=dev

echo "Applying database migrations and seeding approved content..."
npm run db:setup

echo "Building Next.js (standalone)..."
npm run build

# Standalone server expects static assets and public/ alongside server.js.
if [ -d public ]; then
  cp -r public .next/standalone/
fi
mkdir -p .next/standalone/.next
cp -r .next/static .next/standalone/.next/

if ! command -v pm2 >/dev/null 2>&1; then
  echo "PM2 is not installed. Install it for the site user with 'npm install -g pm2' and rerun." >&2
  exit 1
fi

echo "Starting/restarting the application with PM2..."
# Delete first so PM2 picks up any script/port changes in ecosystem.config.cjs cleanly.
pm2 delete adwmi >/dev/null 2>&1 || true
pm2 start deploy/cloudpanel/ecosystem.config.cjs --update-env
pm2 save

echo "Checking health at http://127.0.0.1:${PORT}/api/health ..."
curl -fsS "http://127.0.0.1:${PORT}/api/health"
echo
echo "Done. Verify the public site, sign in at /login, and check 'pm2 logs adwmi' if needed."
