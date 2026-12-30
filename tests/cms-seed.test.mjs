import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { seedCmsContent } from "../scripts/seed-cms.mjs";

function createPgLiteSql(client) {
  return async (strings, ...values) => {
    let text = strings[0];
    for (let index = 0; index < values.length; index += 1) {
      text += `$${index + 1}${strings[index + 1]}`;
    }
    const params = values.map((value) => (value instanceof Date ? value.toISOString() : value));
    const result = await client.query(text, params);
    return result.rows;
  };
}

async function runMigrations(client) {
  const files = (await readdir("drizzle")).filter((file) => file.endsWith(".sql")).sort();
  for (const file of files) {
    const sql = (await readFile(path.join("drizzle", file), "utf8"))
      .split("\n")
      .filter((line) => !line.includes("CREATE EXTENSION IF NOT EXISTS pgcrypto"))
      .join("\n");
    await client.exec(sql);
  }
}

test("production CMS seed populates every homepage block/item, stays idempotent and keeps admin edits", async () => {
  const client = new PGlite();

  try {
    await runMigrations(client);
    const sql = createPgLiteSql(client);
    const bootstrap = JSON.parse(await readFile("src/lib/bootstrap-data.json", "utf8"));
    const cmsData = JSON.parse(await readFile("src/lib/cms-seed-data.json", "utf8"));

    await seedCmsContent(sql, bootstrap, cmsData);

    const { rows: counts } = await client.query(`
      SELECT
        (SELECT COUNT(*)::int FROM content_blocks) AS blocks,
        (SELECT COUNT(*)::int FROM content_items) AS items,
        (SELECT COUNT(*)::int FROM ministry_pages) AS ministry_pages,
        (SELECT COUNT(*)::int FROM service_pages) AS service_pages,
        (SELECT COUNT(*)::int FROM media_links) AS media_links,
        (SELECT COUNT(*)::int FROM navigation_groups) AS nav_groups,
        (SELECT COUNT(*)::int FROM navigation_items) AS nav_items
    `);
    assert.equal(counts[0].blocks, cmsData.contentBlocks.length);
    assert.equal(counts[0].items, cmsData.contentItems.length);
    assert.equal(counts[0].ministry_pages, bootstrap.ministryPages.length);
    assert.equal(counts[0].service_pages, bootstrap.servicePages.length);
    assert.equal(counts[0].media_links, cmsData.mediaLinks.length);
    assert.equal(counts[0].nav_groups, cmsData.navigationGroups.length);
    assert.equal(counts[0].nav_items, cmsData.navigationItems.length);

    // Every CMS key read by the homepage must exist in published rows after seeding.
    const homePageSource = await readFile("src/app/page.tsx", "utf8");
    const contentKeys = [...homePageSource.matchAll(/getCmsContent\("([^"]+)"\)/g)].map((m) => m[1]);
    const itemKeys = [...homePageSource.matchAll(/getCms(?:Items|Labels)\("([^"]+)"/g)].map((m) => m[1]);
    assert.ok(contentKeys.length >= 10);
    assert.ok(itemKeys.length >= 5);

    for (const key of contentKeys) {
      const { rows } = await client.query(
        "SELECT status FROM content_blocks WHERE key = $1",
        [key],
      );
      assert.equal(rows.length, 1, `Expected one content block for ${key}`);
      assert.equal(rows[0].status, "published", `Expected ${key} to be published`);
    }

    for (const key of itemKeys) {
      const { rows } = await client.query(
        "SELECT COUNT(*)::int AS count FROM content_items WHERE content_key = $1 AND status = 'published'",
        [key],
      );
      assert.ok(rows[0].count > 0, `Expected published content items for ${key}`);
    }

    const { rows: labelRows } = await client.query(
      "SELECT label FROM content_items WHERE content_key = 'layout.labels' AND status = 'published'",
    );
    const seededLabels = new Set(labelRows.map((row) => row.label));
    for (const labelKey of Object.keys(cmsData.labelFallbacks["layout.labels"])) {
      assert.ok(seededLabels.has(labelKey), `Missing layout label ${labelKey}`);
    }

    // Simulate an admin editing a block, then re-running seed on a deploy.
    await client.query("UPDATE content_blocks SET title = $1 WHERE key = $2", [
      "Admin edited hero heading",
      "home.hero",
    ]);
    await seedCmsContent(sql, bootstrap, cmsData);

    const { rows: afterCounts } = await client.query(`
      SELECT
        (SELECT COUNT(*)::int FROM content_blocks) AS blocks,
        (SELECT COUNT(*)::int FROM content_items) AS items
    `);
    assert.equal(afterCounts[0].blocks, counts[0].blocks);
    assert.equal(afterCounts[0].items, counts[0].items);

    const { rows: edited } = await client.query(
      "SELECT title FROM content_blocks WHERE key = 'home.hero'",
    );
    assert.equal(edited[0].title, "Admin edited hero heading");
  } finally {
    await client.close();
  }
});
