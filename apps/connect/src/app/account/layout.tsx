"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { ACCOUNT_NAV, ConnectShell } from "@/components/connect-shell";
import { useConnectMemberOverview } from "@/lib/use-member-overview";

function AccountFrame({ children }: { children: ReactNode }) {
  const sample = useSearchParams().get("sample") === "1";
  const { data } = useConnectMemberOverview(sample);
  return (
    <ConnectShell
      name={sample ? "Amina" : (data?.name || "there")}
      orgName={
        sample
          ? "The African Ledger"
          : (data?.account?.operator_name || "lomi. Network")
      }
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
