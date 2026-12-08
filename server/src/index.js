import express from "express";
import cors from "cors";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";

const PORT = process.env.PORT || 4000;
const JWT_SECRET = process.env.JWT_SECRET || "dev-only-secret-change-me";
const PRICE = { Free: 0, Pro: 29, Business: 99 };

const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN || true }));
app.use(express.json());

/* ---- in-memory store (swap for MongoDB or Supabase in production) ---- */
const users = [
  { id: "u_1", name: "Demo Admin", email: "admin@demo.com", role: "admin", plan: "Business", hash: bcrypt.hashSync("demo1234", 10) },
  { id: "u_2", name: "Demo Member", email: "member@demo.com", role: "member", plan: "Pro", hash: bcrypt.hashSync("demo1234", 10) },
];
let customers = Array.from({ length: 24 }, (_, i) => {
  const plan = ["Free", "Pro", "Business"][i % 3];
  const status = i % 7 === 5 ? "churned" : i % 5 === 3 ? "trial" : "active";
  return { id: `c_${i + 1}`, name: `Customer ${i + 1}`, email: `customer${i + 1}@example.com`, plan, status, mrr: status === "churned" ? 0 : PRICE[plan], joined: `2026-0${(i % 9) + 1}-1${i % 9}` };
});

const publicUser = ({ hash, ...u }) => u;
const sign = (u) => jwt.sign({ sub: u.id, role: u.role }, JWT_SECRET, { expiresIn: "7d" });

/* ---- middleware ---- */
function auth(req, res, next) {
  const h = req.headers.authorization || "";
  try {
    const p = jwt.verify(h.replace("Bearer ", ""), JWT_SECRET);
    req.user = users.find((u) => u.id === p.sub);
    if (!req.user) throw new Error("no user");
    next();
  } catch {
    res.status(401).json({ error: "Unauthorized" });
  }
}
const adminOnly = (req, res, next) => (req.user.role === "admin" ? next() : res.status(403).json({ error: "Admins only" }));
const validate = (schema) => (req, res, next) => {
  const r = schema.safeParse(req.body);
  if (!r.success) return res.status(400).json({ error: r.error.issues[0].message });
  req.body = r.data;
  next();
};

const customerSchema = z.object({
  name: z.string().min(2, "Name is too short"),
  email: z.string().email("Enter a valid email"),
  plan: z.enum(["Free", "Pro", "Business"]),
  status: z.enum(["active", "trial", "churned"]),
  joined: z.string().optional(),
});

/* ---- auth ---- */
app.post("/api/auth/signup", validate(z.object({ name: z.string().min(2), email: z.string().email(), password: z.string().min(6) })), (req, res) => {
  const { name, email, password } = req.body;
  if (users.some((u) => u.email === email.toLowerCase())) return res.status(409).json({ error: "An account with this email already exists" });
  const u = { id: `u_${Date.now()}`, name, email: email.toLowerCase(), role: "member", plan: "Free", hash: bcrypt.hashSync(password, 10) };
  users.push(u);
  res.status(201).json({ token: sign(u), user: publicUser(u) });
});

app.post("/api/auth/login", validate(z.object({ email: z.string().email(), password: z.string().min(1) })), (req, res) => {
  const u = users.find((x) => x.email === req.body.email.toLowerCase());
  if (!u || !bcrypt.compareSync(req.body.password, u.hash)) return res.status(401).json({ error: "Invalid email or password" });
  res.json({ token: sign(u), user: publicUser(u) });
});

/* ---- customers ---- */
app.get("/api/customers", auth, (_req, res) => res.json(customers));
app.post("/api/customers", auth, adminOnly, validate(customerSchema), (req, res) => {
  const c = { ...req.body, id: `c_${Date.now()}`, mrr: req.body.status === "churned" ? 0 : PRICE[req.body.plan], joined: req.body.joined || new Date().toISOString().slice(0, 10) };
  customers.unshift(c);
  res.status(201).json(c);
});
app.put("/api/customers/:id", auth, adminOnly, validate(customerSchema), (req, res) => {
  const i = customers.findIndex((c) => c.id === req.params.id);
  if (i < 0) return res.status(404).json({ error: "Customer not found" });
  customers[i] = { ...customers[i], ...req.body, mrr: req.body.status === "churned" ? 0 : PRICE[req.body.plan] };
  res.json(customers[i]);
});
app.delete("/api/customers/:id", auth, adminOnly, (req, res) => {
  customers = customers.filter((c) => c.id !== req.params.id);
  res.status(204).end();
});

/* ---- billing + metrics ---- */
app.post("/api/billing/plan", auth, validate(z.object({ plan: z.enum(["Free", "Pro", "Business"]) })), (req, res) => {
  req.user.plan = req.body.plan; // a real app would create a Stripe checkout session here
  res.json(publicUser(req.user));
});

app.get("/api/metrics", auth, (_req, res) => {
  const mrr = customers.reduce((s, c) => s + c.mrr, 0);
  const months = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  res.json({
    mrr,
    activeCustomers: customers.filter((c) => c.status === "active").length,
    trials: customers.filter((c) => c.status === "trial").length,
    churnRate: Math.round((customers.filter((c) => c.status === "churned").length / customers.length) * 1000) / 10,
    revenueSeries: months.map((month, i) => ({ month, revenue: Math.round(mrr * (0.52 + i * 0.095)), signups: 14 + ((i * 7) % 9) + i * 2 })),
    planSplit: ["Free", "Pro", "Business"].map((name) => ({ name, value: customers.filter((c) => c.plan === name && c.status !== "churned").length })),
  });
});

app.get("/api/health", (_req, res) => res.json({ ok: true }));
app.listen(PORT, () => console.log(`Orbit API running on http://localhost:${PORT}`));
