import { NextResponse } from "next/server";
import {
  DEMO_COOKIE,
  DEMO_NAME_COOKIE,
  normalizeEmail,
  normalizeName,
} from "@/lib/demo-auth";

export async function POST(request: Request) {
  let email = "";
  let code = "";
  let name = "";

  try {
    const body = (await request.json()) as {
      email?: string;
      code?: string;
      name?: string;
    };
    email = (body.email ?? "").trim();
    code = (body.code ?? "").replace(/\D/g, "");
    name = normalizeName(body.name ?? "");
  } catch {
    return NextResponse.json({ error: "Permintaan tidak valid." }, { status: 400 });
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return NextResponse.json({ error: "Email tidak valid." }, { status: 400 });
  }

  // Demo lokal: kode 6 digit apa pun diterima.
  if (code.length !== 6) {
    return NextResponse.json({ error: "Masukkan 6 digit kode." }, { status: 400 });
  }

  if (name.length < 2) {
    return NextResponse.json({ error: "Isi nama pengguna minimal 2 huruf." }, { status: 400 });
  }

  const response = NextResponse.json({ ok: true, email, name });
  const options = {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  };
  response.cookies.set(DEMO_COOKIE, normalizeEmail(email), options);
  response.cookies.set(DEMO_NAME_COOKIE, name, options);
  return response;
}
