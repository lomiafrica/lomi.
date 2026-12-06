export const CONNECT_SESSION_COOKIE = "lomi_connect_session";

export type ConnectEnrollmentSession = {
  enrollment_token: string;
  operator_name: string;
  operator_logo_url: string | null;
  status: string;
  intended_email: string | null;
  requested_capabilities: string[];
  terms_version: string;
  expires_at: string | null;
  completed_at: string | null;
  environment: "test" | "live";
  prefill: {
    name: string | null;
    country: string | null;
    email: string | null;
  };
};

export type ConnectEnrollmentCompletionResult = {
  object: "network_enrollment";
  email: string;
  status: string;
  membership_status: string;
  public_account_id: string;
  has_payout_method: boolean;
  kyc_status: string | null;
  verification_status: string | null;
  claim_delivery?: "email";
  claim_email_sent?: boolean;
};

export type ConnectMemberOverview = {
  email: string;
  name: string;
  account: {
    public_account_id: string | null;
    operator_name: string;
    status: string;
    kyc_status: string | null;
    verification_status: string | null;
    has_payout_method: boolean;
  } | null;
  balances: Array<{
    currency_code?: string;
    balance?: number;
    environment?: string;
  }>;
  payout_methods: Array<{
    payout_method_id: string;
    payout_method_type: string;
    bank_name: string | null;
    account_name: string | null;
    account_number_masked: string;
    country: string | null;
    is_default: boolean;
    provider: string | null;
  }>;
  transactions: Array<{
    transaction_id: string;
    public_id?: string | null;
    description?: string | null;
    gross_amount?: number | null;
    net_amount?: number | null;
    currency_code?: string | null;
    status?: string | null;
    environment?: string | null;
    created_at?: string | null;
  }>;
};

export function connectApiBase(): string {
  return (
    process.env.LOMI_API_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "https://api.lomi.africa"
  ).replace(/\/+$/, "");
}

export async function fetchConnectEnrollmentSession(
  token: string,
): Promise<ConnectEnrollmentSession | null> {
  try {
    const res = await fetch(
      `${connectApiBase()}/connect/enrollments/${encodeURIComponent(token)}`,
      {
        headers: { Accept: "application/json" },
        cache: "no-store",
      },
    );
    if (!res.ok) return null;
    return (await res.json()) as ConnectEnrollmentSession;
  } catch {
    return null;
  }
}
