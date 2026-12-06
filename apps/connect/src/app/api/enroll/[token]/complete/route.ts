import { NextResponse } from "next/server";
import { connectApiBase } from "@/lib/api";

export async function POST(
  req: Request,
  context: { params: Promise<{ token: string }> },
) {
  const { token } = await context.params;
  if (!token?.trim()) {
    return NextResponse.json(
      { error: "Enrollment token is required" },
      { status: 400 },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  try {
    const res = await fetch(
      `${connectApiBase()}/connect/enrollments/${encodeURIComponent(token)}/complete`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(body),
      },
    );
    const text = await res.text();
    let parsed: unknown = null;
    try {
      parsed = text ? JSON.parse(text) : null;
    } catch {
      parsed = { error: text || "Request failed" };
    }
    if (!res.ok) {
      const msg =
        parsed && typeof parsed === "object"
          ? ((parsed as { message?: string | string[]; error?: string })
              .message ??
            (parsed as { error?: string }).error ??
            "Could not complete enrollment")
          : "Could not complete enrollment";
      return NextResponse.json(
        { error: Array.isArray(msg) ? msg.join(", ") : String(msg) },
        { status: res.status },
      );
    }
    return NextResponse.json(parsed, { status: res.status });
  } catch {
    return NextResponse.json(
      { error: "Unable to reach lomi. API right now. Please try again." },
      { status: 502 },
    );
  }
}
