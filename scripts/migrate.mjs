import { createHash } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import postgres from "postgres";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  console.error("DATABASE_URL is required to run migrations.");
  process.exit(1);
}

const migrationsDirectory = path.resolve("drizzle");
const migrationFiles = (await readdir(migrationsDirectory))
  .filter((file) => file.endsWith(".sql"))
  .sort();

const sql = postgres(databaseUrl, { max: 1 });

try {
  await sql`SELECT pg_advisory_lock(hashtext('adwmi-migrations'))`;

  await sql`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      filename text PRIMARY KEY,
      checksum text NOT NULL,
      applied_at timestamptz NOT NULL DEFAULT now()
    )
  `;

  for (const filename of migrationFiles) {
    const contents = await readFile(path.join(migrationsDirectory, filename), "utf8");
    const checksum = createHash("sha256").update(contents).digest("hex");
    const [existing] = await sql`
      SELECT checksum FROM schema_migrations WHERE filename = ${filename}
    `;

    if (existing) {
      if (existing.checksum !== checksum) {
        throw new Error(`Migration ${filename} changed after it was applied.`);
      }
      console.log(`Already applied: ${filename}`);
      continue;
    }

    await sql.begin(async (transaction) => {
      await transaction.unsafe(contents);
      await transaction`
        INSERT INTO schema_migrations (filename, checksum)
        VALUES (${filename}, ${checksum})
      `;
    });

    console.log(`Applied: ${filename}`);
  }
} finally {
  await sql`SELECT pg_advisory_unlock(hashtext('adwmi-migrations'))`.catch(() => undefined);
  await sql.end();
}
