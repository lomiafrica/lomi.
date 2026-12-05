"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ConnectButton, ConnectField } from "./controls";

export function SignInForm({ operatorName }: { operatorName?: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  return (
    <div className="flex w-[335px] flex-col gap-6 select-none sm:w-full">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (!email.includes("@")) return;
          setSent(true);
          router.push(`/verify?email=${encodeURIComponent(email)}`);
        }}
      >
        <div className="-mt-1 grid gap-4">
          <div className="grid gap-2">
            <p className="text-base leading-none font-medium">Continue</p>
            <p className="text-sm text-muted-foreground">
              {operatorName
                ? `Confirm the email ${operatorName} used on your invite.`
                : "Enter the email on your Connect invite."}
            </p>
          </div>
          <ConnectField
            type="email"
            required
            value={email}
            placeholder="you@example.com"
            autoComplete="email"
            onChange={(event) => setEmail(event.target.value)}
          />
          <ConnectButton type="submit">Email me a link</ConnectButton>
          {sent ? (
            <p className="text-sm text-muted-foreground">
              Check your inbox for a secure link to finish signing in.
            </p>
          ) : null}
        </div>
      </form>
    </div>
  );
}
