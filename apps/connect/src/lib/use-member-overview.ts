"use client";

import { useEffect, useState } from "react";
import type { ConnectMemberOverview } from "@/lib/api";

export function useConnectMemberOverview(sample: boolean) {
  const [data, setData] = useState<ConnectMemberOverview | null>(null);
  const [loading, setLoading] = useState(!sample);
  const [unauthorized, setUnauthorized] = useState(false);

  useEffect(() => {
    if (sample) {
      setLoading(false);
      setUnauthorized(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    void fetch("/api/member/overview", { cache: "no-store" })
      .then(async (res) => {
        if (cancelled) return;
        if (res.status === 401) {
          setUnauthorized(true);
          setData(null);
          return;
        }
        if (!res.ok) return;
        const body = (await res.json()) as ConnectMemberOverview;
        setData(body);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [sample]);

  return { data, loading, unauthorized };
}
