// PM2 process definition for a CloudPanel Node.js site running Next.js standalone output.
// Standalone server.js chdir()s into .next/standalone and looks for .env there, so we load
// the project-root .env here and pass it directly in each app's `env` block.
const fs = require("node:fs");
const path = require("node:path");
const { parseEnv } = require("node:util");

const root = path.resolve(__dirname, "../..");
const envPath = path.join(root, ".env");
const fileEnv = fs.existsSync(envPath)
  ? parseEnv(fs.readFileSync(envPath, "utf8"))
  : {};

// Shell environment (e.g. deploy.sh) takes precedence over .env; APP_PORT wins over PORT.
const appPort = Number(
  process.env.APP_PORT ?? fileEnv.APP_PORT ?? process.env.PORT ?? fileEnv.PORT ?? 3000,
);

module.exports = {
  apps: [
    {
      name: "adwmi",
      cwd: root,
      script: path.join(root, ".next", "standalone", "server.js"),
      interpreter: "node",
      instances: 1,
      exec_mode: "fork",
      max_memory_restart: "1G",
      env: {
        ...process.env,
        ...fileEnv,
        NODE_ENV: "production",
        HOSTNAME: "127.0.0.1",
        PORT: String(appPort),
        APP_PORT: String(appPort),
      },
    },
  ],
};
