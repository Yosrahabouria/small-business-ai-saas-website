import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { getConfig, type IntegrationConfig } from "./config";
import { isValidEmail, uid } from "./format";
import { STORAGE_KEYS, readJSON, removeKey, writeJSON } from "./storage";

/**
 * Authentication adapter.
 *
 * - Supabase mode (when VITE_SUPABASE_URL + VITE_SUPABASE_ANON_KEY are set) talks
 *   directly to Supabase Auth over REST — passwords never touch this app's storage.
 * - Local demo mode keeps accounts in this browser (PBKDF2-hashed passwords) and is
 *   clearly labelled as a setup requirement wherever it is surfaced in the UI.
 */
export const DEMO_EMAIL = "demo@smallbusiness.ai";

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  createdAt: string;
}

export type AuthMode = "supabase" | "local";
export type AuthStatus = "loading" | "authenticated" | "anonymous";
export type AuthResult = { ok: true; notice?: string } | { ok: false; error: string };

interface Session {
  user: AuthUser;
  token: string;
  refreshToken?: string;
  expiresAt: number;
}

interface LocalUserRecord extends AuthUser {
  passwordHash: string;
  salt: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  mode: AuthMode;
  status: AuthStatus;
  accessToken: string | null;
  isDemo: boolean;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signUp: (input: { name: string; email: string; password: string }) => Promise<AuthResult>;
  signOut: () => Promise<void>;
  signInWithDemo: () => Promise<AuthResult>;
  updateName: (name: string) => Promise<AuthResult>;
  changePassword: (current: string, next: string) => Promise<AuthResult>;
  deleteAccount: () => Promise<void>;
}

const SESSION_DAYS = 30;
const AuthContext = createContext<AuthContextValue | null>(null);

/* ------------------------------------------------------------------ */
/* Local demo mode helpers                                             */
/* ------------------------------------------------------------------ */

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

async function hashPassword(password: string, salt: string): Promise<string> {
  const subtle = globalThis.crypto?.subtle;
  if (subtle) {
    try {
      const encoder = new TextEncoder();
      const key = await subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
      const bits = await subtle.deriveBits(
        { name: "PBKDF2", hash: "SHA-256", salt: encoder.encode(salt), iterations: 60_000 },
        key,
        256,
      );
      return `pbkdf2:${toHex(new Uint8Array(bits))}`;
    } catch {
      /* insecure context — fall through to the deterministic fallback */
    }
  }
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  const seed = `${password}:${salt}`;
  for (let round = 0; round < 2000; round += 1) {
    for (let i = 0; i < seed.length; i += 1) {
      h1 ^= seed.charCodeAt(i) + round;
      h1 = Math.imul(h1, 16777619) >>> 0;
      h2 ^= (seed.charCodeAt(i) << 3) + round;
      h2 = Math.imul(h2, 2246822519) >>> 0;
    }
  }
  return `fallback:${h1.toString(16)}${h2.toString(16)}`;
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function makeSession(user: AuthUser): Session {
  return { user, token: uid(40), expiresAt: Date.now() + SESSION_DAYS * 86_400_000 };
}

function loadLocalUsers(): LocalUserRecord[] {
  const users = readJSON<LocalUserRecord[]>(STORAGE_KEYS.users, []);
  return Array.isArray(users) ? users : [];
}

function findLocalUser(users: LocalUserRecord[], email: string): LocalUserRecord | undefined {
  return users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
}

function toAuthUser(record: AuthUser): AuthUser {
  return { id: record.id, email: record.email, name: record.name, createdAt: record.createdAt };
}

function nameFromEmail(email: string): string {
  const local = email.split("@")[0] ?? "";
  const name = local
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
  return name || "Business owner";
}

/* ------------------------------------------------------------------ */
/* Supabase Auth (REST) helpers                                        */
/* ------------------------------------------------------------------ */

interface SupabaseUser {
  id: string;
  email?: string;
  created_at?: string;
  user_metadata?: { name?: string };
}

interface SupabaseAuthResponse extends Partial<SupabaseUser> {
  access_token?: string;
  refresh_token?: string;
  expires_at?: number;
  user?: SupabaseUser;
  msg?: string;
  error?: string;
  error_description?: string;
}

function sbHeaders(config: IntegrationConfig, token?: string): Record<string, string> {
  return {
    apikey: config.supabaseAnonKey,
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

function mapUser(user: SupabaseUser, fallbackEmail: string): AuthUser {
  const email = user.email ?? fallbackEmail;
  return {
    id: user.id,
    email,
    name: user.user_metadata?.name?.trim() || nameFromEmail(email),
    createdAt: user.created_at ?? new Date().toISOString(),
  };
}

function sbError(data: Record<string, unknown>, fallback: string): string {
  const msg = data.msg ?? data.error_description ?? data.error;
  return typeof msg === "string" && msg ? msg : fallback;
}

async function sbRequest<T>(url: string, init: RequestInit): Promise<T> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 15_000);
  try {
    const response = await fetch(url, { ...init, signal: controller.signal });
    const data = (await response.json().catch(() => ({}))) as T & Record<string, unknown>;
    if (!response.ok) throw new Error(sbError(data, `Request failed (${response.status}).`));
    return data;
  } catch (error) {
    if (error instanceof Error) throw error;
    throw new Error("Could not reach the authentication service.");
  } finally {
    window.clearTimeout(timer);
  }
}

function sbSession(_config: IntegrationConfig, data: SupabaseAuthResponse, email: string): Session {
  if (!data.access_token || !data.user) throw new Error("Sign in failed — no session was returned.");
  return {
    user: mapUser(data.user, email),
    token: data.access_token,
    refreshToken: data.refresh_token,
    expiresAt: (data.expires_at ?? Math.floor(Date.now() / 1000) + 3600) * 1000,
  };
}

async function sbRestore(config: IntegrationConfig, stored: Session): Promise<Session | null> {
  if (stored.expiresAt > Date.now() + 60_000) {
    try {
      const data = await sbRequest<{ user?: SupabaseUser }>(`${config.supabaseUrl}/auth/v1/user`, {
        headers: sbHeaders(config, stored.token),
      });
      if (data.user) return { ...stored, user: mapUser(data.user, stored.user.email) };
    } catch {
      /* token rejected — fall through to refresh */
    }
  }
  if (!stored.refreshToken) return null;
  const data = await sbRequest<SupabaseAuthResponse>(
    `${config.supabaseUrl}/auth/v1/token?grant_type=refresh_token`,
    { method: "POST", headers: sbHeaders(config), body: JSON.stringify({ refresh_token: stored.refreshToken }) },
  );
  if (!data.access_token || !data.user) return null;
  return sbSession(config, data, stored.user.email);
}

/* ------------------------------------------------------------------ */
/* Provider                                                            */
/* ------------------------------------------------------------------ */

export function AuthProvider({ children }: { children: ReactNode }) {
  const [mode] = useState<AuthMode>(() => {
    const config = getConfig();
    return config.supabaseUrl && config.supabaseAnonKey ? "supabase" : "local";
  });
  const [session, setSession] = useState<Session | null>(null);
  const [status, setStatus] = useState<AuthStatus>("loading");

  useEffect(() => {
    let cancelled = false;
    const stored = readJSON<Session | null>(STORAGE_KEYS.session, null);
    const finish = (next: Session | null) => {
      if (cancelled) return;
      setSession(next);
      setStatus(next ? "authenticated" : "anonymous");
    };
    const cleanup = () => {
      cancelled = true;
    };

    if (!stored || !stored.user || !stored.token) {
      finish(null);
      return cleanup;
    }

    if (mode === "local") {
      if (stored.expiresAt > Date.now()) {
        finish(stored);
      } else {
        removeKey(STORAGE_KEYS.session);
        finish(null);
      }
      return cleanup;
    }

    sbRestore(getConfig(), stored)
      .then((next) => {
        if (next) writeJSON(STORAGE_KEYS.session, next);
        else removeKey(STORAGE_KEYS.session);
        finish(next);
      })
      .catch(() => {
        removeKey(STORAGE_KEYS.session);
        finish(null);
      });
    return cleanup;
  }, [mode]);

  const persist = useCallback((next: Session | null) => {
    setSession(next);
    setStatus(next ? "authenticated" : "anonymous");
    if (next) writeJSON(STORAGE_KEYS.session, next);
    else removeKey(STORAGE_KEYS.session);
  }, []);

  const fail = (error: unknown): AuthResult => ({
    ok: false,
    error: error instanceof Error ? error.message : "Something went wrong. Please try again.",
  });

  const signIn = useCallback(
    async (email: string, password: string): Promise<AuthResult> => {
      const normalized = email.trim().toLowerCase();
      if (!isValidEmail(normalized)) return { ok: false, error: "Enter a valid email address." };
      if (password.length < 8) return { ok: false, error: "Password must be at least 8 characters." };
      try {
        if (mode === "supabase") {
          const config = getConfig();
          const data = await sbRequest<SupabaseAuthResponse>(
            `${config.supabaseUrl}/auth/v1/token?grant_type=password`,
            { method: "POST", headers: sbHeaders(config), body: JSON.stringify({ email: normalized, password }) },
          );
          if (!data.access_token && data.user) {
            return { ok: true, notice: "Check your inbox to confirm your email address, then sign in." };
          }
          persist(sbSession(config, data, normalized));
          return { ok: true };
        }
        const record = findLocalUser(loadLocalUsers(), normalized);
        if (!record) return { ok: false, error: "No account found with that email. Create one to get started." };
        const hash = await hashPassword(password, record.salt);
        if (!constantTimeEqual(hash, record.passwordHash)) {
          return { ok: false, error: "Incorrect password. Try again, or create a new account." };
        }
        persist(makeSession(toAuthUser(record)));
        return { ok: true };
      } catch (error) {
        return fail(error);
      }
    },
    [mode, persist],
  );

  const signUp = useCallback(
    async ({ name, email, password }: { name: string; email: string; password: string }): Promise<AuthResult> => {
      const normalized = email.trim().toLowerCase();
      const cleanName = name.trim();
      if (cleanName.length < 2) return { ok: false, error: "Please enter your name." };
      if (!isValidEmail(normalized)) return { ok: false, error: "Enter a valid email address." };
      if (password.length < 8) return { ok: false, error: "Password must be at least 8 characters." };
      try {
        if (mode === "supabase") {
          const config = getConfig();
          const data = await sbRequest<SupabaseAuthResponse>(`${config.supabaseUrl}/auth/v1/signup`, {
            method: "POST",
            headers: sbHeaders(config),
            body: JSON.stringify({ email: normalized, password, data: { name: cleanName } }),
          });
          if (!data.access_token || !data.user) {
            return { ok: true, notice: "Check your inbox to confirm your email address, then sign in." };
          }
          persist(sbSession(config, data, normalized));
          return { ok: true };
        }
        const users = loadLocalUsers();
        if (findLocalUser(users, normalized)) {
          return { ok: false, error: "An account with that email already exists. Sign in instead." };
        }
        const salt = uid(16);
        const user: AuthUser = {
          id: uid(20),
          email: normalized,
          name: cleanName,
          createdAt: new Date().toISOString(),
        };
        writeJSON(STORAGE_KEYS.users, [...users, { ...user, passwordHash: await hashPassword(password, salt), salt }]);
        persist(makeSession(user));
        return { ok: true };
      } catch (error) {
        return fail(error);
      }
    },
    [mode, persist],
  );

  const signInWithDemo = useCallback(async (): Promise<AuthResult> => {
    if (mode === "supabase") {
      return { ok: false, error: "The demo account is only available in local demo mode." };
    }
    const users = loadLocalUsers();
    let record = findLocalUser(users, DEMO_EMAIL);
    if (!record) {
      const salt = uid(16);
      record = {
        id: "demo-user",
        email: DEMO_EMAIL,
        name: "Demo User",
        createdAt: new Date().toISOString(),
        salt,
        passwordHash: await hashPassword(uid(24), salt),
      };
      writeJSON(STORAGE_KEYS.users, [...users, record]);
    }
    persist(makeSession(toAuthUser(record)));
    return { ok: true };
  }, [mode, persist]);

  const signOut = useCallback(async () => {
    if (session && mode === "supabase") {
      const config = getConfig();
      try {
        await sbRequest(`${config.supabaseUrl}/auth/v1/logout`, {
          method: "POST",
          headers: sbHeaders(config, session.token),
        });
      } catch {
        /* best effort */
      }
    }
    persist(null);
  }, [session, mode, persist]);

  const updateName = useCallback(
    async (name: string): Promise<AuthResult> => {
      const clean = name.trim();
      if (clean.length < 2) return { ok: false, error: "Please enter your name." };
      if (!session) return { ok: false, error: "You're signed out." };
      try {
        if (mode === "supabase") {
          const config = getConfig();
          await sbRequest(`${config.supabaseUrl}/auth/v1/user`, {
            method: "PUT",
            headers: sbHeaders(config, session.token),
            body: JSON.stringify({ data: { name: clean } }),
          });
        } else {
          writeJSON(
            STORAGE_KEYS.users,
            loadLocalUsers().map((u) => (u.id === session.user.id ? { ...u, name: clean } : u)),
          );
        }
        persist({ ...session, user: { ...session.user, name: clean } });
        return { ok: true };
      } catch (error) {
        return fail(error);
      }
    },
    [session, mode, persist],
  );

  const changePassword = useCallback(
    async (current: string, next: string): Promise<AuthResult> => {
      if (!session) return { ok: false, error: "You're signed out." };
      if (next.length < 8) return { ok: false, error: "New password must be at least 8 characters." };
      try {
        if (mode === "supabase") {
          const config = getConfig();
          await sbRequest(`${config.supabaseUrl}/auth/v1/user`, {
            method: "PUT",
            headers: sbHeaders(config, session.token),
            body: JSON.stringify({ password: next }),
          });
          return { ok: true };
        }
        const users = loadLocalUsers();
        const index = users.findIndex((u) => u.id === session.user.id);
        const record = users[index];
        if (!record) return { ok: false, error: "Account not found." };
        const currentHash = await hashPassword(current, record.salt);
        if (!constantTimeEqual(currentHash, record.passwordHash)) {
          return { ok: false, error: "Your current password is incorrect." };
        }
        const salt = uid(16);
        users[index] = { ...record, salt, passwordHash: await hashPassword(next, salt) };
        writeJSON(STORAGE_KEYS.users, users);
        return { ok: true };
      } catch (error) {
        return fail(error);
      }
    },
    [session, mode],
  );

  const deleteAccount = useCallback(async () => {
    if (!session) return;
    if (mode === "supabase") {
      const config = getConfig();
      try {
        await sbRequest(`${config.supabaseUrl}/auth/v1/user`, {
          method: "DELETE",
          headers: sbHeaders(config, session.token),
        });
      } catch {
        /* best effort */
      }
    } else {
      writeJSON(STORAGE_KEYS.users, loadLocalUsers().filter((u) => u.id !== session.user.id));
      removeKey(STORAGE_KEYS.data(session.user.id));
    }
    persist(null);
  }, [session, mode, persist]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user: session?.user ?? null,
      mode,
      status,
      accessToken: session?.token ?? null,
      isDemo: session?.user.email === DEMO_EMAIL,
      signIn,
      signUp,
      signOut,
      signInWithDemo,
      updateName,
      changePassword,
      deleteAccount,
    }),
    [session, mode, status, signIn, signUp, signOut, signInWithDemo, updateName, changePassword, deleteAccount],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>.");
  return ctx;
}
