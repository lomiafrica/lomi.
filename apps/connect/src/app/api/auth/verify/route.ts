import { NextResponse } from "next/server";
import { CONNECT_SESSION_COOKIE, connectApiBase } from "@/lib/api";

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  try {
    const res = await fetch(`${connectApiBase()}/connect/auth/verify`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(body),
    });
    const payload = (await res.json().catch(() => null)) as {
      ok?: boolean;
      email?: string;
      session_token?: string;
      expires_at?: string;
      message?: string | string[];
      error?: string;
    } | null;
    if (!res.ok || !payload?.session_token) {
      const msg = payload?.message ?? payload?.error ?? "Verification failed.";
      return NextResponse.json(
        { error: Array.isArray(msg) ? msg.join(", ") : String(msg) },
        { status: res.status >= 400 ? res.status : 400 },
      );
    }

    const response = NextResponse.json({
      ok: true,
      email: payload.email ?? null,
    });
    response.cookies.set(CONNECT_SESSION_COOKIE, payload.session_token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 24 * 60 * 60,
    });
    return response;
  } catch {
    return NextResponse.json(
      { error: "Unable to reach lomi. API right now. Please try again." },
      { status: 502 },
    );
  }
}
