"use client";

import { CheckCircle2, LoaderCircle, Send } from "lucide-react";
import { useState } from "react";
import { cmsLabelFallbacks } from "@/lib/cms-bootstrap";

type FormState = "idle" | "submitting" | "success" | "error";
type FieldErrors = Record<string, string>;
type FormLabels = Record<string, string>;

export function ContactForm({
  labels = cmsLabelFallbacks["contact.form"],
}: {
  labels?: FormLabels;
}) {
  const copy = (key: string) => labels[key] ?? "";
  const [state, setState] = useState<FormState>("idle");
  const [feedback, setFeedback] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState("submitting");
    setFeedback("");
    setFieldErrors({});

    const form = event.currentTarget;
    const formData = new FormData(form);

    try {
      const response = await fetch("/api/public/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.get("name"),
          email: formData.get("email"),
          phone: formData.get("phone"),
          subject: formData.get("subject"),
          message: formData.get("message"),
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
        throw new Error(payload?.error?.message ?? "We could not send your message. Please try again.");
      }

      form.reset();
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
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="mb-2 block text-sm font-semibold text-navy">
            {copy("name")}
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            autoComplete="name"
            required
            className={fieldClass("name")}
            aria-invalid={Boolean(fieldErrors.name)}
            aria-describedby={fieldErrors.name ? "contact-name-error" : undefined}
          />
          {fieldErrors.name ? (
            <p id="contact-name-error" className="mt-1.5 text-xs font-medium text-red-700">
              {fieldErrors.name}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor="contact-email" className="mb-2 block text-sm font-semibold text-navy">
            {copy("email")}
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            className={fieldClass("email")}
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? "contact-email-error" : undefined}
          />
          {fieldErrors.email ? (
            <p id="contact-email-error" className="mt-1.5 text-xs font-medium text-red-700">
              {fieldErrors.email}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor="contact-phone" className="mb-2 block text-sm font-semibold text-navy">
            {copy("phone")} <span className="font-normal text-muted">{copy("optional")}</span>
          </label>
          <input
            id="contact-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            className={fieldClass("phone")}
            aria-invalid={Boolean(fieldErrors.phone)}
            aria-describedby={fieldErrors.phone ? "contact-phone-error" : undefined}
          />
          {fieldErrors.phone ? (
            <p id="contact-phone-error" className="mt-1.5 text-xs font-medium text-red-700">
              {fieldErrors.phone}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor="contact-subject" className="mb-2 block text-sm font-semibold text-navy">
            {copy("subject")}
          </label>
          <input
            id="contact-subject"
            name="subject"
            type="text"
            required
            placeholder={copy("subjectPlaceholder")}
            className={fieldClass("subject")}
            aria-invalid={Boolean(fieldErrors.subject)}
            aria-describedby={fieldErrors.subject ? "contact-subject-error" : undefined}
          />
          {fieldErrors.subject ? (
            <p id="contact-subject-error" className="mt-1.5 text-xs font-medium text-red-700">
              {fieldErrors.subject}
            </p>
          ) : null}
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="contact-message" className="mb-2 block text-sm font-semibold text-navy">
            {copy("message")}
          </label>
          <textarea
            id="contact-message"
            name="message"
            rows={6}
            required
            placeholder={copy("messagePlaceholder")}
            className={`${fieldClass("message")} resize-y`}
            aria-invalid={Boolean(fieldErrors.message)}
            aria-describedby={fieldErrors.message ? "contact-message-error" : undefined}
          />
          {fieldErrors.message ? (
            <p id="contact-message-error" className="mt-1.5 text-xs font-medium text-red-700">
              {fieldErrors.message}
            </p>
          ) : null}
        </div>
      </div>

      <div className="absolute -left-[9999px]" aria-hidden="true">
        <label htmlFor="contact-website">Website</label>
        <input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <label className="mt-6 flex cursor-pointer items-start gap-3">
        <input
          name="consent"
          type="checkbox"
          required
          className="mt-0.5 size-4 shrink-0 rounded border-navy/30 accent-burgundy focus:ring-gold"
          aria-invalid={Boolean(fieldErrors.consent)}
          aria-describedby={fieldErrors.consent ? "contact-consent-error" : undefined}
        />
        <span className="text-sm leading-6 text-muted">
          {copy("consent")}
        </span>
      </label>
      {fieldErrors.consent ? (
        <p id="contact-consent-error" className="mt-1.5 text-xs font-medium text-red-700">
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
