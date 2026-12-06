"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { AuthLayout } from "@/components/auth-layout";
import { ConnectButton, ConnectField } from "@/components/controls";

function VerifyContent() {
  const router = useRouter();
  const params = useSearchParams();
  const initialEmail = params.get("email") ?? "";
  const magicToken = params.get("token") ?? "";

  const [email, setEmail] = useState(initialEmail);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [resending, setResending] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!magicToken) return;
    let cancelled = false;
    setBusy(true);
    setError(null);
    void fetch("/api/auth/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: magicToken }),
    })
      .then(async (res) => {
        const body = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          error?: string;
        };
        if (cancelled) return;
        if (!res.ok || !body.ok) {
          setError(
            body.error || "This sign-in link is invalid or has expired.",
          );
          setBusy(false);
          return;
        }
        router.replace("/account");
      })
      .catch(() => {
        if (!cancelled) {
          setError("Could not verify your link. Try again.");
          setBusy(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [magicToken, router]);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!email.trim().includes("@")) {
      setError("Enter the email address that received the code.");
      return;
    }
    if (!/^\d{6}$/.test(code)) {
      setError("Enter the 6-digit code from your email.");
      return;
    }
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch("/api/auth/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          code,
        }),
      });
      const body = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };
      if (!res.ok || !body.ok) {
        setError(body.error || "Invalid code. Try again.");
        return;
      }
      router.replace("/account");
    } catch {
      setError("Network error while verifying. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function handleResend() {
    if (!email.trim().includes("@")) {
      setError("Enter your email first.");
      return;
    }
    setResending(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch("/api/auth/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      });
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(body.error || "Could not resend email.");
        return;
      }
      setNotice("We sent a fresh link and 6-digit code to your inbox.");
    } catch {
      setError("Could not resend right now.");
    } finally {
      setResending(false);
    }
  }

  return (
    <AuthLayout>
      <div className="flex flex-col space-y-1 text-left">
        <h1 className="text-2xl font-semibold tracking-tight">
          {magicToken && busy ? "Signing you in…" : "Enter verification code"}
        </h1>
        <p className="text-sm text-muted-foreground">
          {initialEmail
            ? `We sent a sign-in link and 6-digit code to ${initialEmail}.`
            : "We sent a sign-in link and 6-digit code to your email."}
        </p>
      </div>
      <form
        className="grid w-[335px] gap-4 sm:w-full"
        onSubmit={(event) => void handleSubmit(event)}
      >
        {!initialEmail ? (
          <ConnectField
            type="email"
            placeholder="you@example.com"
            value={email}
            disabled={busy}
            onChange={(event) => {
              setError(null);
              setEmail(event.target.value);
            }}
          />
        ) : null}
        <ConnectField
          inputMode="numeric"
          autoComplete="one-time-code"
          placeholder="000000"
          value={code}
          maxLength={6}
          disabled={busy}
          onChange={(event) => {
            setError(null);
            setCode(event.target.value.replace(/\D/g, "").slice(0, 6));
          }}
        />
        {notice ? <p className="text-sm text-emerald-700">{notice}</p> : null}
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
        <ConnectButton type="submit" disabled={busy}>
          {busy ? "Checking…" : "Continue"}
        </ConnectButton>
        <div className="flex items-center justify-between text-sm">
          <Link
            href="/sign-in"
            className="text-muted-foreground underline-offset-4 hover:underline"
          >
            Back
          </Link>
          <button
            type="button"
            disabled={resending || busy}
            onClick={() => void handleResend()}
            className="text-muted-foreground underline-offset-4 hover:underline disabled:opacity-50"
          >
            {resending ? "Sending…" : "Resend code"}
          </button>
        </div>
      </form>
    </AuthLayout>
  );
}

export default function VerifyPage() {
  return (
    <Suspense fallback={null}>
      <VerifyContent />
    </Suspense>
  );
}
