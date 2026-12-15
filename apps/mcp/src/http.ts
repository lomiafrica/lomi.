import type { IncomingMessage, ServerResponse } from "node:http";
import { randomUUID, timingSafeEqual } from "node:crypto";

import express, {
  type Express,
  type NextFunction,
  type Request,
  type Response,
} from "express";
import { ipKeyGenerator, rateLimit } from "express-rate-limit";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import {
  hostHeaderValidation,
  localhostHostValidation,
} from "@modelcontextprotocol/sdk/server/middleware/hostHeaderValidation.js";
import { isInitializeRequest } from "@modelcontextprotocol/sdk/types.js";

import manifestJson from "./generated/tools-manifest.json" with { type: "json" };
import type { ToolsManifest } from "./manifest.js";
import { parseManifest } from "./manifest-parse.js";
import { createMcpBlockedIpsMiddleware } from "./blocked-ips.js";
import { validateJsonValue } from "@lomi./shared";
import {
  getLomiApiBaseUrl,
  getMcpHttpBearerTokens,
  getMcpReadinessChecks,
  getOpenAiAppsChallenge,
  getOptionalMerchantApiKey,
  getOptionalIncorporateKey,
  getOptionalPartnerKey,
  getOptionalProvisioningKey,
  httpListenPort,
  listenHostOptions,
  mcpHttpBasePath,
  mcpMaxBodyBytes,
  mcpMaxSessions,
  mcpMaxSessionsPerIp,
  mcpMaxSessionsPerKey,
  mcpRateLimitRpm,
  mcpRedisUrl,
  mcpSessionTtlMs,
  mcpTrustCfConnectingIp,
  mcpTrustProxy,
  mcpTrustedProxyHops,
} from "./env-config.js";
import {
  extractSessionMerchantApiKey,
  extractSessionIncorporateKey,
  extractSessionPartnerKey,
  extractSessionProvisioningKey,
  extractOAuthAccessToken,
} from "./session-merchant-key.js";
import { Redis } from "ioredis";
import {
  InMemoryMcpSessionRegistry,
  type McpSessionRegistry,
  type MerchantAccessLevel,
} from "./session-registry.js";
import { RedisMcpSessionRegistry } from "./redis-session-registry.js";
import {
  fingerprintSessionCredential,
  generateMcpSessionId,
  sessionFingerprintMatches,
} from "./session-credential.js";
import { mcpLog, mcpRequestAls } from "./mcp-request-context.js";
import {
  readMerchantConnectionKeys,
  readMerchantGrantedOrganizations,
  selectMerchantApiKey,
  type MerchantEnvironmentState,
  type MerchantGrantedOrganization,
  type MerchantOrganizationsState,
} from "./register-environment.js";
import { wireMcpServer } from "./wire-mcp-server.js";
import {
  buildGuestProtectedResourceMetadata,
  buildProtectedResourceMetadata,
  getProtectedResourceMetadataUrl,
  introspectOAuthAccessToken,
  isGuestProtectedResourcePath,
} from "./oauth-introspection.js";
import { CONNECTOR_ICON_SVG, connectorIconPng } from "./connector-icon.js";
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
} from "./discovery.js";
import { isJsonObject, isString, type JsonValue } from "@lomi./shared";
import type { McpRequestStore } from "./mcp-request-context.js";

type JsonRpcId = JsonValue;

/** Express error middleware payload at the framework boundary. */
type ExpressError = Error | JsonValue;

/** Express JSON body at the HTTP boundary. */
type RequestBody = JsonValue | undefined | null;

function jsonRpcIdFromBody(body: RequestBody): JsonRpcId {
  if (!isJsonObject(body) || !("id" in body)) return null;
  const id = body.id;
  if (id === undefined) return null;
  return id;
}

function isPayloadTooLargeError(err: ExpressError): boolean {
  return isJsonObject(err) && err.type === "entity.too.large";
}

type SessionBootstrapState = {
  sessionId: string | null;
  merchantApiKey: string | null;
  provisioningApiKey: string | null;
  partnerApiKey: string | null;
  incorporateApiKey: string | null;
  merchantAccessLevel: MerchantAccessLevel;
  merchantAllowedTools: string[] | null;
};

const MISSING_SESSION_CREDENTIAL_MESSAGE =
  "Missing credentials: complete OAuth at the authorization server, send x-lomi-provisioning-key for 0-to-1 onboarding, x-lomi-partner-key for partner tools, or x-lomi-api-key / x-api-key for merchant API tools. See https://docs.lomi.africa/build/mcp";

async function resolveProvisioningKeyFromRequest(
  req: Request,
  headerProvisioningKey: string | null,
): Promise<string | null> {
  if (headerProvisioningKey) return headerProvisioningKey;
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

async function resolveMerchantGrantFromRequest(req: Request): Promise<{
  connectionKey: string;
  accessLevel: MerchantAccessLevel;
  allowedTools: string[] | null;
  connectionKeys: { live?: string; test?: string } | null;
  organizations: MerchantGrantedOrganization[];
} | null> {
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
  const accessLevel: MerchantAccessLevel =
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

const TRANSPORT_UNAUTHORIZED_MESSAGE =
  "Missing credentials: complete OAuth in your browser (recommended), send x-lomi-api-key / x-api-key, or Authorization: Bearer <lomi_sk_…>. See https://docs.lomi.africa/build/mcp";

function oauthUnauthorizedChallenge(error?: string): string {
  const metadataUrl = getProtectedResourceMetadataUrl();
  const scope = buildProtectedResourceMetadata().scopes_supported.join(" ");
  const challenge = `Bearer resource_metadata="${metadataUrl}", scope="${scope}"`;
  return error ? `${challenge}, error="${error}"` : challenge;
}

function applyOauthCors(res: Response): void {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader(
    "Access-Control-Expose-Headers",
    "WWW-Authenticate, Mcp-Session-Id",
  );
  res.setHeader(
    "Access-Control-Allow-Headers",
    "Authorization, Content-Type, Accept, MCP-Session-Id, MCP-Protocol-Version",
  );
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS");
}

function sendJsonRpcCredentialMismatch(res: Response, id: JsonRpcId): void {
  applyOauthCors(res);
  res.setHeader(
    "WWW-Authenticate",
    oauthUnauthorizedChallenge("invalid_token"),
  );
  res.status(401).json({
    jsonrpc: "2.0",
    error: {
      code: -32001,
      message: "MCP session credential mismatch",
    },
    id,
  });
}

function sendJsonRpcMissingCredential(
  res: Response,
  id: JsonRpcId,
  staleToken: boolean,
): void {
  applyOauthCors(res);
  res.setHeader(
    "WWW-Authenticate",
    oauthUnauthorizedChallenge(staleToken ? "invalid_token" : undefined),
  );
  res.status(401).json({
    jsonrpc: "2.0",
    error: {
      code: -32002,
      message: MISSING_SESSION_CREDENTIAL_MESSAGE,
    },
    id,
  });
}

function sendPlainCredentialMismatch(res: Response): void {
  applyOauthCors(res);
  res.status(401).send("MCP session credential mismatch");
}

function sendUnknownMcpSession(res: Response): void {
  applyOauthCors(res);
  res.status(404).json({
    jsonrpc: "2.0",
    error: {
      code: -32000,
      message: "Unknown MCP session",
    },
    id: null,
  });
}

function normalizeClientIp(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.toLowerCase() === "unknown") return null;
  if (trimmed.startsWith("::ffff:")) return trimmed.slice("::ffff:".length);
  return trimmed;
}

/** Prefer CF-Connecting-IP only when explicitly behind Cloudflare; else rightmost trusted XFF hop; else socket peer. */
function clientIp(req: Request): string {
  if (mcpTrustProxy()) {
    if (mcpTrustCfConnectingIp()) {
      const cf = req.headers["cf-connecting-ip"];
      if (isString(cf)) {
        const normalized = normalizeClientIp(cf);
        if (normalized) return normalized;
      }
    }
    const forwarded = req.headers["x-forwarded-for"];
    if (isString(forwarded) && forwarded.length > 0) {
      const parts = forwarded
        .split(",")
        .map((part) => normalizeClientIp(part))
        .filter((part): part is string => Boolean(part));
      if (parts.length > 0) {
        const hops = mcpTrustedProxyHops();
        const index = Math.max(0, parts.length - hops);
        return parts[index] ?? parts[parts.length - 1]!;
      }
    }
    if (Array.isArray(forwarded) && forwarded[0]) {
      const normalized = normalizeClientIp(forwarded[0]);
      if (normalized) return normalized;
    }
  }
  return normalizeClientIp(req.socket.remoteAddress ?? "") ?? "unknown";
}

function bearerTokenMatches(presented: string, tokens: string[]): boolean {
  const presentedBuf = Buffer.from(presented);
  for (const token of tokens) {
    const tokenBuf = Buffer.from(token);
    if (
      presentedBuf.length === tokenBuf.length &&
      timingSafeEqual(presentedBuf, tokenBuf)
    ) {
      return true;
    }
  }
  return false;
}

const MCP_SECURITY_HEADERS = {
  hsts: "max-age=31536000; includeSubDomains; preload",
} as const;

function applyMcpSecurityHeaders(req: Request, res: Response): void {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.removeHeader("X-Powered-By");
  const forwarded = req.headers["x-forwarded-proto"];
  const https =
    req.secure ||
    forwarded === "https" ||
    (Array.isArray(forwarded) && forwarded.includes("https")) ||
    process.env.NODE_ENV === "production";
  if (https) {
    res.setHeader("Strict-Transport-Security", MCP_SECURITY_HEADERS.hsts);
  }
}

function createLomiMcpExpressApp(
  hostOpts: ReturnType<typeof listenHostOptions>,
): Express {
  const app = express();
  app.disable("x-powered-by");
  app.use(createMcpBlockedIpsMiddleware(clientIp));
  const limit = mcpMaxBodyBytes();
  app.use(express.json({ limit: limit }));
  app.use((req, res, next) => {
    applyMcpSecurityHeaders(req, res);
    next();
  });
  app.use((req, _res, next) => {
    const queryAt = req.url.indexOf("?");
    const path = queryAt === -1 ? req.url : req.url.slice(0, queryAt);
    const search = queryAt === -1 ? "" : req.url.slice(queryAt);
    if (path.length > 1 && path.endsWith("/")) {
      req.url = path.replace(/\/+$/, "") + search;
    }
    next();
  });

  if (mcpTrustProxy()) {
    app.set("trust proxy", mcpTrustedProxyHops());
  }

  const { host, allowedHosts } = hostOpts;
  if (allowedHosts) {
    app.use(hostHeaderValidation(allowedHosts));
  } else {
    const localhostHosts = ["127.0.0.1", "localhost", "::1"];
    if (localhostHosts.includes(host)) {
      app.use(localhostHostValidation());
    } else if (host === "0.0.0.0" || host === "::") {
      console.warn(
        `[lomi-mcp] Binding to ${host} without LOMI_MCP_ALLOWED_HOSTS, ensure TLS and auth (LOMI_MCP_BEARER_TOKEN) in production.`,
      );
    }
  }
  return app;
}

function ensureProductionBearer(): void {
  // Validate LOMI_MCP_BEARER_TOKEN if configured (fails fast on weak/malformed
  // tokens in production). Unset is allowed: /mcp still requires OAuth or a
  // lomi. API/provisioning/partner key in production.
  try {
    void getMcpHttpBearerTokens();
  } catch (error) {
    console.error(
      `[lomi-mcp] FATAL: ${error instanceof Error ? error.message : String(error)}`,
    );
    process.exit(1);
  }
}

/**
 * Resolves whether the request carries a transport-acceptable lomi. credential.
 * Merchant / provisioning keys must match known prefixes; OAuth access tokens
 * must pass server-side introspection before they unlock the gate.
 */
async function resolveTransportCredential(req: Request): Promise<boolean> {
  if (
    extractSessionMerchantApiKey(req) ||
    extractSessionProvisioningKey(req) ||
    extractSessionPartnerKey(req)
  ) {
    return true;
  }

  const oauthToken = extractOAuthAccessToken(req);
  if (!oauthToken) return false;

  const introspected = await introspectOAuthAccessToken(oauthToken);
  return Boolean(
    introspected.active &&
      (introspected.connection_key || introspected.provisioning_key),
  );
}

async function bearerAuthMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const accept = req.headers.accept;
  if (
    (req.method === "GET" || req.method === "HEAD") &&
    !req.headers.authorization &&
    !extractSessionMerchantApiKey(req) &&
    !extractSessionProvisioningKey(req) &&
    !extractSessionPartnerKey(req) &&
    isString(accept) &&
    accept.includes("text/html")
  ) {
    res.redirect(302, "/");
    return;
  }

  const tokens = getMcpHttpBearerTokens();
  const auth = req.headers.authorization;
  const presented =
    auth && auth.startsWith("Bearer ")
      ? auth.slice("Bearer ".length).trim()
      : null;

  // Legacy path: a shared transport secret still unlocks the endpoint.
  // Compared against server-configured secrets (not user-controlled allow).
  if (presented && tokens.length > 0 && bearerTokenMatches(presented, tokens)) {
    next();
    return;
  }

  if (
    extractSessionMerchantApiKey(req) ||
    extractSessionProvisioningKey(req) ||
    extractSessionPartnerKey(req)
  ) {
    next();
    return;
  }

  const oauthToken = extractOAuthAccessToken(req);
  if (oauthToken) {
    if (await resolveTransportCredential(req)) {
      next();
      return;
    }
    applyOauthCors(res);
    res.setHeader(
      "WWW-Authenticate",
      oauthUnauthorizedChallenge("invalid_token"),
    );
    res.status(401).json({
      error: "Unauthorized",
      error_code: "invalid_oauth_token",
      message: "OAuth access token is invalid, expired, or revoked.",
    });
    return;
  }

  // No transport secret configured and no credential presented: open ONLY in
  // non-production local/dev. In production, /mcp always fails closed without a
  // valid OAuth token or lomi. API/provisioning/partner key.
  if (tokens.length === 0 && process.env.NODE_ENV !== "production") {
    next();
    return;
  }

  applyOauthCors(res);
  res.setHeader("WWW-Authenticate", oauthUnauthorizedChallenge());
  res.status(401).json({
    error: "Unauthorized",
    error_code: presented ? "invalid_credentials" : "missing_credentials",
    message: TRANSPORT_UNAUTHORIZED_MESSAGE,
  });
}

function resolveMerchantKey(
  registry: McpSessionRegistry,
  sessionId: string | undefined,
  initialKey: string | null,
): string | null {
  if (sessionId) {
    return registry.getMerchantApiKey(sessionId) ?? getOptionalMerchantApiKey();
  }
  return initialKey ?? getOptionalMerchantApiKey();
}

function resolveProvisioningKey(
  registry: McpSessionRegistry,
  sessionId: string | undefined,
  initialKey: string | null,
): string | null {
  if (sessionId) {
    return (
      registry.getProvisioningApiKey(sessionId) ?? getOptionalProvisioningKey()
    );
  }
  return initialKey ?? getOptionalProvisioningKey();
}

function resolvePartnerKey(
  registry: McpSessionRegistry,
  sessionId: string | undefined,
  initialKey: string | null,
): string | null {
  if (sessionId) {
    return registry.getPartnerApiKey(sessionId) ?? getOptionalPartnerKey();
  }
  return initialKey ?? getOptionalPartnerKey();
}

/** Credentials already resolved for this request (headers / OAuth / env). */
function hasResolvedSessionCredential(
  merchantKey: string | null,
  provisioningKey: string | null,
  oauthMerchantGrant: boolean,
  partnerKey: string | null,
): boolean {
  const merchant = merchantKey ?? getOptionalMerchantApiKey();
  const provisioning = provisioningKey ?? getOptionalProvisioningKey();
  const partner = partnerKey ?? getOptionalPartnerKey();
  return Boolean(merchant || provisioning || partner || oauthMerchantGrant);
}

function sessionFingerprintFor(
  req: Request,
  guest: boolean,
  merchantKey: string | null,
  provisioningKey: string | null,
  partnerKey: string | null,
  sessionId?: string | null,
): string {
  return fingerprintSessionCredential({
    guest,
    sessionId,
    clientIp: clientIp(req),
    merchantKey,
    provisioningKey,
    partnerKey,
    oauthToken: extractOAuthAccessToken(req),
  });
}

export function createHttpApplication(manifest: ToolsManifest): Express {
  const hostOpts = listenHostOptions();
  const app = createLomiMcpExpressApp(hostOpts);
  const redisUrl = mcpRedisUrl();
  let registry: McpSessionRegistry;
  if (redisUrl) {
    const redisClient = new Redis(redisUrl, {
      maxRetriesPerRequest: 2,
      enableOfflineQueue: false,
      retryStrategy: (times) => Math.min(times * 200, 2000),
    });
    redisClient.on("error", () => {
      // Errors are handled per-command via local fallback in RedisMcpSessionRegistry.
    });
    registry = new RedisMcpSessionRegistry(
      redisClient,
      mcpMaxSessions(),
      mcpSessionTtlMs(),
      mcpMaxSessionsPerKey(),
      mcpMaxSessionsPerIp(),
    );
  } else {
    registry = new InMemoryMcpSessionRegistry(
      mcpMaxSessions(),
      mcpSessionTtlMs(),
      mcpMaxSessionsPerKey(),
      mcpMaxSessionsPerIp(),
    );
  }
  registry.startPeriodicPrune();
  const rateLimitMiddleware = rateLimit({
    windowMs: 60_000,
    limit: () => {
      const rpm = mcpRateLimitRpm();
      return rpm > 0 ? rpm : 1;
    },
    skip: () => mcpRateLimitRpm() <= 0,
    standardHeaders: true,
    legacyHeaders: true,
    keyGenerator: (req) => {
      // SAFETY: express-rate-limit calls this with the Express request registered on the route.
      return ipKeyGenerator(clientIp(req as Request));
    },
    validate: { keyGeneratorIpFallback: false },
    handler: (req, res) => {
      // SAFETY: express-rate-limit sets rateLimit.resetTime to a Date before calling this handler.
      const resetTime = (req as Request & { rateLimit?: { resetTime?: Date } })
        .rateLimit?.resetTime;
      const resetMs = resetTime?.getTime() ?? Date.now() + 60_000;
      const retryAfterSec = Math.max(
        1,
        Math.ceil((resetMs - Date.now()) / 1000),
      );
      res.setHeader("Retry-After", String(retryAfterSec));
      res.status(429).json({
        error: "Too Many Requests",
        error_code: "rate_limited",
        message: `MCP request rate limit exceeded (${mcpRateLimitRpm()} req/min per client).`,
        retry_after_sec: retryAfterSec,
      });
    },
  });

  const protectedResourceMetadataPattern =
    /^\/\.well-known\/oauth-protected-resource(\/.*)?$/;

  type DiscoveryJsonBody =
    | ReturnType<typeof buildProtectedResourceMetadata>
    | ReturnType<typeof buildGuestProtectedResourceMetadata>
    | ReturnType<typeof buildAuthorizationServerPointer>
    | ReturnType<typeof buildMcpWellKnown>
    | ReturnType<typeof buildMcpCatalog>
    | ReturnType<typeof buildMcpServerCard>;

  function sendDiscoveryJson(res: Response, body: DiscoveryJsonBody): void {
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Cache-Control", "public, max-age=300, s-maxage=300");
    applyOauthCors(res);
    res.status(200).json(body);
  }

  function serveProtectedResourceMetadata(req: Request, res: Response): void {
    if (isGuestProtectedResourcePath(req.path)) {
      sendDiscoveryJson(res, buildGuestProtectedResourceMetadata());
      return;
    }
    sendDiscoveryJson(res, buildProtectedResourceMetadata());
  }

  app.options(
    protectedResourceMetadataPattern,
    rateLimitMiddleware,
    (_req, res) => {
      applyOauthCors(res);
      res.status(204).end();
    },
  );
  app.get(
    protectedResourceMetadataPattern,
    rateLimitMiddleware,
    serveProtectedResourceMetadata,
  );

  app.options(
    "/.well-known/oauth-authorization-server",
    rateLimitMiddleware,
    (_req, res) => {
      applyOauthCors(res);
      res.status(204).end();
    },
  );
  app.get(
    "/.well-known/oauth-authorization-server",
    rateLimitMiddleware,
    (_req, res) => {
      sendDiscoveryJson(res, buildAuthorizationServerPointer());
    },
  );

  app.get("/.well-known/mcp", rateLimitMiddleware, (_req, res) => {
    sendDiscoveryJson(res, buildMcpWellKnown(manifest));
  });

  app.get("/.well-known/mcp.json", rateLimitMiddleware, (_req, res) => {
    sendDiscoveryJson(res, buildMcpWellKnown(manifest));
  });

  app.get("/.well-known/mcp/catalog.json", rateLimitMiddleware, (_req, res) => {
    sendDiscoveryJson(res, buildMcpCatalog(manifest));
  });

  function sendConnectorPng(_req: Request, res: Response): void {
    res.setHeader("Content-Type", "image/png");
    res.setHeader("Cache-Control", "public, max-age=86400");
    res.status(200).send(connectorIconPng());
  }

  function sendConnectorSvg(_req: Request, res: Response): void {
    res.setHeader("Content-Type", "image/svg+xml; charset=utf-8");
    res.setHeader("Cache-Control", "public, max-age=86400");
    res.status(200).send(CONNECTOR_ICON_SVG);
  }

  app.get("/icon.png", rateLimitMiddleware, sendConnectorPng);
  app.get("/favicon.ico", rateLimitMiddleware, sendConnectorPng);
  app.get("/icon.svg", rateLimitMiddleware, sendConnectorSvg);
  app.get("/favicon.svg", rateLimitMiddleware, sendConnectorSvg);

  app.get("/server-card", rateLimitMiddleware, (_req, res) => {
    sendDiscoveryJson(res, buildMcpServerCard(manifest));
  });

  app.get(
    "/.well-known/mcp/server-card.json",
    rateLimitMiddleware,
    (_req, res) => {
      sendDiscoveryJson(res, buildMcpServerCard(manifest));
    },
  );

  app.get(
    "/.well-known/openai-apps-challenge",
    rateLimitMiddleware,
    (_req, res) => {
      const token = getOpenAiAppsChallenge();
      if (!token) {
        res.status(404).type("text/plain; charset=utf-8").send("Not found");
        return;
      }
      res.setHeader("Cache-Control", "no-store");
      res.status(200).type("text/plain; charset=utf-8").send(token);
    },
  );

  app.get("/robots.txt", (_req, res) => {
    res.status(200).type("text/plain; charset=utf-8").send(MCP_ROBOTS_TXT);
  });

  app.get("/", (req, res) => {
    const accept = isString(req.headers.accept)
      ? req.headers.accept
      : undefined;
    const userAgent = isString(req.headers["user-agent"])
      ? req.headers["user-agent"]
      : undefined;
    res.setHeader("Vary", "Accept, User-Agent");
    if (wantsMcpMarkdown(accept, userAgent)) {
      res
        .status(200)
        .type("text/markdown; charset=utf-8")
        .send(buildMcpIndexMarkdown(manifest));
      return;
    }
    if (wantsMcpHtml(accept) || !wantsMcpJson(accept)) {
      res
        .status(200)
        .type("text/html; charset=utf-8")
        .send(buildMcpIndexHtml(manifest));
      return;
    }
    res.status(200).json(buildMcpWellKnown(manifest));
  });

  app.get("/health", (_req, res) => {
    res.status(200).json({
      ok: true,
      service: "lomi-mcp",
      manifestVersion: manifest.manifestVersion,
      apiVersion: manifest.apiVersion,
      toolCount: manifest.toolCount,
    });
  });

  app.get("/ready", (_req, res) => {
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
    if (!ok) {
      res.status(503).json({
        ready: false,
        service: "lomi-mcp",
        checks,
      });
      return;
    }
    res.status(200).json({
      ready: true,
      service: "lomi-mcp",
      checks,
    });
  });

  const basePath = mcpHttpBasePath();

  const mcpPostHandler =
    (guest: boolean) =>
    async (req: Request, res: Response): Promise<void> => {
      const headerRequestId = req.headers["x-request-id"];
      const requestId =
        (isString(headerRequestId) && headerRequestId.trim()) || randomUUID();

      const store: McpRequestStore = {
        requestId,
        clientIp: clientIp(req),
        guest,
      };

      await mcpRequestAls.run(store, async () => {
        try {
          const sessionHeader = req.headers["mcp-session-id"];
          let sessionId = Array.isArray(sessionHeader)
            ? sessionHeader[0]
            : sessionHeader;

          const headerMerchantKey = extractSessionMerchantApiKey(req);
          const headerProvisioningKey = extractSessionProvisioningKey(req);
          const headerPartnerKey = extractSessionPartnerKey(req);
          const merchantGrant = await resolveMerchantGrantFromRequest(req);
          const resolvedMerchantKey =
            merchantGrant?.connectionKey ?? headerMerchantKey;
          const resolvedProvisioningKey =
            (await resolveProvisioningKeyFromRequest(
              req,
              headerProvisioningKey,
            )) ?? headerProvisioningKey;
          const resolvedPartnerKey = headerPartnerKey;
          const presentedAccessToken = extractOAuthAccessToken(req);
          const presentedFingerprint = sessionFingerprintFor(
            req,
            guest,
            resolvedMerchantKey,
            resolvedProvisioningKey,
            resolvedPartnerKey,
            sessionId,
          );

          if (sessionId && !registry.has(sessionId)) {
            // A reconnect often retries initialize with a dead session id
            // (OAuth refresh, process restart). Start a new session instead
            // of failing the handshake.
            if (isInitializeRequest(req.body)) {
              sessionId = undefined;
            } else {
              res.status(404).json({
                jsonrpc: "2.0",
                error: {
                  code: -32000,
                  message: "Unknown MCP session",
                },
                id: null,
              });
              return;
            }
          }

          if (sessionId && registry.has(sessionId)) {
            const bound = registry.get(sessionId)!;
            if (
              !sessionFingerprintMatches(
                bound.credentialFingerprint,
                presentedFingerprint,
              )
            ) {
              registry.drop(sessionId);
              sendJsonRpcCredentialMismatch(res, jsonRpcIdFromBody(req.body));
              return;
            }
            // Presented merchant key binds the session (fingerprint). Do not write
            // it over a key adopted by lomi_organization create/use or provisioning.
            if (merchantGrant?.accessLevel) {
              registry.updateMerchantAccessLevel(
                sessionId,
                merchantGrant.accessLevel,
              );
              registry.updateMerchantAllowedTools(
                sessionId,
                merchantGrant.allowedTools,
              );
            }
            if (resolvedProvisioningKey) {
              registry.updateProvisioningApiKey(
                sessionId,
                resolvedProvisioningKey,
              );
            }
            if (resolvedPartnerKey) {
              registry.updatePartnerApiKey(sessionId, resolvedPartnerKey);
            }
            registry.touch(sessionId);
            store.sessionId = sessionId;
            // SAFETY: Express Request/Response implement Node IncomingMessage/ServerResponse for the MCP transport.
            await bound.transport.handleRequest(
              req as IncomingMessage,
              res as ServerResponse,
              req.body,
            );
            return;
          }

          // New session: require credentials first, then an MCP initialize body.
          if (
            !guest &&
            !hasResolvedSessionCredential(
              resolvedMerchantKey,
              resolvedProvisioningKey,
              Boolean(merchantGrant?.connectionKey),
              resolvedPartnerKey,
            )
          ) {
            sendJsonRpcMissingCredential(
              res,
              jsonRpcIdFromBody(req.body),
              Boolean(presentedAccessToken),
            );
            return;
          }

          if (!isInitializeRequest(req.body)) {
            res.status(400).json({
              jsonrpc: "2.0",
              error: {
                code: -32000,
                message: "Bad Request: No valid MCP session ID provided",
              },
              id: null,
            });
            return;
          }

          const accept = await registry.canAcceptSessionFor(
            guest ? null : presentedFingerprint,
            clientIp(req),
          );
          if (!accept.ok) {
            mcpLog(
              "mcp_session_rejected",
              {
                reason: accept.reason,
                activeSessions: registry.size,
                maxSessions: mcpMaxSessions(),
              },
              "warn",
            );
            res.status(503).json({
              jsonrpc: "2.0",
              error: {
                code: -32000,
                message: `MCP server at session capacity (${accept.reason}). Try again later.`,
              },
              id: null,
            });
            return;
          }

          const sessionState: SessionBootstrapState = {
            sessionId: null,
            merchantApiKey: resolvedMerchantKey,
            provisioningApiKey: resolvedProvisioningKey,
            partnerApiKey: resolvedPartnerKey,
            incorporateApiKey: extractSessionIncorporateKey(req),
            merchantAccessLevel: merchantGrant?.accessLevel ?? "full",
            merchantAllowedTools: merchantGrant?.allowedTools ?? null,
          };
          const merchantEnvironments: MerchantEnvironmentState = {
            live: merchantGrant?.connectionKeys?.live,
            test: merchantGrant?.connectionKeys?.test,
            active: merchantGrant?.connectionKeys?.live ? "live" : "test",
          };
          const grantedOrgs = merchantGrant?.organizations ?? [];
          const merchantOrganizations: MerchantOrganizationsState | undefined =
            grantedOrgs.length > 1
              ? {
                  organizations: grantedOrgs,
                  activeOrganizationId: grantedOrgs[0]!.organization_id,
                }
              : undefined;

          const transport = new StreamableHTTPServerTransport({
            sessionIdGenerator: () => generateMcpSessionId(),
            onsessioninitialized: (sid) => {
              sessionState.sessionId = sid;
              const boundFingerprint = sessionFingerprintFor(
                req,
                guest,
                sessionState.merchantApiKey,
                sessionState.provisioningApiKey,
                sessionState.partnerApiKey,
                sid,
              );
              registry.attachSession(
                sid,
                transport,
                sessionState.merchantApiKey,
                sessionState.provisioningApiKey,
                sessionState.merchantAccessLevel,
                sessionState.partnerApiKey,
                boundFingerprint,
                clientIp(req),
                sessionState.merchantAllowedTools,
              );
              store.sessionId = sid;
            },
          });

          const server = wireMcpServer({
            manifest,
            mode: "http",
            guest,
            merchantAccessLevel: sessionState.merchantAccessLevel,
            merchantAllowedTools: sessionState.merchantAllowedTools,
            merchantEnvironment:
              merchantEnvironments.live && merchantEnvironments.test
                ? merchantEnvironments
                : undefined,
            merchantOrganizations,
            getApiKey: () => {
              const sessionKey = resolveMerchantKey(
                registry,
                sessionState.sessionId ?? undefined,
                sessionState.merchantApiKey,
              );
              return selectMerchantApiKey(merchantEnvironments, sessionKey);
            },
            getProvisioningKey: () =>
              resolveProvisioningKey(
                registry,
                sessionState.sessionId ?? undefined,
                sessionState.provisioningApiKey,
              ),
            getPartnerKey: () =>
              resolvePartnerKey(
                registry,
                sessionState.sessionId ?? undefined,
                sessionState.partnerApiKey,
              ),
            getIncorporateKey: () =>
              sessionState.incorporateApiKey ?? getOptionalIncorporateKey(),
            onMerchantKeyDiscovered: (secretKey) => {
              sessionState.merchantApiKey = secretKey;
              if (sessionState.sessionId) {
                registry.updateMerchantApiKey(
                  sessionState.sessionId,
                  secretKey,
                );
              }
            },
            onProvisioningKeyDiscovered: (key) => {
              sessionState.provisioningApiKey = key;
              if (sessionState.sessionId) {
                registry.updateProvisioningApiKey(sessionState.sessionId, key);
              }
            },
          });
          await server.connect(transport);
          // SAFETY: Express Request/Response implement Node IncomingMessage/ServerResponse for the MCP transport.
          await transport.handleRequest(
            req as IncomingMessage,
            res as ServerResponse,
            req.body,
          );
          return;
        } catch (error) {
          mcpLog(
            "mcp_post_error",
            {
              error: error instanceof Error ? error.message : String(error),
            },
            "error",
          );
          if (!res.headersSent) {
            res.status(500).json({
              jsonrpc: "2.0",
              error: {
                code: -32603,
                message: "Internal server error",
              },
              id: null,
            });
          }
        }
      });
    };

  const mcpGetHandler = async (req: Request, res: Response): Promise<void> => {
    const headerRequestIdGet = req.headers["x-request-id"];
    const requestId =
      (isString(headerRequestIdGet) && headerRequestIdGet.trim()) ||
      randomUUID();
    const store: McpRequestStore = { requestId };

    await mcpRequestAls.run(store, async () => {
      try {
        const sessionHeader = req.headers["mcp-session-id"];
        const sessionId = Array.isArray(sessionHeader)
          ? sessionHeader[0]
          : sessionHeader;
        if (!sessionId) {
          return void res.status(400).json({
            jsonrpc: "2.0",
            error: {
              code: -32000,
              message: "Bad Request: No valid MCP session ID provided",
            },
            id: null,
          });
        }
        if (!registry.has(sessionId)) {
          return void sendUnknownMcpSession(res);
        }
        const guest = req.path.endsWith("/guest");
        const headerMerchantKey = extractSessionMerchantApiKey(req);
        const headerProvisioningKey = extractSessionProvisioningKey(req);
        const headerPartnerKey = extractSessionPartnerKey(req);
        const merchantGrant = await resolveMerchantGrantFromRequest(req);
        const presented = sessionFingerprintFor(
          req,
          guest,
          merchantGrant?.connectionKey ?? headerMerchantKey,
          headerProvisioningKey,
          headerPartnerKey,
          sessionId,
        );
        const bound = registry.get(sessionId)!;
        if (
          !sessionFingerprintMatches(bound.credentialFingerprint, presented)
        ) {
          registry.drop(sessionId);
          sendPlainCredentialMismatch(res);
          return;
        }
        store.sessionId = sessionId;
        registry.touch(sessionId);
        const transport = registry.get(sessionId)!.transport;
        // SAFETY: Express Request/Response implement Node IncomingMessage/ServerResponse for the MCP transport.
        await transport.handleRequest(
          req as IncomingMessage,
          res as ServerResponse,
        );
      } catch (error) {
        mcpLog(
          "mcp_get_error",
          {
            error: error instanceof Error ? error.message : String(error),
          },
          "error",
        );
        if (!res.headersSent) {
          res.status(500).send("Internal server error");
        }
      }
    });
  };

  const mcpDeleteHandler = async (
    req: Request,
    res: Response,
  ): Promise<void> => {
    const headerRequestIdDel = req.headers["x-request-id"];
    const requestId =
      (isString(headerRequestIdDel) && headerRequestIdDel.trim()) ||
      randomUUID();
    const store: McpRequestStore = { requestId };

    await mcpRequestAls.run(store, async () => {
      try {
        const sessionHeader = req.headers["mcp-session-id"];
        const sessionId = Array.isArray(sessionHeader)
          ? sessionHeader[0]
          : sessionHeader;
        if (!sessionId) {
          return void res.status(400).json({
            jsonrpc: "2.0",
            error: {
              code: -32000,
              message: "Bad Request: No valid MCP session ID provided",
            },
            id: null,
          });
        }
        if (!registry.has(sessionId)) {
          return void sendUnknownMcpSession(res);
        }
        const guest = req.path.endsWith("/guest");
        const headerMerchantKey = extractSessionMerchantApiKey(req);
        const headerProvisioningKey = extractSessionProvisioningKey(req);
        const headerPartnerKey = extractSessionPartnerKey(req);
        const merchantGrant = await resolveMerchantGrantFromRequest(req);
        const presented = sessionFingerprintFor(
          req,
          guest,
          merchantGrant?.connectionKey ?? headerMerchantKey,
          headerProvisioningKey,
          headerPartnerKey,
          sessionId,
        );
        const bound = registry.get(sessionId)!;
        if (
          !sessionFingerprintMatches(bound.credentialFingerprint, presented)
        ) {
          registry.drop(sessionId);
          sendPlainCredentialMismatch(res);
          return;
        }
        store.sessionId = sessionId;
        const transport = registry.get(sessionId)!.transport;
        // SAFETY: Express Request/Response implement Node IncomingMessage/ServerResponse for the MCP transport.
        await transport.handleRequest(
          req as IncomingMessage,
          res as ServerResponse,
        );
      } catch (error) {
        mcpLog(
          "mcp_delete_error",
          {
            error: error instanceof Error ? error.message : String(error),
          },
          "error",
        );
        if (!res.headersSent) {
          res.status(500).send("Internal server error");
        }
      }
    });
  };

  function oauthCorsPreflight(_req: Request, res: Response): void {
    applyOauthCors(res);
    res.status(204).end();
  }

  app.options(basePath, rateLimitMiddleware, oauthCorsPreflight);
  app.post(
    basePath,
    rateLimitMiddleware,
    bearerAuthMiddleware,
    mcpPostHandler(false),
  );
  app.get(basePath, rateLimitMiddleware, bearerAuthMiddleware, mcpGetHandler);
  app.delete(
    basePath,
    rateLimitMiddleware,
    bearerAuthMiddleware,
    mcpDeleteHandler,
  );

  // Hard kill-switch for the anonymous guest bootstrap transport. When
  // LOMI_MCP_GUEST_DISABLED is set, the /mcp/guest routes refuse before any
  // session is created, closing the unauthenticated agent sign-up door during
  // an incident without removing the endpoints. OPTIONS stays open so CORS
  // preflight still resolves.
  const guestDisabledMiddleware = (
    _req: Request,
    res: Response,
    next: NextFunction,
  ): void => {
    const disabled =
      process.env.LOMI_MCP_GUEST_DISABLED === '1' ||
      process.env.LOMI_MCP_GUEST_DISABLED?.toLowerCase() === 'true';
    if (disabled) {
      res.status(503).json({
        error: 'Agent sign-up is currently disabled',
        error_code: 'agent_sign_up_disabled',
      });
      return;
    }
    next();
  };

  app.options(`${basePath}/guest`, rateLimitMiddleware, oauthCorsPreflight);
  app.post(
    `${basePath}/guest`,
    rateLimitMiddleware,
    guestDisabledMiddleware,
    mcpPostHandler(true),
  );
  app.get(
    `${basePath}/guest`,
    rateLimitMiddleware,
    guestDisabledMiddleware,
    mcpGetHandler,
  );
  app.delete(
    `${basePath}/guest`,
    rateLimitMiddleware,
    guestDisabledMiddleware,
    mcpDeleteHandler,
  );

  app.use((req, res) => {
    const accept = isString(req.headers.accept)
      ? req.headers.accept
      : undefined;
    const userAgent = isString(req.headers["user-agent"])
      ? req.headers["user-agent"]
      : undefined;
    res.setHeader("Vary", "Accept, User-Agent");
    if (req.method === "GET" || req.method === "HEAD") {
      if (wantsMcpMarkdown(accept, userAgent)) {
        res
          .status(404)
          .type("text/markdown; charset=utf-8")
          .send(buildMcpNotFoundMarkdown());
        return;
      }
      if (wantsMcpHtml(accept)) {
        res
          .status(404)
          .type("text/html; charset=utf-8")
          .send(
            `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Not found</title></head><body><h1>Not found</h1><p>No resource at this path on the lomi. MCP host. See <a href="/">the MCP landing</a>, <a href="https://docs.lomi.africa/build/mcp">MCP docs</a>, or <a href="/server-card">the server card</a>.</p></body></html>`,
          );
        return;
      }
    }
    res.status(404).json({
      error: "Not Found",
      error_code: "not_found",
      message: "No resource at this path. GET / for MCP discovery.",
    });
  });

  app.use(
    (err: ExpressError, _req: Request, res: Response, next: NextFunction) => {
      if (isPayloadTooLargeError(err)) {
        res.status(413).json({
          error: "Payload Too Large",
          error_code: "payload_too_large",
          message: `JSON body exceeds LOMI_MCP_MAX_BODY_BYTES (${mcpMaxBodyBytes()}).`,
        });
        return;
      }
      next(err);
    },
  );

  return app;
}

export async function startHttpServer(): Promise<void> {
  process.env.LOMI_MCP_TRANSPORT = "http";
  ensureProductionBearer();
  const manifest = parseManifest(validateJsonValue(manifestJson));
  const app = createHttpApplication(manifest);
  const port = httpListenPort();
  const hostOpts = listenHostOptions();
  const basePath = mcpHttpBasePath();

  await new Promise<void>((resolve, reject) => {
    const srv = app.listen(port, hostOpts.host, () => resolve());
    srv.on("error", reject);
  });

  const bearerMode = getMcpHttpBearerTokens().length > 0 ? "required" : "off";
  mcpLog("mcp_http_startup", {
    host: hostOpts.host,
    port,
    mcpPath: basePath,
    healthPath: "/health",
    readyPath: "/ready",
    allowedHostsCount: hostOpts.allowedHosts?.length ?? 0,
    transportBearerMode: bearerMode,
    transportBearerCount: getMcpHttpBearerTokens().length,
    apiBaseUrlHost: (() => {
      try {
        return new URL(getLomiApiBaseUrl()).hostname;
      } catch {
        return "invalid";
      }
    })(),
    maxSessions: mcpMaxSessions(),
    sessionTtlMs: mcpSessionTtlMs(),
    maxBodyBytes: mcpMaxBodyBytes(),
    rateLimitRpm: mcpRateLimitRpm(),
    toolCount: manifest.toolCount,
    apiVersion: manifest.apiVersion,
  });
}
