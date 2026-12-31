"use client";

import { RotateCcw, Save, Type } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  DEFAULT_TYPOGRAPHY,
  FONT_OPTIONS,
  fontCssVariable,
  TYPOGRAPHY_ROLES,
  type FontKey,
  type TypographyRole,
  type TypographySettings,
} from "@/lib/typography";

const SANS_FONTS = FONT_OPTIONS.filter((option) => option.category === "sans-serif");
const SERIF_FONTS = FONT_OPTIONS.filter((option) => option.category === "serif");

function previewFont(key: FontKey): string {
  return `var(${fontCssVariable(key)})`;
}

export function TypographyForm({
  initialSettings,
  canWrite,
}: {
  initialSettings: TypographySettings;
  canWrite: boolean;
}) {
  const router = useRouter();
  const [settings, setSettings] = useState<TypographySettings>(initialSettings);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const isDirty = (Object.keys(DEFAULT_TYPOGRAPHY) as TypographyRole[]).some(
    (role) => settings[role] !== initialSettings[role],
  );

  function updateRole(role: TypographyRole, value: FontKey) {
    setSettings((current) => ({ ...current, [role]: value }));
    setMessage("");
    setError("");
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canWrite || busy) return;

    setBusy(true);
    setMessage("");
    setError("");

    try {
      const response = await fetch("/api/admin/typography", {
        method: "PUT",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const payload = await response.json().catch(() => null);

      if (!response.ok) {
        const details = Array.isArray(payload?.error?.details)
          ? payload.error.details.map((item: { message?: string }) => item.message).filter(Boolean).join(" ")
          : "";
        throw new Error(details || payload?.error?.message || "Font settings could not be saved.");
      }

      setMessage("Font settings saved. The updated fonts are now live across the website.");
      router.refresh();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Font settings could not be saved.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {!canWrite ? (
        <p className="rounded-lg border border-gold/30 bg-gold-pale px-4 py-3 text-sm text-navy">
          You can view the current font settings, but changing them requires the <code>settings:write</code> permission.
        </p>
      ) : null}

      <section className="grid gap-5 lg:grid-cols-2">
        {TYPOGRAPHY_ROLES.map(({ role, label, description }) => {
          const selectedKey = settings[role];
          const selectedLabel = FONT_OPTIONS.find((option) => option.key === selectedKey)?.label ?? selectedKey;

          return (
            <div key={role} className="rounded-xl border border-line bg-white p-5 shadow-card sm:p-6">
              <div className="flex items-start gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-gold-pale text-burgundy">
                  <Type className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-display text-lg font-semibold text-navy">{label}</h2>
                  <p className="mt-1 text-xs leading-5 text-muted">{description}</p>
                </div>
              </div>

              <label htmlFor={`typography-${role}`} className="mt-5 block text-sm font-semibold text-navy">
                Font family
              </label>
              <select
                id={`typography-${role}`}
                value={settings[role]}
                disabled={!canWrite || busy}
                onChange={(event) => updateRole(role, event.target.value as FontKey)}
                className="mt-1.5 w-full rounded-lg border border-line bg-white px-3 py-2.5 text-sm text-navy focus:border-gold disabled:bg-ivory disabled:text-muted"
              >
                <optgroup label="Sans-serif fonts">
                  {SANS_FONTS.map((font) => (
                    <option key={font.key} value={font.key}>
                      {font.label}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Serif fonts">
                  {SERIF_FONTS.map((font) => (
                    <option key={font.key} value={font.key}>
                      {font.label}
                    </option>
                  ))}
                </optgroup>
              </select>
              <p className="mt-2 text-xs text-muted">
                {FONT_OPTIONS.find((option) => option.key === selectedKey)?.blurb}
              </p>

              <div
                className="mt-4 rounded-lg border border-line/80 bg-ivory/60 p-4"
                style={{ fontFamily: previewFont(selectedKey) }}
              >
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted">
                  {selectedLabel} sample
                </p>
                {role === "headings" ? (
                  <p className="mt-2 text-2xl leading-tight font-semibold text-navy">
                    Annointed Divine Word Ministries
                  </p>
                ) : role === "body" ? (
                  <p className="mt-2 text-sm leading-6 text-navy/90">
                    Welcome to our church family. Join us for worship, the teaching of God&apos;s Word,
                    prayer and fellowship — everyone is welcome.
                  </p>
                ) : role === "navigation" ? (
                  <p className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm font-semibold text-navy">
                    <span>Home</span>
                    <span>About Us</span>
                    <span>Ministries</span>
                    <span>Services</span>
                    <span>Events</span>
                  </p>
                ) : (
                  <div className="mt-3 flex flex-wrap items-center gap-2.5">
                    <span className="inline-flex rounded-md bg-burgundy px-4 py-2 text-xs font-semibold text-white">
                      Plan a visit
                    </span>
                    <span className="inline-flex rounded-md border border-navy/20 bg-white px-4 py-2 text-xs font-semibold text-navy">
                      Watch live
                    </span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </section>

      <section className="overflow-hidden rounded-xl border border-line bg-white shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-ivory/70 px-5 py-3 sm:px-6">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-burgundy">Live page preview</p>
          <p className="text-xs text-muted">Updates as you choose fonts — click Save to publish.</p>
        </div>

        <div className="p-5 sm:p-8">
          <div className="overflow-hidden rounded-lg border border-line">
            <div className="flex items-center justify-between gap-4 bg-navy px-5 py-3 text-white">
              <span className="text-xs font-bold tracking-wide">ADWMI</span>
              <div
                className="hidden flex-wrap items-center gap-4 text-xs font-semibold sm:flex"
                style={{ fontFamily: previewFont(settings.navigation) }}
              >
                <span>Home</span>
                <span>About</span>
                <span>Ministries</span>
                <span>Worship</span>
                <span>Events</span>
              </div>
              <span
                className="rounded-md bg-burgundy px-3 py-1.5 text-xs font-semibold"
                style={{ fontFamily: previewFont(settings.buttons) }}
              >
                Give
              </span>
            </div>

            <div className="bg-ivory p-6 sm:p-10">
              <p
                className="text-[11px] font-bold uppercase tracking-[0.22em] text-burgundy"
                style={{ fontFamily: previewFont(settings.body) }}
              >
                Welcome to our church family
              </p>
              <p
                className="mt-3 max-w-2xl text-2xl leading-tight font-semibold text-navy sm:text-4xl"
                style={{ fontFamily: previewFont(settings.headings) }}
              >
                Annointed Divine Word Ministries International
              </p>
              <p
                className="mt-4 max-w-xl text-sm leading-7 text-navy/80 sm:text-base"
                style={{ fontFamily: previewFont(settings.body) }}
              >
                Experience vibrant worship, practical Bible teaching and a loving community in Kampala.
                Use this preview to compare how headings, paragraphs, menus and buttons work together.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <span
                  className="inline-flex items-center rounded-md bg-burgundy px-5 py-2.5 text-sm font-semibold text-white"
                  style={{ fontFamily: previewFont(settings.buttons) }}
                >
                  Plan a visit
                </span>
                <span
                  className="inline-flex items-center rounded-md border border-navy/20 bg-white px-5 py-2.5 text-sm font-semibold text-navy"
                  style={{ fontFamily: previewFont(settings.buttons) }}
                >
                  View service times
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {error ? (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {error}
        </p>
      ) : null}
      {message ? (
        <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          {message}
        </p>
      ) : null}

      {canWrite ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-white p-5 shadow-card">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-2 rounded-lg bg-navy px-5 py-2.5 text-sm font-bold text-white transition hover:bg-navy-light disabled:opacity-60"
            >
              <Save className="size-4" aria-hidden="true" />
              {busy ? "Saving…" : "Save font settings"}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                setSettings({ ...DEFAULT_TYPOGRAPHY });
                setMessage("");
                setError("");
              }}
              className="inline-flex items-center gap-2 rounded-lg border border-line px-4 py-2.5 text-sm font-semibold text-navy transition hover:bg-ivory disabled:opacity-60"
            >
              <RotateCcw className="size-4" aria-hidden="true" />
              Reset to defaults (Inter & Playfair)
            </button>
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-semibold text-burgundy hover:underline"
            >
              Open homepage in new tab →
            </a>
          </div>
          <p className="text-xs font-medium text-muted" aria-live="polite">
            {isDirty ? "You have unsaved font changes." : "All changes saved."}
          </p>
        </div>
      ) : null}
    </form>
  );
}
