/**
 * Half of a collected amount goes to the connected account.
 * Amounts are major units (10 is 10 USD, 10000 is 10 000 XOF).
 * An odd unit stays with the operator so the member never receives more than half.
 */
export function halfSplit(amount: number) {
  if (!Number.isInteger(amount) || amount < 2) {
    throw new Error("Amount must be a whole number of at least 2");
  }
  const memberAmount = Math.floor(amount / 2);
  return {
    memberAmount,
    applicationFeeAmount: amount - memberAmount,
  };
}

type DestinationChargeBody = {
  amount: number;
  currency_code: string;
  title: string;
  application_fee_amount: number;
  transfer_data: { destination: string };
};

export function destinationChargeBody(input: {
  amount: number;
  currencyCode: string;
  destinationAccount: string;
  title: string;
}): DestinationChargeBody {
  const split = halfSplit(input.amount);
  return {
    amount: input.amount,
    currency_code: input.currencyCode,
    title: input.title,
    application_fee_amount: split.applicationFeeAmount,
    transfer_data: { destination: input.destinationAccount },
  };
}
