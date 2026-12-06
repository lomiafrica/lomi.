import { NextResponse } from "next/server";
import { connectApiBase } from "@/lib/api";

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  try {
    const res = await fetch(`${connectApiBase()}/connect/auth/request`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(body),
    });
    const payload = (await res.json().catch(() => null)) as {
      ok?: boolean;
      message?: string | string[];
      error?: string;
    } | null;
    if (!res.ok) {
      const msg = payload?.message ?? payload?.error ?? "Could not send sign-in email.";
      return NextResponse.json(
        { error: Array.isArray(msg) ? msg.join(", ") : String(msg) },
        { status: res.status },
      );
    }
    return NextResponse.json(payload ?? { ok: true });
  } catch {
    return NextResponse.json(
      { error: "Unable to reach lomi. API right now. Please try again." },
      { status: 502 },
    );
  }
}
