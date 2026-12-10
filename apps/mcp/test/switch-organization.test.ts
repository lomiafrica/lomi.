import { describe, expect, it } from "vitest";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import {
  readMerchantGrantedOrganizations,
  registerLomiSwitchOrganization,
  selectMerchantApiKey,
  type MerchantEnvironmentState,
  type MerchantOrganizationsState,
} from "../src/register-environment.js";

const ORG_A = "11111111-1111-4111-8111-111111111111";
const ORG_B = "22222222-2222-4222-8222-222222222222";

describe("lomi_switch_organization", () => {
  it("lists granted organizations and switches active org + environment cleanly", async () => {
    const orgs = readMerchantGrantedOrganizations([
      {
        organization_id: ORG_A,
        public_id: "org_AAAA",
        name: "Atelier Dakar",
        live: "lomi_sk_live_a",
        test: "lomi_sk_test_a",
      },
      {
        organization_id: ORG_B,
        public_id: "org_BBBB",
        name: "Marche Plateau",
        live: "lomi_sk_live_b",
        test: "lomi_sk_test_b",
      },
    ]);
    expect(orgs).toHaveLength(2);

    const orgsState: MerchantOrganizationsState = {
      organizations: orgs,
      activeOrganizationId: ORG_A,
    };
    const envState: MerchantEnvironmentState = {
      live: "lomi_sk_live_a",
      test: "lomi_sk_test_a",
      active: "live",
    };
    let currentKey: string | null = "lomi_sk_live_a";

    const server = new McpServer({ name: "test", version: "1.0.0" });
    registerLomiSwitchOrganization(server, orgsState, envState, (nextKey) => {
      currentKey = nextKey;
    });

    const [clientTransport, serverTransport] =
      InMemoryTransport.createLinkedPair();
    await server.connect(serverTransport);
    const client = new Client({ name: "test-client", version: "1.0.0" });
    await client.connect(clientTransport);

    const listRes = await client.callTool({
      name: "lomi_switch_organization",
      arguments: {},
    });
    const listText = (listRes.content as Array<{ text: string }>)[0]!.text;
    const listed = JSON.parse(listText);
    expect(listed.active_organization_id).toBe(ORG_A);
    expect(listed.organizations).toHaveLength(2);
    expect(listed.organizations[0].active).toBe(true);
    expect(listed.organizations[1].active).toBe(false);

    const switchRes = await client.callTool({
      name: "lomi_switch_organization",
      arguments: { organization: "Marche Plateau", environment: "test" },
    });
    const switchText = (switchRes.content as Array<{ text: string }>)[0]!.text;
    const switched = JSON.parse(switchText);
    expect(switched.switched).toBe(true);
    expect(switched.active_organization.organization_id).toBe(ORG_B);
    expect(switched.active_environment).toBe("test");
    expect(currentKey).toBe("lomi_sk_test_b");
    expect(selectMerchantApiKey(envState, currentKey)).toBe("lomi_sk_test_b");

    await client.close();
    await server.close();
  });
});
