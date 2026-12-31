import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const {
  buildTypographyCss,
  DEFAULT_TYPOGRAPHY,
  FONT_KEYS,
  FONT_OPTIONS,
  fontCssVariable,
  normalizeTypographySettings,
  typographySettingsSchema,
} = await import("../src/lib/typography.ts");

test("font catalog is complete, unique, and aligned with FONT_KEYS", () => {
  assert.equal(FONT_OPTIONS.length, FONT_KEYS.length);
  assert.equal(new Set(FONT_OPTIONS.map((option) => option.key)).size, FONT_KEYS.length);
  assert.equal(new Set(FONT_OPTIONS.map((option) => option.cssVariable)).size, FONT_KEYS.length);

  for (const key of FONT_KEYS) {
    assert.ok(FONT_OPTIONS.some((option) => option.key === key), `catalog entry exists for ${key}`);
    assert.match(fontCssVariable(key), /^--font-family-[a-z0-9-]+$/);
  }

  for (const option of FONT_OPTIONS) {
    assert.ok(["serif", "sans-serif"].includes(option.category));
    assert.equal(option.cssVariable, `--font-family-${option.key}`);
  }
});

test("typographySettingsSchema accepts only whitelisted fonts for all four roles", () => {
  const valid = {
    body: "lora",
    headings: "cormorant",
    navigation: "montserrat",
    buttons: "open-sans",
  };
  assert.deepEqual(typographySettingsSchema.parse(valid), valid);

  // Arbitrary system fonts, CSS injection, missing roles and extra roles are rejected.
  assert.equal(typographySettingsSchema.safeParse({ ...valid, body: "Comic Sans MS" }).success, false);
  assert.equal(
    typographySettingsSchema.safeParse({ ...valid, headings: "x);}body{display:none" }).success,
    false,
  );
  assert.equal(typographySettingsSchema.safeParse({ ...valid, footer: "lora" }).success, false);

  const partial = { body: "lora", headings: "cormorant", navigation: "montserrat" };
  assert.equal(typographySettingsSchema.safeParse(partial).success, false);
});

test("normalizeTypographySettings falls back per role on bad or legacy data", () => {
  assert.deepEqual(normalizeTypographySettings(null), DEFAULT_TYPOGRAPHY);
  assert.deepEqual(normalizeTypographySettings("broken"), DEFAULT_TYPOGRAPHY);
  assert.deepEqual(normalizeTypographySettings(["lora"]), DEFAULT_TYPOGRAPHY);
  assert.deepEqual(normalizeTypographySettings({}), DEFAULT_TYPOGRAPHY);

  assert.deepEqual(
    normalizeTypographySettings({ body: "merriweather", headings: "not-a-font", buttons: 42 }),
    {
      body: "merriweather",
      headings: DEFAULT_TYPOGRAPHY.headings,
      navigation: DEFAULT_TYPOGRAPHY.navigation,
      buttons: DEFAULT_TYPOGRAPHY.buttons,
    },
  );
});

test("buildTypographyCss maps roles to CSS variables using only whitelisted catalog tokens", () => {
  const css = buildTypographyCss({
    body: "lora",
    headings: "libre-baskerville",
    navigation: "raleway",
    buttons: "nunito",
  });

  assert.equal(
    css,
    "html:root{--font-sans:var(--font-family-lora);--font-display:var(--font-family-libre-baskerville);--font-nav:var(--font-family-raleway);--font-button:var(--font-family-nunito);}",
  );

  const malicious = buildTypographyCss({
    ...DEFAULT_TYPOGRAPHY,
    body: "inter;} </style><script>alert(1)</script>",
  });
  assert.equal(malicious.includes("<"), false);
  assert.equal(malicious.includes("script"), false);
  assert.equal(malicious, buildTypographyCss(DEFAULT_TYPOGRAPHY));
});

test("every catalog cssVariable is registered in src/lib/fonts.ts and on fontVariableClasses", async () => {
  const source = await readFile("src/lib/fonts.ts", "utf8");
  for (const option of FONT_OPTIONS) {
    assert.ok(
      source.includes(`variable: "${option.cssVariable}"`),
      `${option.cssVariable} declared via next/font variable option`,
    );
  }

  const classesBlock = source.match(/export const fontVariableClasses = \[([\s\S]*?)\]\.join/);
  assert.ok(classesBlock, "fontVariableClasses array exported");
  const classRefs = classesBlock[1].match(/[a-zA-Z]+\.variable/g) ?? [];
  assert.equal(classRefs.length, FONT_OPTIONS.length);
});
