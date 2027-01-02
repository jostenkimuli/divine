# Deploying ADWMI on a VPS with CloudPanel (Node.js + local PostgreSQL)

This guide uses **CloudPanel's Node.js site type** with **PostgreSQL installed directly on the VPS**. CloudPanel handles the domain, Nginx reverse proxy and Let's Encrypt TLS; PM2 keeps the Next.js server running; PostgreSQL stores all CMS, user and form data.

> **Important:** CloudPanel v2 only manages MySQL/MariaDB databases. This application requires **PostgreSQL** (`jsonb`, enums, partial functional indexes). PostgreSQL must be installed and backed up manually on the VPS — do not create a MySQL database in CloudPanel for this app.

## 0. Prerequisites

- VPS with CloudPanel v2 installed (Debian/Ubuntu), root sudo access and SSH access as the CloudPanel site user
- A domain with an `A` record pointing at the VPS IP (and `www` if you want it)
- At least 2 GB free RAM for the Node.js build (4 GB VPS recommended; add swap if needed)
- `postgresql-client-16` on the host for backups (`pg_dump`)

Placeholders used below:

| Placeholder | Example | Notes |
| --- | --- | --- |
| `<DOMAIN>` | `church.example.org` | Must match the CloudPanel site domain |
| `<SITE_USER>` | `adwmi` | CloudPanel creates this Linux user |
| `<APP_PORT>` | `3000` | Must match the App Port in CloudPanel |
| `<DB_NAME>` | `adwmi` | PostgreSQL database name |
| `<DB_USER>` | `adwmi` | PostgreSQL role |

## 1. Create the CloudPanel Node.js site

In CloudPanel as administrator:

1. **Sites → Add Site → Create a Node.js Site**
2. Domain Name: `<DOMAIN>`
3. Node.js Version: **22 LTS** (or newer if offered; the build requires Node 22+)
4. App Port: `<APP_PORT>` (e.g. `3000`) — CloudPanel writes an Nginx vhost proxying the domain to `127.0.0.1:<APP_PORT>`
5. Site User: `<SITE_USER>` (note the SSH/SFTP password)
6. Create the site, then **Sites → `<DOMAIN>` → SSL/TLS → Let's Encrypt** to issue the certificate.

Do **not** open `<APP_PORT>` in the VPS firewall. Nginx reaches it over loopback only.

Recommended hardening in **Sites → `<DOMAIN>` → Nginx → Additional Configuration Directives** (CloudPanel regenerates the main vhost on settings changes, so keep custom rules here):

```nginx
location ~ /\.(?!well-known) {
    deny all;
}
```

Verify the generated vhost carries the forwarded headers (needed for rate limiting and same-origin checks):

```bash
sudo grep -E 'proxy_set_header|proxy_pass' /etc/nginx/sites-enabled/<DOMAIN>.conf
```

You should see `X-Real-IP`, `X-Forwarded-For`, `X-Forwarded-Proto` and `proxy_pass http://127.0.0.1:<APP_PORT>`. If any header is missing, add it to the Additional Configuration Directives inside the `location /` block.

## 2. Install and configure PostgreSQL

As root on the VPS:

```bash
sudo apt update
sudo apt install -y postgresql-16 postgresql-contrib postgresql-client-16

sudo -u postgres psql
```

Inside `psql`:

```sql
CREATE ROLE <DB_USER> LOGIN PASSWORD 'choose-a-long-random-password';
CREATE DATABASE <DB_NAME> OWNER <DB_USER>;
\q
```

PostgreSQL on Debian/Ubuntu listens on `127.0.0.1:5432` with `scram-sha-256` auth by default, so no `pg_hba.conf` or firewall changes are needed. Test the connection as the site user:

```bash
psql "postgresql://<DB_USER>:<password>@127.0.0.1:5432/<DB_NAME>" -c 'select version();'
```

`postgresql-contrib` provides `pgcrypto`, which the foundation migration enables.

## 3. Prepare the application directory and `.env`

SSH in as the site user and put the repository in CloudPanel's site directory:

```bash
ssh <SITE_USER>@<VPS_IP>
cd /home/<SITE_USER>/htdocs/<DOMAIN>
git clone <REPOSITORY_URL> .
mkdir -p /home/<SITE_USER>/media/uploads /home/<SITE_USER>/backups/adwmi
cp .env.example .env
chmod 600 .env
```

Fill in `.env` (never commit it; `.env*` is gitignored):

```dotenv
APP_URL="https://<DOMAIN>"
TRUST_PROXY="1"

NODE_ENV="production"
HOSTNAME="127.0.0.1"
PORT="<APP_PORT>"
APP_PORT="<APP_PORT>"

DATABASE_URL="postgresql://<DB_USER>:<password>@127.0.0.1:5432/<DB_NAME>"
ADMIN_EMAIL="admin@<DOMAIN>"
ADMIN_PASSWORD="<long-random-password>"
ADMIN_DISPLAY_NAME="Ministry Administrator"

ENCRYPTION_KEY="<64 hex chars: openssl rand -hex 32>"
AUTH_SECRET="<long random: openssl rand -hex 48>"

# Leave blank until an email delivery webhook is configured.
# Password-reset requests return 503 while this is empty.
PASSWORD_RESET_WEBHOOK_URL=""

MEDIA_DRIVER="local"
MEDIA_ROOT="/home/<SITE_USER>/media/uploads"
```

Notes:

- Generate secrets with `openssl rand -hex 32` and `openssl rand -hex 48`. Keep `ENCRYPTION_KEY` stable forever — changing it makes encrypted submissions unreadable. Back up the key separately from the database.
- `TRUST_PROXY=1` is required so rate limiting reads the real client IP from Nginx's `X-Forwarded-For`.
- `MEDIA_ROOT` keeps uploaded images outside the site directory, so reinstalls/upgrades never delete them. It **must be an absolute path** because Next.js standalone `server.js` changes its working directory to `.next/standalone`. `scripts/backup.sh` uses the same variable.
- `APP_URL` must match the canonical HTTPS origin (including `www` if that is the live domain). QR codes and public event registration links use `APP_URL` first, then Nginx `X-Forwarded-Host`/`Host` headers — and never intentionally emit `localhost`/`127.0.0.1` in production when a domain origin is known.
- Omit `NEXT_PUBLIC_SITE_URL` on the VPS. `NEXT_PUBLIC_*` variables are inlined at build time by Next.js and can bake a `localhost` value into the build; if it is set, it must equal `https://<DOMAIN>` and you must rebuild/redeploy after changing it.

## 4. Install PM2 and deploy

Still as `<SITE_USER>`:

```bash
cd /home/<SITE_USER>/htdocs/<DOMAIN>
source ~/.nvm/nvm.sh && nvm use 22
npm install -g pm2
bash deploy/cloudpanel/deploy.sh
```

`deploy.sh` verifies the environment, installs dependencies with `npm ci --include=dev` (so devDependencies such as TypeScript and Tailwind are installed even with `NODE_ENV=production`), applies migrations and seeds CMS/admin data (`db:setup`) before building, builds standalone Next.js with `npm run build` (`next build --webpack`), copies `public/` and `.next/static` into `.next/standalone`, and restarts the PM2 app `adwmi` running `.next/standalone/server.js` on `127.0.0.1:<APP_PORT>`. `ecosystem.config.cjs` reads the project-root `.env` and passes it into the app's environment (standalone `server.js` changes cwd to `.next/standalone` and cannot find the root `.env` on its own).

Ensure PM2 restarts the app after a reboot. As `<SITE_USER>`:

```bash
pm2 startup
# Run the sudo command it prints (as root), then:
pm2 save
```

If the site user has no passwordless sudo, use a user crontab instead (`crontab -e`), setting the full `PATH` from `echo $PATH`:

```cron
PATH=/home/<SITE_USER>/.nvm/versions/node/v22.x.x/bin:/usr/local/bin:/usr/bin:/bin
@reboot pm2 resurrect &> /dev/null
```

## 5. Verify the launch

```bash
curl -I http://127.0.0.1:<APP_PORT>/api/health
curl -I https://<DOMAIN>/api/health
pm2 status
pm2 logs adwmi --lines 50
```

Then in a browser:

1. Open `https://<DOMAIN>` — confirm the homepage, events and contact/prayer forms load.
2. Sign in at `/login` with `ADMIN_EMAIL` / `ADMIN_PASSWORD`, then open `/admin`.
3. In **Events**, create a published event with `registrationMode = internal`, upload a poster (`imageKey`), and add any custom fields with the field builder.
4. Open `/events/<slug>` — confirm the 2-column poster + registration form, QR code and `#register` anchor.
5. Download the QR from the event's admin edit page (`?download=1&format=png` / `svg`) and submit a test registration (email blank, phone/WhatsApp provided). Confirm it appears under `/admin/event-registrations`.

## 6. Updates and backups

**Update to a new version:**

```bash
cd /home/<SITE_USER>/htdocs/<DOMAIN>
git pull
bash deploy/cloudpanel/deploy.sh
```

Migrations are checksummed and idempotent; seeding never overwrites existing rows (including edited content blocks and existing user passwords). It inserts only missing CMS blocks/items/ministry pages/service pages/navigation defaults. If you already deployed before CMS seeding was included, backfill missing homepage/navigation content without touching existing data by running:

```bash
cd /home/<SITE_USER>/htdocs/<DOMAIN>
set -a; . ./.env; set +a
npm run db:seed
```

To regenerate `src/lib/cms-seed-data.json` after editing `src/lib/cms-bootstrap.ts` in the repo, run `npm run cms:export` and commit the updated JSON.

Re-run `pm2 save` after PM2 changes.

**Daily backup** (as `<SITE_USER>`, `crontab -e`):

```cron
15 3 * * * /bin/bash /home/<SITE_USER>/htdocs/<DOMAIN>/deploy/cloudpanel/backup.sh >> /home/<SITE_USER>/backups/adwmi/backup.log 2>&1
```

`deploy/cloudpanel/backup.sh` loads `.env` and runs `scripts/backup.sh`, producing a custom-format PostgreSQL dump plus a gzipped media archive in `$HOME/backups/adwmi`. CloudPanel's own nightly backups only cover MySQL/MariaDB, so copy these PostgreSQL dumps off the VPS (e.g. to remote storage). To restore:

```bash
cd /home/<SITE_USER>/htdocs/<DOMAIN>
set -a; . ./.env; set +a
./scripts/restore.sh /home/<SITE_USER>/backups/adwmi/database-<STAMP>.dump \
                     /home/<SITE_USER>/backups/adwmi/media-<STAMP>.tar.gz
```

## Troubleshooting

| Symptom | Check |
| --- | --- |
| `502 Bad Gateway` | `pm2 status`, `ss -lntp \| grep <APP_PORT>`, and that `.env` `APP_PORT` (and `PORT`) matches CloudPanel's App Port — Nginx proxies to that port |
| App listens on wrong port after changing `.env` | `.env` `APP_PORT` overrides `PORT`; rerun `bash deploy/cloudpanel/deploy.sh` (it recreates the PM2 process with fresh env) |
| `500` on login or public forms | `ENCRYPTION_KEY` must be 64 hex chars; `DATABASE_URL` must point to PostgreSQL; check `pm2 logs adwmi` |
| `403 INVALID_ORIGIN` on form submit | `APP_URL` must match the exact browser origin (www vs non-www, https) |
| Password reset says email unavailable | `PASSWORD_RESET_WEBHOOK_URL` is empty; configure an email webhook or reset admin credentials via `psql`/seed |
| Uploaded posters/QR images missing | `MEDIA_ROOT` must be an absolute path outside the repo, writable by `<SITE_USER>`, and match the value used during backup |
| `S3 media storage is not configured` on upload | Set `MEDIA_DRIVER="local"` and `MEDIA_ROOT` (absolute path) in `.env` for local filesystem storage (or configure all `S3_BUCKET`/`S3_ACCESS_KEY_ID`/`S3_SECRET_ACCESS_KEY` and `MEDIA_DRIVER="s3"` for S3). Re-run `bash deploy/cloudpanel/deploy.sh` so PM2 restarts with the updated `.env`. |
| Event QR code points to `localhost` or `127.0.0.1` | Set `APP_URL="https://<DOMAIN>"` in `.env` and remove `NEXT_PUBLIC_SITE_URL` (or make sure it is not a localhost URL). Run `git pull` and `bash deploy/cloudpanel/deploy.sh` to rebuild and restart PM2. Also check CloudPanel's Nginx reverse proxy passes `proxy_set_header Host $host;` and `proxy_set_header X-Forwarded-Proto $scheme;` |
| `next-env.d.ts` shows as modified in `git status` | Auto-generated by Next (`next dev` vs `next build` write different type paths); safe to discard with `git restore next-env.d.ts` |
| Node version errors during build | `source ~/.nvm/nvm.sh && nvm use 22` before running `deploy.sh` |
| Build killed / OOM | Add swap or build locally and upload; 4 GB RAM is comfortable |
