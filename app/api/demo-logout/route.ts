import { NextResponse } from "next/server";
import { DEMO_COOKIE, DEMO_NAME_COOKIE } from "@/lib/demo-auth";

/** Logout demo: hapus cookie, kembali ke halaman pertama (landing). */
export function GET(request: Request) {
  const url = new URL("/", request.url);
  const response = NextResponse.redirect(url);
  const expired = { httpOnly: true, sameSite: "lax" as const, path: "/", maxAge: 0 };
  response.cookies.set(DEMO_COOKIE, "", expired);
  response.cookies.set(DEMO_NAME_COOKIE, "", expired);
  return response;
}
