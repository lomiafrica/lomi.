"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

const CLIENT_ID = "e6daa689-c649-4b49-81c9-f2466f4aaefc";
const API_URL = "https://analytics.lomihq.com/api";

/** Sends a screen_view event to lomi. Web Analytics. Fire-and-forget. */
export function ScreenViewTracker() {
  const pathname = usePathname();
  const lastPath = useRef<string>("");

  useEffect(() => {
    const path = window.location.href;
    if (lastPath.current === path) return;
    lastPath.current = path;
    const host = window.location.hostname;
    if (host === "localhost" || host === "127.0.0.1") return;

    void fetch(`${API_URL}/track`, {
      method: "POST",
      keepalive: true,
      headers: {
        "content-type": "application/json",
        "openpanel-client-id": CLIENT_ID,
        "openpanel-sdk-name": "docs",
        "openpanel-sdk-version": "1",
      },
      body: JSON.stringify({
        type: "track",
        payload: {
          name: "screen_view",
          properties: {
            product: "docs",
            __path: path,
            __title: document.title,
            __referrer: document.referrer,
          },
        },
      }),
    }).catch(() => undefined);
  }, [pathname]);

  return null;
}