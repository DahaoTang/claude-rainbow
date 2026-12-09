"use client";

import { Loader2, Power, RefreshCw, Wrench } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";

import { RainbowMark } from "@/components/rainbow-mark";
import { SiteFooter } from "@/components/site-footer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { api, Disconnected } from "@/lib/api";
import { DEMO_STATUS } from "@/lib/demo";
import { colorOf, type ColorId } from "@/lib/palette";
import type { Account, CliResult, Status } from "@/lib/types";
import { AccountPanel } from "./account-panel";
import { Activity, type LogLine } from "./activity";
import { Shelf } from "./shelf";

type Conn = "ok" | "loading" | "not-connected" | "stopped" | "error";

function stamp() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

/**
 * The account manager. `live` on your Mac, where it talks to the local API;
 * otherwise a demo with example accounts that changes nothing anywhere.
 */
export function Dashboard({ live }: { live: boolean }) {
  const [status, setStatus] = useState<Status>(live ? { ...DEMO_STATUS, profiles: [], free: [] } : DEMO_STATUS);
  const [conn, setConn] = useState<Conn>(live ? "loading" : "ok");
  const [selected, setSelected] = useState<ColorId>("blue");
  const [busy, setBusy] = useState<string | null>(null);
  const [log, setLog] = useState<LogLine[]>([]);
  const [iconRev, setIconRev] = useState(0);
  const [problem, setProblem] = useState("");
  const polling = useRef(false);

  const note = useCallback((text: string, bad = false) => {
    const t = stamp();
    const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
    setLog((prev) => [...prev, ...lines.map((l) => ({ t, text: l, bad }))].slice(-80));
  }, []);

  const refresh = useCallback(async () => {
    if (!live || polling.current) return;
    polling.current = true;
    try {
      const s = await api.status();
      if (Array.isArray(s.profiles)) {
        setStatus(s);
        setConn("ok");
        setProblem("");
      } else {
        const failed = s as unknown as Partial<CliResult>;
        setConn("error");
        setProblem(failed.stderr || "The claude-rainbow command didn’t answer.");
      }
    } catch (e) {
      if (e instanceof Disconnected) setConn(e.message as Conn);
    } finally {
      polling.current = false;
    }
  }, [live]);

  useEffect(() => {
    if (!live) return;
    const first = setTimeout(refresh, 0);
    api
      .log()
      .then(({ lines }) => setLog(lines.map((l) => ({ t: l.slice(11, 16), text: l.slice(20), bad: false }))))
      .catch(() => {});
    const timer = setInterval(() => document.visibilityState === "visible" && refresh(), 10000);
    const onVisible = () => document.visibilityState === "visible" && refresh();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [live, refresh]);

  // ---- actions: real ones run claude-rainbow on your Mac, demo ones edit the example data
  async function run(key: string, label: string, task: () => Promise<CliResult>, demo: () => string) {
    if (busy) return false;
    setBusy(key);
    note(`${label}…`);
    try {
      if (!live) {
        await new Promise((r) => setTimeout(r, 450));
        const msg = demo();
        note(msg);
        toast.success(msg);
        return true;
      }
      const r = await task();
      if (r.stdout) note(r.stdout);
      if (!r.ok) {
        note(r.stderr || "That didn’t work.", true);
        toast.error(r.stderr || `${label} didn’t work`);
      } else {
        toast.success(r.stdout.split("\n").pop() || "Done");
      }
      return r.ok;
    } catch (e) {
      if (e instanceof Disconnected) setConn(e.message as Conn);
      note(String((e as Error).message), true);
      return false;
    } finally {
      setBusy(null);
      await refresh();
    }
  }

  const patch = (id: string, change: Partial<Account>) =>
    setStatus((s) => ({ ...s, profiles: s.profiles.map((p) => (p.id === id ? { ...p, ...change } : p)) }));

  const actions = {
    onOpen: (a: Account) =>
      run(`open:${a.id}`, `Opening ${a.name}`, () => api.act(a.id, "open"), () => {
        patch(a.id, { running: true, needsSync: false, engineVersion: status.mainVersion });
        return a.running ? `${a.name} brought to the front.` : `Opened ${a.name}.`;
      }),
    onQuit: (a: Account) =>
      run(`quit:${a.id}`, `Quitting ${a.name}`, () => api.act(a.id, "quit"), () => {
        patch(a.id, { running: false });
        return `Quitting ${a.name}.`;
      }),
    onSync: (a: Account) =>
      run(`sync:${a.id}`, `Syncing ${a.name}`, () => api.act(a.id, "sync"), () => {
        patch(a.id, { needsSync: false, engineVersion: status.mainVersion });
        return `${a.name}: updated to ${status.mainVersion}`;
      }),
    onReset: (a: Account) =>
      run(`reset:${a.id}`, `Clearing ${a.name}’s sign-in data`, () => api.act(a.id, "reset"), () => {
        return `Moved ${a.name}’s sign-in folder to the Trash. It opens signed out next time.`;
      }),
    onRemove: (a: Account, keepData: boolean) =>
      run(`remove:${a.id}`, `Removing ${a.name}`, () => api.remove(a.id, keepData), () => {
        setStatus((s) => ({ ...s, profiles: s.profiles.filter((p) => p.id !== a.id), free: [...s.free, a.color] }));
        return `Removed ${a.name}.`;
      }),
    onAdd: (name: string, color: ColorId) =>
      run(`add:${color}`, `Adding ${name}`, () => api.add(name, color), () => {
        const id = name.toLowerCase().replace(/ /g, "-");
        setStatus((s) => ({
          ...s,
          free: s.free.filter((f) => f !== color),
          profiles: [
            ...s.profiles,
            {
              id, name, color, builtin: false, running: false, pid: null,
              dataDir: `~/Library/Application Support/Claude-${name.replace(/ /g, "-")}`,
              enginePath: `…/engines/${id}/Claude.app`, engineVersion: s.mainVersion, needsSync: false,
              hasIcon: true, shortcut: `~/Applications/Claude ${name}.app`, hasShortcut: true,
            },
          ],
        }));
        return `Added ${name} (${colorOf(color).label.toLowerCase()}). Open it with Spotlight: “Claude ${name}”.`;
      }).then((ok) => {
        if (ok) setIconRev((v) => v + 1);
        return ok;
      }),
    onReveal: live ? (path: string) => void api.reveal(path).catch(() => {}) : undefined,
  };

  const syncAll = () =>
    run("sync-all", "Syncing every account", api.syncAll, () => {
      setStatus((s) => ({ ...s, profiles: s.profiles.map((p) => (p.running || p.builtin ? p : { ...p, needsSync: false, engineVersion: s.mainVersion })) }));
      return "Every closed account is up to date.";
    });
  const repair = () =>
    run("repair", "Rebuilding shortcuts, copies and icons", api.repair, () => "Rebuilt every shortcut, copy and icon.").then(
      () => setIconRev((v) => v + 1),
    );
  async function stop() {
    await api.shutdown().catch(() => {});
    setConn("stopped");
  }

  const account = status.profiles.find((p) => p.color === selected);
  const open = status.profiles.filter((p) => p.running).length;
  const iconSrc = useMemo(
    () => (live ? (c: ColorId) => `/api/icons/${c}?v=${iconRev}` : undefined),
    [live, iconRev],
  );

  return (
    <div className="flex min-h-dvh flex-col">
      <div className="mx-auto w-full max-w-[1000px] flex-1 px-[max(4vw,16px)] pb-12">
        <header className="flex flex-wrap items-end gap-x-5 gap-y-3 pt-10 pb-5">
          <div className="min-w-0">
            <h1 className="flex items-center gap-3 text-[clamp(28px,4vw,38px)] leading-[1.05] font-semibold tracking-tight">
              <RainbowMark className="h-7 w-11 shrink-0" />
              Claude Rainbow
              {!live && <Badge variant="secondary" className="text-xs">Demo</Badge>}
            </h1>
            <p className="mt-1.5 text-[15px] text-muted-foreground">
              {status.profiles.length} account{status.profiles.length === 1 ? "" : "s"} · {open} open · Claude {status.mainVersion}
            </p>
          </div>
          <div className="ml-auto flex flex-wrap gap-2">
            <Button variant="outline" size="lg" className="h-10 px-3.5" disabled={!!busy || conn !== "ok"} onClick={syncAll}>
              {busy === "sync-all" ? <Loader2 className="animate-spin" /> : <RefreshCw />} Sync all
            </Button>
            <Button variant="outline" size="lg" className="h-10 px-3.5" disabled={!!busy || (conn !== "ok" && conn !== "error")} onClick={repair}>
              {busy === "repair" ? <Loader2 className="animate-spin" /> : <Wrench />} Repair
            </Button>
          </div>
        </header>

        {conn !== "ok" && conn !== "loading" && (
          <div className="mb-5 rounded-xl border bg-muted/40 px-4 py-3 text-[15px]">
            {conn === "stopped" &&
              "Claude Rainbow has stopped (it stops by itself after 30 minutes unused). Open it again from Applications > Claude Rainbow."}
            {conn === "not-connected" &&
              "This tab isn’t connected to Claude Rainbow. Open it from Applications > Claude Rainbow."}
            {conn === "error" && (
              <>
                Couldn’t read your accounts: <span className="text-destructive">{problem}</span>. Try{" "}
                <button className="font-medium underline underline-offset-4" onClick={repair}>Repair</button>, or run{" "}
                <code className="rounded bg-muted px-1 font-mono text-[13px]">claude-rainbow status</code> in Terminal to see more.
              </>
            )}
          </div>
        )}
        {!live && (
          <p className="mb-4 text-sm text-muted-foreground">
            Example accounts: try opening, adding or removing one. Nothing here touches a Mac.{" "}
            <Link href="/#install" className="font-medium text-foreground underline underline-offset-4">Install Claude Rainbow</Link> to manage yours.
          </p>
        )}

        <Shelf accounts={status.profiles} selected={selected} onSelect={setSelected} iconSrc={iconSrc} />

        <div className="mt-5">
          <AccountPanel
            key={`${selected}-${account?.id ?? "new"}`}
            color={selected}
            account={account}
            mainVersion={status.mainVersion}
            takenNames={status.profiles.map((p) => p.name)}
            busy={busy}
            iconSrc={account ? iconSrc?.(selected) : undefined}
            {...actions}
          />
        </div>

        <Activity lines={log} />
      </div>

      <SiteFooter width="max-w-[1000px]">
        {live ? (
          <Button variant="ghost" size="sm" onClick={stop} disabled={conn !== "ok"}>
            <Power /> Stop Claude Rainbow
          </Button>
        ) : (
          <Link href="/" className="underline-offset-4 hover:text-foreground hover:underline">About Claude Rainbow</Link>
        )}
      </SiteFooter>
    </div>
  );
}
