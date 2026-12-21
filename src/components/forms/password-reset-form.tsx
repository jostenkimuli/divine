"use client";

import Link from "next/link";
import { LoaderCircle } from "lucide-react";
import { useState } from "react";
import { cmsLabelFallbacks } from "@/lib/cms-bootstrap";

type Mode = "request" | "confirm";
type FormLabels = Record<string, string>;

export function PasswordResetForm({
  mode,
  token = "",
  labels = cmsLabelFallbacks["reset.form"],
}: {
  mode: Mode;
  token?: string;
  labels?: FormLabels;
}) {
  const copy = (key: string) => labels[key] ?? "";
  const [state, setState] = useState<"idle" | "submitting" | "done" | "error">("idle");
  const [message, setMessage] = useState("");
  const [devToken, setDevToken] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState("submitting");
    setMessage("");
    setDevToken("");

    const formData = new FormData(event.currentTarget);
    const endpoint =
      mode === "request"
        ? "/api/auth/password-reset/request"
        : "/api/auth/password-reset/confirm";
    const payload =
      mode === "request"
        ? { email: formData.get("email") }
        : { token: formData.get("token"), password: formData.get("password") };

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result?.error?.message ?? "We could not complete your request.");
      }

      setMessage(result?.data?.message ?? "Your request has been received.");
      if (result?.data?.token) setDevToken(result.data.token);
      setState("done");
    } catch (error) {
      setState("error");
      setMessage(error instanceof Error ? error.message : "We could not complete your request.");
    }
  }

  if (mode === "confirm" && !token) {
    return (
      <p role="alert" className="mt-8 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
        {copy("incomplete")}
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mt-8 space-y-5">
      {mode === "request" ? (
        <div>
          <label htmlFor="reset-email" className="text-sm font-semibold text-navy">
            {copy("email")}
          </label>
          <input
            id="reset-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            className="mt-1.5 w-full rounded-lg border border-line bg-white px-4 py-3 text-sm text-navy shadow-sm focus:border-gold focus:ring-2 focus:ring-gold/30"
          />
        </div>
      ) : (
        <>
          <input name="token" type="hidden" value={token} />
          <div>
            <label htmlFor="new-password" className="text-sm font-semibold text-navy">
              {copy("newPassword")}
            </label>
            <input
              id="new-password"
              name="password"
              type="password"
              autoComplete="new-password"
              minLength={12}
              required
              className="mt-1.5 w-full rounded-lg border border-line bg-white px-4 py-3 text-sm text-navy shadow-sm focus:border-gold focus:ring-2 focus:ring-gold/30"
            />
            <p className="mt-1.5 text-xs text-muted">{copy("hint")}</p>
          </div>
        </>
      )}

      {message ? (
        <p
          role={state === "error" ? "alert" : "status"}
          className={`rounded-lg border px-4 py-3 text-sm ${
            state === "error"
              ? "border-red-200 bg-red-50 text-red-800"
              : "border-emerald-200 bg-emerald-50 text-emerald-900"
          }`}
        >
          {message}
        </p>
      ) : null}

      {devToken ? (
        <p className="break-all rounded-lg border border-gold/30 bg-gold-pale px-4 py-3 text-xs text-navy">
          Development reset token: <span className="font-mono">{devToken}</span>
        </p>
      ) : null}

      {state === "done" && mode === "confirm" ? (
        <Link href="/login" className="inline-flex text-sm font-bold text-burgundy hover:underline">
          {copy("return")}
        </Link>
      ) : null}

      {state !== "done" ? (
        <button
          type="submit"
          disabled={state === "submitting"}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-navy px-5 py-3 text-sm font-bold text-white transition hover:bg-navy-light disabled:cursor-not-allowed disabled:opacity-60"
        >
          {state === "submitting" ? <LoaderCircle className="size-4 animate-spin" /> : null}
          {state === "submitting"
            ? copy("submitting")
            : mode === "request"
              ? copy("submitRequest")
              : copy("submitConfirm")}
        </button>
      ) : null}
    </form>
  );
}
