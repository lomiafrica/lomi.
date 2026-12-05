"use client";

import { useSearchParams } from "next/navigation";
import { AccountPage, AccountSection, RecordRow } from "@/components/account-page";
import { connectStatusLabel } from "@/lib/status";

export default function AccountHomePage() {
  const sample = useSearchParams().get("sample") === "1";
  const status = connectStatusLabel(sample ? "active" : "pending");

  return (
    <AccountPage
      title="Overview"
      description="Payments and payouts for your connected account."
    >
      <AccountSection title="Status" description={status}>
        <p className="text-sm text-gray-500">
          {sample
            ? "This account is enabled. You receive half of each subscription."
            : "In review. Payments stay off until the platform activates you."}
        </p>
      </AccountSection>
      <AccountSection title="Payments" description="Recent transactions">
        {sample ? (
          <RecordRow
            title="Feed subscription"
            amount="5 USD"
            meta="Your half of 10 USD"
          />
        ) : (
          <p className="text-sm text-gray-500">No transactions yet.</p>
        )}
      </AccountSection>
    </AccountPage>
  );
}
