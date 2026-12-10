#!/usr/bin/env node
import { startHttpServer } from "./http.js";

await startHttpServer().catch(() => {
  console.error("lomi mcp failed to start");
  process.exit(1);
});
