import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { PGlite } from "@electric-sql/pglite";

const migrationFiles = [
  "drizzle/0000_public_foundation.sql",
  "drizzle/0001_complete_platform.sql",
  "drizzle/0002_platform.sql",
  "drizzle/0003_service_pages.sql",
  "drizzle/0004_ministry_pages.sql",
  "drizzle/0005_testimony_media.sql",
  "drizzle/0006_cms_content.sql",
  "drizzle/0007_event_registration_form.sql",
  "drizzle/0008_event_stream_url.sql",
];

test("migration chain creates the complete platform schema", async () => {
  const client = new PGlite();

  try {
    for (const file of migrationFiles) {
      const sql = (await readFile(file, "utf8"))
        .split("\n")
        .filter((line) => !line.includes("CREATE EXTENSION IF NOT EXISTS pgcrypto"))
        .join("\n");
      await client.exec(sql);
    }

    const { rows: tables } = await client.query(`
      SELECT table_name
      FROM information_schema.tables
      WHERE table_schema = 'public' AND table_type = 'BASE TABLE'
      ORDER BY table_name
    `);
    assert.equal(tables.length, 61);

    const { rows: columns } = await client.query(`
      SELECT column_name
      FROM information_schema.columns
      WHERE table_name = 'users'
    `);
    const names = columns.map((column) => column.column_name);
    assert.ok(names.includes("password_hash"));
    assert.ok(names.includes("status"));

    const { rows: testimonyColumns } = await client.query(`
      SELECT column_name
      FROM information_schema.columns
      WHERE table_name = 'service_testimonies'
    `);
    const testimonyNames = testimonyColumns.map((column) => column.column_name);
    assert.ok(testimonyNames.includes("residence"));
    assert.ok(testimonyNames.includes("image_url"));
    assert.ok(testimonyNames.includes("image_key"));

    const { rows: eventColumns } = await client.query(`
      SELECT column_name
      FROM information_schema.columns
      WHERE table_name = 'events'
    `);
    const eventNames = eventColumns.map((column) => column.column_name);
    assert.ok(eventNames.includes("stream_url"));
    assert.ok(eventNames.includes("registration_fields"));

    const { rows: indexes } = await client.query(`
      SELECT indexname FROM pg_indexes WHERE schemaname = 'public'
    `);
    const indexNames = indexes.map((index) => index.indexname);
    assert.ok(indexNames.includes("newsletter_subscriptions_email_uidx"));
    assert.ok(indexNames.includes("media_objects_object_key_uidx"));
  } finally {
    await client.close();
  }
});
