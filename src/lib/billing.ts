import { getConfig } from "./config";
type CheckoutResult = { ok: true; redirectUrl: string } | { ok: false; reason: "not-configured" | "request-failed"; message: string };
export async function createCheckoutSession(planId: string, cycle: string, email: string | null): Promise<CheckoutResult> {
 const endpoint = getConfig().billingEndpoint;
 if (!endpoint) return { ok: false, reason: "not-configured", message: "Billing endpoint is not configured." };
 try {
  const response = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ planId, cycle, email }) });
  const data = await response.json().catch(() => ({})) as { url?: string; redirectUrl?: string; error?: string; message?: string };
  if (!response.ok) return { ok: false, reason: "request-failed", message: data.error ?? data.message ?? `Checkout request failed (${response.status}).` };
  const redirectUrl = data.redirectUrl ?? data.url;
  if (!redirectUrl) return { ok: false, reason: "request-failed", message: "The billing service did not return a checkout URL." };
  try { const parsed = new URL(redirectUrl); if (parsed.protocol !== "https:" && parsed.protocol !== "http:") throw new Error(); }
  catch { return { ok: false, reason: "request-failed", message: "The billing service returned an invalid checkout URL." }; }
  return { ok: true, redirectUrl };
 } catch (error) {
  return { ok: false, reason: "request-failed", message: error instanceof Error ? error.message : "Could not reach the billing service." };
 }
}