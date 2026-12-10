#!/usr/bin/env node
import { getTransportMode } from "./env-config.js";
import { startHttpServer } from "./http.js";
import { startStdioServer } from "./server.js";

const mode = getTransportMode();
if (mode === "http") {
  await startHttpServer().catch(() => {
    console.error("lomi mcp failed to start");
    process.exit(1);
  });
} else {
  await startStdioServer().catch(() => {
    console.error("lomi mcp failed to start");
    process.exit(1);
  });
}
