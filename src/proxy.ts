import { NextResponse, type NextRequest } from "next/server";

const SESSION_COOKIE = "adwmi_session";

export function proxy(request: NextRequest) {
  const hasSession = request.cookies.has(SESSION_COOKIE);

  if (request.nextUrl.pathname.startsWith("/api/admin")) {
    if (!hasSession) {
      return NextResponse.json(
        {
          error: {
            code: "UNAUTHENTICATED",
            message: "Please sign in to continue.",
            details: [],
          },
        },
        { status: 401 },
      );
    }
    return NextResponse.next();
  }

  if (!hasSession) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", request.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
