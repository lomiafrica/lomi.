"use client";

import { useSearchParams } from "next/navigation";
import { AccountPage, AccountSection, RecordRow } from "@/components/account-page";

export default function PaymentsPage() {
  const sample = useSearchParams().get("sample") === "1";
  return (
    <AccountPage title="Payments" description="Your half of each subscription.">
      <AccountSection title="Payments" description="Recent transactions">
        {sample ? (
          <RecordRow
            title="Feed subscription"
            amount="5 USD"
            meta="10 USD collected · 5 USD platform fee"
          />
        ) : (
          <p className="text-sm text-gray-500">No transactions yet.</p>
        )}
      </AccountSection>
    </AccountPage>
  );
}
