import { EnrollFlow } from "@/components/enroll-flow";

export default async function EnrollPage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ step?: string }>;
}) {
  const { token } = await params;
  const { step } = await searchParams;
  const operatorName = token === "preview" ? "Feed" : "Your platform";
  const initialStep = Number(step ?? 0);
  return (
    <EnrollFlow
      operatorName={operatorName}
      token={token}
      initialStep={Number.isFinite(initialStep) ? initialStep : 0}
    />
  );
}
