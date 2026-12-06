import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { CONNECT_SESSION_COOKIE, connectApiBase } from "@/lib/api";

export async function GET() {
  const jar = await cookies();
  const token = jar.get(CONNECT_SESSION_COOKIE)?.value?.trim();
  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const res = await fetch(`${connectApiBase()}/connect/member/overview`, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
      cache: "no-store",
    });
    const payload = (await res.json().catch(() => null)) as unknown;
    if (!res.ok) {
      return NextResponse.json(
        { error: "Session expired" },
        { status: res.status },
      );
    }
    return NextResponse.json(payload);
  } catch {
    return NextResponse.json(
      { error: "Unable to load account details" },
      { status: 502 },
    );
  }
}
