import type { Customer, Metrics, Plan, Status, User } from "./types";
import { PLAN_PRICE } from "./types";

/**
 * Data layer. Two interchangeable backends:
 *  - Demo mode (default): everything lives in localStorage, seeded with fake data.
 *    This is what the live GitHub Pages demo uses, so it works without a server.
 *  - API mode: set VITE_API_URL to the Express server in /server and the same
 *    functions call real REST endpoints with a JWT.
 */
const API_URL = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, "");
export const isDemo = !API_URL;

const wait = (ms = 250) => new Promise((r) => setTimeout(r, ms));
const read = <T,>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
};
const write = (key: string, value: unknown) => localStorage.setItem(key, JSON.stringify(value));

/* ---------- seed data (deterministic) ---------- */
const FIRST = ["Ava", "Liam", "Noah", "Emma", "Olivia", "Ethan", "Mia", "Lucas", "Zara", "Omar", "Sara", "Ali", "Hina", "Daniel", "Chloe", "Yusuf", "Nina", "Felix", "Ivy", "Hugo", "Layla", "Max", "Ruby", "Tariq"];
const LAST = ["Walker", "Khan", "Moreau", "Schmidt", "Rossi", "Silva", "Novak", "Haddad", "Brown", "Lopez", "Ahmed", "Evans"];
const COMPANIES = ["northwind", "bluepeak", "lumen", "acme", "stackly", "pixelroot", "cloudnine", "ledgerly"];

function seedCustomers(): Customer[] {
  const plans: Plan[] = ["Free", "Pro", "Business", "Pro", "Free", "Business", "Pro"];
  const statuses: Status[] = ["active", "active", "active", "trial", "active", "churned", "active"];
  const now = new Date("2026-12-01T00:00:00Z").getTime();
  return FIRST.flatMap((f, i) =>
    [0, 1].map((k) => {
      const idx = i * 2 + k;
      const l = LAST[(i + k * 5) % LAST.length];
      const plan = plans[idx % plans.length];
      const status = plan === "Free" && statuses[idx % statuses.length] === "trial" ? "active" : statuses[idx % statuses.length];
      return {
        id: `c_${idx + 1}`,
        name: `${f} ${l}`,
        email: `${f}.${l}@${COMPANIES[idx % COMPANIES.length]}.io`.toLowerCase(),
        plan,
        status,
        mrr: status === "churned" ? 0 : PLAN_PRICE[plan],
        joined: new Date(now - ((idx * 7 + 3) % 330) * 86400000).toISOString().slice(0, 10),
      } as Customer;
    })
  );
}

const DEMO_USERS: (User & { password: string })[] = [
  { id: "u_1", name: "Demo Admin", email: "admin@demo.com", password: "demo1234", role: "admin", plan: "Business" },
  { id: "u_2", name: "Demo Member", email: "member@demo.com", password: "demo1234", role: "member", plan: "Pro" },
];

const customers = (): Customer[] => {
  const c = read<Customer[] | null>("orbit.customers", null);
  if (c) return c;
  const s = seedCustomers();
  write("orbit.customers", s);
  return s;
};
const users = () => {
  const u = read<(User & { password: string })[] | null>("orbit.users", null);
  if (u) return u;
  write("orbit.users", DEMO_USERS);
  return DEMO_USERS;
};

/* ---------- API-mode helpers ---------- */
const token = () => localStorage.getItem("orbit.token");
async function http<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...(token() ? { Authorization: `Bearer ${token()}` } : {}), ...(init.headers || {}) },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error || `Request failed (${res.status})`);
  return body as T;
}

const strip = ({ password: _p, ...u }: User & { password: string }): User => u;

/* ---------- public API ---------- */
export async function login(email: string, password: string): Promise<User> {
  if (!isDemo) {
    const r = await http<{ token: string; user: User }>("/api/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
    localStorage.setItem("orbit.token", r.token);
    write("orbit.session", r.user);
    return r.user;
  }
  await wait();
  const u = users().find((x) => x.email.toLowerCase() === email.trim().toLowerCase() && x.password === password);
  if (!u) throw new Error("Invalid email or password");
  write("orbit.session", strip(u));
  return strip(u);
}

export async function signup(name: string, email: string, password: string): Promise<User> {
  if (!isDemo) {
    const r = await http<{ token: string; user: User }>("/api/auth/signup", { method: "POST", body: JSON.stringify({ name, email, password }) });
    localStorage.setItem("orbit.token", r.token);
    write("orbit.session", r.user);
    return r.user;
  }
  await wait();
  const list = users();
  if (list.some((x) => x.email.toLowerCase() === email.trim().toLowerCase())) throw new Error("An account with this email already exists");
  const u = { id: `u_${Date.now()}`, name, email: email.trim(), password, role: "member" as const, plan: "Free" as Plan };
  write("orbit.users", [...list, u]);
  write("orbit.session", strip(u));
  return strip(u);
}

export const currentUser = (): User | null => read<User | null>("orbit.session", null);

export function logout() {
  localStorage.removeItem("orbit.session");
  localStorage.removeItem("orbit.token");
}

export async function listCustomers(): Promise<Customer[]> {
  if (!isDemo) return http<Customer[]>("/api/customers");
  await wait(150);
  return customers();
}

export async function saveCustomer(c: Omit<Customer, "id" | "mrr"> & { id?: string }): Promise<Customer> {
  if (!isDemo) {
    return c.id
      ? http<Customer>(`/api/customers/${c.id}`, { method: "PUT", body: JSON.stringify(c) })
      : http<Customer>("/api/customers", { method: "POST", body: JSON.stringify(c) });
  }
  await wait(150);
  const list = customers();
  const mrr = c.status === "churned" ? 0 : PLAN_PRICE[c.plan];
  if (c.id) {
    const next = list.map((x) => (x.id === c.id ? ({ ...x, ...c, mrr } as Customer) : x));
    write("orbit.customers", next);
    return next.find((x) => x.id === c.id)!;
  }
  const created: Customer = { ...c, id: `c_${Date.now()}`, mrr };
  write("orbit.customers", [created, ...list]);
  return created;
}

export async function deleteCustomer(id: string): Promise<void> {
  if (!isDemo) {
    await http(`/api/customers/${id}`, { method: "DELETE" });
    return;
  }
  await wait(120);
  write("orbit.customers", customers().filter((x) => x.id !== id));
}

export async function changePlan(plan: Plan): Promise<User> {
  if (!isDemo) {
    const u = await http<User>("/api/billing/plan", { method: "POST", body: JSON.stringify({ plan }) });
    write("orbit.session", u);
    return u;
  }
  await wait(400);
  const session = currentUser();
  if (!session) throw new Error("Not signed in");
  const next = { ...session, plan };
  write("orbit.session", next);
  write("orbit.users", users().map((u) => (u.id === session.id ? { ...u, plan } : u)));
  return next;
}

export function computeMetrics(list: Customer[]): Metrics {
  const active = list.filter((c) => c.status === "active");
  const trials = list.filter((c) => c.status === "trial");
  const churned = list.filter((c) => c.status === "churned");
  const mrr = list.reduce((s, c) => s + c.mrr, 0);
  const months = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const revenueSeries = months.map((month, i) => ({
    month,
    revenue: Math.round(mrr * (0.52 + i * 0.095)),
    signups: 14 + ((i * 7) % 9) + i * 2,
  }));
  const planSplit = (["Free", "Pro", "Business"] as Plan[]).map((p) => ({ name: p, value: list.filter((c) => c.plan === p && c.status !== "churned").length }));
  return {
    mrr,
    activeCustomers: active.length,
    trials: trials.length,
    churnRate: list.length ? Math.round((churned.length / list.length) * 1000) / 10 : 0,
    revenueSeries,
    planSplit,
  };
}

export async function getMetrics(): Promise<Metrics> {
  if (!isDemo) return http<Metrics>("/api/metrics");
  await wait(200);
  return computeMetrics(customers());
}

export function resetDemo() {
  ["orbit.customers", "orbit.users", "orbit.session"].forEach((k) => localStorage.removeItem(k));
}
