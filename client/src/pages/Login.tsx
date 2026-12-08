import { useState, type FormEvent } from "react";
import { useAuth } from "../lib/auth";

export default function Login() {
  const { login, signup } = useAuth();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("admin@demo.com");
  const [password, setPassword] = useState("demo1234");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (mode === "signup" && name.trim().length < 2) return setError("Please enter your name");
    if (password.length < 6) return setError("Password must be at least 6 characters");
    setBusy(true);
    try {
      if (mode === "login") await login(email, password);
      else await signup(name.trim(), email, password);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const fill = (e: string) => { setMode("login"); setEmail(e); setPassword("demo1234"); };

  return (
    <div className="auth">
      <div className="auth-hero">
        <div className="brand big"><span className="logo">◐</span> Orbit</div>
        <h1>Run your SaaS from one place.</h1>
        <p>Customers, revenue and billing in a clean dashboard. A full stack starter built with React, TypeScript and Node.</p>
        <ul>
          <li>Role based access (admin and member)</li>
          <li>Live revenue analytics and customer management</li>
          <li>Subscription plans with upgrade flow</li>
        </ul>
      </div>
      <form className="auth-card" onSubmit={submit}>
        <h2>{mode === "login" ? "Welcome back" : "Create your account"}</h2>
        {mode === "signup" && (
          <label>Full name<input value={name} onChange={(e) => setName(e.target.value)} placeholder="Jane Doe" /></label>
        )}
        <label>Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
        <label>Password<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required /></label>
        {error && <div className="error" role="alert">{error}</div>}
        <button className="btn primary" disabled={busy}>{busy ? "Please wait..." : mode === "login" ? "Sign in" : "Sign up"}</button>
        <p className="switch">
          {mode === "login" ? "New here?" : "Already have an account?"}{" "}
          <a href="#/" onClick={(e) => { e.preventDefault(); setMode(mode === "login" ? "signup" : "login"); setError(""); }}>
            {mode === "login" ? "Create an account" : "Sign in"}
          </a>
        </p>
        <div className="demo-box">
          <small>Try a demo account (password: demo1234)</small>
          <div>
            <button type="button" className="chip" onClick={() => fill("admin@demo.com")}>Admin</button>
            <button type="button" className="chip" onClick={() => fill("member@demo.com")}>Member</button>
          </div>
        </div>
      </form>
    </div>
  );
}
