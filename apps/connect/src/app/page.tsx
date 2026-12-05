import { AuthLayout } from "@/components/auth-layout";

export default function HomePage() {
  return (
    <AuthLayout>
      <div className="flex flex-col space-y-1 text-left">
        <h1 className="text-2xl font-semibold tracking-tight">Connect</h1>
        <p className="text-sm text-muted-foreground">
          Open the secure invite from the platform that pays you. You receive
          half of each subscription.
        </p>
      </div>
    </AuthLayout>
  );
}
