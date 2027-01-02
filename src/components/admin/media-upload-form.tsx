"use client";

import { LoaderCircle, Upload } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function MediaUploadForm() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    setError("");

    const form = event.currentTarget;
    const formData = new FormData(form);
    try {
      const response = await fetch("/api/admin/media/upload", {
        method: "POST",
        credentials: "same-origin",
        body: formData,
      });
      const payload = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(payload?.error?.message ?? "The file could not be uploaded.");
      }

      form.reset();
      setMessage("File uploaded successfully.");
      router.refresh();
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "The file could not be uploaded.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-line bg-white p-6 shadow-card"
    >
      <div className="flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-full bg-gold-pale text-burgundy">
          <Upload className="size-5" aria-hidden="true" />
        </span>
        <div>
          <h2 className="font-display text-xl font-semibold text-navy">Upload media</h2>
          <p className="text-xs text-muted">Images, PDFs, Word documents and text files up to 10 MB.</p>
        </div>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-[minmax(0,1fr)_180px_auto] sm:items-end">
        <div>
          <label htmlFor="media-file" className="text-sm font-semibold text-navy">
            File
          </label>
          <input
            id="media-file"
            name="file"
            type="file"
            required
            accept="image/jpeg,image/png,image/webp,image/gif,application/pdf,.doc,.docx,text/plain"
            className="mt-1.5 w-full rounded-lg border border-line bg-white px-3 py-2.5 text-sm file:mr-3 file:rounded file:border-0 file:bg-navy file:px-3 file:py-1.5 file:text-white"
          />
        </div>
        <div>
          <label htmlFor="media-visibility" className="text-sm font-semibold text-navy">
            Visibility
          </label>
          <select
            id="media-visibility"
            name="visibility"
            defaultValue="private"
            className="mt-1.5 w-full rounded-lg border border-line bg-white px-3 py-2.5 text-sm"
          >
            <option value="private">Private</option>
            <option value="public">Public</option>
          </select>
        </div>
        <button
          type="submit"
          disabled={busy}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-navy px-5 py-2.5 text-sm font-bold text-white transition hover:bg-navy-light disabled:opacity-60"
        >
          {busy ? <LoaderCircle className="size-4 animate-spin" /> : null}
          {busy ? "Uploading…" : "Upload"}
        </button>
      </div>

      {message ? <p role="status" className="mt-4 text-sm text-success">{message}</p> : null}
      {error ? <p role="alert" className="mt-4 text-sm text-red-700">{error}</p> : null}
    </form>
  );
}
