import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

import {
  isString,
  type JsonValue,
  type McpConnectionEnvironment,
} from "@lomi./shared";

export type MerchantConnectionKeys = {
  live?: string;
  test?: string;
};

export type MerchantEnvironmentState = MerchantConnectionKeys & {
  active: McpConnectionEnvironment;
};

export type MerchantGrantedOrganization = {
  organization_id: string;
  public_id?: string;
  name: string;
  live?: string;
  test?: string;
};

export type MerchantOrganizationsState = {
  organizations: MerchantGrantedOrganization[];
  activeOrganizationId: string;
};

type GrantedOrgFields = {
  organization_id?: JsonValue;
  public_id?: JsonValue;
  name?: JsonValue;
  live?: JsonValue;
  test?: JsonValue;
};

export function readMerchantGrantedOrganizations(
  value: readonly GrantedOrgFields[] | undefined,
): MerchantGrantedOrganization[] {
  if (!Array.isArray(value)) return [];
  const out: MerchantGrantedOrganization[] = [];
  for (const item of value) {
    if (!item || !isString(item.organization_id) || !isString(item.name)) {
      continue;
    }
    const live = isString(item.live) ? item.live : undefined;
    const test = isString(item.test) ? item.test : undefined;
    if (!live && !test) continue;
    const entry: MerchantGrantedOrganization = {
      organization_id: item.organization_id,
      name: item.name,
    };
    if (isString(item.public_id) && item.public_id) {
      entry.public_id = item.public_id;
    }
    if (live) entry.live = live;
    if (test) entry.test = test;
    out.push(entry);
  }
  return out;
}

type ConnectionKeyFields = {
  live?: JsonValue;
  test?: JsonValue;
};

export function readMerchantConnectionKeys(
  value: ConnectionKeyFields | undefined,
): MerchantConnectionKeys | null {
  if (!value) return null;
  const live = isString(value.live) ? value.live : undefined;
  const test = isString(value.test) ? value.test : undefined;
  if (!live && !test) return null;
  return { live, test };
}

export function selectMerchantApiKey(
  state: MerchantEnvironmentState,
  sessionKey: string | null,
): string | null {
  const { live, test } = state;
  if (!live && !test) return sessionKey;
  if (sessionKey && sessionKey !== live && sessionKey !== test) {
    return sessionKey;
  }
  switch (state.active) {
    case "test":
      return test ?? live ?? sessionKey;
    case "live":
      return live ?? test ?? sessionKey;
    default: {
      const _exhaustive: never = state.active;
      void _exhaustive;
      return live ?? test ?? sessionKey;
    }
  }
}

export function registerLomiEnvironment(
  server: McpServer,
  state: MerchantEnvironmentState,
): void {
  server.registerTool(
    "lomi_environment",
    {
      title: "Environment",
      description:
        "See or switch the live or test key on this connection. Omit environment to see which one is active. Default is live when both were granted.",
      inputSchema: {
        environment: z
          .enum(["live", "test"])
          .optional()
          .describe("live or test. Omit to see the active environment."),
      },
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        openWorldHint: false,
      },
    },
    async (args) => {
      const requested = args.environment;
      if (requested === "live" && !state.live) {
        return {
          content: [
            {
              type: "text",
              text: "Live was not granted on this connection.",
            },
          ],
          isError: true,
        };
      }
      if (requested === "test" && !state.test) {
        return {
          content: [
            {
              type: "text",
              text: "Test was not granted on this connection.",
            },
          ],
          isError: true,
        };
      }
      if (requested === "live" || requested === "test") {
        state.active = requested;
      }
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({
              environment: state.active,
              live: Boolean(state.live),
              test: Boolean(state.test),
            }),
          },
        ],
      };
    },
  );
}

function findGrantedOrganization(
  organizations: readonly MerchantGrantedOrganization[],
  query: string,
): MerchantGrantedOrganization | null {
  const needle = query.trim().toLowerCase();
  if (!needle) return null;
  for (const org of organizations) {
    if (
      org.organization_id.toLowerCase() === needle ||
      org.public_id?.toLowerCase() === needle ||
      org.name.toLowerCase() === needle
    ) {
      return org;
    }
  }
  const partial = organizations.filter((org) =>
    org.name.toLowerCase().includes(needle),
  );
  return partial.length === 1 ? partial[0]! : null;
}

export function registerLomiSwitchOrganization(
  server: McpServer,
  orgsState: MerchantOrganizationsState,
  envState: MerchantEnvironmentState,
  onOrganizationSwitched?: (secretKey: string) => void,
): void {
  server.registerTool(
    "lomi_switch_organization",
    {
      title: "Switch Organization",
      description:
        "List all organizations granted on this OAuth connection or switch the active organization (and optionally environment) without reconnecting. Omit organization to list connected organizations.",
      inputSchema: {
        organization: z
          .string()
          .optional()
          .describe(
            "Organization name, public id (org_...), or UUID to switch to. Omit to list connected organizations.",
          ),
        environment: z
          .enum(["live", "test"])
          .optional()
          .describe("Optional environment (live or test) to activate."),
      },
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        openWorldHint: false,
      },
    },
    async (args) => {
      const formatList = () =>
        orgsState.organizations.map((org) => ({
          organization_id: org.organization_id,
          public_id: org.public_id,
          name: org.name,
          active: org.organization_id === orgsState.activeOrganizationId,
          environments: [
            ...(org.live ? ["live"] : []),
            ...(org.test ? ["test"] : []),
          ],
        }));

      if (!args.organization?.trim()) {
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify({
                active_organization_id: orgsState.activeOrganizationId,
                active_environment: envState.active,
                organizations: formatList(),
              }),
            },
          ],
        };
      }

      const target = findGrantedOrganization(
        orgsState.organizations,
        args.organization,
      );
      if (!target) {
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify({
                error: `Organization "${args.organization}" is not connected on this session.`,
                organizations: formatList(),
              }),
            },
          ],
          isError: true,
        };
      }

      const desiredEnv: McpConnectionEnvironment =
        args.environment ??
        (envState.active === "test" && target.test
          ? "test"
          : target.live
            ? "live"
            : "test");
      const nextKey =
        desiredEnv === "test"
          ? (target.test ?? target.live)
          : (target.live ?? target.test);
      if (!nextKey) {
        return {
          content: [
            {
              type: "text",
              text: `No active credential found for "${target.name}".`,
            },
          ],
          isError: true,
        };
      }

      orgsState.activeOrganizationId = target.organization_id;
      envState.live = target.live;
      envState.test = target.test;
      envState.active = desiredEnv === "test" && target.test ? "test" : target.live ? "live" : "test";
      onOrganizationSwitched?.(nextKey);

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({
              switched: true,
              active_organization: {
                organization_id: target.organization_id,
                public_id: target.public_id,
                name: target.name,
              },
              active_environment: envState.active,
              organizations: formatList(),
            }),
          },
        ],
      };
    },
  );
}
