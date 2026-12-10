import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { DEMO_EMAIL, useAuth } from "./auth";
import { currentPeriod } from "./format";
import { getPlan, type Plan } from "./plans";
import { STORAGE_KEYS, readJSON, writeJSON } from "./storage";
import { renderTemplate } from "./templates";
import { TOOLS } from "./tools";
import type { BillingCycle, Generation, PlanId } from "./types";

/**
 * Per-user workspace data: plan, billing cycle, monthly usage and generation history.
 * Persisted per account key. In production this maps 1:1 to the `profiles`,
 * `usage_counters` and `generations` tables in supabase/schema.sql.
 */
interface StoredData {
  plan: PlanId;
  cycle: BillingCycle;
  usagePeriod: string;
  usageCount: number;
  history: Generation[];
}

const EMPTY: StoredData = { plan: "starter", cycle: "monthly", usagePeriod: currentPeriod(), usageCount: 0, history: [] };

function normalize(raw: Partial<StoredData> | null): StoredData {
  const period = currentPeriod();
  const samePeriod = raw?.usagePeriod === period;
  return {
    plan: raw?.plan ?? "starter",
    cycle: raw?.cycle ?? "monthly",
    usagePeriod: period,
    usageCount: samePeriod ? Math.max(0, Number(raw?.usageCount ?? 0) || 0) : 0,
    history: Array.isArray(raw?.history) ? raw.history : [],
  };
}

function sampleHistory(): Generation[] {
  const now = Date.now();
  const specs: Array<{ tool: number; hoursAgo: number }> = [
    { tool: 0, hoursAgo: 3 },
    { tool: 3, hoursAgo: 9 },
    { tool: 1, hoursAgo: 26 },
    { tool: 5, hoursAgo: 50 },
    { tool: 2, hoursAgo: 72 },
  ];
  return specs.map(({ tool, hoursAgo }) => {
    const def = TOOLS[tool];
    const inputs = def.examples[0].inputs;
    const rendered = renderTemplate(def.id, inputs);
    return {
      id: `sample-${def.id}`,
      toolId: def.id,
      title: rendered.title,
      inputs,
      output: rendered.content,
      source: "offline-template",
      createdAt: new Date(now - hoursAgo * 3_600_000).toISOString(),
      sample: true,
    };
  });
}

function loadFor(userId: string, email: string): StoredData {
  const stored = readJSON<Partial<StoredData> | null>(STORAGE_KEYS.data(userId), null);
  if (stored) return normalize(stored);
  return email === DEMO_EMAIL
    ? { ...EMPTY, plan: "professional", usageCount: sampleHistory().length, history: sampleHistory() }
    : EMPTY;
}

interface StoreValue extends StoredData {
  planInfo: Plan;
  limit: number;
  remaining: number;
  usagePercent: number;
  setPlan: (plan: PlanId, cycle: BillingCycle) => void;
  addGeneration: (generation: Generation) => void;
  removeGeneration: (id: string) => void;
  clearHistory: () => void;
}

const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const email = user?.email ?? "";

  const [state, setState] = useState<{ forUserId: string | null; data: StoredData }>({ forUserId: null, data: EMPTY });

  useEffect(() => {
    if (!userId) return;
    setState({ forUserId: userId, data: loadFor(userId, email) });
  }, [userId, email]);

  useEffect(() => {
    if (!userId || state.forUserId !== userId) return;
    writeJSON(STORAGE_KEYS.data(userId), state.data);
  }, [state, userId]);

  const update = useCallback(
    (fn: (data: StoredData) => StoredData) => {
      if (!userId) return;
      setState((prev) => ({
        forUserId: userId,
        data: fn(prev.forUserId === userId ? prev.data : loadFor(userId, email)),
      }));
    },
    [userId, email],
  );

  const data = userId && state.forUserId === userId ? state.data : EMPTY;

  const setPlan = useCallback((plan: PlanId, cycle: BillingCycle) => update((d) => ({ ...d, plan, cycle })), [update]);
  const addGeneration = useCallback(
    (generation: Generation) =>
      update((d) => ({ ...d, usageCount: d.usageCount + 1, history: [generation, ...d.history].slice(0, 500) })),
    [update],
  );
  const removeGeneration = useCallback(
    (id: string) => update((d) => ({ ...d, history: d.history.filter((g) => g.id !== id) })),
    [update],
  );
  const clearHistory = useCallback(() => update((d) => ({ ...d, history: [] })), [update]);

  const value = useMemo<StoreValue>(() => {
    const planInfo = getPlan(data.plan);
    const remaining = Math.max(0, planInfo.limit - data.usageCount);
    return {
      ...data,
      planInfo,
      limit: planInfo.limit,
      remaining,
      usagePercent: Math.min(100, Math.round((data.usageCount / Math.max(1, planInfo.limit)) * 100)),
      setPlan,
      addGeneration,
      removeGeneration,
      clearHistory,
    };
  }, [data, setPlan, addGeneration, removeGeneration, clearHistory]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside <StoreProvider>.");
  return ctx;
}
