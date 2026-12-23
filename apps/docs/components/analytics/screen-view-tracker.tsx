"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

const CLIENT_ID = "e6daa689-c649-4b49-81c9-f2466f4aaefc";
const API_URL = "https://analytics.lomihq.com/api";


const DEVICE_KEY = "lomi.op.device";
let memoryDeviceId = "";

/** Stable first-party id so visits group into one device and session even when the server sees no usable browser user agent. */
function deviceId(): string {
  if (memoryDeviceId) return memoryDeviceId;
  try {
    const saved = window.localStorage.getItem(DEVICE_KEY);
    if (saved) {
      memoryDeviceId = saved;
      return saved;
    }
  } catch {
    // Storage blocked: keep an id for this page only.
  }
  const fresh =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : Date.now().toString(36) + Math.random().toString(36).slice(2);
  memoryDeviceId = fresh;
  try {
    window.localStorage.setItem(DEVICE_KEY, fresh);
  } catch {
    // Ignore.
  }
  return fresh;
}

function send(name: string, properties: Record<string, string>): void {
  const host = window.location.hostname;
  if (!CLIENT_ID || host === "localhost" || host === "127.0.0.1") return;
  void fetch(API_URL + "/track", {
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
        name,
        properties: {
          product: "docs",
          __deviceId: deviceId(),
          ...properties,
        },
      },
    }),
  }).catch(() => undefined);
}

/** Sends a screen_view event to lomi. Web Analytics. Fire-and-forget. */
export function ScreenViewTracker() {
  const pathname = usePathname();
  const lastPath = useRef<string>("");

  useEffect(() => {
    const path = window.location.href;
    if (lastPath.current === path) return;
    lastPath.current = path;

    send("screen_view", {
      __path: path,
      __title: document.title,
      __referrer: document.referrer,
    });

  }, [pathname]);

  return null;
}
