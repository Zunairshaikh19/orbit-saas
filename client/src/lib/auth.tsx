import { createContext, useContext, useState, type ReactNode } from "react";
import * as api from "./api";
import type { Plan, User } from "./types";

interface AuthCtx {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  changePlan: (plan: Plan) => Promise<void>;
}

const Ctx = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => api.currentUser());

  const value: AuthCtx = {
    user,
    login: async (email, password) => setUser(await api.login(email, password)),
    signup: async (name, email, password) => setUser(await api.signup(name, email, password)),
    logout: () => {
      api.logout();
      setUser(null);
    },
    changePlan: async (plan) => setUser(await api.changePlan(plan)),
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useAuth must be used inside AuthProvider");
  return v;
}
