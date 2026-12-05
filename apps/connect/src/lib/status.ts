/** Labels for the membership_status values GET /network/enrollments returns. */
export function connectStatusLabel(status: string): string {
  const value = status.trim().toLowerCase().replace(/\s+/g, "_");
  if (value === "active" || value === "enabled") return "Enabled";
  if (
    value === "restricted" ||
    value === "restricted_soon" ||
    value === "suspended" ||
    value === "terminated" ||
    value === "rejected" ||
    value === "needs_info"
  ) {
    return "Needs information";
  }
  return "In review";
}

export function payoutStatusLabel(hasPayoutMethod: boolean, status: string): string {
  if (connectStatusLabel(status) !== "Enabled") return "Waiting on review";
  if (!hasPayoutMethod) return "Add a bank to get paid";
  return "No payout yet";
}
