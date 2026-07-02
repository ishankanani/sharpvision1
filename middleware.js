import { NextResponse } from "next/server";

// Lightweight gate: if there's no auth cookie, bounce protected
// routes to /login. Real verification happens server-side in the
// pages/route-handlers (Node runtime) — this just improves UX.
export function middleware(req) {
  const token = req.cookies.get("sv_token")?.value;
  const isDash = req.nextUrl.pathname.startsWith("/dashboard");
  if (isDash && !token) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = { matcher: ["/dashboard/:path*"] };
