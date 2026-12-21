"use client";

import Link from "next/link";
import { LoaderCircle } from "lucide-react";
import { useState } from "react";
import { cmsLabelFallbacks } from "@/lib/cms-bootstrap";

type FormLabels = Record<string, string>;

export function LoginForm({
  next = "/admin",
  labels = cmsLabelFallbacks["login.form"],
}: {
  next?: string;
  labels?: FormLabels;
}) {
  const copy = (key: string) => labels[key] ?? "";
  const [state, setState] = useState<"idle" | "submitting" | "error">("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState("submitting");
    setMessage("");

    const formData = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: formData.get("email"),
          password: formData.get("password"),
        }),
      });
      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload?.error?.message ?? "We could not sign you in right now.");
      }

      window.location.assign(next);
    } catch (error) {
      setState("error");
      setMessage(error instanceof Error ? error.message : "We could not sign you in right now.");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-8 space-y-5">
      <div>
        <label htmlFor="login-email" className="text-sm font-semibold text-navy">
          {copy("email")}
        </label>
        <input
          id="login-email"
          name="email"
          type="email"
          autoComplete="username"
          required
          className="mt-1.5 w-full rounded-lg border border-line bg-white px-4 py-3 text-sm text-navy shadow-sm focus:border-gold focus:ring-2 focus:ring-gold/30"
        />
      </div>

      <div>
        <div className="flex items-center justify-between gap-3">
          <label htmlFor="login-password" className="text-sm font-semibold text-navy">
            {copy("password")}
          </label>
          <Link href="/reset-password" className="text-xs font-semibold text-burgundy hover:underline">
            {copy("forgot")}
          </Link>
        </div>
        <input
          id="login-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="mt-1.5 w-full rounded-lg border border-line bg-white px-4 py-3 text-sm text-navy shadow-sm focus:border-gold focus:ring-2 focus:ring-gold/30"
        />
      </div>

      {message ? (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {message}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={state === "submitting"}
        className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-navy px-5 py-3 text-sm font-bold text-white transition hover:bg-navy-light disabled:cursor-not-allowed disabled:opacity-60"
      >
        {state === "submitting" ? <LoaderCircle className="size-4 animate-spin" /> : null}
        {state === "submitting" ? copy("submitting") : copy("submit")}
      </button>
    </form>
  );
}
