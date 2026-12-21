import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("role definitions only grant declared permissions", async () => {
  const data = JSON.parse(await readFile("src/lib/permissions.json", "utf8"));
  const declared = new Set(data.permissions);

  for (const [role, granted] of Object.entries(data.roles)) {
    assert.ok(role.length > 0, "role name is required");
    for (const permission of granted) {
      assert.ok(permission === "*" || declared.has(permission), `${role} has unknown permission ${permission}`);
    }
  }

  assert.ok(data.roles.super_admin.includes("*"));
  assert.ok(data.roles.editor.includes("content:write"));
  assert.ok(!data.roles.viewer.includes("content:write"));
});
