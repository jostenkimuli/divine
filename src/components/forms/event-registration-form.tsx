"use client";

import { CheckCircle2, LoaderCircle, Send } from "lucide-react";
import { useState } from "react";
import type { EventRegistrationFieldDef } from "@/lib/validation";

type FormState = "idle" | "submitting" | "success" | "error";
type FieldErrors = Record<string, string>;

type Props = {
  slug: string;
  eventTitle: string;
  customFields: EventRegistrationFieldDef[];
};

export function EventRegistrationForm({ slug, eventTitle, customFields }: Props) {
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

    const customAnswers: Record<string, unknown> = {};
    for (const field of customFields) {
      if (field.type === "checkbox") {
        customAnswers[field.key] = formData.get(`custom_${field.key}`) === "on";
      } else {
        customAnswers[field.key] = formData.get(`custom_${field.key}`);
      }
    }

    try {
      const response = await fetch(`/api/public/events/${encodeURIComponent(slug)}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.get("name"),
          email: formData.get("email"),
          phone: formData.get("phone"),
          whatsappNumber: formData.get("whatsappNumber"),
          placeOfResidence: formData.get("placeOfResidence"),
          consent: formData.get("consent") === "on",
          website: formData.get("website"),
          customAnswers,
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
        throw new Error(payload?.error?.message ?? "We could not submit your registration. Please try again.");
      }

      form.reset();
      setState("success");
      setFeedback(payload?.data?.message ?? "Thank you. Your registration has been received.");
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

  function renderCustomField(field: EventRegistrationFieldDef) {
    const name = `custom_${field.key}`;
    const errorKey = `customAnswers.${field.key}`;
    const error = fieldErrors[errorKey];
    const label = (
      <label htmlFor={name} className="mb-2 block text-sm font-semibold text-navy">
        {field.label}
        {field.required ? <span className="ml-1 text-burgundy">*</span> : null}
      </label>
    );

    if (field.type === "checkbox") {
      return (
        <div key={field.key} className="sm:col-span-2">
          <label className="flex cursor-pointer items-start gap-3">
            <input id={name} name={name} type="checkbox" className="mt-0.5 size-4 shrink-0 rounded border-navy/30 accent-burgundy" aria-invalid={Boolean(error)} />
            <span className="text-sm leading-6 text-navy">{field.label}{field.required ? <span className="ml-1 text-burgundy">*</span> : null}</span>
          </label>
          {error ? <p className="mt-1.5 text-xs font-medium text-red-700">{error}</p> : null}
        </div>
      );
    }

    if (field.type === "textarea") {
      return (
        <div key={field.key} className="sm:col-span-2">
          {label}
          <textarea id={name} name={name} rows={4} placeholder={field.placeholder} required={field.required} className={`${fieldClass(errorKey)} resize-y`} aria-invalid={Boolean(error)} />
          {error ? <p className="mt-1.5 text-xs font-medium text-red-700">{error}</p> : null}
        </div>
      );
    }

    if (field.type === "select") {
      return (
        <div key={field.key}>
          {label}
          <select id={name} name={name} required={field.required} defaultValue="" className={fieldClass(errorKey)} aria-invalid={Boolean(error)}>
            <option value="">Choose...</option>
            {(field.options ?? []).map((option) => <option key={option} value={option}>{option}</option>)}
          </select>
          {error ? <p className="mt-1.5 text-xs font-medium text-red-700">{error}</p> : null}
        </div>
      );
    }

    const type = field.type === "email" ? "email" : field.type === "tel" ? "tel" : "text";
    return (
      <div key={field.key}>
        {label}
        <input id={name} name={name} type={type} placeholder={field.placeholder} required={field.required} className={fieldClass(errorKey)} aria-invalid={Boolean(error)} />
        {error ? <p className="mt-1.5 text-xs font-medium text-red-700">{error}</p> : null}
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-xl border border-line bg-white p-6 shadow-soft sm:p-8" noValidate>
      <div className="mb-6">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-burgundy">Event registration</p>
        <h2 className="mt-2 font-display text-2xl font-semibold text-navy">Register your attendance</h2>
        <p className="mt-2 text-sm leading-6 text-muted">Register for {eventTitle}. We will use your details only for event communication and attendance coordination.</p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="reg-name" className="mb-2 block text-sm font-semibold text-navy">Name <span className="text-burgundy">*</span></label>
          <input id="reg-name" name="name" type="text" autoComplete="name" required className={fieldClass("name")} aria-invalid={Boolean(fieldErrors.name)} />
          {fieldErrors.name ? <p className="mt-1.5 text-xs font-medium text-red-700">{fieldErrors.name}</p> : null}
        </div>

        <div>
          <label htmlFor="reg-phone" className="mb-2 block text-sm font-semibold text-navy">Phone Number</label>
          <input id="reg-phone" name="phone" type="tel" autoComplete="tel" className={fieldClass("phone")} aria-invalid={Boolean(fieldErrors.phone)} />
          {fieldErrors.phone ? <p className="mt-1.5 text-xs font-medium text-red-700">{fieldErrors.phone}</p> : null}
        </div>

        <div>
          <label htmlFor="reg-whatsapp" className="mb-2 block text-sm font-semibold text-navy">WhatsApp Number</label>
          <input id="reg-whatsapp" name="whatsappNumber" type="tel" className={fieldClass("whatsappNumber")} aria-invalid={Boolean(fieldErrors.whatsappNumber)} />
          {fieldErrors.whatsappNumber ? <p className="mt-1.5 text-xs font-medium text-red-700">{fieldErrors.whatsappNumber}</p> : null}
        </div>

        <div>
          <label htmlFor="reg-email" className="mb-2 block text-sm font-semibold text-navy">Email <span className="font-normal text-muted">(optional)</span></label>
          <input id="reg-email" name="email" type="email" autoComplete="email" className={fieldClass("email")} aria-invalid={Boolean(fieldErrors.email)} />
          {fieldErrors.email ? <p className="mt-1.5 text-xs font-medium text-red-700">{fieldErrors.email}</p> : null}
        </div>

        <div>
          <label htmlFor="reg-residence" className="mb-2 block text-sm font-semibold text-navy">Place of Residence</label>
          <input id="reg-residence" name="placeOfResidence" type="text" autoComplete="address-level2" className={fieldClass("placeOfResidence")} aria-invalid={Boolean(fieldErrors.placeOfResidence)} />
          {fieldErrors.placeOfResidence ? <p className="mt-1.5 text-xs font-medium text-red-700">{fieldErrors.placeOfResidence}</p> : null}
        </div>

        {customFields.map(renderCustomField)}
      </div>

      <div className="absolute -left-[9999px]" aria-hidden="true">
        <label htmlFor="reg-website">Website</label>
        <input id="reg-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <label className="mt-6 flex cursor-pointer items-start gap-3">
        <input name="consent" type="checkbox" required className="mt-0.5 size-4 shrink-0 rounded border-navy/30 accent-burgundy" aria-invalid={Boolean(fieldErrors.consent)} />
        <span className="text-sm leading-6 text-muted">
          I consent to Annointed Divine Word Ministries International storing these details for event registration and follow-up communication.
        </span>
      </label>
      {fieldErrors.consent ? <p className="mt-1.5 text-xs font-medium text-red-700">{fieldErrors.consent}</p> : null}

      <div className="mt-7 flex flex-col gap-4 sm:flex-row sm:items-center">
        <button type="submit" disabled={state === "submitting"} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-burgundy px-6 py-3 text-sm font-bold text-white shadow-[0_10px_30px_rgba(100,27,22,0.18)] transition hover:bg-burgundy-dark disabled:cursor-not-allowed disabled:opacity-65">
          {state === "submitting" ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : state === "success" ? <CheckCircle2 className="size-4" aria-hidden="true" /> : <Send className="size-4" aria-hidden="true" />}
          {state === "submitting" ? "Submitting..." : state === "success" ? "Registration received" : "Register for this event"}
        </button>
        {feedback ? <p role="status" aria-live="polite" className={`text-sm leading-6 ${state === "error" ? "text-red-700" : "text-success"}`}>{feedback}</p> : null}
      </div>
    </form>
  );
}
