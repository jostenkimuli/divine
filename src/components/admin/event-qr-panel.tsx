import { Download, QrCode } from "lucide-react";

type Props = {
  slug: string;
  title: string;
  registrationMode?: string;
  targetUrl?: string;
};

export function EventQrPanel({ slug, title, registrationMode, targetUrl }: Props) {
  if (!slug) return null;
  const qrPath = `/api/public/events/${encodeURIComponent(slug)}/qr`;
  const registerUrl = targetUrl || `/events/${encodeURIComponent(slug)}#register`;
  const description =
    registrationMode === "external"
      ? "It opens the public event page, where visitors use the external registration link (set External registration URL in the form below)."
      : registrationMode === "internal"
        ? "It opens the public event page and jumps to the built-in registration form."
        : "It opens the public event page. (Online registration is currently set to None for this event.)";

  return (
    <section className="rounded-xl border border-line bg-white p-7 shadow-card sm:p-9">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold">Registration QR</p>
          <h2 className="mt-2 font-display text-2xl font-semibold text-navy">Event QR code</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
            Scan or download this QR code for <span className="font-semibold text-navy">{title}</span>. {description}
          </p>
          <p className="mt-3 break-all rounded-md bg-ivory px-3 py-2 font-mono text-xs text-navy/80">
            {registerUrl}
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <a
              href={`${qrPath}?download=1&format=svg`}
              className="inline-flex items-center gap-2 rounded-lg bg-navy px-4 py-2.5 text-sm font-bold text-white hover:bg-navy-light"
            >
              <Download className="size-4" aria-hidden="true" />
              Download SVG
            </a>
            <a
              href={`${qrPath}?download=1&format=png`}
              className="inline-flex items-center gap-2 rounded-lg border border-line px-4 py-2.5 text-sm font-bold text-navy hover:bg-gold-pale"
            >
              <Download className="size-4" aria-hidden="true" />
              Download PNG
            </a>
            <a
              href={`/events/${encodeURIComponent(slug)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-line px-4 py-2.5 text-sm font-bold text-navy hover:bg-gold-pale"
            >
              <QrCode className="size-4" aria-hidden="true" />
              Open public event page
            </a>
          </div>
        </div>
        <div className="rounded-xl border border-line bg-white p-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={qrPath}
            alt={`QR code for ${title} registration`}
            width={180}
            height={180}
            className="size-[180px] rounded-md bg-white"
            loading="lazy"
          />
        </div>
      </div>
    </section>
  );
}
