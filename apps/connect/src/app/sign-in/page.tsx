import { AuthLayout } from "@/components/auth-layout";
import { SignInForm } from "@/components/sign-in-form";

export default function SignInPage() {
  return (
    <AuthLayout>
      <div className="flex flex-col space-y-1 text-left">
        <p className="text-xs tracking-wide text-muted-foreground uppercase">
          Platform
        </p>
        <h1 className="text-2xl font-semibold tracking-tight">lomi.</h1>
        <p className="text-sm text-muted-foreground">
          Confirm your email to open your connected account.
        </p>
      </div>
      <SignInForm operatorName="lomi." />
    </AuthLayout>
  );
}
