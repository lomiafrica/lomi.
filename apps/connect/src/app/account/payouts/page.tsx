"use client";

import { useSearchParams } from "next/navigation";
import { AccountPage, AccountSection } from "@/components/account-page";
import { payoutStatusLabel } from "@/lib/status";

export default function PayoutsPage() {
  const sample = useSearchParams().get("sample") === "1";
  const label = payoutStatusLabel(sample, sample ? "active" : "pending");
  return (
    <AccountPage title="Payouts" description="Money sent to your bank.">
      <AccountSection title="Payouts" description={label}>
        <p className="text-sm text-gray-500">
          {sample
            ? "No payout has been sent. Your balance is ready once a bank is on file."
            : "Add a bank after the platform activates this account."}
        </p>
      </AccountSection>
    </AccountPage>
  );
}
