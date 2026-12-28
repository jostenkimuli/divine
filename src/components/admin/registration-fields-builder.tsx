"use client";

import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { useState } from "react";

export type RegistrationFieldType = "text" | "tel" | "email" | "textarea" | "select" | "checkbox";

export type RegistrationFieldDef = {
  key: string;
  label: string;
  type: RegistrationFieldType;
  required?: boolean;
  placeholder?: string;
  options?: string[];
};

const TYPES: { value: RegistrationFieldType; label: string }[] = [
  { value: "text", label: "Text" },
  { value: "tel", label: "Phone" },
  { value: "email", label: "Email" },
  { value: "textarea", label: "Long text" },
  { value: "select", label: "Select" },
  { value: "checkbox", label: "Checkbox" },
];

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 40);
}

function normalize(initial: unknown): RegistrationFieldDef[] {
  if (!Array.isArray(initial)) return [];
  return initial.flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const record = item as Record<string, unknown>;
    const label = typeof record.label === "string" ? record.label : "";
    const key = typeof record.key === "string" && record.key ? record.key : slugify(label);
    const type = TYPES.some((t) => t.value === record.type) ? (record.type as RegistrationFieldType) : "text";
    if (!label && !key) return [];
    return [{
      key,
      label,
      type,
      required: Boolean(record.required),
      placeholder: typeof record.placeholder === "string" ? record.placeholder : "",
      options: Array.isArray(record.options) ? record.options.filter((o): o is string => typeof o === "string") : [],
    }];
  });
}

export function RegistrationFieldsBuilder({
  name,
  initial,
}: {
  name: string;
  initial: unknown;
}) {
  const [fields, setFields] = useState<RegistrationFieldDef[]>(() => normalize(initial));

  function update(index: number, patch: Partial<RegistrationFieldDef>) {
    setFields((current) => current.map((field, i) => (i === index ? { ...field, ...patch } : field)));
  }

  function addField() {
    setFields((current) => [
      ...current,
      { key: `field_${current.length + 1}`, label: "", type: "text", required: false, placeholder: "", options: [] },
    ]);
  }

  function remove(index: number) {
    setFields((current) => current.filter((_, i) => i !== index));
  }

  function move(index: number, direction: -1 | 1) {
    setFields((current) => {
      const next = [...current];
      const target = index + direction;
      if (target < 0 || target >= next.length) return current;
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return next;
    });
  }

  const cleaned = fields.map((field) => ({
    key: field.key || slugify(field.label),
    label: field.label,
    type: field.type,
    required: Boolean(field.required),
    ...(field.placeholder ? { placeholder: field.placeholder } : {}),
    ...(field.type === "select" ? { options: (field.options ?? []).map((o) => o.trim()).filter(Boolean) } : {}),
  })).filter((field) => field.label || field.key);

  return (
    <div className="space-y-4 rounded-lg border border-line bg-ivory/40 p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-navy">Custom registration fields</p>
          <p className="mt-1 text-xs leading-5 text-muted">
            Add extra questions for this event. Built-in fields (name, phone, WhatsApp, email, place of residence, consent) are already included.
          </p>
        </div>
        <button
          type="button"
          onClick={addField}
          className="inline-flex items-center gap-2 rounded-md border border-line bg-white px-3 py-2 text-xs font-bold text-navy hover:bg-gold-pale"
        >
          <Plus className="size-3.5" aria-hidden="true" />
          Add field
        </button>
      </div>

      {fields.length === 0 ? (
        <p className="rounded-md border border-dashed border-line bg-white px-4 py-5 text-sm text-muted">
          No custom fields yet. The registration form will use the built-in fields only.
        </p>
      ) : (
        <div className="space-y-3">
          {fields.map((field, index) => (
            <div key={index} className="rounded-lg border border-line bg-white p-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="text-xs font-semibold text-navy">Label</span>
                  <input
                    value={field.label}
                    onChange={(e) => {
                      const label = e.target.value;
                      const patch: Partial<RegistrationFieldDef> = { label };
                      if (!field.key || field.key === slugify(field.label) || field.key.startsWith("field_")) {
                        patch.key = slugify(label) || field.key;
                      }
                      update(index, patch);
                    }}
                    className="mt-1 w-full rounded-md border border-line px-3 py-2 text-sm"
                    placeholder="e.g. Church name"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-navy">Field key</span>
                  <input
                    value={field.key}
                    onChange={(e) => update(index, { key: slugify(e.target.value) })}
                    className="mt-1 w-full rounded-md border border-line px-3 py-2 font-mono text-sm"
                    placeholder="church_name"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-navy">Type</span>
                  <select
                    value={field.type}
                    onChange={(e) => update(index, { type: e.target.value as RegistrationFieldType })}
                    className="mt-1 w-full rounded-md border border-line bg-white px-3 py-2 text-sm"
                  >
                    {TYPES.map((type) => (
                      <option key={type.value} value={type.value}>{type.label}</option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-navy">Placeholder (optional)</span>
                  <input
                    value={field.placeholder ?? ""}
                    onChange={(e) => update(index, { placeholder: e.target.value })}
                    className="mt-1 w-full rounded-md border border-line px-3 py-2 text-sm"
                  />
                </label>
              </div>

              {field.type === "select" ? (
                <label className="mt-3 block">
                  <span className="text-xs font-semibold text-navy">Options (one per line)</span>
                  <textarea
                    value={(field.options ?? []).join("\n")}
                    onChange={(e) => update(index, { options: e.target.value.split(/\r?\n/) })}
                    rows={3}
                    className="mt-1 w-full rounded-md border border-line px-3 py-2 text-sm"
                    placeholder={"Option A\nOption B"}
                  />
                </label>
              ) : null}

              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <label className="inline-flex items-center gap-2 text-sm text-navy">
                  <input
                    type="checkbox"
                    checked={Boolean(field.required)}
                    onChange={(e) => update(index, { required: e.target.checked })}
                    className="size-4 rounded border-line accent-burgundy"
                  />
                  Required
                </label>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => move(index, -1)} className="rounded-md border border-line p-2 text-muted hover:bg-ivory" aria-label="Move field up">
                    <ArrowUp className="size-4" />
                  </button>
                  <button type="button" onClick={() => move(index, 1)} className="rounded-md border border-line p-2 text-muted hover:bg-ivory" aria-label="Move field down">
                    <ArrowDown className="size-4" />
                  </button>
                  <button type="button" onClick={() => remove(index)} className="inline-flex items-center gap-1.5 rounded-md border border-red-200 px-2.5 py-2 text-xs font-bold text-red-700 hover:bg-red-50">
                    <Trash2 className="size-3.5" aria-hidden="true" />
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <input type="hidden" name={name} value={JSON.stringify(cleaned)} />
    </div>
  );
}
