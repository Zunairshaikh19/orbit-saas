import { useState } from "react";
import { useAuth } from "../lib/auth";
import { PLAN_PRICE, type Plan } from "../lib/types";

const PLANS: { name: Plan; blurb: string; features: string[] }[] = [
  { name: "Free", blurb: "For trying things out", features: ["Up to 50 customers", "Basic dashboard", "Community support"] },
  { name: "Pro", blurb: "For growing teams", features: ["Unlimited customers", "Revenue analytics", "Email support", "CSV export"] },
  { name: "Business", blurb: "For serious companies", features: ["Everything in Pro", "Role based access", "Priority support", "Audit log"] },
];

export default function Billing() {
  const { user, changePlan } = useAuth();
  const [busy, setBusy] = useState<Plan | null>(null);
  const [msg, setMsg] = useState("");

  const choose = async (p: Plan) => {
    setBusy(p);
    setMsg("");
    await changePlan(p);
    setBusy(null);
    setMsg(`You are now on the ${p} plan. (Demo checkout: no card was charged.)`);
  };

  return (
    <>
      <div className="page-head">
        <div><h1>Billing</h1><p className="muted">Pick the plan that fits. Switch any time.</p></div>
      </div>
      {msg && <div className="notice">{msg}</div>}
      <section className="plans">
        {PLANS.map((p) => {
          const current = user!.plan === p.name;
          return (
            <div key={p.name} className={`card plan ${current ? "current" : ""}`}>
              {current && <span className="badge">Current plan</span>}
              <h3>{p.name}</h3>
              <p className="muted">{p.blurb}</p>
              <div className="price">${PLAN_PRICE[p.name]}<small>/month</small></div>
              <ul>{p.features.map((f) => <li key={f}>{f}</li>)}</ul>
              <button className={`btn ${current ? "ghost" : "primary"}`} disabled={current || busy !== null} onClick={() => choose(p.name)}>
                {current ? "Active" : busy === p.name ? "Processing..." : `Choose ${p.name}`}
              </button>
            </div>
          );
        })}
      </section>
    </>
  );
}
