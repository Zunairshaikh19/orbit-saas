import { useEffect, useMemo, useState, type FormEvent } from "react";
import { deleteCustomer, listCustomers, saveCustomer } from "../lib/api";
import type { Customer, Plan, Status } from "../lib/types";
import { useAuth } from "../lib/auth";

const PAGE_SIZE = 10;
type Draft = { id?: string; name: string; email: string; plan: Plan; status: Status; joined: string };
const EMPTY: Draft = { name: "", email: "", plan: "Pro", status: "trial", joined: new Date().toISOString().slice(0, 10) };

export default function Customers() {
  const { user } = useAuth();
  const isAdmin = user!.role === "admin";
  const [rows, setRows] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [plan, setPlan] = useState<"all" | Plan>("all");
  const [page, setPage] = useState(1);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [error, setError] = useState("");

  const load = () => listCustomers().then((r) => { setRows(r); setLoading(false); }).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    return rows.filter((r) => (plan === "all" || r.plan === plan) && (!s || r.name.toLowerCase().includes(s) || r.email.toLowerCase().includes(s)));
  }, [rows, q, plan]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const slice = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!draft) return;
    if (!/^\S+@\S+\.\S+$/.test(draft.email)) return setError("Enter a valid email address");
    if (draft.name.trim().length < 2) return setError("Name is too short");
    setError("");
    await saveCustomer(draft);
    setDraft(null);
    load();
  };

  const remove = async (c: Customer) => {
    if (!confirm(`Delete ${c.name}?`)) return;
    await deleteCustomer(c.id);
    load();
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Customers</h1>
          <p className="muted">{filtered.length} customers {isAdmin ? "" : "(read only: admins can edit)"}</p>
        </div>
        {isAdmin && <button className="btn primary" onClick={() => { setError(""); setDraft(EMPTY); }}>+ Add customer</button>}
      </div>

      <div className="toolbar">
        <input className="search" placeholder="Search by name or email" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
        <select value={plan} onChange={(e) => { setPlan(e.target.value as "all" | Plan); setPage(1); }}>
          <option value="all">All plans</option>
          <option>Free</option><option>Pro</option><option>Business</option>
        </select>
      </div>

      {error && !draft && <div className="error">{error}</div>}
      <div className="card table-wrap">
        {loading ? <div className="loading">Loading customers...</div> : (
          <table>
            <thead><tr><th>Customer</th><th>Plan</th><th>Status</th><th>MRR</th><th>Joined</th>{isAdmin && <th />}</tr></thead>
            <tbody>
              {slice.map((c) => (
                <tr key={c.id}>
                  <td><strong>{c.name}</strong><small>{c.email}</small></td>
                  <td><span className={`pill plan-${c.plan.toLowerCase()}`}>{c.plan}</span></td>
                  <td><span className={`pill st-${c.status}`}>{c.status}</span></td>
                  <td>${c.mrr}</td>
                  <td>{c.joined}</td>
                  {isAdmin && (
                    <td className="actions">
                      <button className="link" onClick={() => { setError(""); setDraft({ id: c.id, name: c.name, email: c.email, plan: c.plan, status: c.status, joined: c.joined }); }}>Edit</button>
                      <button className="link danger" onClick={() => remove(c)}>Delete</button>
                    </td>
                  )}
                </tr>
              ))}
              {slice.length === 0 && <tr><td colSpan={6} className="empty">No customers match your search.</td></tr>}
            </tbody>
          </table>
        )}
      </div>

      <div className="pager">
        <button className="btn ghost" disabled={current === 1} onClick={() => setPage(current - 1)}>Previous</button>
        <span>Page {current} of {pages}</span>
        <button className="btn ghost" disabled={current === pages} onClick={() => setPage(current + 1)}>Next</button>
      </div>

      {draft && (
        <div className="modal-bg" onClick={() => setDraft(null)}>
          <form className="modal card" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
            <h3>{draft.id ? "Edit customer" : "Add customer"}</h3>
            <label>Name<input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} /></label>
            <label>Email<input value={draft.email} onChange={(e) => setDraft({ ...draft, email: e.target.value })} /></label>
            <div className="row">
              <label>Plan
                <select value={draft.plan} onChange={(e) => setDraft({ ...draft, plan: e.target.value as Plan })}>
                  <option>Free</option><option>Pro</option><option>Business</option>
                </select>
              </label>
              <label>Status
                <select value={draft.status} onChange={(e) => setDraft({ ...draft, status: e.target.value as Status })}>
                  <option value="active">active</option><option value="trial">trial</option><option value="churned">churned</option>
                </select>
              </label>
            </div>
            {error && <div className="error">{error}</div>}
            <div className="row end">
              <button type="button" className="btn ghost" onClick={() => setDraft(null)}>Cancel</button>
              <button className="btn primary">Save</button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
