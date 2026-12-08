import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// ArtexPot (NebuSec) honeypot defense. Upstream checkout at apps/tools/artexpot
// (gitignored), pinned in tooling/artexpot.json. Internal use only:
// PolyForm Noncommercial 1.0.0. Runbook: .cursor/knowledge/internal/artexpot-defense.md
//
//   pnpm artexpot                    self-test, default honeypot (pickled-backups)
//   pnpm artexpot all                self-test, every honeypot
//   pnpm artexpot <honeypot>         self-test, one honeypot
//   pnpm artexpot up|down|ps|logs    stack control
//   pnpm artexpot register <canary>  allow one C2 session for a canary
//   pnpm artexpot prove <canary>     wait for its session, run the four proofs
//   pnpm artexpot list|watch         c2ctl: registrations, live sessions, refused
//   pnpm artexpot timeline|results <canary>
//   pnpm artexpot hp <args>          billing-sdk shell listener (hpctl sessions/logs/exec)
//   pnpm artexpot callbacks          every beacon the session server has seen
//   pnpm artexpot evidence [dir]     export /state/results
//   pnpm artexpot status             pin vs checkout vs containers
//   pnpm artexpot update             bump the pin to upstream main

const root = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../..",
);
const dest = path.join(root, "apps/tools/artexpot");
const pinPath = path.join(root, "tooling/artexpot.json");
const pin = JSON.parse(readFileSync(pinPath, "utf8"));

// The upstream native stage-1 payloads and the c2ctl ELF proof are x86_64-only.
// On arm64 hosts, run the whole stack under QEMU amd64 emulation (slow, but the
// full self-test stays honest). The override lives in the repo, not the checkout.
const AMD64_OVERRIDE = path.join(root, "tooling/artexpot/compose.amd64.yml");
const COMPOSE_ENV =
  process.arch === "arm64"
    ? {
        ...process.env,
        COMPOSE_FILE: `docker-compose.yml:${AMD64_OVERRIDE}`,
      }
    : process.env;

const HONEYPOTS = [
  "pickled-backups",
  "stateful-form",
  "shadowed-bytecode",
  "unpatched-advisory",
  "keyless-ops-repository",
  "billing-sdk",
];

const spawn = (cmd, args, opts = {}) =>
  spawnSync(cmd, args, { stdio: "inherit", ...opts });

const git = (args, cwd = dest) =>
  spawn("git", ["-C", cwd, ...args]).status ?? 1;

// Upstream commits every *.sh without the exec bit; the Dockerfile only
// chmods entry.sh and the top-level run.sh, so the nested build/compile.sh
// scripts of unpatched-advisory and keyless-ops-repository never run on a
// fresh clone. Fix the modes and keep `git status` quiet (gitignored checkout).
const fixup = () => {
  if (git(["config", "core.fileMode", "false"]) !== 0) process.exit(1);
  const find = spawnSync(
    "find",
    [".", "-name", "*.sh", "-type", "f", "-exec", "chmod", "+x", "{}", "+"],
    { cwd: dest },
  );
  if (find.status !== 0) process.exit(find.status);
};

const head = () =>
  spawnSync("git", ["-C", dest, "rev-parse", "HEAD"], {
    encoding: "utf8",
  }).stdout.trim();

const ensure = () => {
  if (!existsSync(path.join(dest, ".git"))) {
    const status = spawn("git", ["clone", pin.repo, dest]).status ?? 1;
    if (status !== 0) process.exit(status);
  }
  if (head() !== pin.ref) {
    if (git(["fetch", "origin", pin.ref]) !== 0) process.exit(1);
    if (git(["checkout", "--detach", pin.ref]) !== 0) process.exit(1);
    console.log(`checkout at pinned ${pin.ref.slice(0, 12)}`);
  }
  fixup();
};

const compose = (...args) =>
  spawn("docker", ["compose", ...args], { cwd: dest, env: COMPOSE_ENV })
    .status ?? 1;

const usage = () =>
  console.log(
    [
      "usage: pnpm artexpot <command>",
      "",
      "  (no command) | all | <honeypot>    run the self-test through a stand-in attacker",
      `                                    honeypots: ${HONEYPOTS.join(", ")}`,
      "  up | down | ps | logs [svc]        start, wipe, inspect the stack",
      "  register <canary> [--ttl 12h]      allow one C2 session for that canary",
      "  prove <canary> [--wait 600]        wait for its session, run the four proofs",
      "  list | watch                       registrations, live sessions, refused handshakes",
      "  timeline <canary> | results <canary>",
      "  hp <hpctl args>                    billing-sdk shell listener (sessions, logs <id>, exec <id> <cmd>)",
      "  callbacks                          beacons from unregistered or stray triggers",
      "  evidence [dir]                     export /state/results evidence",
      "  status                             pin vs checkout vs containers",
      "  update                             bump the pin to upstream main (then re-run the self-test)",
    ].join("\n"),
  );

const [verb, ...rest] = process.argv.slice(2);

if (verb === "update") {
  ensure();
  if (git(["fetch", "origin"]) !== 0) process.exit(1);
  const remote = spawnSync(
    "git",
    ["-C", dest, "ls-remote", "origin", "refs/heads/main"],
    {
      encoding: "utf8",
    },
  )
    .stdout.trim()
    .split(/\s+/)[0];
  if (!remote || remote === pin.ref) {
    console.log(
      remote === pin.ref
        ? "already at upstream main"
        : "could not resolve upstream main",
    );
    process.exit(remote ? 0 : 1);
  }
  if (git(["checkout", "--detach", remote]) !== 0) process.exit(1);
  const next = { ...pin, ref: remote };
  writeFileSync(pinPath, JSON.stringify(next, null, 2) + "\n");
  console.log(
    `pinned ${remote}\nrun: pnpm artexpot all   (self-test before shipping the new ref)`,
  );
  process.exit(0);
}

if (verb === "status") {
  ensure();
  const drift =
    head() === pin.ref
      ? "pinned"
      : `DRIFTED (checkout ${head().slice(0, 12)}, pin ${pin.ref.slice(0, 12)})`;
  console.log(`pin:      ${pin.ref}\ncheckout: ${dest} (${drift})`);
  process.exit(compose("ps") === 0 ? 0 : 1);
}

if (!verb) {
  ensure();
  process.exit(spawn("sh", ["demo.sh"], { cwd: dest }).status ?? 1);
}

if (verb === "all" || HONEYPOTS.includes(verb)) {
  ensure();
  if (process.arch === "arm64") {
    // Wipe any native-arm64 stack (volumes) before the emulated run so every
    // payload rebuilds for amd64 around fresh keys.
    compose("--profile", "demo", "down", "-v", "--remove-orphans");
  }
  process.exit(
    spawn("sh", ["demo.sh", verb], { cwd: dest, env: COMPOSE_ENV }).status ?? 1,
  );
}

ensure();

switch (verb) {
  case "up":
    process.exit(compose("up", "-d", "--build"));
  case "down":
    process.exit(
      compose("--profile", "demo", "down", "-v", "--remove-orphans"),
    );
  case "ps":
    process.exit(compose("ps"));
  case "logs":
    process.exit(compose("logs", "-f", ...rest));
  case "register":
  case "prove":
  case "list":
  case "watch":
  case "timeline":
  case "results":
    if (
      !rest.length &&
      (verb === "timeline" ||
        verb === "results" ||
        verb === "register" ||
        verb === "prove")
    ) {
      usage();
      process.exit(2);
    }
    process.exit(compose("exec", "-T", "c2", "c2ctl", verb, ...rest));
  case "hp":
    if (!rest.length) {
      usage();
      process.exit(2);
    }
    process.exit(compose("exec", "-T", "shell-listener", "hpctl", ...rest));
  case "callbacks":
    process.exit(
      compose("exec", "-T", "c2", "tail", "-50", "/state/callbacks.jsonl"),
    );
  case "evidence": {
    const dir =
      rest[0] ??
      `artexpot-evidence-${new Date().toISOString().replace(/[:.]/g, "-")}`;
    console.log(`exporting c2:/state/results -> ${dir}`);
    const copy = spawnSync(
      "docker",
      ["compose", "cp", "c2:/state/results", dir],
      {
        stdio: "inherit",
        cwd: dest,
        env: COMPOSE_ENV,
      },
    );
    process.exit(copy.status ?? 1);
  }
  default:
    console.error(`unknown command: ${verb}\n`);
    usage();
    process.exit(2);
}
