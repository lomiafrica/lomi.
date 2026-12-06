import { EnrollFlow } from "@/components/enroll-flow";
import { AccountPage, AccountSection } from "@/components/account-page";
import { ConnectShell } from "@/components/connect-shell";
import {
  fetchConnectEnrollmentSession,
  type ConnectEnrollmentSession,
} from "@/lib/api";

const PREVIEW_SESSION: ConnectEnrollmentSession = {
  enrollment_token: "preview",
  operator_name: "The African Ledger",
  operator_logo_url: null,
  status: "created",
  intended_email: "partner@example.com",
  requested_capabilities: ["transfer.receive", "payout.request"],
  terms_version: "network-v1",
  expires_at: null,
  completed_at: null,
  environment: "test",
  prefill: {
    name: "",
    country: "SN",
    email: "partner@example.com",
  },
};

export default async function EnrollPage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ step?: string }>;
}) {
  const { token } = await params;
  const { step } = await searchParams;
  const initialStep = Number(step ?? 0);

  const session =
    token === "preview"
      ? PREVIEW_SESSION
      : await fetchConnectEnrollmentSession(token);

  if (!session) {
    return (
      <ConnectShell name="there" orgName="lomi. Network" items={[]}>
        <AccountPage
          title="Invite not found"
          description="This onboarding link is invalid or has already expired."
        >
          <AccountSection
            title="Need a new link?"
            description="Ask your platform to send a fresh lomi. Network invite."
          >
            <p className="text-sm text-gray-500">
              Enrollment links are single-use and expire after 7 days.
            </p>
          </AccountSection>
        </AccountPage>
      </ConnectShell>
    );
  }

  return (
    <EnrollFlow
      session={session}
      isPreview={token === "preview"}
      initialStep={Number.isFinite(initialStep) ? initialStep : 0}
    />
  );
}
