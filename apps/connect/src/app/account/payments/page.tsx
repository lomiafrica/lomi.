"use client";

import { useSearchParams } from "next/navigation";
import { AccountPage, AccountSection, RecordRow } from "@/components/account-page";
import { useConnectMemberOverview } from "@/lib/use-member-overview";

export default function PaymentsPage() {
  const sample = useSearchParams().get("sample") === "1";
  const { data, loading } = useConnectMemberOverview(sample);
  const transactions = data?.transactions ?? [];

  return (
    <AccountPage
      title="Payments"
      description="Incoming payments and revenue shares."
    >
      <AccountSection title="Payments" description="Recent transactions">
        {sample ? (
          <RecordRow
            title="Connected payment"
            amount="5 USD"
            meta="10 USD collected · platform split applied"
          />
        ) : transactions.length > 0 ? (
          <div>
            {transactions.map((tx) => (
              <RecordRow
                key={tx.transaction_id}
                title={tx.description || tx.public_id || "Payment"}
                amount={`${Number(tx.net_amount ?? tx.gross_amount ?? 0).toLocaleString()} ${tx.currency_code ?? ""}`}
                meta={`${tx.status ?? "completed"} · ${tx.created_at ? new Date(tx.created_at).toLocaleDateString() : ""}`}
              />
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-500">
            {loading ? "Loading payments…" : "No transactions yet."}
          </p>
        )}
      </AccountSection>
    </AccountPage>
  );
}
