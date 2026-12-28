import { NextResponse } from "next/server";
import QRCode from "qrcode";
import { getEventBySlug } from "@/lib/public-content";

export const runtime = "nodejs";

function siteUrl(request: Request) {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) return configured.replace(/\/$/, "");
  const url = new URL(request.url);
  return `${url.protocol}//${url.host}`;
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const event = await getEventBySlug(slug);
  if (!event) {
    return NextResponse.json({ error: { message: "Event not found." } }, { status: 404 });
  }

  const url = new URL(request.url);
  const target = `${siteUrl(request)}/events/${encodeURIComponent(event.slug)}#register`;
  const format = url.searchParams.get("format") === "png" ? "png" : "svg";
  const download = url.searchParams.get("download") === "1";
  const filename = `${event.slug}-registration-qr.${format}`;

  if (format === "png") {
    const buffer = await QRCode.toBuffer(target, {
      type: "png",
      width: 1024,
      margin: 2,
      color: { dark: "#0f2740", light: "#ffffff" },
      errorCorrectionLevel: "H",
    });
    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": "public, max-age=300",
        ...(download ? { "Content-Disposition": `attachment; filename="${filename}"` } : {}),
      },
    });
  }

  const svg = await QRCode.toString(target, {
    type: "svg",
    margin: 2,
    color: { dark: "#0f2740", light: "#ffffff" },
    errorCorrectionLevel: "H",
    width: 512,
  });

  return new NextResponse(svg, {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=300",
      ...(download ? { "Content-Disposition": `attachment; filename="${filename}"` } : {}),
    },
  });
}
