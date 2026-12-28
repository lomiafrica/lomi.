/**
 * Cloudflare Workers entrypoint for the lomi. MCP server.
 *
 * Replaces the Express + in-memory session registry shell (src/http.ts) with:
 *   - this module's fetch handler: discovery endpoints, transport auth gate
 *   - LomiMcpAgent (Durable Object via the agents SDK): one object per MCP
 *     session; credential props persist in DO storage, so adopted keys survive
 *     isolate restarts (strictly better than the in-memory registry).
 *
 * All tool/resource/prompt logic is reused unchanged via wireMcpServer.
 */
import { McpAgent } from "agents/mcp";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

import manifestJson from "../generated/tools-manifest.json" with { type: "json" };
import type { ToolsManifest } from "../manifest.js";
import { parseManifest } from "../manifest-parse.js";
import { validateJsonValue, type JsonValue } from "@lomi./shared";
import { wireMcpServer } from "../wire-mcp-server.js";
import {
  getMcpHttpBearerTokens,
  getMcpReadinessChecks,
  getOpenAiAppsChallenge,
  mcpHttpBasePath,
} from "../env-config.js";
import { guardMcpPostBody } from "./body-guard.js";
import {
  extractSessionMerchantApiKey,
  extractSessionPartnerKey,
  extractSessionProvisioningKey,
  extractOAuthAccessToken,
  type HeaderSource,
} from "../session-merchant-key.js";
import {
  fingerprintSessionCredential,
  sessionFingerprintMatches,
} from "../session-credential.js";
import {
  buildGuestProtectedResourceMetadata,
  buildProtectedResourceMetadata,
  getProtectedResourceMetadataUrl,
  introspectOAuthAccessToken,
  isGuestProtectedResourcePath,
} from "../oauth-introspection.js";
import {
  readMerchantConnectionKeys,
  readMerchantGrantedOrganizations,
  selectMerchantApiKey,
  type MerchantEnvironmentState,
  type MerchantGrantedOrganization,
  type MerchantOrganizationsState,
} from "../register-environment.js";
import { CONNECTOR_ICON_SVG, connectorIconPng } from "../connector-icon.js";
import {
  buildAuthorizationServerPointer,
  buildMcpCatalog,
  buildMcpIndexHtml,
  buildMcpIndexMarkdown,
  buildMcpNotFoundMarkdown,
  buildMcpServerCard,
  buildMcpWellKnown,
  MCP_ROBOTS_TXT,
  wantsMcpHtml,
  wantsMcpJson,
  wantsMcpMarkdown,
} from "../discovery.js";

export interface Env {
  MCP_OBJECT: DurableObjectNamespace<LomiMcpAgent>;
}

/** Per-session credential state, persisted in DO storage. JSON-only values. */
export type SessionProps = {
  guest: boolean;
  clientIp: string;
  /** sha256 fingerprint of the credential that opened the session. */
  fingerprint: string;
  merchantKey: string | null;
  provisioningKey: string | null;
  partnerKey: string | null;
  accessLevel: "read" | "write" | "full";
  allowedTools: string[] | null;
  envLive: string | null;
  envTest: string | null;
  organizations?: MerchantGrantedOrganization[];
};

const manifest: ToolsManifest = parseManifest(validateJsonValue(manifestJson));

const OAUTH_CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Expose-Headers": "WWW-Authenticate, Mcp-Session-Id",
  "Access-Control-Allow-Headers":
    "Authorization, Content-Type, Accept, MCP-Session-Id, MCP-Protocol-Version",
  "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
};

const MCP_HSTS = "max-age=31536000; includeSubDomains; preload";

function oauthUnauthorizedChallenge(error?: string): string {
  const metadataUrl = getProtectedResourceMetadataUrl();
  const scope = buildProtectedResourceMetadata().scopes_supported.join(" ");
  const challenge = `Bearer resource_metadata="${metadataUrl}", scope="${scope}"`;
  return error ? `${challenge}, error="${error}"` : challenge;
}

function withSecurityHeaders(response: Response, requestUrl: string): Response {
  const headers = new Headers(response.headers);
  headers.set("X-Content-Type-Options", "nosniff");
  headers.delete("X-Powered-By");
  if (requestUrl.startsWith("https://")) {
    headers.set("Strict-Transport-Security", MCP_HSTS);
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

function jsonResponse(
  body: JsonValue,
  status = 200,
  extraHeaders: Record<string, string> = {},
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...OAUTH_CORS_HEADERS,
      ...extraHeaders,
    },
  });
}

function textResponse(
  body: string,
  contentType: string,
  status = 200,
  extraHeaders: Record<string, string> = {},
): Response {
  return new Response(body, {
    status,
    headers: { "Content-Type": contentType, ...extraHeaders },
  });
}

/** On Cloudflare, cf-connecting-ip is always the true client IP. */
function clientIp(request: Request): string {
  return request.headers.get("cf-connecting-ip")?.trim() || "unknown";
}

/** The credential extractors only read these header names. */
function headerSource(headers: Headers): HeaderSource {
  return {
    headers: {
      authorization: headers.get("authorization") ?? undefined,
      "x-lomi-api-key": headers.get("x-lomi-api-key") ?? undefined,
      "x-api-key": headers.get("x-api-key") ?? undefined,
      "x-lomi-provisioning-key":
        headers.get("x-lomi-provisioning-key") ?? undefined,
      "x-lomi-partner-key": headers.get("x-lomi-partner-key") ?? undefined,
    },
  };
}

type MerchantGrant = {
  connectionKey: string;
  accessLevel: "read" | "write" | "full";
  allowedTools: string[] | null;
  connectionKeys: { live?: string; test?: string } | null;
  organizations: MerchantGrantedOrganization[];
};

/** Mirrors resolveMerchantGrantFromRequest in src/http.ts. */
async function resolveMerchantGrant(
  req: HeaderSource,
): Promise<MerchantGrant | null> {
  const headerMerchantKey = extractSessionMerchantApiKey(req);
  if (headerMerchantKey) {
    return {
      connectionKey: headerMerchantKey,
      accessLevel: "full",
      allowedTools: null,
      connectionKeys: null,
      organizations: [],
    };
  }
  const oauthToken = extractOAuthAccessToken(req);
  if (!oauthToken) return null;
  const introspected = await introspectOAuthAccessToken(oauthToken);
  if (!introspected.active || !introspected.connection_key) return null;
  const accessLevel =
    introspected.access_level === "full"
      ? "full"
      : introspected.access_level === "write"
        ? "write"
        : "read";
  const allowedTools =
    Array.isArray(introspected.allowed_tools) &&
    introspected.allowed_tools.length > 0
      ? introspected.allowed_tools.filter(
          (tool): tool is string => typeof tool === "string" && tool.length > 0,
        )
      : null;
  return {
    connectionKey: introspected.connection_key,
    accessLevel,
    allowedTools: allowedTools && allowedTools.length > 0 ? allowedTools : null,
    connectionKeys: readMerchantConnectionKeys(introspected.connection_keys),
    organizations: readMerchantGrantedOrganizations(introspected.organizations),
  };
}

/** Mirrors resolveProvisioningKeyFromRequest in src/http.ts. */
async function resolveProvisioningKey(
  req: HeaderSource,
): Promise<string | null> {
  const headerKey = extractSessionProvisioningKey(req);
  if (headerKey) return headerKey;
  const oauthToken = extractOAuthAccessToken(req);
  if (!oauthToken) return null;
  const introspected = await introspectOAuthAccessToken(oauthToken);
  if (
    !introspected.active ||
    introspected.grant_type === "merchant" ||
    !introspected.provisioning_key
  ) {
    return null;
  }
  return introspected.provisioning_key;
}

type OAuthTransportDecision = "absent" | "accept" | "reject";

/** Allow only when the API introspection says the token is active. The raw header never decides. */
async function decideOAuthTransport(
  req: HeaderSource,
): Promise<OAuthTransportDecision> {
  const oauthToken = extractOAuthAccessToken(req);
  if (!oauthToken) return "absent";
  const introspected = await introspectOAuthAccessToken(oauthToken);
  if (
    introspected.active === true &&
    (introspected.connection_key || introspected.provisioning_key)
  ) {
    return "accept";
  }
  return "reject";
}

const TRANSPORT_UNAUTHORIZED_MESSAGE =
  "Missing credentials: complete OAuth in your browser (recommended), send x-lomi-api-key / x-api-key, or Authorization: Bearer <lomi_sk_…>. See https://docs.lomi.africa/build/mcp";

function constantTimeEquals(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  const encoder = new TextEncoder();
  const left = encoder.encode(a);
  const right = encoder.encode(b);
  if (left.length !== right.length) return false;
  let diff = 0;
  for (let i = 0; i < left.length; i++) {
    diff |= left[i]! ^ right[i]!;
  }
  return diff === 0;
}

/**
 * Transport gate, mirroring bearerAuthMiddleware in src/http.ts.
 * Returns null when the request may proceed, or a 401 Response.
 */
async function transportGate(request: Request): Promise<Response | null> {
  const req = headerSource(request.headers);
  const tokens = getMcpHttpBearerTokens();
  const auth = request.headers.get("authorization");
  const presented = auth?.startsWith("Bearer ")
    ? auth.slice("Bearer ".length).trim()
    : null;

  // Legacy path: shared transport secret.
  if (
    presented &&
    tokens.length > 0 &&
    tokens.some((token) => constantTimeEquals(presented, token))
  ) {
    return null;
  }

  if (
    extractSessionMerchantApiKey(req) ||
    extractSessionProvisioningKey(req) ||
    extractSessionPartnerKey(req)
  ) {
    return null;
  }

  const oauthDecision = await decideOAuthTransport(req);
  if (oauthDecision === "reject") {
    return jsonResponse(
      {
        error: "Unauthorized",
        error_code: "invalid_oauth_token",
        message: "OAuth access token is invalid, expired, or revoked.",
      },
      401,
      { "WWW-Authenticate": oauthUnauthorizedChallenge("invalid_token") },
    );
  }
  if (oauthDecision === "accept") {
    return null;
  }

  // No transport secret configured and nothing presented: open ONLY in non-prod.
  if (tokens.length === 0 && process.env.NODE_ENV !== "production") {
    return null;
  }

  return jsonResponse(
    {
      error: "Unauthorized",
      error_code: presented ? "invalid_credentials" : "missing_credentials",
      message: TRANSPORT_UNAUTHORIZED_MESSAGE,
    },
    401,
    { "WWW-Authenticate": oauthUnauthorizedChallenge() },
  );
}

/** Copy an ExecutionContext, attaching props for the agents SDK to pick up. */
function withProps(
  ctx: ExecutionContext,
  props: SessionProps,
): ExecutionContext {
  return {
    props,
    waitUntil(promise) {
      ctx.waitUntil(promise);
    },
    passThroughOnException() {
      ctx.passThroughOnException();
    },
    tracing: ctx.tracing,
    cache: ctx.cache,
    access: ctx.access,
  };
}

export class LomiMcpAgent extends McpAgent<Env, unknown, SessionProps> {
  server!: McpServer;

  async init(): Promise<void> {
    const props = this.props;
    if (!props) {
      throw new Error("LomiMcpAgent started without session props");
    }
    const merchantEnvironment: MerchantEnvironmentState = {
      live: props.envLive ?? undefined,
      test: props.envTest ?? undefined,
      active: props.envLive ? "live" : "test",
    };
    const grantedOrgs = props.organizations ?? [];
    const merchantOrganizations: MerchantOrganizationsState | undefined =
      grantedOrgs.length > 1
        ? {
            organizations: grantedOrgs,
            activeOrganizationId: grantedOrgs[0]!.organization_id,
          }
        : undefined;

    this.server = wireMcpServer({
      manifest,
      mode: "http",
      guest: props.guest,
      merchantAccessLevel: props.accessLevel,
      merchantAllowedTools: props.allowedTools,
      merchantEnvironment:
        merchantEnvironment.live && merchantEnvironment.test
          ? merchantEnvironment
          : undefined,
      merchantOrganizations,
      getApiKey: () =>
        selectMerchantApiKey(
          merchantEnvironment,
          this.props?.merchantKey ?? null,
        ),
      getProvisioningKey: () => this.props?.provisioningKey ?? null,
      getPartnerKey: () => this.props?.partnerKey ?? null,
      onMerchantKeyDiscovered: (secretKey) => {
        void this.updateProps({ ...this.props!, merchantKey: secretKey }).catch(
          (error) => console.error("props_update_failed", error),
        );
      },
      onProvisioningKeyDiscovered: (key) => {
        void this.updateProps({
          ...this.props!,
          provisioningKey: key,
        }).catch((error) => console.error("props_update_failed", error));
      },
    });
  }

  /** Bind every request to the credential fingerprint that opened the session. */
  override async fetch(request: Request): Promise<Response> {
    const bound = this.props?.fingerprint;
    if (bound && !this.props?.guest) {
      const req = headerSource(request.headers);
      const presented = fingerprintSessionCredential({
        guest: false,
        sessionId: request.headers.get("mcp-session-id"),
        clientIp: clientIp(request),
        merchantKey:
          extractSessionMerchantApiKey(req) ?? this.props!.merchantKey,
        provisioningKey: extractSessionProvisioningKey(req),
        partnerKey: extractSessionPartnerKey(req),
        oauthToken: extractOAuthAccessToken(req),
      });
      if (!sessionFingerprintMatches(bound, presented)) {
        return jsonResponse(
          {
            jsonrpc: "2.0",
            error: { code: -32001, message: "MCP session credential mismatch" },
            id: null,
          },
          401,
          { "WWW-Authenticate": oauthUnauthorizedChallenge("invalid_token") },
        );
      }
    }
    return super.fetch(request);
  }
}

const MCP_SERVE_OPTIONS = {
  binding: "MCP_OBJECT",
  // Pin session Durable Objects to the EU jurisdiction so MCP protocol work
  // and tool calls to api.lomi.africa (Railway europe-west4) stay intra-EU.
  jurisdiction: "eu",
  corsOptions: {
    origin: "*",
    exposeHeaders: "WWW-Authenticate, Mcp-Session-Id",
    headers:
      "Authorization, Content-Type, Accept, MCP-Session-Id, MCP-Protocol-Version",
    methods: "GET, POST, DELETE, OPTIONS",
  },
} as const;

async function handleMcpTransport(
  request: Request,
  env: Env,
  ctx: ExecutionContext,
  guest: boolean,
  basePath: string,
): Promise<Response> {
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: OAUTH_CORS_HEADERS });
  }

  if (!guest) {
    const denied = await transportGate(request);
    if (denied) return denied;
  }

  const sessionId = request.headers.get("mcp-session-id");
  let props: SessionProps | null = null;

  // Only the initialize request establishes props. Later requests resolve the
  // DO by session id and the stored props are reused (never overwritten here,
  // so keys adopted mid-session via provisioning flows persist).
  if (request.method === "POST" && !sessionId) {
    const req = headerSource(request.headers);
    const [merchantGrant, provisioningKey, oauthDecision] = await Promise.all([
      resolveMerchantGrant(req),
      resolveProvisioningKey(req),
      decideOAuthTransport(req),
    ]);
    const partnerKey = extractSessionPartnerKey(req);
    const oauthToken = extractOAuthAccessToken(req);

    const sessionAuthMode: "guest" | "oauth" | "merchant" | "provisioning" | "partner" | null =
      guest
        ? "guest"
        : oauthDecision === "accept"
          ? "oauth"
          : merchantGrant
            ? "merchant"
            : provisioningKey !== null
              ? "provisioning"
              : partnerKey !== null
                ? "partner"
                : null;

    if (sessionAuthMode === null) {
      return jsonResponse(
        {
          jsonrpc: "2.0",
          error: {
            code: -32002,
            message: TRANSPORT_UNAUTHORIZED_MESSAGE,
          },
          id: null,
        },
        401,
        { "WWW-Authenticate": oauthUnauthorizedChallenge() },
      );
    }

    const ip = clientIp(request);
    props = {
      guest,
      clientIp: ip,
      fingerprint: fingerprintSessionCredential({
        guest,
        clientIp: ip,
        merchantKey: merchantGrant?.connectionKey ?? null,
        provisioningKey,
        partnerKey,
        oauthToken,
      }),
      merchantKey: merchantGrant?.connectionKey ?? null,
      provisioningKey,
      partnerKey,
      accessLevel: merchantGrant?.accessLevel ?? "full",
      allowedTools: merchantGrant?.allowedTools ?? null,
      envLive: merchantGrant?.connectionKeys?.live ?? null,
      envTest: merchantGrant?.connectionKeys?.test ?? null,
      organizations:
        merchantGrant && merchantGrant.organizations.length > 1
          ? merchantGrant.organizations
          : undefined,
    };
  }

  const handler = LomiMcpAgent.serve(
    guest ? `${basePath}/guest` : basePath,
    MCP_SERVE_OPTIONS,
  );
  return handler.fetch(request, env, props ? withProps(ctx, props) : ctx);
}

function sendDiscoveryJson(body: JsonValue): Response {
  return jsonResponse(body, 200, {
    "Cache-Control": "public, max-age=300, s-maxage=300",
  });
}

function handleLanding(request: Request): Response {
  const accept = request.headers.get("accept") ?? undefined;
  const userAgent = request.headers.get("user-agent") ?? undefined;
  const headers = {
    Vary: "Accept, User-Agent",
  };
  if (wantsMcpMarkdown(accept, userAgent)) {
    return textResponse(
      buildMcpIndexMarkdown(manifest),
      "text/markdown; charset=utf-8",
      200,
      headers,
    );
  }
  if (wantsMcpHtml(accept) || !wantsMcpJson(accept)) {
    return textResponse(
      buildMcpIndexHtml(manifest),
      "text/html; charset=utf-8",
      200,
      headers,
    );
  }
  return jsonResponse(buildMcpWellKnown(manifest), 200, headers);
}

function handleNotFound(request: Request): Response {
  const accept = request.headers.get("accept") ?? undefined;
  const userAgent = request.headers.get("user-agent") ?? undefined;
  const headers = { Vary: "Accept, User-Agent" };
  if (request.method === "GET" || request.method === "HEAD") {
    if (wantsMcpMarkdown(accept, userAgent)) {
      return textResponse(
        buildMcpNotFoundMarkdown(),
        "text/markdown; charset=utf-8",
        404,
        headers,
      );
    }
    if (wantsMcpHtml(accept)) {
      return textResponse(
        `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Not found</title></head><body><h1>Not found</h1><p>No resource at this path on the lomi. MCP host. See <a href="/">the MCP landing</a>, <a href="https://docs.lomi.africa/build/mcp">MCP docs</a>, or <a href="/server-card">the server card</a>.</p></body></html>`,
        "text/html; charset=utf-8",
        404,
        headers,
      );
    }
  }
  return jsonResponse(
    {
      error: "Not Found",
      error_code: "not_found",
      message: "No resource at this path. GET / for MCP discovery.",
    },
    404,
  );
}

async function handleWorkerFetch(
  request: Request,
  env: Env,
  ctx: ExecutionContext,
): Promise<Response> {
  const url = new URL(request.url);
  // Trailing-slash normalization, mirroring the Express middleware.
  let path = url.pathname;
  if (path.length > 1 && path.endsWith("/")) {
    path = path.replace(/\/+$/, "");
  }
  const basePath = mcpHttpBasePath();

  if (path === basePath || path === `${basePath}/guest`) {
    const guarded = await guardMcpPostBody(request);
    if (guarded instanceof Response) return guarded;
    request = guarded;
    return handleMcpTransport(
      request,
      env,
      ctx,
      path.endsWith("/guest"),
      basePath,
    );
  }

  if (request.method !== "GET" && request.method !== "HEAD") {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: OAUTH_CORS_HEADERS });
    }
    return handleNotFound(request);
  }

  if (path === "/") return handleLanding(request);
  if (path === "/health") {
    return jsonResponse({
      ok: true,
      service: "lomi-mcp",
      manifestVersion: manifest.manifestVersion,
      apiVersion: manifest.apiVersion,
      toolCount: manifest.toolCount,
    });
  }
  if (path === "/ready") {
    const envResult = getMcpReadinessChecks();
    const manifestOk =
      Boolean(manifest.manifestVersion) &&
      Array.isArray(manifest.tools) &&
      manifest.tools.length > 0;
    const checks = [
      ...envResult.checks,
      {
        name: "tools_manifest",
        ok: manifestOk,
        detail: manifestOk ? undefined : "manifest missing tools or version",
      },
    ];
    const ok = envResult.ok && manifestOk;
    return jsonResponse(
      { ready: ok, service: "lomi-mcp", checks },
      ok ? 200 : 503,
    );
  }
  if (/^\/\.well-known\/oauth-protected-resource(\/.*)?$/.test(path)) {
    return sendDiscoveryJson(
      isGuestProtectedResourcePath(path)
        ? buildGuestProtectedResourceMetadata()
        : buildProtectedResourceMetadata(),
    );
  }
  if (path === "/.well-known/oauth-authorization-server") {
    return sendDiscoveryJson(buildAuthorizationServerPointer());
  }
  if (path === "/.well-known/mcp" || path === "/.well-known/mcp.json") {
    return sendDiscoveryJson(buildMcpWellKnown(manifest));
  }
  if (path === "/.well-known/mcp/catalog.json") {
    return sendDiscoveryJson(buildMcpCatalog(manifest));
  }
  if (path === "/server-card" || path === "/.well-known/mcp/server-card.json") {
    return sendDiscoveryJson(buildMcpServerCard(manifest));
  }
  if (path === "/icon.png" || path === "/favicon.ico") {
    return new Response(new Uint8Array(connectorIconPng()), {
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": "public, max-age=86400",
      },
    });
  }
  if (path === "/icon.svg" || path === "/favicon.svg") {
    return textResponse(
      CONNECTOR_ICON_SVG,
      "image/svg+xml; charset=utf-8",
      200,
      {
        "Cache-Control": "public, max-age=86400",
      },
    );
  }
  if (path === "/robots.txt") {
    return textResponse(MCP_ROBOTS_TXT, "text/plain; charset=utf-8");
  }
  if (path === "/.well-known/openai-apps-challenge") {
    const token = getOpenAiAppsChallenge();
    if (!token) {
      return textResponse("Not found", "text/plain; charset=utf-8", 404);
    }
    return textResponse(token, "text/plain; charset=utf-8", 200, {
      "Cache-Control": "no-store",
    });
  }

  return handleNotFound(request);
}

export default {
  async fetch(
    request: Request,
    env: Env,
    ctx: ExecutionContext,
  ): Promise<Response> {
    return withSecurityHeaders(
      await handleWorkerFetch(request, env, ctx),
      request.url,
    );
  },
} satisfies ExportedHandler<Env>;
