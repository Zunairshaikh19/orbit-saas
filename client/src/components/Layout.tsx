import { useEffect, useState, type ReactNode } from "react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../lib/auth";

const NAV = [
  { to: "/", label: "Dashboard", icon: "▦" },
  { to: "/customers", label: "Customers", icon: "☺" },
  { to: "/billing", label: "Billing", icon: "▣" },
  { to: "/settings", label: "Settings", icon: "⚙" },
];

export default function Layout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(() => localStorage.getItem("orbit.dark") === "1");

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    localStorage.setItem("orbit.dark", dark ? "1" : "0");
  }, [dark]);

  return (
    <div className="shell">
      <aside className={`sidebar ${open ? "open" : ""}`}>
        <div className="brand"><span className="logo">◐</span> Orbit</div>
        <nav>
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.to === "/"} onClick={() => setOpen(false)} className={({ isActive }) => (isActive ? "nav active" : "nav")}>
              <span className="ico">{n.icon}</span>
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="side-foot">
          <div className="who">
            <div className="avatar">{user!.name.slice(0, 1)}</div>
            <div>
              <strong>{user!.name}</strong>
              <small>{user!.role} · {user!.plan}</small>
            </div>
          </div>
          <button className="btn ghost" onClick={logout}>Sign out</button>
        </div>
      </aside>
      <div className="main">
        <header className="topbar">
          <button className="btn ghost menu" onClick={() => setOpen(!open)} aria-label="Menu">☰</button>
          <span className="demo-tag">Demo workspace: data is stored in your browser</span>
          <button className="btn ghost" onClick={() => setDark(!dark)}>{dark ? "Light" : "Dark"} mode</button>
        </header>
        <main className="content">{children}</main>
      </div>
    </div>
  );
}
