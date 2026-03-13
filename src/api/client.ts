import type {
  DashboardResponse,
  AgentsResponse,
  ConvoysResponse,
  BeadsResponse,
  ReposResponse,
  MailResponse,
  ActionResponse,
  CreateBeadRequest,
  SpawnRequest,
} from "./types";

const BASE = "/api";

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`);
  if (!res.ok) throw new Error(`API ${res.status}: ${res.statusText}`);
  return res.json() as Promise<T>;
}

async function post<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`API ${res.status}: ${res.statusText}`);
  return res.json() as Promise<T>;
}

export const api = {
  dashboard: () => get<DashboardResponse>("/dashboard"),
  agents: (filter?: string) =>
    get<AgentsResponse>(filter ? `/agents?filter=${encodeURIComponent(filter)}` : "/agents"),
  convoys: () => get<ConvoysResponse>("/convoys"),
  beads: (filter?: string) =>
    get<BeadsResponse>(filter ? `/beads?filter=${encodeURIComponent(filter)}` : "/beads"),
  repos: () => get<ReposResponse>("/repos"),
  mail: () => get<MailResponse>("/mail"),
  createBead: (req: CreateBeadRequest) => post<ActionResponse>("/beads", req),
  spawn: (req: SpawnRequest) => post<ActionResponse>("/spawn", req),
};
