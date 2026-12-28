// PM2 process definition for a CloudPanel Node.js site.
// Next.js loads .env from cwd; this config only sets the runtime listener.
const appPort = Number(process.env.APP_PORT ?? process.env.PORT ?? 3000);
const root = path.resolve(__dirname, "../..");

module.exports = {
  apps: [
    {
      name: "adwmi",
      cwd: root,
      script: path.join(root, "node_modules/next/dist/bin/next"),
      args: "start",
      interpreter: "node",
      instances: 1,
      exec_mode: "fork",
      max_memory_restart: "1G",
      env: {
        NODE_ENV: "production",
        HOSTNAME: "127.0.0.1",
        PORT: String(appPort),
      },
    },
  ],
};
