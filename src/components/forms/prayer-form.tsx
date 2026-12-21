"use client";

import { CheckCircle2, LoaderCircle, LockKeyhole, Send } from "lucide-react";
import { useState } from "react";
import { cmsLabelFallbacks } from "@/lib/cms-bootstrap";

type FormState = "idle" | "submitting" | "success" | "error";

type FieldErrors = Record<string, string>;
type FormLabels = Record<string, string>;

export function PrayerForm({
  labels = cmsLabelFallbacks["prayer.form"],
}: {
  labels?: FormLabels;
}) {
  const copy = (key: string) => labels[key] ?? "";
  const [state, setState] = useState<FormState>("idle");
  const [feedback, setFeedback] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [contactMethod, setContactMethod] = useState("none");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState("submitting");
    setFeedback("");
    setFieldErrors({});

    const form = event.currentTarget;
    const formData = new FormData(form);

    try {
      const response = await fetch("/api/public/prayer-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requesterName: formData.get("requesterName"),
          contactMethod: formData.get("contactMethod"),
          contactValue: formData.get("contactValue"),
          requestText: formData.get("requestText"),
          consent: formData.get("consent") === "on",
          website: formData.get("website"),
        }),
      });
      const payload = await response.json();

      if (!response.ok) {
        const details = Array.isArray(payload?.error?.details) ? payload.error.details : [];
        setFieldErrors(
          Object.fromEntries(
            details.map((detail: { field?: string; message?: string }) => [
              detail.field,
              detail.message ?? "Please review this field.",
            ]),
          ),
        );
        throw new Error(payload?.error?.message ?? "We could not send your request. Please try again.");
      }

      form.reset();
      setContactMethod("none");
      setState("success");
      setFeedback(payload.data.message);
    } catch (error) {
      setState("error");
      setFeedback(error instanceof Error ? error.message : "Please try again.");
    }
  }

  const fieldClass = (field: string) =>
    `min-h-11 w-full rounded-md border bg-white px-4 py-3 text-sm text-navy placeholder:text-muted/70 transition focus:outline-none focus:ring-2 focus:ring-gold/70 ${
      fieldErrors[field]
        ? "border-red-600 focus:border-red-600 focus:ring-red-200"
        : "border-navy/20 focus:border-gold"
    }`;

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-line bg-white p-6 shadow-soft sm:p-8"
      noValidate
    >
      <div className="mb-7 flex items-start gap-3 rounded-lg border border-navy/10 bg-ivory p-4">
        <LockKeyhole className="mt-0.5 size-5 shrink-0 text-burgundy" aria-hidden="true" />
        <div>
          <h3 className="text-sm font-bold text-navy">{copy("privacyTitle")}</h3>
          <p className="mt-1 text-xs leading-5 text-muted">
            {copy("privacyBody")}
          </p>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="requesterName" className="mb-2 block text-sm font-semibold text-navy">
            {copy("name")} <span className="font-normal text-muted">{copy("optional")}</span>
          </label>
          <input
            id="requesterName"
            name="requesterName"
            type="text"
            autoComplete="name"
            placeholder={copy("namePlaceholder")}
            className={fieldClass("requesterName")}
            aria-invalid={Boolean(fieldErrors.requesterName)}
            aria-describedby={fieldErrors.requesterName ? "requesterName-error" : undefined}
          />
          {fieldErrors.requesterName ? (
            <p id="requesterName-error" className="mt-1.5 text-xs font-medium text-red-700">
              {fieldErrors.requesterName}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor="contactMethod" className="mb-2 block text-sm font-semibold text-navy">
            {copy("followUp")}
          </label>
          <select
            id="contactMethod"
            name="contactMethod"
            value={contactMethod}
            onChange={(event) => setContactMethod(event.target.value)}
            className={fieldClass("contactMethod")}
          >
            <option value="none">{copy("none")}</option>
            <option value="phone">{copy("phone")}</option>
            <option value="email">{copy("email")}</option>
          </select>
        </div>

        <div>
          <label htmlFor="contactValue" className="mb-2 block text-sm font-semibold text-navy">
            {contactMethod === "email"
              ? copy("emailAddress")
              : contactMethod === "phone"
                ? copy("phoneNumber")
                : copy("contactDetails")}{" "}
            <span className="font-normal text-muted">{copy("optional")}</span>
          </label>
          <input
            id="contactValue"
            name="contactValue"
            type={contactMethod === "email" ? "email" : "tel"}
            autoComplete={contactMethod === "email" ? "email" : "tel"}
            disabled={contactMethod === "none"}
            placeholder={contactMethod === "email" ? copy("emailPlaceholder") : copy("phonePlaceholder")}
            className={`${fieldClass("contactValue")} disabled:cursor-not-allowed disabled:bg-ivory disabled:text-muted`}
            aria-invalid={Boolean(fieldErrors.contactValue)}
            aria-describedby={fieldErrors.contactValue ? "contactValue-error" : undefined}
          />
          {fieldErrors.contactValue ? (
            <p id="contactValue-error" className="mt-1.5 text-xs font-medium text-red-700">
              {fieldErrors.contactValue}
            </p>
          ) : null}
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="requestText" className="mb-2 block text-sm font-semibold text-navy">
            {copy("request")}
          </label>
          <textarea
            id="requestText"
            name="requestText"
            rows={6}
            required
            placeholder={copy("requestPlaceholder")}
            className={`${fieldClass("requestText")} resize-y`}
            aria-invalid={Boolean(fieldErrors.requestText)}
            aria-describedby={fieldErrors.requestText ? "requestText-error" : "requestText-help"}
          />
          <div className="mt-1.5 flex flex-wrap justify-between gap-2 text-xs text-muted">
            <p id="requestText-help">{copy("requestHelp")}</p>
            {fieldErrors.requestText ? (
              <p id="requestText-error" className="font-medium text-red-700">
                {fieldErrors.requestText}
              </p>
            ) : null}
          </div>
        </div>
      </div>

      <div className="absolute -left-[9999px]" aria-hidden="true">
        <label htmlFor="prayer-website">Website</label>
        <input id="prayer-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <label className="mt-6 flex cursor-pointer items-start gap-3">
        <input
          name="consent"
          type="checkbox"
          required
          className="mt-0.5 size-4 shrink-0 rounded border-navy/30 text-burgundy accent-burgundy focus:ring-gold"
          aria-invalid={Boolean(fieldErrors.consent)}
          aria-describedby={fieldErrors.consent ? "consent-error" : undefined}
        />
        <span className="text-sm leading-6 text-muted">
          {copy("consent")}
        </span>
      </label>
      {fieldErrors.consent ? (
        <p id="consent-error" className="mt-1.5 text-xs font-medium text-red-700">
          {fieldErrors.consent}
        </p>
      ) : null}

      <div className="mt-7 flex flex-col gap-4 sm:flex-row sm:items-center">
        <button
          type="submit"
          disabled={state === "submitting"}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-burgundy px-6 py-3 text-sm font-bold text-white shadow-[0_10px_30px_rgba(100,27,22,0.18)] transition hover:bg-burgundy-dark disabled:cursor-not-allowed disabled:opacity-65"
        >
          {state === "submitting" ? (
            <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
          ) : state === "success" ? (
            <CheckCircle2 className="size-4" aria-hidden="true" />
          ) : (
            <Send className="size-4" aria-hidden="true" />
          )}
          {state === "submitting"
            ? copy("submitting")
            : state === "success"
              ? copy("success")
              : copy("submit")}
        </button>
        {feedback ? (
          <p
            role="status"
            aria-live="polite"
            className={`text-sm leading-6 ${state === "error" ? "text-red-700" : "text-success"}`}
          >
            {feedback}
          </p>
        ) : null}
      </div>
    </form>
  );
}
