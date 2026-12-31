import { readFile } from "node:fs/promises";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { drizzle as drizzlePglite } from "drizzle-orm/pglite";
import { drizzle as drizzlePostgres } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "@/db/schema";
import { seedDatabase } from "@/db/seed";

const migrationFiles = [
  "0000_public_foundation.sql",
  "0001_complete_platform.sql",
  "0002_platform.sql",
  "0003_service_pages.sql",
  "0004_ministry_pages.sql",
  "0005_testimony_media.sql",
  "0006_cms_content.sql",
  "0007_event_registration_form.sql",
  "0008_event_stream_url.sql",
];

function createPostgresDatabase(url: string) {
  const client = postgres(url, {
    max: 5,
    idle_timeout: 20,
    connect_timeout: 10,
  });

  return drizzlePostgres(client, { schema });
}

export type Database = ReturnType<typeof createPostgresDatabase>;

const globalDatabase = globalThis as typeof globalThis & {
  __adwmiDatabase?: Database;
  __adwmiDatabasePromise?: Promise<Database>;
};

async function createLocalDatabase() {
  const client = new PGlite();

  for (const filename of migrationFiles) {
    const sql = (await readFile(path.join(process.cwd(), "drizzle", filename), "utf8"))
      .split("\n")
      .filter((line) => !line.includes("CREATE EXTENSION IF NOT EXISTS pgcrypto"))
      .join("\n");
    await client.exec(sql);
  }

  const database = drizzlePglite(client, { schema }) as unknown as Database;
  await seedDatabase(database);
  return database;
}

export async function getDatabase(): Promise<Database> {
  if (globalDatabase.__adwmiDatabase) {
    return globalDatabase.__adwmiDatabase;
  }

  if (!globalDatabase.__adwmiDatabasePromise) {
    globalDatabase.__adwmiDatabasePromise = (async () => {
      const url = process.env.DATABASE_URL;

      if (!url) {
        if (process.env.NODE_ENV === "production") {
          throw new Error("DATABASE_URL is required in production.");
        }
        return createLocalDatabase();
      }

      return createPostgresDatabase(url);
    })()
      .then((database) => {
        globalDatabase.__adwmiDatabase = database;
        return database;
      })
      .catch((error) => {
        globalDatabase.__adwmiDatabasePromise = undefined;
        throw error;
      });
  }

  return globalDatabase.__adwmiDatabasePromise;
}

export async function getOptionalDatabase(): Promise<Database | null> {
  try {
    return await getDatabase();
  } catch {
    return null;
  }
}
