import Link from "next/link";
import { AuthLayout } from "@/components/auth-layout";

export default function ExpiredPage() {
  return (
    <AuthLayout>
      <div className="flex flex-col space-y-1 text-left">
        <h1 className="text-2xl font-semibold tracking-tight">
          Link expired or invalid
        </h1>
        <p className="text-sm text-muted-foreground">
          Ask the platform for a new Connect invite and open it in this browser.
        </p>
      </div>
      <Link
        href="/"
        className="text-sm font-medium text-muted-foreground underline-offset-4 hover:text-primary hover:underline"
      >
        Back home
      </Link>
    </AuthLayout>
  );
}
