import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { destinationChargeBody, halfSplit } from "./split.ts";

describe("halfSplit", () => {
  it("gives the connected account half of a 10 USD subscription", () => {
    assert.deepEqual(halfSplit(10), {
      memberAmount: 5,
      applicationFeeAmount: 5,
    });
  });

  it("keeps the odd unit with the operator", () => {
    assert.deepEqual(halfSplit(11), {
      memberAmount: 5,
      applicationFeeAmount: 6,
    });
  });

  it("builds a destination charge", () => {
    assert.deepEqual(
      destinationChargeBody({
        amount: 10000,
        currencyCode: "XOF",
        destinationAccount: "acct_builder",
        title: "Subscription",
      }),
      {
        amount: 10000,
        currency_code: "XOF",
        title: "Subscription",
        application_fee_amount: 5000,
        transfer_data: { destination: "acct_builder" },
      },
    );
  });

  it("refuses a zero amount", () => {
    assert.throws(() => halfSplit(0), /whole number/);
  });
});
