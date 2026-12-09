import { NextResponse, type NextRequest } from "next/server";
import { DEMO_COOKIE } from "@/lib/demo-auth";

/**
 * Proteksi demo: /dashboard hanya terbuka bila cookie sesi demo ada.
 * Ganti dengan Supabase Auth di fase backend.
 */
export function middleware(request: NextRequest) {
  const session = request.cookies.get(DEMO_COOKIE)?.value;

  if (!session) {
    const url = request.nextUrl.clone();
    const target = url.pathname + url.search;
    url.pathname = "/login";
    url.search = target && target !== "/dashboard" ? `?next=${encodeURIComponent(target)}` : "";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*"],
};
