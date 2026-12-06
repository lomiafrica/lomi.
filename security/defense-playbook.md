# Defense Playbook — how the owner protects themselves

**Companion to:** [pentest-2026-12.md](./pentest-2026-12.md)

This is the action list, ordered by what protects the owner first. Each item says *what to do*, *why it protects you*, and *how you'll know it worked*.

The whole engagement reduces to one question: **can an anonymous client reach the owner's own merchant account?** The entry chain (F-1) says yes, and the rest of the playbook is about closing that path and the side doors.

---

## Do today (protects the owner's account directly)

### 1. Confirm merchant-email uniqueness, then gate provisioning — *F-1*
This is the make-or-break item. If the merchant email is **globally unique**, the PoW bootstrap lets anyone create a merchant **for your own email** and walk off with your account.

- **Do:** check whether the merchant email is unique per environment. Then gate `/provisioning/accounts` so a merchant can't be created for an already-registered email (or require email verification before a merchant goes live).
- **Why:** it removes the direct takeover path on your account.
- **Done when:** `POST /provisioning/accounts` with your email either returns a clean "already exists" or forces email verification first.

### 2. Check / rotate / remove the legacy MCP transport token — *F-5*
`LOMI_MCP_BEARER_TOKEN` is a static shared secret accepted instead of OAuth.

- **Do:** check its entropy and rotation history. If it's a long-lived weak secret, rotate it now; if no legacy client needs it, remove it.
- **Why:** a known or guessed token = full MCP access with no per-merchant identity.
- **Done when:** the token is either rotated/fresh and rotated on a schedule, or gone (OAuth only).

### 3. Reconcile the deployed API with the public repo — *F-4*
The running API is behind the repo (missing `/checkout/payment-intent`, still requires `organization_id` on the Stripe path).

- **Do:** redeploy so what's running matches what's public; add a CI check that the deployed build hash equals `main` HEAD.
- **Why:** you can't trust a "fix" in the repo if it isn't actually live, and the Stripe flow in prod differs from the docs.
- **Done when:** the live API answers `/checkout/payment-intent` and the Stripe path matches the repo.

---

## Do this week (close the side doors)

### 4. Finish the cross-tenant IDOR check — *H-1*
The second most important question: do the money-table controllers scope by the authenticated `merchantId` or by a client-supplied organization id?

- **Do:** create a 2nd merchant, then try to read merchant A's customers / transactions / webhooks with merchant B's key. In parallel, confirm the controllers use `user.merchantId` and that RLS backs it up.
- **Why:** if a client can pass its own org id, one merchant can read another's money data.
- **Done when:** merchant B's key gets `403`/empty on A's rows, and the controller + RLS both scope by the authenticated merchant.

### 5. Enforce webhook signature checks with a replay window + per-merchant secrets — *H-5*
- **Do:** for Stripe / Wave / Airwallex / Horizon / Bridge, confirm each verifies signatures, rejects replays (timestamp window), and selects the **per-merchant** secret (not a shared one).
- **Why:** a forged or replayed webhook can credit the wrong merchant or trigger the wrong payout.
- **Done when:** a replayed or wrong-secret webhook is rejected, and each merchant's webhook uses its own secret.

### 6. Fix the MCP guest path — *F-3*
The documented unauthenticated onboarding path returns `401 -32001` on every request after init.

- **Do:** fix the guest fingerprint / props persistence so the session credential survives across Durable-Object requests; until then, document that MCP requires OAuth (hide the broken "guest" path).
- **Why:** clients following the docs hit a dead unauthenticated flow.
- **Done when:** a `/mcp/guest` init is followed by successful calls without OAuth.

### 7. Add SPF / DKIM / DMARC to the email-sending domain — *F-6*
`updates.lomi.africa` has none; `lomi.africa` has SPF `~all` (weak).

- **Do:** publish SPF + DKIM + DMARC (`p=quarantine` → `p=reject`) for `updates.lomi.africa`; tighten `lomi.africa` SPF to an explicit include list.
- **Why:** otherwise anyone can send "your payment failed / click here" email as your domain and phish your merchants.
- **Done when:** a spoofed `updates.lomi.africa` email is rejected/quarantined by the receiver.

### 8. Fix the HTTP/2 401 quirk — *F-7*
Unauthenticated GETs return `PROTOCOL_ERROR` instead of a clean `401` because `send()` is a no-op once headers are sent.

- **Do:** send the 401 body before the guard throws, or set `X-Request-Id` only after the auth decision; stop the silent-return in `send()` on `headersSent`.
- **Why:** monitoring and clients see a noisy protocol error instead of a clean "missing API key".
- **Done when:** an unauthenticated `GET /transactions` returns a clean `401`.

---

## Do later (harden & prove)

### 9. Complete the RLS audit — *H-4*
Finish the 9-table per-table policy audit (resumable from the RLS subagent) so every money table is provably tenant-scoped at the database, not just the app.

### 10. Tighten the DCR authorize step — *H-6, H-2*
Require `state` + PKCE, keep the private-host redirect rejection, add a consent screen, and set secure cookie flags / CSRF. Also confirm the `admin.read` scope is actually enforced (H-7).

### 11. Confirm payment tampering on the public checkout — *H-2*
Check whether one session's publishable key + `client_secret` can be reused on another session or to change the amount.

### 12. Confirm dashboard session handling — *H-3*
Dashboards use client-side Supabase auth (localStorage) and Nest routes are Bearer-only — confirm anon-key vs JWT RLS and rule out session fixation.

---

## One-line summary for the owner

**Close the entry chain first (gate provisioning + confirm email uniqueness), rotate or remove the legacy MCP token, and redeploy to match the repo — then finish the IDOR and webhook-signature checks so one merchant can't read another's money.**
