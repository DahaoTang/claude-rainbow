import "server-only";

import { execFile } from "node:child_process";
import { timingSafeEqual } from "node:crypto";
import { homedir } from "node:os";
import path from "node:path";

import { COOKIE, IS_LOCAL, LOCAL_PORT } from "@/lib/config";
import type { CliResult } from "@/lib/types";
import { touch } from "./idle";

export const ROOT =
  process.env.RAINBOW_ROOT ||
  path.join(homedir(), "Library", "Application Support", "Claude Rainbow.noindex");
export const CLI = path.join(ROOT, "bin", "claude-rainbow");

function port() {
  return Number(process.env.PORT) || LOCAL_PORT;
}

function allowedHosts() {
  return [`127.0.0.1:${port()}`, `localhost:${port()}`];
}

function allowedOrigins() {
  return allowedHosts().map((h) => `http://${h}`);
}

function same(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

function deny(status: number, message: string) {
  return Response.json({ error: message }, { status });
}

/**
 * Every local endpoint goes through this. It refuses:
 * - anything on the public site (the API only exists on your Mac)
 * - requests addressed to any host but 127.0.0.1/localhost on our port,
 *   which stops DNS-rebinding tricks from other websites
 * - requests without the session cookie that `claude-rainbow ui` hands
 *   to your browser when it opens the dashboard
 * - changes sent from another origin, or without our own header, which
 *   stops other websites from making your browser send them
 */
export function guard(request: Request, opts: { cookie?: boolean } = {}): Response | null {
  if (!IS_LOCAL) return deny(404, "Not found");
  const host = request.headers.get("host") ?? "";
  if (!allowedHosts().includes(host)) return deny(403, "Wrong host");
  if (opts.cookie !== false) {
    const token = process.env.RAINBOW_TOKEN ?? "";
    const sent = cookieValue(request, COOKIE);
    if (!token || !sent || !same(sent, token)) {
      return deny(401, "Open Claude Rainbow from its app to connect");
    }
  }
  if (request.method !== "GET" && request.method !== "HEAD") {
    const origin = request.headers.get("origin");
    if (origin && !allowedOrigins().includes(origin)) return deny(403, "Wrong origin");
    if (request.headers.get("x-rainbow") !== "1") return deny(403, "Missing header");
  }
  touch();
  return null;
}

export function cookieValue(request: Request, name: string) {
  const raw = request.headers.get("cookie") ?? "";
  for (const part of raw.split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return decodeURIComponent(v.join("="));
  }
  return null;
}

/** Runs the claude-rainbow command. Arguments go straight to it, never through a shell. */
export function runCli(args: string[], timeoutMs = 180_000): Promise<CliResult> {
  return new Promise((resolve) => {
    execFile(
      "/bin/bash",
      [CLI, ...args],
      {
        timeout: timeoutMs,
        maxBuffer: 4 * 1024 * 1024,
        env: { ...process.env, PATH: "/usr/bin:/bin:/usr/sbin:/sbin" },
      },
      (error, stdout, stderr) => {
        resolve({
          ok: !error,
          stdout: String(stdout ?? "").trim(),
          stderr: String(stderr ?? "").trim() || (error ? error.message : ""),
        });
      },
    );
  });
}

/** Sends a command's result back as JSON, with a 500 when it failed. */
export function cliResponse(result: CliResult) {
  return Response.json(result, { status: result.ok ? 200 : 500 });
}
