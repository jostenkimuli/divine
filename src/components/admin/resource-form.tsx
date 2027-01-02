"use client";

import { LoaderCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { REDACTED } from "@/lib/admin/constants";
import { formatOptionLabel, optionsWithCurrent } from "@/lib/admin/field-options";
import { RegistrationFieldsBuilder } from "@/components/admin/registration-fields-builder";

export type ResourceFormField = {
  key: string;
  label: string;
  sqlType: string;
  options?: string[];
  optionLabels?: Record<string, string>;
  helpText?: string;
  defaultValue?: string;
  required: boolean;
  hasDefault?: boolean;
  sensitive: boolean;
};

function inputType(field: ResourceFormField) {
  if (field.sqlType === "virtual_password") return "password";
  if (field.key === "email") return "email";
  if (field.key === "phone") return "tel";
  if (field.key.toLowerCase().endsWith("url")) return "url";
  if (field.sqlType.includes("int") || field.sqlType.includes("numeric") || field.sqlType.includes("double") || field.sqlType.includes("real")) return "number";
  if (field.sqlType.includes("timestamp")) return "datetime-local";
  if (field.sqlType === "date") return "date";
  return "text";
}

function initialValue(field: ResourceFormField, value: unknown) {
  if (value === null || value === undefined || value === REDACTED) return "";
  if (value instanceof Date) return value.toISOString().slice(0, 16);
  return String(value);
}

export function ResourceForm({
  resourceKey,
  fields,
  initial,
  id,
}: {
  resourceKey: string;
  fields: ResourceFormField[];
  initial?: Record<string, unknown>;
  id?: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const isEdit = Boolean(id);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");

    const form = event.currentTarget;
    const formData = new FormData(form);
    const payload: Record<string, unknown> = {};

    try {
      for (const field of fields) {
        const raw = formData.get(field.key);
        if (field.sqlType === "boolean") {
          if (isEdit || formData.has(field.key)) payload[field.key] = raw === "on";
          continue;
        }
        if (typeof raw !== "string" || raw === "") continue;
        if (isEdit && field.sensitive && initial?.[field.key] === REDACTED && raw === "") continue;
        if (field.sqlType.includes("json")) {
          payload[field.key] = JSON.parse(raw);
        } else if (
          field.sqlType.includes("int") ||
          field.sqlType.includes("numeric") ||
          field.sqlType.includes("double") ||
          field.sqlType.includes("real")
        ) {
          payload[field.key] = Number(raw);
        } else if (field.sqlType.includes("timestamp")) {
          payload[field.key] = new Date(raw).toISOString();
        } else {
          payload[field.key] = raw;
        }
      }

      const response = await fetch(
        isEdit ? `/api/admin/${resourceKey}/${id}` : `/api/admin/${resourceKey}`,
        {
          method: isEdit ? "PATCH" : "POST",
          credentials: "same-origin",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );

      if (!response.ok) {
        const result = await response.json().catch(() => null);
        const details = Array.isArray(result?.error?.details)
          ? ` ${result.error.details
              .map((detail: { field?: string; message?: string }) => detail.message)
              .filter(Boolean)
              .join(" ")}`
          : "";
        throw new Error(`${result?.error?.message ?? "The record could not be saved."}${details}`);
      }

      router.push(`/admin/${resourceKey}`);
      router.refresh();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "The record could not be saved.");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-5 sm:grid-cols-2">
      {fields.map((field) => {
        const isRegistrationBuilder = resourceKey === "events" && field.key === "registrationFields";
        const initialOption = initialValue(field, initial?.[field.key]);
        const selectedOption = isEdit
          ? initialOption
          : initialOption || field.defaultValue || "";
        const optionChoices = field.options
          ? optionsWithCurrent(field.options, selectedOption)
          : undefined;
        return (
        <div
          key={field.key}
          className={field.sqlType.includes("json") || field.helpText ? "sm:col-span-2" : undefined}
        >
          {!isRegistrationBuilder ? (
            <label htmlFor={`field-${field.key}`} className="text-sm font-semibold text-navy">
              {field.label}
              {field.required && !field.hasDefault ? <span className="ml-1 text-burgundy">*</span> : null}
            </label>
          ) : null}

          {optionChoices ? (
            <select
              id={`field-${field.key}`}
              name={field.key}
              defaultValue={selectedOption}
              className="mt-1.5 w-full rounded-lg border border-line bg-white px-3 py-2.5 text-sm"
            >
              <option value="">Choose…</option>
              {optionChoices.map((option) => (
                <option key={option} value={option}>
                  {field.optionLabels?.[option] ?? formatOptionLabel(option)}
                </option>
              ))}
            </select>
          ) : field.sqlType === "boolean" ? (
            <input
              id={`field-${field.key}`}
              name={field.key}
              type="checkbox"
              defaultChecked={initial?.[field.key] === true}
              className="mt-2 size-5 rounded border-line accent-burgundy"
            />
          ) : field.sqlType.includes("json") ? (
            resourceKey === "events" && field.key === "registrationFields" ? (
              <div className="mt-1.5">
                <RegistrationFieldsBuilder
                  name={field.key}
                  initial={initial?.[field.key] && initial[field.key] !== REDACTED ? initial[field.key] : []}
                />
              </div>
            ) : (
              <textarea
                id={`field-${field.key}`}
                name={field.key}
                rows={5}
                defaultValue={
                  initial?.[field.key] && initial[field.key] !== REDACTED
                    ? JSON.stringify(initial[field.key], null, 2)
                    : ""
                }
                className="mt-1.5 w-full rounded-lg border border-line bg-white px-3 py-2.5 font-mono text-sm"
              />
            )
          ) : (
            <input
              id={`field-${field.key}`}
              name={field.key}
              type={inputType(field)}
              step={inputType(field) === "number" ? "any" : undefined}
              defaultValue={initialValue(field, initial?.[field.key])}
              autoComplete="off"
              className="mt-1.5 w-full rounded-lg border border-line bg-white px-3 py-2.5 text-sm"
            />
          )}

          {field.sensitive && isEdit ? (
            <p className="mt-1 text-xs text-muted">Leave blank to keep the existing protected value.</p>
          ) : null}
          {field.helpText ? (
            <p className="mt-1.5 text-xs leading-5 text-muted">{field.helpText}</p>
          ) : null}
        </div>
        );
      })}

      {error ? (
        <p role="alert" className="sm:col-span-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
        <button
          type="submit"
          disabled={busy}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-navy px-5 py-3 text-sm font-bold text-white transition hover:bg-navy-light disabled:opacity-60"
        >
          {busy ? <LoaderCircle className="size-4 animate-spin" /> : null}
          {busy ? "Saving…" : isEdit ? "Save changes" : "Create record"}
        </button>
        <a
          href={`/admin/${resourceKey}`}
          className="rounded-lg border border-line px-5 py-3 text-sm font-bold text-navy transition hover:bg-white"
        >
          Cancel
        </a>
      </div>
    </form>
  );
}
