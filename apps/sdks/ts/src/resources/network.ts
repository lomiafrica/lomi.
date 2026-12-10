/**
 * lomi. Network operator endpoints (hand-written resource).
 *
 * Operator key only, no `Lomi-Account` header:
 * - `network.profile` sets up the Operator and requests live access.
 * - `network.feeRules` manages fee rules.
 * - `network.enrollments` creates, lists, resends and cancels member invites.
 * - `network.accounts` lists, activates and updates members, uploads their
 *   documents, reads their KYC, and manages payout methods for members you
 *   provisioned. `network.accounts.createLoginLink(account)` opens the member
 *   dashboard.
 * - `network.accountSessions.create({ account, components })` mints a
 *   short-lived client secret for embedded components (onboarding, payments,
 *   payouts, balance, notification banner).
 *
 * Member balance is `sdk.accounts.getBalance(undefined, { account: 'acct_…' })`.
 */

import type { LomiClient } from "../client.js";
import { requestWithClient } from "../http.js";
import type {
  LomiRequestOptions,
  LomiRequestPayload,
} from "../request-options.js";
import type { components } from "../generated/schema.js";

type Schemas = components["schemas"];
/** JSON object returned by Network operator routes (see the API reference). */
export type NetworkObject = Record<string, unknown>;

export type SetupNetworkProfileParams = Schemas["SetupNetworkProfileDto"];
export type UpdateNetworkProfileParams = Schemas["UpdateNetworkProfileDto"];
export type RequestNetworkLiveParams = Schemas["RequestNetworkLiveDto"];
export type CreateNetworkFeeRuleParams = Schemas["CreateNetworkFeeRuleDto"];
export type UpdateNetworkFeeRuleParams = Schemas["UpdateNetworkFeeRuleDto"];
export type SetMemberFeeRuleParams = Schemas["SetMemberFeeRuleDto"];
export type CreateEnrollmentParams = Schemas["CreateEnrollmentDto"];
export type SendNetworkEnrollmentParams = Schemas["SendNetworkEnrollmentDto"];
export type UploadNetworkDocumentParams = Schemas["UploadNetworkDocumentDto"];
export type ActivateNetworkAccountParams = Schemas["ActivateNetworkAccountDto"];
export type UpdateNetworkAccountParams = Schemas["UpdateNetworkAccountDto"];
export type SetNetworkCapabilityParams = Schemas["SetNetworkCapabilityDto"];
export type CreateMemberPayoutMethodParams = Schemas["CreatePayoutMethodDto"];

export interface ListNetworkAccountsParams {
  limit?: number;
  cursor?: string;
  search?: string;
  status?: string;
}

export interface ListEnrollmentsParams {
  limit?: number;
  cursor?: string;
  status?: string;
  /** Find the invite sent to this email. */
  email?: string;
}

type Query = Record<string, string | number | undefined>;

/** Operator-level call: never sends `Lomi-Account`, even with a client default. */
function operator<T>(
  client: LomiClient,
  method: "GET" | "POST" | "PATCH" | "DELETE",
  url: string,
  extra: {
    path?: Record<string, string>;
    query?: Query;
    body?: LomiRequestPayload;
  },
  options?: LomiRequestOptions,
): Promise<T> {
  return requestWithClient<T>(client, {
    method,
    url,
    ...extra,
    ...options,
    account: "",
  });
}

export interface LoginLink {
  object: "login_link";
  account: string;
  url: string;
  created_at: string;
  expires_at: string;
}

export interface AccountSessionComponent {
  enabled: boolean;
}

export interface AccountSessionComponents {
  onboarding?: AccountSessionComponent;
  payments?: AccountSessionComponent;
  payouts?: AccountSessionComponent;
  balance?: AccountSessionComponent;
  notification_banner?: AccountSessionComponent;
}

export interface CreateAccountSessionParams {
  /** Member Account (`acct_…`). */
  account: string;
  /** Components the embedded UI may render. Omit for the default set. */
  components?: AccountSessionComponents;
}

export interface AccountSession {
  object: "account_session";
  account: string;
  client_secret: string;
  expires_at: string;
  components: AccountSessionComponents;
  embed_base_url: string;
}

export class NetworkAccountsResource {
  constructor(private readonly client: LomiClient) {}

  /** Create a hosted dashboard login link for a member (`POST /network/accounts/{account}/login_links`). */
  public async createLoginLink(
    account: string,
    options?: LomiRequestOptions,
  ): Promise<LoginLink> {
    return requestWithClient<LoginLink>(this.client, {
      method: "POST",
      url: "/network/accounts/{account}/login_links",
      path: { account },
      ...options,
    });
  }

  /** List members (`GET /network/accounts`). */
  public list(
    params?: ListNetworkAccountsParams,
    options?: LomiRequestOptions,
  ): Promise<NetworkObject> {
    return operator(
      this.client,
      "GET",
      "/network/accounts",
      { query: { ...params } },
      options,
    );
  }

  /** Read one member (`GET /network/accounts/{account}`). */
  public retrieve(
    account: string,
    options?: LomiRequestOptions,
  ): Promise<NetworkObject> {
    return operator(
      this.client,
      "GET",
      "/network/accounts/{account}",
      { path: { account } },
      options,
    );
  }

  /** Set the status to restricted, suspended or terminated (`PATCH /network/accounts/{account}`). */
  public update(
    account: string,
    params: UpdateNetworkAccountParams,
    options?: LomiRequestOptions,
  ): Promise<NetworkObject> {
    return operator(
      this.client,
      "PATCH",
      "/network/accounts/{account}",
      { path: { account }, body: params },
      options,
    );
  }

  /** Activate the membership and grant capabilities (`POST /network/accounts/{account}/activate`). */
  public activate(
    account: string,
    params: ActivateNetworkAccountParams = {},
    options?: LomiRequestOptions,
  ): Promise<NetworkObject> {
    return operator(
      this.client,
      "POST",
      "/network/accounts/{account}/activate",
      { path: { account }, body: params },
      options,
    );
  }

  /** Grant or revoke one capability (`POST /network/accounts/{account}/capabilities`). */
  public setCapability(
    account: string,
    params: SetNetworkCapabilityParams,
    options?: LomiRequestOptions,
  ): Promise<NetworkObject> {
    return operator(
      this.client,
      "POST",
      "/network/accounts/{account}/capabilities",
      { path: { account }, body: params },
      options,
    );
  }

  /** Assign or clear the member fee rule (`POST /network/accounts/{account}/fee-rule`). */
  public setFeeRule(
    account: string,
    params: SetMemberFeeRuleParams,
    options?: LomiRequestOptions,
  ): Promise<NetworkObject> {
    return operator(
      this.client,
      "POST",
      "/network/accounts/{account}/fee-rule",
      { path: { account }, body: params },
      options,
    );
  }

  /** Send a verification document (`POST /network/accounts/{account}/documents`). */
  public uploadDocument(
    account: string,
    params: UploadNetworkDocumentParams,
    options?: LomiRequestOptions,
  ): Promise<NetworkObject> {
    return operator(
      this.client,
      "POST",
      "/network/accounts/{account}/documents",
      { path: { account }, body: params },
      options,
    );
  }

  /** Verification status and requirements (`GET /network/accounts/{account}/kyc`). */
  public getKyc(
    account: string,
    options?: LomiRequestOptions,
  ): Promise<NetworkObject> {
    return operator(
      this.client,
      "GET",
      "/network/accounts/{account}/kyc",
      { path: { account } },
      options,
    );
  }

  /** Member payout methods (`GET /network/accounts/{account}/payout-methods`). */
  public listPayoutMethods(
    account: string,
    options?: LomiRequestOptions,
  ): Promise<unknown> {
    return operator(
      this.client,
      "GET",
      "/network/accounts/{account}/payout-methods",
      { path: { account } },
      options,
    );
  }

  /**
   * Add a payout method for a member you provisioned
   * (`POST /network/accounts/{account}/payout-methods`). Mobile money takes
   * `mobile_provider: "wave" | "mtn"`.
   */
  public createPayoutMethod(
    account: string,
    params: CreateMemberPayoutMethodParams,
    options?: LomiRequestOptions,
  ): Promise<NetworkObject> {
    return operator(
      this.client,
      "POST",
      "/network/accounts/{account}/payout-methods",
      { path: { account }, body: params },
      options,
    );
  }

  /** Remove a member payout method (`DELETE /network/accounts/{account}/payout-methods/{id}`). */
  public deletePayoutMethod(
    account: string,
    id: string,
    options?: LomiRequestOptions,
  ): Promise<unknown> {
    return operator(
      this.client,
      "DELETE",
      "/network/accounts/{account}/payout-methods/{id}",
      { path: { account, id } },
      options,
    );
  }
}

export class NetworkEnrollmentsResource {
  constructor(private readonly client: LomiClient) {}

  /** Create an invite; the response carries `invite_url` (`POST /network/enrollments`). */
  public create(
    params: CreateEnrollmentParams,
    options?: LomiRequestOptions,
  ): Promise<NetworkObject> {
    return operator(
      this.client,
      "POST",
      "/network/enrollments",
      { body: params },
      options,
    );
  }

  /** List invites, or pass `email` to find one (`GET /network/enrollments`). */
  public list(
    params?: ListEnrollmentsParams,
    options?: LomiRequestOptions,
  ): Promise<NetworkObject> {
    return operator(
      this.client,
      "GET",
      "/network/enrollments",
      { query: { ...params } },
      options,
    );
  }

  /** Revoke an open invite (`POST /network/enrollments/{id}/cancel`). */
  public cancel(
    id: string,
    options?: LomiRequestOptions,
  ): Promise<NetworkObject> {
    return operator(
      this.client,
      "POST",
      "/network/enrollments/{id}/cancel",
      { path: { id } },
      options,
    );
  }

  /** Email the invite link again (`POST /network/enrollments/{id}/send`). */
  public send(
    id: string,
    params: SendNetworkEnrollmentParams = {},
    options?: LomiRequestOptions,
  ): Promise<NetworkObject> {
    return operator(
      this.client,
      "POST",
      "/network/enrollments/{id}/send",
      { path: { id }, body: params },
      options,
    );
  }
}

export class NetworkProfileResource {
  constructor(private readonly client: LomiClient) {}

  /** Read the Operator profile (`GET /network/profile`). */
  public retrieve(options?: LomiRequestOptions): Promise<NetworkObject> {
    return operator(this.client, "GET", "/network/profile", {}, options);
  }

  /** Create the Operator profile and collectors (`POST /network/profile`). */
  public setup(
    params: SetupNetworkProfileParams,
    options?: LomiRequestOptions,
  ): Promise<NetworkObject> {
    return operator(
      this.client,
      "POST",
      "/network/profile",
      { body: params },
      options,
    );
  }

  /** Change the Operator profile (`PATCH /network/profile`). */
  public update(
    params: UpdateNetworkProfileParams,
    options?: LomiRequestOptions,
  ): Promise<NetworkObject> {
    return operator(
      this.client,
      "PATCH",
      "/network/profile",
      { body: params },
      options,
    );
  }

  /** Ask lomi. for live access (`POST /network/live-requests`). */
  public requestLive(
    params: RequestNetworkLiveParams,
    options?: LomiRequestOptions,
  ): Promise<NetworkObject> {
    return operator(
      this.client,
      "POST",
      "/network/live-requests",
      { body: params },
      options,
    );
  }
}

export class NetworkFeeRulesResource {
  constructor(private readonly client: LomiClient) {}

  /** List fee rules (`GET /network/fee-rules`). */
  public list(options?: LomiRequestOptions): Promise<unknown> {
    return operator(this.client, "GET", "/network/fee-rules", {}, options);
  }

  /** Create a fee rule (`POST /network/fee-rules`). */
  public create(
    params: CreateNetworkFeeRuleParams,
    options?: LomiRequestOptions,
  ): Promise<NetworkObject> {
    return operator(
      this.client,
      "POST",
      "/network/fee-rules",
      { body: params },
      options,
    );
  }

  /** Change a fee rule; `is_default: true` makes it the default (`PATCH /network/fee-rules/{id}`). */
  public update(
    id: string,
    params: UpdateNetworkFeeRuleParams,
    options?: LomiRequestOptions,
  ): Promise<NetworkObject> {
    return operator(
      this.client,
      "PATCH",
      "/network/fee-rules/{id}",
      { path: { id }, body: params },
      options,
    );
  }
}

export class NetworkAccountSessionsResource {
  constructor(private readonly client: LomiClient) {}

  /** Mint a client secret for embedded member components (`POST /network/account-sessions`). */
  public async create(
    params: CreateAccountSessionParams,
    options?: LomiRequestOptions,
  ): Promise<AccountSession> {
    return requestWithClient<AccountSession>(this.client, {
      method: "POST",
      url: "/network/account-sessions",
      body: params,
      ...options,
    });
  }
}

export class NetworkResource {
  public readonly profile: NetworkProfileResource;
  public readonly feeRules: NetworkFeeRulesResource;
  public readonly enrollments: NetworkEnrollmentsResource;
  public readonly accounts: NetworkAccountsResource;
  public readonly accountSessions: NetworkAccountSessionsResource;

  constructor(client: LomiClient) {
    this.profile = new NetworkProfileResource(client);
    this.feeRules = new NetworkFeeRulesResource(client);
    this.enrollments = new NetworkEnrollmentsResource(client);
    this.accounts = new NetworkAccountsResource(client);
    this.accountSessions = new NetworkAccountSessionsResource(client);
  }
}
