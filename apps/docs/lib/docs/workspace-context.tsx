'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  personalizeSnippet as applyPersonalize,
  resolveTestApiKeyDisplay,
  type ApiKeyResolution,
} from '@/lib/docs/personalize';
import { writeStoredOrgId } from '@/lib/docs/workspace-storage';
import { canSendSandbox } from '@/lib/tryit/gating';
import {
  isJsonArray,
  isJsonObject,
  readString,
  validateJsonValue,
  type JsonValue,
} from '@lomi./shared';

export type DocsWorkspaceOrg = { id: string; name: string };

export type DocsPricingPlan = 'fixed' | 'dynamic' | 'custom' | null;
export type DocsVolumeTier =
  'starter' | 'growth' | 'professional' | 'enterprise' | null;

type TryitContextResponse = {
  signedIn: boolean;
  displayName: string | null;
  organizations: DocsWorkspaceOrg[];
  selectedOrganizationId: string | null;
  testApiKey?: string | null;
  pricingPlan?: DocsPricingPlan;
  volumeTier?: DocsVolumeTier;
};

type DocsWorkspaceValue = {
  ready: boolean;
  pending: boolean;
  signedIn: boolean;
  displayName: string | null;
  organizations: DocsWorkspaceOrg[];
  selectedOrganizationId: string | null;
  apiKeyResolution: ApiKeyResolution;
  canSendSandbox: boolean;
  pricingPlan: DocsPricingPlan;
  volumeTier: DocsVolumeTier;
  personalizeSnippet: (source: string) => string;
  selectOrganization: (organizationId: string) => Promise<void>;
};

const DocsWorkspaceContext = createContext<DocsWorkspaceValue | null>(null);

const SESSION_PROBE_KEY = 'lomi.docs.session-probe';

/** Once per tab, ask the dashboard to mint a docs session if the merchant is signed in. */
function offerDashboardSession(): void {
  if (typeof window === 'undefined') return;
  if (window.location.pathname.startsWith('/tryit/handoff')) return;
  try {
    if (sessionStorage.getItem(SESSION_PROBE_KEY) === '1') return;
    sessionStorage.setItem(SESSION_PROBE_KEY, '1');
  } catch {
    return;
  }
  const dashboard = (
    process.env.NEXT_PUBLIC_DASHBOARD_URL ?? 'https://dashboard.lomi.africa'
  ).replace(/\/$/, '');
  const next = `${window.location.pathname}${window.location.search}`;
  // Cross-app redirect to the dashboard; the Next router only covers docs pages.
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  window.location.assign(
    `${dashboard}/docs-handoff?probe=1&next=${encodeURIComponent(next)}`,
  );
}

function isPricingPlan(
  value: string | undefined,
): value is Exclude<DocsPricingPlan, null> {
  return value === 'fixed' || value === 'dynamic' || value === 'custom';
}

function isVolumeTier(
  value: string | undefined,
): value is Exclude<DocsVolumeTier, null> {
  return (
    value === 'starter' ||
    value === 'growth' ||
    value === 'professional' ||
    value === 'enterprise'
  );
}

function parseTryitContext(value: JsonValue): TryitContextResponse | null {
  if (!isJsonObject(value)) return null;
  const organizations: DocsWorkspaceOrg[] = [];
  const rawOrgs = value.organizations;
  if (isJsonArray(rawOrgs)) {
    for (const item of rawOrgs) {
      if (!isJsonObject(item)) continue;
      const id = readString(item, 'id');
      const name = readString(item, 'name');
      if (id && name) organizations.push({ id, name });
    }
  }
  const pricingPlanRaw = readString(value, 'pricingPlan');
  const volumeTierRaw = readString(value, 'volumeTier');
  return {
    signedIn: value.signedIn === true,
    displayName: readString(value, 'displayName') ?? null,
    organizations,
    selectedOrganizationId: readString(value, 'selectedOrganizationId') ?? null,
    testApiKey: readString(value, 'testApiKey') ?? null,
    pricingPlan: isPricingPlan(pricingPlanRaw) ? pricingPlanRaw : null,
    volumeTier: isVolumeTier(volumeTierRaw) ? volumeTierRaw : null,
  };
}

async function fetchTryitContext(): Promise<TryitContextResponse | null> {
  const response = await fetch('/api/tryit-context', {
    credentials: 'include',
  });
  if (!response.ok) return null;
  return parseTryitContext(validateJsonValue(await response.json()));
}

async function persistTryitOrg(organizationId: string): Promise<boolean> {
  const res = await fetch('/api/tryit-prefs', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ useTestKey: true, organizationId }),
  });
  return res.ok;
}

export function DocsWorkspaceProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(true);
  const [pending, setPending] = useState(false);
  const [ctx, setCtx] = useState<TryitContextResponse | null>(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const body = await fetchTryitContext();
        if (cancelled) return;
        if (body) setCtx(body);
        if (!body?.signedIn) offerDashboardSession();
      } catch {
        /* signed-out / offline */
      } finally {
        if (!cancelled) setReady(true);
      }
    };
    void load();
    const onVisible = () => {
      if (document.visibilityState === 'visible') void load();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);

  const selectOrganization = useCallback(async (organizationId: string) => {
    setPending(true);
    try {
      writeStoredOrgId(organizationId);
      const saved = await persistTryitOrg(organizationId);
      if (!saved) return;
      const refreshed = await fetchTryitContext();
      if (refreshed) setCtx(refreshed);
    } finally {
      setPending(false);
    }
  }, []);

  const apiKeyResolution = resolveTestApiKeyDisplay(ctx?.testApiKey);
  const personalizeSnippet = useCallback(
    (source: string) => applyPersonalize(source, { apiKey: apiKeyResolution }),
    [apiKeyResolution],
  );

  const value = useMemo<DocsWorkspaceValue>(
    () => ({
      ready,
      pending,
      signedIn: Boolean(ctx?.signedIn),
      displayName: ctx?.displayName ?? null,
      organizations: ctx?.organizations ?? [],
      selectedOrganizationId: ctx?.selectedOrganizationId ?? null,
      apiKeyResolution,
      canSendSandbox: canSendSandbox({
        signedIn: Boolean(ctx?.signedIn),
        organizations: ctx?.organizations ?? [],
        selectedOrganizationId: ctx?.selectedOrganizationId ?? null,
        hasTestApiKey: apiKeyResolution.kind === 'full',
      }),
      pricingPlan: ctx?.pricingPlan ?? null,
      volumeTier: ctx?.volumeTier ?? null,
      personalizeSnippet,
      selectOrganization,
    }),
    [
      ready,
      pending,
      ctx,
      apiKeyResolution,
      personalizeSnippet,
      selectOrganization,
    ],
  );

  return (
    <DocsWorkspaceContext.Provider value={value}>
      {children}
    </DocsWorkspaceContext.Provider>
  );
}

const EMPTY_WORKSPACE: DocsWorkspaceValue = {
  ready: true,
  pending: false,
  signedIn: false,
  displayName: null,
  organizations: [],
  selectedOrganizationId: null,
  apiKeyResolution: { kind: 'placeholder' },
  canSendSandbox: false,
  pricingPlan: null,
  volumeTier: null,
  personalizeSnippet: (source) => source,
  selectOrganization: async () => undefined,
};

export function useDocsWorkspace(): DocsWorkspaceValue {
  return useContext(DocsWorkspaceContext) ?? EMPTY_WORKSPACE;
}

export function persistWorkspaceOrg(id: string | null): void {
  writeStoredOrgId(id);
}
