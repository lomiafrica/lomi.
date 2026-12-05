"use client";

import { useState } from "react";
import { ConnectButton, ConnectField } from "./controls";
import { ConnectShell } from "./connect-shell";
import { AccountPage, AccountSection } from "./account-page";

const STEPS = ["Organization", "Business", "Payout", "Review"] as const;

export function EnrollFlow({
  operatorName,
  token,
  initialStep = 0,
}: {
  operatorName: string;
  token: string;
  initialStep?: number;
}) {
  const [step, setStep] = useState(
    Math.min(Math.max(initialStep, 0), STEPS.length - 1),
  );
  const [legalName, setLegalName] = useState("");
  const [done, setDone] = useState(false);
  const current = STEPS[step] ?? "Organization";

  return (
    <ConnectShell
      name={legalName.trim() || "there"}
      orgName={operatorName}
      items={STEPS.map((label, index) => ({
        href: `/enroll/${token}?step=${index}`,
        label,
        active: index === step,
      }))}
    >
      <AccountPage
        title={done ? "In review" : current}
        description={
          done
            ? `${operatorName} still has to activate this account. Payments stay off until then.`
            : "You receive half of each subscription once this account is enabled."
        }
      >
        {done ? (
          <AccountSection title="Status" description="In review">
            <p className="text-sm text-gray-500">
              We saved this invite. Payouts start after you add a bank and{" "}
              {operatorName} turns the account on.
            </p>
          </AccountSection>
        ) : null}

        {!done && current === "Organization" ? (
          <AccountSection
            title="Organization"
            description="Create the account that receives your half."
          >
            <ConnectField
              value={legalName}
              placeholder="Business name"
              onChange={(event) => setLegalName(event.target.value)}
            />
          </AccountSection>
        ) : null}

        {!done && current === "Business" ? (
          <AccountSection title="Business" description="Legal name and country.">
            <div className="grid gap-3">
              <ConnectField
                value={legalName}
                placeholder="Legal name"
                onChange={(event) => setLegalName(event.target.value)}
              />
              <ConnectField defaultValue="CI" placeholder="Country" />
            </div>
          </AccountSection>
        ) : null}

        {!done && current === "Payout" ? (
          <AccountSection
            title="Payout"
            description="No payout method yet. You can add a bank later from Payouts."
          >
            <p className="text-sm text-gray-500">No bank on file.</p>
          </AccountSection>
        ) : null}

        {!done && current === "Review" ? (
          <AccountSection title="Review" description="Half of each subscription comes to you.">
            <p className="text-sm text-gray-900">{legalName || "Your business"}</p>
            <p className="text-sm text-gray-500">
              {operatorName} keeps the other half as the application fee.
            </p>
          </AccountSection>
        ) : null}

        {done ? null : (
          <div className="flex gap-3">
            {step > 0 ? (
              <ConnectButton
                type="button"
                variant="outline"
                onClick={() => setStep((value) => Math.max(0, value - 1))}
              >
                Back
              </ConnectButton>
            ) : null}
            <ConnectButton
              type="button"
              onClick={() => {
                if (step >= STEPS.length - 1) setDone(true);
                else setStep((value) => value + 1);
              }}
            >
              {step >= STEPS.length - 1 ? "Submit" : "Continue"}
            </ConnectButton>
          </div>
        )}
      </AccountPage>
    </ConnectShell>
  );
}
