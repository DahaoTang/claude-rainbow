import type { ColorId } from "./palette";
import type { CliResult, Status } from "./types";

export class Disconnected extends Error {}

async function call<T>(url: string, init: RequestInit = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      ...init,
      cache: "no-store",
      credentials: "same-origin",
      headers: { "content-type": "application/json", "x-rainbow": "1", ...(init.headers ?? {}) },
    });
  } catch {
    throw new Disconnected("stopped");
  }
  if (res.status === 401) throw new Disconnected("not-connected");
  const data = (await res.json().catch(() => ({}))) as T;
  return data;
}

export const api = {
  status: () => call<Status>("/api/status"),
  log: () => call<{ lines: string[] }>("/api/log"),
  add: (name: string, color: ColorId) =>
    call<CliResult>("/api/accounts", { method: "POST", body: JSON.stringify({ name, color }) }),
  act: (id: string, action: "open" | "quit" | "sync" | "reset") =>
    call<CliResult>(`/api/accounts/${encodeURIComponent(id)}/${action}`, { method: "POST" }),
  remove: (id: string, keepData: boolean) =>
    call<CliResult>(`/api/accounts/${encodeURIComponent(id)}${keepData ? "?keepData=1" : ""}`, { method: "DELETE" }),
  syncAll: () => call<CliResult>("/api/sync", { method: "POST" }),
  repair: () => call<CliResult>("/api/repair", { method: "POST" }),
  reveal: (path: string) => call<CliResult>("/api/reveal", { method: "POST", body: JSON.stringify({ path }) }),
  shutdown: () => call<{ ok: boolean }>("/api/shutdown", { method: "POST" }),
};
