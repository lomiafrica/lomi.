import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { connectStatusLabel, payoutStatusLabel } from "./status.ts";

describe("connect status", () => {
  it("maps an active membership to Enabled", () => {
    assert.equal(connectStatusLabel("active"), "Enabled");
    assert.equal(connectStatusLabel("pending"), "In review");
    assert.equal(connectStatusLabel("restricted"), "Needs information");
  });

  it("explains payout before a bank exists", () => {
    assert.equal(payoutStatusLabel(false, "active"), "Add a bank to get paid");
    assert.equal(payoutStatusLabel(true, "pending"), "Waiting on review");
    assert.equal(payoutStatusLabel(true, "active"), "No payout yet");
  });
});
