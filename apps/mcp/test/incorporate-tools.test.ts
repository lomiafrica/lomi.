import { afterEach, describe, expect, it, vi } from "vitest";

import { getOptionalIncorporateKey } from "../src/env-config.ts";
import { extractSessionIncorporateKey } from "../src/session-merchant-key.ts";
import provisioningManifest from "../src/generated/provisioning-tools-manifest.json" with { type: "json" };

describe("incorporate.africa MCP tools", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("reads only lomi_inc_ keys from env and headers", () => {
    vi.stubEnv("LOMI_INCORPORATE_KEY", "lomi_inc_test_abc");
    expect(getOptionalIncorporateKey()).toBe("lomi_inc_test_abc");
    vi.stubEnv("LOMI_INCORPORATE_KEY", "lomi_sk_live_x");
    expect(getOptionalIncorporateKey()).toBeNull();
    expect(
      extractSessionIncorporateKey({
        headers: { "x-incorporate-key": "lomi_inc_live_zzz" },
      }),
    ).toBe("lomi_inc_live_zzz");
    expect(
      extractSessionIncorporateKey({
        headers: { "x-incorporate-key": "nope" },
      }),
    ).toBeNull();
  });

  it("ships support and partner tools under the incorporate auth mode", () => {
    const tools = new Map(
      provisioningManifest.tools.map((tool) => [tool.name, tool]),
    );
    const support = tools.get("lomi_company_formation_support");
    const partner = tools.get("lomi_company_formation_partner");
    expect(support?.authMode).toBe("incorporate");
    expect(partner?.authMode).toBe("incorporate");
    expect(Object.keys(support?.actions ?? {})).toEqual(
      expect.arrayContaining([
        "find_files",
        "get_file",
        "reveal_person",
        "add_note",
      ]),
    );
    expect(Object.keys(partner?.actions ?? {})).toEqual(
      expect.arrayContaining(["list_files", "request_info", "mark_filed"]),
    );
  });
});
