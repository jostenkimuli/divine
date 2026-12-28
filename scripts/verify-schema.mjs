import { PGlite } from "@electric-sql/pglite";
import { readFile } from "node:fs/promises";

const client = new PGlite();
const processSql = (sql) =>
  sql
    .split("\n")
    .filter((line) => !line.includes("CREATE EXTENSION IF NOT EXISTS pgcrypto"))
    .join("\n");

for (const filename of [
  "drizzle/0000_public_foundation.sql",
  "drizzle/0001_complete_platform.sql",
  "drizzle/0002_platform.sql",
  "drizzle/0003_service_pages.sql",
  "drizzle/0004_ministry_pages.sql",
  "drizzle/0005_testimony_media.sql",
  "drizzle/0006_cms_content.sql",
  "drizzle/0007_event_registration_form.sql",
]) {
  await client.exec(processSql(await readFile(filename, "utf8")));
}

const { rows } = await client.query(`
  SELECT table_name
  FROM information_schema.tables
  WHERE table_schema = 'public' AND table_type = 'BASE TABLE'
  ORDER BY table_name
`);

console.log(`Verified ${rows.length} tables`);
await client.close();
