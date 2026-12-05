"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { ACCOUNT_NAV, ConnectShell } from "@/components/connect-shell";

function AccountFrame({ children }: { children: ReactNode }) {
  const sample = useSearchParams().get("sample") === "1";
  return (
    <ConnectShell
      name={sample ? "Amina" : "there"}
      orgName="Feed"
      items={ACCOUNT_NAV.map((item) => ({
        ...item,
        href: sample ? `${item.href}?sample=1` : item.href,
      }))}
    >
      {children}
    </ConnectShell>
  );
}

export default function AccountLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={null}>
      <AccountFrame>{children}</AccountFrame>
    </Suspense>
  );
}
