"use client";

import { useSearchParams } from "next/navigation";
import { AccountPage, AccountSection, RecordRow } from "@/components/account-page";
import { payoutStatusLabel } from "@/lib/status";
import { useConnectMemberOverview } from "@/lib/use-member-overview";

export default function PayoutsPage() {
  const sample = useSearchParams().get("sample") === "1";
  const { data, loading } = useConnectMemberOverview(sample);
  const methods = data?.payout_methods ?? [];
  const hasPayoutMethod = sample || methods.length > 0;
  const rawStatus = sample ? "active" : (data?.account?.status ?? "pending");
  const label = payoutStatusLabel(hasPayoutMethod, rawStatus);

  return (
    <AccountPage title="Payouts" description="Money sent to your payout method.">
      <AccountSection title="Payout methods" description={loading ? "Loading…" : label}>
        {methods.length > 0 ? (
          <div>
            {methods.map((pm) => (
              <RecordRow
                key={pm.payout_method_id}
                title={pm.bank_name || pm.provider || pm.payout_method_type}
                amount={pm.account_number_masked}
                meta={`${pm.account_name ?? ""}${pm.is_default ? " · Default" : ""}`}
              />
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-500">
            {sample
              ? "No payout has been sent. Your balance is ready once a bank or Wave account is on file."
              : "Add a bank account, Wave wallet, or π-SPI alias in your lomi. dashboard to receive payouts."}
          </p>
        )}
      </AccountSection>
    </AccountPage>
  );
}
