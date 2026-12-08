import { useEffect, useState } from "react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { getMetrics } from "../lib/api";
import type { Metrics } from "../lib/types";
import { useAuth } from "../lib/auth";

const COLORS = ["#94a3b8", "#6366f1", "#10b981"];

export default function Dashboard() {
  const { user } = useAuth();
  const [m, setM] = useState<Metrics | null>(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    getMetrics().then(setM).catch((e) => setErr(e.message));
  }, []);

  if (err) return <div className="error">{err}</div>;
  if (!m) return <div className="loading">Loading dashboard...</div>;

  const kpis = [
    { label: "Monthly revenue", value: `$${m.mrr.toLocaleString()}`, hint: "+12.4% vs last month", up: true },
    { label: "Active customers", value: m.activeCustomers, hint: "+8 this week", up: true },
    { label: "Trials running", value: m.trials, hint: "Convert them soon", up: true },
    { label: "Churn rate", value: `${m.churnRate}%`, hint: "Lower is better", up: false },
  ];

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Good to see you, {user!.name.split(" ")[0]}</h1>
          <p className="muted">Here is how your business is doing today.</p>
        </div>
      </div>
      <section className="kpis">
        {kpis.map((k) => (
          <div className="card kpi" key={k.label}>
            <span className="muted">{k.label}</span>
            <strong>{k.value}</strong>
            <small className={k.up ? "up" : "down"}>{k.hint}</small>
          </div>
        ))}
      </section>
      <section className="grid2">
        <div className="card">
          <h3>Revenue (last 6 months)</h3>
          <div className="chart">
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={m.revenueSeries}>
                <defs>
                  <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6366f1" stopOpacity={0.45} />
                    <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" />
                <XAxis dataKey="month" stroke="var(--muted)" />
                <YAxis stroke="var(--muted)" />
                <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--line)", borderRadius: 8 }} />
                <Area type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={2.5} fill="url(#g)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="card">
          <h3>Customers by plan</h3>
          <div className="chart">
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={m.planSplit} dataKey="value" nameKey="name" innerRadius={60} outerRadius={95} paddingAngle={3}>
                  {m.planSplit.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--line)", borderRadius: 8 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="legend">
            {m.planSplit.map((p, i) => (
              <span key={p.name}><i style={{ background: COLORS[i] }} />{p.name} ({p.value})</span>
            ))}
          </div>
        </div>
      </section>
      <section className="card">
        <h3>New signups per month</h3>
        <div className="chart">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={m.revenueSeries}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" />
              <XAxis dataKey="month" stroke="var(--muted)" />
              <YAxis stroke="var(--muted)" />
              <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--line)", borderRadius: 8 }} />
              <Bar dataKey="signups" fill="#10b981" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </>
  );
}
