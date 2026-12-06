"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ConnectButton, ConnectField } from "./controls";

export function SignInForm({ operatorName }: { operatorName?: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const cleaned = email.trim().toLowerCase();
    if (!cleaned.includes("@")) {
      setError("Enter a valid email address.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: cleaned }),
      });
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(body.error || "Could not send sign-in email. Try again.");
        return;
      }
      router.push(`/verify?email=${encodeURIComponent(cleaned)}`);
    } catch {
      setError("Network error while sending email. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex w-[335px] flex-col gap-6 select-none sm:w-full">
      <form onSubmit={(event) => void handleSubmit(event)}>
        <div className="-mt-1 grid gap-4">
          <div className="grid gap-2">
            <p className="text-base leading-none font-medium">Continue</p>
            <p className="text-sm text-muted-foreground">
              {operatorName
                ? `Confirm the email ${operatorName} used on your invite.`
                : "Enter the email on your lomi. Connect account."}
            </p>
          </div>
          <ConnectField
            type="email"
            required
            value={email}
            placeholder="you@example.com"
            autoComplete="email"
            disabled={busy}
            onChange={(event) => {
              setError(null);
              setEmail(event.target.value);
            }}
          />
          {error ? <p className="text-sm text-red-600">{error}</p> : null}
          <ConnectButton type="submit" disabled={busy}>
            {busy ? "Sending…" : "Email me a link"}
          </ConnectButton>
        </div>
      </form>
    </div>
  );
}
