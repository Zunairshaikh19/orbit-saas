import { useState } from "react";
import { useAuth } from "../lib/auth";
import { resetDemo } from "../lib/api";

export default function Settings() {
  const { user, logout } = useAuth();
  const [saved, setSaved] = useState(false);
  const [notify, setNotify] = useState(true);

  return (
    <>
      <div className="page-head"><div><h1>Settings</h1><p className="muted">Manage your profile and preferences.</p></div></div>
      <div className="card form-card">
        <h3>Profile</h3>
        <label>Name<input defaultValue={user!.name} /></label>
        <label>Email<input defaultValue={user!.email} disabled /></label>
        <label>Role<input defaultValue={user!.role} disabled /></label>
        <label className="check"><input type="checkbox" checked={notify} onChange={(e) => setNotify(e.target.checked)} /> Email me weekly revenue reports</label>
        <button className="btn primary" onClick={() => { setSaved(true); setTimeout(() => setSaved(false), 2000); }}>Save changes</button>
        {saved && <span className="up"> Saved</span>}
      </div>
      <div className="card form-card">
        <h3>Demo data</h3>
        <p className="muted">All data in this demo lives in your browser. Reset it to start from the original sample data.</p>
        <button className="btn ghost" onClick={() => { resetDemo(); logout(); }}>Reset demo data</button>
      </div>
    </>
  );
}
