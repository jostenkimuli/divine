import { z } from "zod";

export const TYPOGRAPHY_SETTING_KEY = "typography";

export const FONT_KEYS = [
  "inter",
  "open-sans",
  "lato",
  "montserrat",
  "source-sans",
  "nunito",
  "dm-sans",
  "raleway",
  "poppins",
  "playfair",
  "lora",
  "merriweather",
  "cormorant",
  "eb-garamond",
  "libre-baskerville",
  "dm-serif",
  "crimson",
] as const;

export type FontKey = (typeof FONT_KEYS)[number];
export type FontCategory = "serif" | "sans-serif";

export type FontOption = {
  key: FontKey;
  label: string;
  category: FontCategory;
  blurb: string;
  cssVariable: string;
};

export const FONT_OPTIONS: readonly FontOption[] = [
  { key: "inter", label: "Inter", category: "sans-serif", blurb: "Clean, modern all-purpose sans-serif", cssVariable: "--font-family-inter" },
  { key: "open-sans", label: "Open Sans", category: "sans-serif", blurb: "Friendly, highly legible body font", cssVariable: "--font-family-open-sans" },
  { key: "lato", label: "Lato", category: "sans-serif", blurb: "Warm, humanist sans-serif", cssVariable: "--font-family-lato" },
  { key: "montserrat", label: "Montserrat", category: "sans-serif", blurb: "Geometric, confident sans-serif", cssVariable: "--font-family-montserrat" },
  { key: "source-sans", label: "Source Sans 3", category: "sans-serif", blurb: "Clear, neutral sans-serif for reading", cssVariable: "--font-family-source-sans" },
  { key: "nunito", label: "Nunito", category: "sans-serif", blurb: "Soft, rounded, welcoming sans-serif", cssVariable: "--font-family-nunito" },
  { key: "dm-sans", label: "DM Sans", category: "sans-serif", blurb: "Contemporary geometric sans-serif", cssVariable: "--font-family-dm-sans" },
  { key: "raleway", label: "Raleway", category: "sans-serif", blurb: "Stylish, airy sans-serif for titles and menus", cssVariable: "--font-family-raleway" },
  { key: "poppins", label: "Poppins", category: "sans-serif", blurb: "Rounded geometric sans-serif with character", cssVariable: "--font-family-poppins" },
  { key: "playfair", label: "Playfair Display", category: "serif", blurb: "Classic, high-contrast editorial serif", cssVariable: "--font-family-playfair" },
  { key: "lora", label: "Lora", category: "serif", blurb: "Warm serif that reads beautifully at any size", cssVariable: "--font-family-lora" },
  { key: "merriweather", label: "Merriweather", category: "serif", blurb: "Traditional book serif with strong presence", cssVariable: "--font-family-merriweather" },
  { key: "cormorant", label: "Cormorant Garamond", category: "serif", blurb: "Refined, graceful display serif", cssVariable: "--font-family-cormorant" },
  { key: "eb-garamond", label: "EB Garamond", category: "serif", blurb: "Timeless, literary Renaissance serif", cssVariable: "--font-family-eb-garamond" },
  { key: "libre-baskerville", label: "Libre Baskerville", category: "serif", blurb: "Crisp, dignified classic serif", cssVariable: "--font-family-libre-baskerville" },
  { key: "dm-serif", label: "DM Serif Display", category: "serif", blurb: "Bold, modern headline serif", cssVariable: "--font-family-dm-serif" },
  { key: "crimson", label: "Crimson Pro", category: "serif", blurb: "Elegant serif well suited to scripture and quotes", cssVariable: "--font-family-crimson" },
];

export const fontKeySchema = z.enum(FONT_KEYS);

export const typographySettingsSchema = z
  .object({
    body: fontKeySchema,
    headings: fontKeySchema,
    navigation: fontKeySchema,
    buttons: fontKeySchema,
  })
  .strict();

export type TypographySettings = z.infer<typeof typographySettingsSchema>;
export type TypographyRole = keyof TypographySettings;

export const DEFAULT_TYPOGRAPHY: TypographySettings = {
  body: "inter",
  headings: "playfair",
  navigation: "inter",
  buttons: "inter",
};

export const TYPOGRAPHY_ROLES: Array<{
  role: TypographyRole;
  label: string;
  description: string;
}> = [
  {
    role: "body",
    label: "Body text",
    description: "Paragraphs, descriptions, addresses and general reading text across the website.",
  },
  {
    role: "headings",
    label: "Headings & titles",
    description: "Page titles, hero headlines, section headings, card titles and the ministry wordmark.",
  },
  {
    role: "navigation",
    label: "Navigation menu",
    description: "Header menu links, dropdown menus and the mobile navigation menu.",
  },
  {
    role: "buttons",
    label: "Buttons & actions",
    description: "Buttons, submit controls and header action links such as Watch and Give.",
  },
];

const CSS_VARIABLE_BY_FONT = new Map<string, string>(
  FONT_OPTIONS.map((option) => [option.key, option.cssVariable]),
);

const DEFAULT_CSS_VARIABLE_BY_FONT = new Map<string, string>([
  ["inter", "--font-family-inter"],
  ["playfair", "--font-family-playfair"],
]);

export function normalizeFontKey(value: unknown, fallback: FontKey): FontKey {
  if (typeof value === "string" && CSS_VARIABLE_BY_FONT.has(value)) {
    return value as FontKey;
  }
  return fallback;
}

// Safe on read: invalid or legacy values fall back per role, never throwing.
export function normalizeTypographySettings(value: unknown): TypographySettings {
  const raw = value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};

  return {
    body: normalizeFontKey(raw.body, DEFAULT_TYPOGRAPHY.body),
    headings: normalizeFontKey(raw.headings, DEFAULT_TYPOGRAPHY.headings),
    navigation: normalizeFontKey(raw.navigation, DEFAULT_TYPOGRAPHY.navigation),
    buttons: normalizeFontKey(raw.buttons, DEFAULT_TYPOGRAPHY.buttons),
  };
}

export function fontCssVariable(key: FontKey): string {
  return CSS_VARIABLE_BY_FONT.get(key) ?? "--font-family-inter";
}

// Only whitelisted cssVariable strings from FONT_OPTIONS are interpolated into CSS;
// database strings are never written raw into a <style> tag.
export function buildTypographyCss(settings: TypographySettings): string {
  const normalized = normalizeTypographySettings(settings);
  const bodyVar = CSS_VARIABLE_BY_FONT.get(normalized.body) ?? DEFAULT_CSS_VARIABLE_BY_FONT.get("inter");
  const headingVar = CSS_VARIABLE_BY_FONT.get(normalized.headings) ?? DEFAULT_CSS_VARIABLE_BY_FONT.get("playfair");
  const navVar = CSS_VARIABLE_BY_FONT.get(normalized.navigation) ?? DEFAULT_CSS_VARIABLE_BY_FONT.get("inter");
  const buttonVar = CSS_VARIABLE_BY_FONT.get(normalized.buttons) ?? DEFAULT_CSS_VARIABLE_BY_FONT.get("inter");

  return `html:root{--font-sans:var(${bodyVar});--font-display:var(${headingVar});--font-nav:var(${navVar});--font-button:var(${buttonVar});}`;
}
