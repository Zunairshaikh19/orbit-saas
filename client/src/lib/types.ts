export type Role = "admin" | "member";
export type Plan = "Free" | "Pro" | "Business";
export type Status = "active" | "trial" | "churned";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  plan: Plan;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  plan: Plan;
  status: Status;
  mrr: number;
  joined: string; // ISO date
}

export interface Metrics {
  mrr: number;
  activeCustomers: number;
  trials: number;
  churnRate: number;
  revenueSeries: { month: string; revenue: number; signups: number }[];
  planSplit: { name: Plan; value: number }[];
}

export const PLAN_PRICE: Record<Plan, number> = { Free: 0, Pro: 29, Business: 99 };
