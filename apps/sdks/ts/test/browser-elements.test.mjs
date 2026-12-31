import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import fs from "node:fs";
import { builtinModules } from "node:module";
import os from "node:os";
import path from "node:path";
import { after, before, test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import vm from "node:vm";
import { build } from "esbuild";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
const elementsImport = pkg.name + "/elements";
const nodeBuiltins = new Set(builtinModules);

let consumer;

before(() => {
  consumer = fs.mkdtempSync(path.join(os.tmpdir(), "lomi-sdk-consumer-"));
  const installed = path.join(consumer, "node_modules", ...pkg.name.split("/"));
  fs.mkdirSync(path.dirname(installed), { recursive: true });
  fs.symlinkSync(root, installed, "dir");
});

after(() => {
  if (consumer) fs.rmSync(consumer, { recursive: true, force: true });
});

function bundle(contents, plugins = []) {
  return build({
    stdin: { contents, resolveDir: consumer, sourcefile: "entry.js" },
    bundle: true,
    platform: "browser",
    format: "iife",
    globalName: "bundle",
    write: false,
    metafile: true,
    logLevel: "silent",
    plugins: [
      ...plugins,
      {
        name: "reject-node-builtins",
        setup(b) {
          b.onResolve({ filter: /.*/ }, (args) => {
            if (args.path.startsWith("node:") || nodeBuiltins.has(args.path)) {
              return {
                errors: [
                  {
                    text:
                      "Node built-in " +
                      args.path +
                      " imported by " +
                      args.importer,
                  },
                ],
              };
            }
            return undefined;
          });
        },
      },
    ],
  });
}

test("elements subpath bundles for the browser without Node or server code", async () => {
  const entry = pkg.exports["./elements"];
  assert.ok(entry, "package.json must export ./elements");
  assert.equal(Object.keys(entry)[0], "types");
  for (const target of Object.values(entry)) {
    assert.ok(fs.existsSync(path.join(root, target)), target + " must exist");
  }

  const result = await bundle(
    'export * from ' + JSON.stringify(elementsImport) + ";",
  );
  assert.deepEqual(result.warnings, []);

  const inputs = Object.keys(result.metafile.inputs);
  const sdkInputs = inputs.filter(
    (file) => file.includes("apps/sdks/ts/dist/") || file.startsWith("dist/"),
  );
  assert.equal(sdkInputs.length, 1, inputs.join("\n"));
  assert.ok(sdkInputs[0].endsWith("dist/elements.js"));

  for (const output of Object.values(result.metafile.outputs)) {
    assert.deepEqual(
      output.imports.filter((item) => item.external),
      [],
    );
  }
  for (const input of Object.values(result.metafile.inputs)) {
    for (const item of input.imports) {
      assert.ok(
        !item.path.startsWith("node:") && !nodeBuiltins.has(item.path),
        "Unexpected Node import: " + item.path,
      );
    }
  }
});

test("built elements select sandbox or live platform keys", async () => {
  const source = fs.readFileSync(path.join(root, "src/elements.ts"), "utf8");
  const platformKey = (name) => {
    const match = source.match(
      new RegExp('const LOMI_PLATFORM_KEY_' + name + '\\s*=\\s*"([^"]+)"'),
    );
    assert.ok(match, name + " platform key must exist in source");
    return match[1];
  };

  const result = await bundle(
    "export * from " + JSON.stringify(elementsImport) + ";",
    [
      {
        name: "stub-card-loader",
        setup(b) {
          b.onResolve({ filter: /^@stripe\/stripe-js$/ }, () => ({
            path: "card-loader",
            namespace: "stub",
          }));
          b.onLoad({ filter: /.*/, namespace: "stub" }, () => ({
            contents:
              "export async function loadStripe(key) { return { key }; }",
            loader: "js",
          }));
        },
      },
    ],
  );

  const requests = [];
  const context = {
    window: { location: { hostname: "shop.example.com" } },
    fetch: async (url, options) => {
      requests.push({ url, key: options.headers["X-API-KEY"] });
    },
    console,
  };
  vm.runInNewContext(result.outputFiles[0].text, context);

  const testKey = "lomi_pk_test_example";
  const liveKey = "lomi_pk_live_example";
  const sandbox = await context.bundle.loadLomi(testKey);
  const live = await context.bundle.loadLomi(liveKey);

  // Don't print platform keys if an assertion fails.
  assert.ok(sandbox.key === platformKey("TEST"), "test key must use sandbox");
  assert.ok(live.key === platformKey("LIVE"), "live key must use live");
  assert.deepEqual(requests, [
    { url: "https://sandbox.api.lomi.africa/elements/domains", key: testKey },
    { url: "https://api.lomi.africa/elements/domains", key: liveKey },
  ]);
});

test("root entry still provides webhook verification in Node", async () => {
  const sdk = await import(pathToFileURL(path.join(root, "dist/index.js")));
  const elements = await import(
    pathToFileURL(path.join(root, "dist/elements.js"))
  );
  assert.equal(sdk.loadLomi, elements.loadLomi);

  const body = '{"event":"PAYMENT_SUCCEEDED"}';
  const secret = "test-webhook-secret";
  const timestamp = "1700000000";
  const sign = (value) =>
    createHmac("sha256", secret).update(value).digest("hex");

  const v1 = "t=" + timestamp + ",v1=" + sign(timestamp + "." + body);
  assert.equal(sdk.verifyWebhookSignature(body, v1, secret), true);
  assert.equal(
    sdk.verifyWebhookSignature(Buffer.from(body), v1, secret),
    true,
  );
  assert.equal(sdk.verifyWebhookSignature(body, sign(body), secret), true);
  assert.equal(sdk.verifyWebhookSignature(body + " ", v1, secret), false);
});

test("card and payment element styles preserve theme colors on browser autofill", async () => {
  const elements = await import(
    pathToFileURL(path.join(root, "dist/elements.js"))
  );

  const darkStyle = elements.lomiCardStyle({
    theme: "dark",
    colorBackground: "#16181B",
    colorText: "#F5F5F4",
  });
  assert.deepEqual(darkStyle.base?.[":-webkit-autofill"], {
    color: "#F5F5F4",
    backgroundColor: "#16181B",
  });

  const lightStyle = elements.lomiCardStyle({ theme: "light" });
  assert.deepEqual(lightStyle.base?.[":-webkit-autofill"], {
    color: "#111827",
    backgroundColor: "#ffffff",
  });

  let capturedOptions = null;
  const fakeLomi = {
    elements(opts) {
      capturedOptions = opts;
      return {};
    },
  };
  elements.createLomiElements(fakeLomi, {
    clientSecret: "pi_test_secret",
    theme: "dark",
  });
  assert.equal(capturedOptions.appearance.theme, "night");
  assert.equal(
    capturedOptions.appearance.rules[".Input--autofilled"].backgroundColor,
    "#18181b",
  );
  assert.equal(
    capturedOptions.appearance.rules[".Input:-webkit-autofill"].color,
    "#f4f4f5",
  );
});
test("built SDK and declarations do not depend on private shared packages", () => {
  const files = fs
    .readdirSync(path.join(root, "dist"), { recursive: true })
    .map(String);
  const offenders = files.filter((file) => {
    const target = path.join(root, "dist", file);
    return (
      fs.statSync(target).isFile() &&
      fs.readFileSync(target, "utf8").includes("@lomi./shared")
    );
  });
  assert.deepEqual(offenders, []);
});
