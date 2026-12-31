import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import path from "node:path";
import test from "node:test";
import { pathToFileURL } from "node:url";
import { getTableConfig } from "drizzle-orm/pg-core";

const root = process.cwd();

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/")) {
      const base = path.join(root, "src", specifier.slice(2));
      for (const candidate of [`${base}.ts`, `${base}.tsx`, path.join(base, "index.ts")]) {
        try {
          return nextResolve(pathToFileURL(candidate).href, context);
        } catch {
          // try next candidate
        }
      }
    }
    try {
      return nextResolve(specifier, context);
    } catch (error) {
      if (
        (specifier.startsWith("./") || specifier.startsWith("../")) &&
        context.parentURL?.startsWith("file:")
      ) {
        return nextResolve(new URL(`${specifier}.ts`, context.parentURL).href, context);
      }
      throw error;
    }
  },
});

const { getFields, inputSchema, parseFieldValue, resources } = await import(
  "../src/lib/admin/resources.ts"
);
const { formFieldsFor } = await import("../src/lib/admin/form-fields.ts");
const {
  TEXT_STATUS_OPTIONS,
  formatOptionLabel,
  optionsWithCurrent,
} = await import("../src/lib/admin/field-options.ts");
const schema = await import("../src/db/schema.ts");

function isStatusFieldName(name) {
  return name === "status" || name.endsWith("_status");
}

test("every status column in the database schema is exposed as an admin dropdown", () => {
  const resourceByTable = new Map(
    Object.entries(resources).map(([key, def]) => [def.table, key]),
  );
  let schemaStatusCount = 0;

  for (const exported of Object.values(schema)) {
    if (!exported || typeof exported !== "object" || !(Symbol.for("drizzle:Name") in exported)) {
      continue;
    }
    const resourceKey = resourceByTable.get(exported);
    if (!resourceKey) continue;

    const config = getTableConfig(exported);
    const fields = getFields(resourceKey);
    const formFields = formFieldsFor(resourceKey);

    for (const column of config.columns) {
      if (!isStatusFieldName(column.name)) continue;
      schemaStatusCount += 1;

      const key = Object.keys(exported).find((prop) => exported[prop] === column);
      const field = fields.find((item) => item.key === key);
      assert.ok(field, `${resourceKey}.${key} is present in getFields`);
      assert.ok(
        Array.isArray(field.options) && field.options.length >= 2,
        `${resourceKey}.${key} has dropdown options`,
      );
      assert.equal(new Set(field.options).size, field.options.length, "options are unique");
      assert.ok(
        field.defaultValue === undefined || field.options.includes(field.defaultValue),
        `${resourceKey}.${key} default (${field.defaultValue}) is one of its options`,
      );

      const formField = formFields.find((item) => item.key === key);
      assert.ok(formField, `${resourceKey}.${key} is editable in the form`);
      assert.deepEqual(formField.options, field.options);
      assert.equal(formField.defaultValue, field.defaultValue);
    }

    // Non-status Postgres enums (registration mode, visibility, contact method, etc.) also get dropdowns.
    for (const column of config.columns) {
      if (!Array.isArray(column.enumValues) || column.enumValues.length === 0) continue;
      const key = Object.keys(exported).find((prop) => exported[prop] === column);
      const field = fields.find((item) => item.key === key);
      assert.deepEqual(field?.options, [...column.enumValues]);
      assert.equal(field?.strictOptions, true);
    }
  }

  // 34 status columns exist across all tables mapped to admin resources.
  assert.equal(schemaStatusCount, 34);
});

test("every text-backed status column in resources is catalogued and non-strict", () => {
  let textStatusCount = 0;

  for (const resourceKey of Object.keys(resources)) {
    for (const field of getFields(resourceKey)) {
      if (field.virtual || !isStatusFieldName(field.name)) continue;
      if (field.sqlType === "text") {
        textStatusCount += 1;
        assert.equal(field.strictOptions, false, `${resourceKey}.${field.key} is non-strict`);
        assert.deepEqual(
          field.options,
          TEXT_STATUS_OPTIONS[resourceKey]?.[field.key],
          `${resourceKey}.${field.key} uses curated text status options`,
        );
      } else {
        assert.equal(field.strictOptions, true, `${resourceKey}.${field.key} is a database enum`);
      }
    }
  }

  assert.equal(textStatusCount, 17);

  // Catalog entries never reference unknown resources or non-text-status fields.
  for (const [resourceKey, byField] of Object.entries(TEXT_STATUS_OPTIONS)) {
    assert.ok(resources[resourceKey], `catalog resource ${resourceKey} exists`);
    const fields = getFields(resourceKey);
    for (const [fieldKey, options] of Object.entries(byField)) {
      const field = fields.find((item) => item.key === fieldKey);
      assert.ok(field, `catalog field ${resourceKey}.${fieldKey} exists`);
      assert.equal(field.sqlType, "text");
      assert.ok(isStatusFieldName(field.name));
      assert.ok(Array.isArray(options) && options.length >= 2);
      for (const option of options) {
        assert.match(option, /^[a-z0-9]+(_[a-z0-9]+)*$/);
      }
    }
  }
});

test("postgres enum statuses validate strictly while text statuses allow legacy values", () => {
  // Real pgEnum columns reject unknown values.
  assert.equal(inputSchema("pages", "update").safeParse({ status: "published" }).success, true);
  assert.equal(inputSchema("pages", "update").safeParse({ status: "pending_review" }).success, true);
  assert.equal(inputSchema("pages", "update").safeParse({ status: "bogus" }).success, false);

  assert.equal(inputSchema("users", "update").safeParse({ status: "suspended" }).success, true);
  assert.equal(inputSchema("users", "update").safeParse({ status: "published" }).success, false);

  assert.equal(
    inputSchema("contact-submissions", "update").safeParse({ status: "in_progress" }).success,
    true,
  );
  assert.equal(
    inputSchema("contact-submissions", "update").safeParse({ status: "draft" }).success,
    false,
  );

  assert.equal(inputSchema("events", "update").safeParse({ registrationMode: "internal" }).success, true);
  assert.equal(inputSchema("events", "update").safeParse({ registrationMode: "post" }).success, false);

  // Text status columns offer dropdown options but do not break previously stored custom values.
  const eventRegField = getFields("event-registrations").find((field) => field.key === "status");
  assert.deepEqual(eventRegField.options, [
    "registered",
    "waitlisted",
    "attended",
    "cancelled",
  ]);
  assert.equal(inputSchema("event-registrations", "update").safeParse({ status: "cancelled" }).success, true);
  assert.equal(inputSchema("event-registrations", "update").safeParse({ status: "custom_legacy" }).success, true);
  assert.equal(parseFieldValue(eventRegField, "custom_legacy"), "custom_legacy");

  // Plain text fields are not turned into dropdowns.
  for (const key of ["pages", "events", "members", "donations"]) {
    const nonStatus = getFields(key).filter(
      (field) => !field.virtual && !isStatusFieldName(field.name) && field.sqlType === "text",
    );
    for (const field of nonStatus) {
      assert.equal(field.options, undefined, `${key}.${field.key} stays a free-text input`);
    }
  }
});

test("option labels are human readable and current values are preserved", () => {
  assert.equal(formatOptionLabel("pending_review"), "Pending review");
  assert.equal(formatOptionLabel("in_progress"), "In progress");
  assert.equal(formatOptionLabel("active"), "Active");
  assert.equal(formatOptionLabel("password_reset"), "Password reset");

  assert.deepEqual(optionsWithCurrent(["draft", "published"], "draft"), ["draft", "published"]);
  assert.deepEqual(optionsWithCurrent(["draft", "published"], "legacy"), [
    "draft",
    "published",
    "legacy",
  ]);
  assert.deepEqual(optionsWithCurrent(["draft", "published"], ""), ["draft", "published"]);
  assert.deepEqual(optionsWithCurrent(["draft", "published"], null), ["draft", "published"]);
});
