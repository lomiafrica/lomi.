"use client";

import { useState } from "react";
import type {
  ConnectEnrollmentCompletionResult,
  ConnectEnrollmentSession,
} from "@/lib/api";
import { ConnectButton, ConnectField } from "./controls";
import { ConnectShell } from "./connect-shell";
import { AccountPage, AccountSection } from "./account-page";

const STEPS = ["Organization", "Business", "Payout", "Review"] as const;

type PayoutRailChoice = "none" | "mobile_money" | "bank" | "spi";

const COUNTRY_OPTIONS = [
  { code: "SN", label: "Senegal (SN)" },
  { code: "CI", label: "Côte d'Ivoire (CI)" },
  { code: "BJ", label: "Benin (BJ)" },
  { code: "BF", label: "Burkina Faso (BF)" },
  { code: "ML", label: "Mali (ML)" },
  { code: "NE", label: "Niger (NE)" },
  { code: "TG", label: "Togo (TG)" },
  { code: "GW", label: "Guinea-Bissau (GW)" },
  { code: "GH", label: "Ghana (GH)" },
  { code: "KE", label: "Kenya (KE)" },
  { code: "NG", label: "Nigeria (NG)" },
  { code: "MA", label: "Morocco (MA)" },
  { code: "ZA", label: "South Africa (ZA)" },
  { code: "FR", label: "France (FR)" },
  { code: "US", label: "United States (US)" },
] as const;

export function EnrollFlow({
  session,
  isPreview = false,
  initialStep = 0,
}: {
  session: ConnectEnrollmentSession;
  isPreview?: boolean;
  initialStep?: number;
}) {
  const [step, setStep] = useState(
    Math.min(Math.max(initialStep, 0), STEPS.length - 1),
  );
  const [legalName, setLegalName] = useState(session.prefill.name ?? "");
  const [email, setEmail] = useState(
    session.intended_email ?? session.prefill.email ?? "",
  );
  const [country, setCountry] = useState(
    (session.prefill.country ?? "SN").toUpperCase().slice(0, 2),
  );
  const [contactPhone, setContactPhone] = useState("");
  const [businessIdentifier, setBusinessIdentifier] = useState("");
  const [taxIdentifier, setTaxIdentifier] = useState("");
  const [registryIdentifier, setRegistryIdentifier] = useState("");

  const [payoutRail, setPayoutRail] = useState<PayoutRailChoice>("none");
  const [payoutAccountName, setPayoutAccountName] = useState("");
  const [payoutAccountNumber, setPayoutAccountNumber] = useState("");
  const [payoutBankName, setPayoutBankName] = useState("wave");
  const [payoutBankCode, setPayoutBankCode] = useState("");
  const [payoutBranchCode, setPayoutBranchCode] = useState("");

  const [termsAccepted, setTermsAccepted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] =
    useState<ConnectEnrollmentCompletionResult | null>(null);

  const operatorName = session.operator_name;
  const blocked =
    session.status === "expired" ||
    session.status === "completed" ||
    session.status === "cancelled";
  const current = STEPS[step] ?? "Organization";
  const done = result !== null;

  function validateStep(stepIdx: number): string | null {
    if (stepIdx === 0) {
      if (!legalName.trim()) return "Enter your legal or business name.";
      if (!email.trim() || !email.includes("@")) {
        return "Enter a valid email address.";
      }
    }
    if (stepIdx === 1) {
      if (!/^[A-Z]{2}$/.test(country.trim().toUpperCase())) {
        return "Choose a valid 2-letter country code.";
      }
    }
    if (stepIdx === 2 && payoutRail !== "none") {
      if (!payoutAccountName.trim()) {
        return "Enter the name on the payout account.";
      }
      if (!payoutAccountNumber.trim()) {
        return payoutRail === "mobile_money"
          ? "Enter your mobile money phone number."
          : "Enter your account number or IBAN.";
      }
      if (payoutRail === "bank" && !payoutBankName.trim()) {
        return "Enter your bank name.";
      }
    }
    return null;
  }

  async function handleSubmit() {
    if (!termsAccepted) {
      setError("Please accept the Network terms to finish onboarding.");
      return;
    }
    setError(null);
    if (isPreview) {
      setResult({
        object: "network_enrollment",
        email: email.trim() || "partner@example.com",
        status: "completed",
        membership_status: "pending_review",
        public_account_id: "acct_preview0001",
        has_payout_method: payoutRail !== "none",
        kyc_status: "not_submitted",
        verification_status: "unverified",
        claim_delivery: "email",
        claim_email_sent: true,
      });
      return;
    }

    setSubmitting(true);
    try {
      const payload: Record<string, unknown> = {
        email: email.trim().toLowerCase(),
        legal_name: legalName.trim(),
        country: country.trim().toUpperCase(),
        terms_accepted: true,
      };
      if (contactPhone.trim()) payload.contact_phone = contactPhone.trim();
      if (businessIdentifier.trim()) {
        payload.business_identifier = businessIdentifier.trim();
      }
      if (taxIdentifier.trim()) payload.tax_identifier = taxIdentifier.trim();
      if (registryIdentifier.trim()) {
        payload.registry_identifier = registryIdentifier.trim();
      }
      if (payoutRail !== "none") {
        payload.payout = {
          payout_method_type: payoutRail,
          account_name: payoutAccountName.trim() || legalName.trim(),
          account_number: payoutAccountNumber.trim(),
          bank_name:
            payoutRail === "mobile_money"
              ? payoutBankName.trim() || "wave"
              : payoutBankName.trim() || undefined,
          country: country.trim().toUpperCase(),
          bank_code: payoutBankCode.trim() || undefined,
          branch_code: payoutBranchCode.trim() || undefined,
        };
      }

      const res = await fetch(
        `/api/enroll/${encodeURIComponent(session.enrollment_token)}/complete`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const body = (await res.json()) as
        | ConnectEnrollmentCompletionResult
        | { error?: string };
      if (!res.ok || !("public_account_id" in body)) {
        setError(
          ("error" in body && body.error) ||
            "Could not submit your onboarding details.",
        );
        return;
      }
      setResult(body);
    } catch {
      setError("Network error while submitting. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ConnectShell
      name={legalName.trim() || "there"}
      orgName={operatorName}
      items={STEPS.map((label, index) => ({
        href: `/enroll/${session.enrollment_token}?step=${index}`,
        label,
        active: index === step,
      }))}
    >
      <AccountPage
        title={done ? "In review" : current}
        description={
          done
            ? `${operatorName} reviews and activates your connected account. Payouts turn on once KYC and activation clear.`
            : `Join ${operatorName} on lomi. Network to receive payouts and manage your connected account.`
        }
      >
        {blocked && !done ? (
          <AccountSection
            title={
              session.status === "completed"
                ? "Already submitted"
                : "Invite unavailable"
            }
            description={
              session.status === "completed"
                ? "This onboarding invite has already been completed."
                : "This onboarding invite has expired or been cancelled."
            }
          >
            <p className="text-sm text-gray-500">
              {session.status === "completed"
                ? `Check your email (${session.intended_email ?? "your inbox"}) for your lomi. dashboard sign-in link.`
                : `Contact ${operatorName} to request a new invite link.`}
            </p>
          </AccountSection>
        ) : null}

        {done && result ? (
          <AccountSection
            title="Account submitted"
            description={`Account ID: ${result.public_account_id}`}
          >
            <div className="space-y-3 text-sm text-gray-600">
              <p>
                Your details were saved for <strong>{operatorName}</strong>.
                Membership status is{" "}
                <span className="font-medium text-gray-900">
                  {result.membership_status.replace(/_/g, " ")}
                </span>
                .
              </p>
              {result.claim_delivery === "email" ? (
                <p>
                  We sent a dashboard sign-in link to{" "}
                  <strong className="text-gray-900">{result.email}</strong> so
                  you can upload identity documents and track payouts anytime.
                </p>
              ) : null}
              {!result.has_payout_method ? (
                <p>
                  No payout method was added yet. You can add a bank account,
                  Wave wallet, or π-SPI alias from your dashboard.
                </p>
              ) : null}
            </div>
          </AccountSection>
        ) : null}

        {!done && !blocked && current === "Organization" ? (
          <AccountSection
            title="Account details"
            description={`Create or connect the account that receives payouts from ${operatorName}.`}
          >
            <div className="grid gap-3">
              <ConnectField
                value={legalName}
                placeholder="Legal or business name"
                onChange={(event) => {
                  setError(null);
                  setLegalName(event.target.value);
                  if (!payoutAccountName) {
                    setPayoutAccountName(event.target.value);
                  }
                }}
              />
              <ConnectField
                type="email"
                value={email}
                placeholder="Email address"
                disabled={Boolean(session.intended_email)}
                onChange={(event) => {
                  setError(null);
                  setEmail(event.target.value);
                }}
              />
              <ConnectField
                type="tel"
                value={contactPhone}
                placeholder="Phone number (e.g. +221771234567)"
                onChange={(event) => setContactPhone(event.target.value)}
              />
            </div>
          </AccountSection>
        ) : null}

        {!done && !blocked && current === "Business" ? (
          <AccountSection
            title="Business profile"
            description="Country and optional registration details."
          >
            <div className="grid gap-3">
              <select
                value={country}
                onChange={(event) => {
                  setError(null);
                  setCountry(event.target.value);
                }}
                className="h-10 w-full rounded-sm border border-gray-200 bg-white px-3 text-sm text-gray-900 focus:border-[#4568FF] focus:outline-none"
              >
                {COUNTRY_OPTIONS.map((option) => (
                  <option key={option.code} value={option.code}>
                    {option.label}
                  </option>
                ))}
              </select>
              <ConnectField
                value={businessIdentifier}
                placeholder="Business registration / RCCM (optional)"
                onChange={(event) => setBusinessIdentifier(event.target.value)}
              />
              <ConnectField
                value={taxIdentifier}
                placeholder="Tax ID / NINEA / NCC (optional)"
                onChange={(event) => setTaxIdentifier(event.target.value)}
              />
              <ConnectField
                value={registryIdentifier}
                placeholder="Registry reference (optional)"
                onChange={(event) => setRegistryIdentifier(event.target.value)}
              />
            </div>
          </AccountSection>
        ) : null}

        {!done && !blocked && current === "Payout" ? (
          <AccountSection
            title="Payout method"
            description="Choose where your payouts are sent. You can also add this later."
          >
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {(
                  [
                    { id: "mobile_money", label: "Wave" },
                    { id: "bank", label: "Bank" },
                    { id: "spi", label: "π-SPI" },
                    { id: "none", label: "Add later" },
                  ] as const
                ).map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => {
                      setError(null);
                      setPayoutRail(option.id);
                      if (option.id === "mobile_money") {
                        setPayoutBankName("wave");
                      } else if (option.id === "bank") {
                        setPayoutBankName("");
                      }
                    }}
                    className={`h-10 rounded-sm border px-3 text-sm font-medium transition-colors ${
                      payoutRail === option.id
                        ? "border-gray-900 bg-gray-900 text-white"
                        : "border-gray-200 bg-white text-gray-700 hover:border-gray-400"
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>

              {payoutRail !== "none" ? (
                <div className="grid gap-3 pt-1">
                  <ConnectField
                    value={payoutAccountName}
                    placeholder="Account holder name"
                    onChange={(event) =>
                      setPayoutAccountName(event.target.value)
                    }
                  />
                  <ConnectField
                    value={payoutAccountNumber}
                    placeholder={
                      payoutRail === "mobile_money"
                        ? "Wave phone number (e.g. +221771234567)"
                        : payoutRail === "spi"
                          ? "π-SPI alias or account"
                          : "IBAN or bank account number"
                    }
                    onChange={(event) =>
                      setPayoutAccountNumber(event.target.value)
                    }
                  />
                  {payoutRail === "bank" ? (
                    <>
                      <ConnectField
                        value={payoutBankName}
                        placeholder="Bank name (e.g. Ecobank, CBAO)"
                        onChange={(event) =>
                          setPayoutBankName(event.target.value)
                        }
                      />
                      <div className="grid grid-cols-2 gap-3">
                        <ConnectField
                          value={payoutBankCode}
                          placeholder="SWIFT / Bank code (optional)"
                          onChange={(event) =>
                            setPayoutBankCode(event.target.value)
                          }
                        />
                        <ConnectField
                          value={payoutBranchCode}
                          placeholder="Branch code (optional)"
                          onChange={(event) =>
                            setPayoutBranchCode(event.target.value)
                          }
                        />
                      </div>
                    </>
                  ) : null}
                </div>
              ) : (
                <p className="text-sm text-gray-500">
                  No payout method added now. You can add a bank or Wave wallet
                  from your lomi. dashboard anytime.
                </p>
              )}
            </div>
          </AccountSection>
        ) : null}

        {!done && !blocked && current === "Review" ? (
          <AccountSection
            title="Review and confirm"
            description={`Confirm your details to connect with ${operatorName}.`}
          >
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-gray-500">Account</dt>
                <dd className="font-medium text-gray-900">
                  {legalName || "—"}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-gray-500">Email</dt>
                <dd className="text-gray-900">{email || "—"}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-gray-500">Country</dt>
                <dd className="text-gray-900">{country}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-gray-500">Payout method</dt>
                <dd className="text-gray-900">
                  {payoutRail === "none"
                    ? "Add later"
                    : `${payoutRail.replace("_", " ")} · ${payoutAccountNumber}`}
                </dd>
              </div>
              {session.requested_capabilities.length > 0 ? (
                <div className="flex justify-between gap-4">
                  <dt className="text-gray-500">Permissions</dt>
                  <dd className="text-right text-gray-900">
                    {session.requested_capabilities.join(", ")}
                  </dd>
                </div>
              ) : null}
            </dl>

            <label className="mt-4 flex items-start gap-2.5 text-sm text-gray-600">
              <input
                type="checkbox"
                checked={termsAccepted}
                onChange={(event) => {
                  setError(null);
                  setTermsAccepted(event.target.checked);
                }}
                className="mt-1 h-4 w-4 rounded-sm border-gray-300"
              />
              <span>
                I accept the lomi. Network terms ({session.terms_version}) and
                authorize <strong>{operatorName}</strong> to coordinate
                connected account transfers and payouts on my behalf.
              </span>
            </label>
          </AccountSection>
        ) : null}

        {error ? <p className="text-sm text-red-600">{error}</p> : null}

        {done || blocked ? null : (
          <div className="flex gap-3">
            {step > 0 ? (
              <ConnectButton
                type="button"
                variant="outline"
                disabled={submitting}
                onClick={() => {
                  setError(null);
                  setStep((value) => Math.max(0, value - 1));
                }}
              >
                Back
              </ConnectButton>
            ) : null}
            <ConnectButton
              type="button"
              disabled={submitting}
              onClick={() => {
                const problem = validateStep(step);
                if (problem) {
                  setError(problem);
                  return;
                }
                setError(null);
                if (step >= STEPS.length - 1) {
                  void handleSubmit();
                } else {
                  setStep((value) => value + 1);
                }
              }}
            >
              {step >= STEPS.length - 1
                ? submitting
                  ? "Submitting…"
                  : "Submit"
                : "Continue"}
            </ConnectButton>
          </div>
        )}
      </AccountPage>
    </ConnectShell>
  );
}
