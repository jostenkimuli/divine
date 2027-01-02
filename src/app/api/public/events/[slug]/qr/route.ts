import { NextResponse } from "next/server";
import QRCode from "qrcode";
import { getEventBySlug } from "@/lib/public-content";
import { eventRegistrationUrl } from "@/lib/site-url";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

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
  const target = eventRegistrationUrl(event.slug, { headers: request.headers, requestUrl: request.url });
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
