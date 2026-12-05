"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AuthLayout } from "@/components/auth-layout";
import { ConnectButton, ConnectField } from "@/components/controls";

export default function VerifyPage() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);

  return (
    <AuthLayout>
      <div className="flex flex-col space-y-1 text-left">
        <h1 className="text-2xl font-semibold tracking-tight">
          Enter verification code
        </h1>
        <p className="text-sm text-muted-foreground">
          We sent a 6-digit code. Use it once, in this browser.
        </p>
      </div>
      <form
        className="grid w-[335px] gap-4 sm:w-full"
        onSubmit={(event) => {
          event.preventDefault();
          if (!/^\d{6}$/.test(code)) {
            setError("Invalid code. Try again.");
            return;
          }
          router.push("/account?sample=1");
        }}
      >
        <ConnectField
          inputMode="numeric"
          autoComplete="one-time-code"
          placeholder="000000"
          value={code}
          maxLength={6}
          onChange={(event) => {
            setError(null);
            setCode(event.target.value.replace(/\D/g, "").slice(0, 6));
          }}
        />
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
        <ConnectButton type="submit">Continue</ConnectButton>
        <Link
          href="/sign-in"
          className="text-sm text-muted-foreground underline-offset-4 hover:underline"
        >
          Back
        </Link>
      </form>
    </AuthLayout>
  );
}
