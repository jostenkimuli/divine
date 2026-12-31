import { randomBytes, scryptSync } from "node:crypto";
import { readFile } from "node:fs/promises";
import postgres from "postgres";
import { seedCmsContent } from "./seed-cms.mjs";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  console.error("DATABASE_URL is required to seed the database.");
  process.exit(1);
}

const bootstrap = JSON.parse(await readFile("src/lib/bootstrap-data.json", "utf8"));
const permissions = JSON.parse(await readFile("src/lib/permissions.json", "utf8"));
const cmsData = JSON.parse(await readFile("src/lib/cms-seed-data.json", "utf8"));
const sql = postgres(databaseUrl, { max: 1 });

function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

try {
  for (const key of permissions.permissions) {
    await sql`
      INSERT INTO permissions (key, description)
      VALUES (${key}, ${`Allows ${key.replace(":", " ")} operations.`})
      ON CONFLICT (key) DO NOTHING
    `;
  }

  for (const name of Object.keys(permissions.roles)) {
    await sql`
      INSERT INTO roles (name, description)
      VALUES (${name}, ${`${name.replaceAll("_", " ")} role.`})
      ON CONFLICT (name) DO NOTHING
    `;
  }

  for (const [name, keys] of Object.entries(permissions.roles)) {
    for (const key of keys) {
      if (key === "*") continue;
      await sql`
        INSERT INTO role_permissions (role_id, permission_id)
        SELECT r.id, p.id FROM roles r, permissions p
        WHERE r.name = ${name} AND p.key = ${key}
        ON CONFLICT DO NOTHING
      `;
    }
  }

  const adminEmail = (
    process.env.ADMIN_EMAIL ??
    (process.env.NODE_ENV === "production" ? undefined : "admin@adwmi.local")
  )?.toLowerCase();

  if (adminEmail) {
    const adminPassword = process.env.ADMIN_PASSWORD;
    if (!adminPassword && process.env.NODE_ENV === "production") {
      throw new Error("ADMIN_PASSWORD is required when seeding production.");
    }

    const [existing] = await sql`SELECT id, password_hash FROM users WHERE email = ${adminEmail}`;
    let adminId = existing?.id;

    if (!adminId) {
      const [created] = await sql`
        INSERT INTO users (email, display_name, password_hash, status, email_verified_at)
        VALUES (
          ${adminEmail},
          ${process.env.ADMIN_DISPLAY_NAME ?? "Ministry Administrator"},
          ${hashPassword(adminPassword ?? "ChangeMe123!")},
          'active',
          now()
        )
        RETURNING id
      `;
      adminId = created.id;
    }

    await sql`
      INSERT INTO user_roles (user_id, role_id)
      SELECT ${adminId}, r.id FROM roles r WHERE r.name = 'super_admin'
      ON CONFLICT DO NOTHING
    `;
  }

  const organization = bootstrap.organization;
  const settings = [
    ["organization", organization],
    ["description", cmsData.settings?.description ?? organization.description],
    ["languages", organization.languages],
    ["vision", organization.vision],
    ["mission", organization.mission],
    ["timezoneLabel", cmsData.settings?.timezoneLabel ?? "East Africa Time (EAT)"],
    ["typography", { body: "inter", headings: "playfair", navigation: "inter", buttons: "inter" }],
  ];

  for (const [key, value] of settings) {
    await sql`
      INSERT INTO site_settings (setting_key, setting_value, is_public)
      VALUES (${key}, ${sql.json(value)}, true)
      ON CONFLICT (setting_key) DO NOTHING
    `;
  }

  for (const schedule of bootstrap.schedules) {
    const [existing] = await sql`
      SELECT id FROM service_schedules
      WHERE title = ${schedule.title}
        AND day_of_week = ${schedule.dayOfWeek}
        AND start_time = ${schedule.startTime}
    `;
    if (existing) continue;

    await sql`
      INSERT INTO service_schedules (
        title, day_of_week, start_time, end_time, venue, description,
        is_active, sort_order, timezone, needs_review
      )
      VALUES (
        ${schedule.title}, ${schedule.dayOfWeek}, ${schedule.startTime},
        ${schedule.endTime ?? null}, ${schedule.venue ?? null}, ${schedule.description ?? null},
        true, ${schedule.sortOrder ?? 0}, ${organization.timezone},
        ${schedule.needsReview ?? false}
      )
    `;
  }

  for (const ministry of bootstrap.ministries) {
    await sql`
      INSERT INTO ministries (slug, name, description, meeting_details, status)
      VALUES (
        ${ministry.slug}, ${ministry.name}, ${ministry.description},
        ${ministry.meetingDetails ?? null}, 'published'
      )
      ON CONFLICT (slug) DO NOTHING
    `;
  }

  for (const fund of bootstrap.funds) {
    await sql`
      INSERT INTO funds (code, name, is_restricted, is_active)
      VALUES (${fund.code}, ${fund.name}, ${fund.isRestricted}, true)
      ON CONFLICT (code) DO NOTHING
    `;
  }

  await seedCmsContent(sql, bootstrap, cmsData);

  console.log("Database seed complete.");
} finally {
  await sql.end();
}
