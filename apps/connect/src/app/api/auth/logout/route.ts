import { NextResponse } from "next/server";
import { CONNECT_SESSION_COOKIE } from "@/lib/api";

export async function POST() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(CONNECT_SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return response;
}
