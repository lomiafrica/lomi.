"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AccountPage, AccountSection, RecordRow } from "@/components/account-page";
import { connectStatusLabel } from "@/lib/status";
import { useConnectMemberOverview } from "@/lib/use-member-overview";

export default function AccountHomePage() {
  const sample = useSearchParams().get("sample") === "1";
  const { data, loading, unauthorized } = useConnectMemberOverview(sample);

  if (unauthorized && !sample) {
    return (
      <AccountPage
        title="Sign in required"
        description="Open your connected account with a one-time email link."
      >
        <AccountSection title="Sign in" description="Email verification">
          <Link
            href="/sign-in"
            className="text-sm font-medium text-gray-900 underline underline-offset-4"
          >
            Continue with email
          </Link>
        </AccountSection>
      </AccountPage>
    );
  }

  const rawStatus = sample
    ? "active"
    : (data?.account?.status ?? "pending");
  const status = connectStatusLabel(rawStatus);
  const transactions = data?.transactions ?? [];
  const balances = data?.balances ?? [];

  return (
    <AccountPage
      title="Overview"
      description="Payments and payouts for your connected account."
    >
      <AccountSection
        title="Status"
        description={loading ? "Loading…" : status}
      >
        <p className="text-sm text-gray-500">
          {sample
            ? "This connected account is active and ready to receive transfers and payouts."
            : data?.account
              ? `Account ${data.account.public_account_id ?? ""} · KYC: ${(data.account.kyc_status ?? "not_submitted").replace(/_/g, " ")}`
              : "In review. Transfers and payouts turn on once your platform activates this account."}
        </p>
      </AccountSection>

      {balances.length > 0 ? (
        <AccountSection title="Balances" description="Available funds">
          <div>
            {balances.map((bal, idx) => (
              <RecordRow
                key={`${bal.currency_code ?? "cur"}-${bal.environment ?? idx}`}
                title={`${bal.currency_code ?? "USD"} (${bal.environment ?? "live"})`}
                amount={`${Number(bal.balance ?? 0).toLocaleString()} ${bal.currency_code ?? ""}`}
                meta="Connected account balance"
              />
            ))}
          </div>
        </AccountSection>
      ) : null}

      <AccountSection title="Payments" description="Recent transactions">
        {sample ? (
          <RecordRow
            title="Network transfer"
            amount="5 USD"
            meta="Completed · Settled to balance"
          />
        ) : transactions.length > 0 ? (
          <div>
            {transactions.slice(0, 5).map((tx) => (
              <RecordRow
                key={tx.transaction_id}
                title={tx.description || tx.public_id || "Payment"}
                amount={`${Number(tx.net_amount ?? tx.gross_amount ?? 0).toLocaleString()} ${tx.currency_code ?? ""}`}
                meta={`${tx.status ?? "completed"} · ${tx.environment ?? "live"}`}
              />
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-500">
            {loading ? "Loading transactions…" : "No transactions yet."}
          </p>
        )}
      </AccountSection>
    </AccountPage>
  );
}
