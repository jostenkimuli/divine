"use client";

import { Check, LoaderCircle } from "lucide-react";
import { useState } from "react";
import { cmsLabelFallbacks } from "@/lib/cms-bootstrap";

type FormState = "idle" | "submitting" | "success" | "error";
type FormLabels = Record<string, string>;

export function NewsletterForm({
  compact = false,
  labels = cmsLabelFallbacks["newsletter.form"],
}: {
  compact?: boolean;
  labels?: FormLabels;
}) {
  const copy = (key: string) => labels[key] ?? "";
  const [state, setState] = useState<FormState>("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState("submitting");
    setMessage("");

    const form = event.currentTarget;
    const formData = new FormData(form);

    try {
      const response = await fetch("/api/public/newsletter/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: formData.get("email"),
          website: formData.get("website"),
        }),
      });
      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload?.error?.message ?? "We could not subscribe you right now.");
      }

      form.reset();
      setState("success");
      setMessage(payload.data.message);
    } catch (error) {
      setState("error");
      setMessage(error instanceof Error ? error.message : "Please try again.");
    }
  }

  return (
    <div>
      <form
        onSubmit={handleSubmit}
        className={compact ? "flex flex-col gap-2 sm:flex-row" : "flex flex-col gap-3 sm:flex-row"}
        noValidate
      >
        <label htmlFor={compact ? "footer-newsletter-email" : "newsletter-email"} className="sr-only">
          {copy("emailLabel")}
        </label>
        <input
          id={compact ? "footer-newsletter-email" : "newsletter-email"}
          type="email"
          name="email"
          autoComplete="email"
          inputMode="email"
          required
          placeholder={copy("emailPlaceholder")}
          className="min-h-11 flex-1 rounded-md border border-white/25 bg-white/10 px-4 py-3 text-sm text-white placeholder:text-white/55 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/60"
        />
        <div className="absolute -left-[9999px]" aria-hidden="true">
          <label htmlFor={compact ? "footer-newsletter-website" : "newsletter-website"}>Website</label>
          <input
            id={compact ? "footer-newsletter-website" : "newsletter-website"}
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
          />
        </div>
        <button
          type="submit"
          disabled={state === "submitting"}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-gold px-5 py-3 text-sm font-bold text-navy transition-colors hover:bg-gold-light disabled:cursor-not-allowed disabled:opacity-65"
        >
          {state === "submitting" ? (
            <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
          ) : state === "success" ? (
            <Check className="size-4" aria-hidden="true" />
          ) : null}
          {state === "submitting"
            ? copy("submitting")
            : state === "success"
              ? copy("success")
              : copy("submit")}
        </button>
      </form>
      {message ? (
        <p
          role="status"
          className={`mt-3 text-xs leading-5 ${state === "error" ? "text-red-300" : "text-gold-light"}`}
        >
          {message}
        </p>
      ) : null}
    </div>
  );
}
