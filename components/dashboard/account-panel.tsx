"use client";

import { Eraser, FolderOpen, Loader2, Play, Power, RefreshCw, Trash2 } from "lucide-react";
import { useState } from "react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { colorOf, NAME_PATTERN, type ColorId } from "@/lib/palette";
import type { Account } from "@/lib/types";
import { AccountTile } from "./account-tile";

const an = (word: string) => (/^[aeiou]/i.test(word) ? `an ${word}` : `a ${word}`);

type Props = {
  color: ColorId;
  account?: Account;
  mainVersion: string;
  takenNames: string[];
  busy: string | null;
  iconSrc?: string;
  onOpen: (a: Account) => void;
  onQuit: (a: Account) => void;
  onSync: (a: Account) => void;
  onRemove: (a: Account, keepData: boolean) => void;
  onReset: (a: Account) => void;
  onAdd: (name: string, color: ColorId) => Promise<boolean>;
  onReveal?: (path: string) => void;
};

export function AccountPanel(props: Props) {
  const c = colorOf(props.color);
  return (
    <Card
      className="grid gap-x-6 gap-y-4 p-[clamp(16px,3vw,26px)] sm:grid-cols-[auto_minmax(0,1fr)]"
      style={{ "--accent-c": c.hex } as React.CSSProperties}
    >
      <div className="w-[clamp(72px,12vw,112px)]">
        <AccountTile color={props.color} account={props.account} iconSrc={props.iconSrc} />
      </div>
      {props.account ? <Details {...props} account={props.account} /> : <AddForm {...props} />}
    </Card>
  );
}

function Details({ account, color, mainVersion, busy, onOpen, onQuit, onSync, onRemove, onReset, onReveal }: Props & { account: Account }) {
  const [keepData, setKeepData] = useState(true);
  const c = colorOf(color);
  const working = busy !== null;
  const noCopy = !account.engineVersion || account.engineVersion === "0";
  const spin = (what: string) => (busy === `${what}:${account.id}` ? <Loader2 className="animate-spin" /> : null);

  return (
    <div className="min-w-0">
      <h2 className="text-[clamp(26px,3.6vw,34px)] leading-[1.05] font-semibold tracking-tight">{account.name}</h2>
      <p className="mt-1.5 flex items-center gap-2 text-[15px]">
        <span className={`size-2 rounded-full ${account.running ? "bg-emerald-500" : "bg-muted-foreground/50"}`} />
        {account.running ? "Open" : "Closed"} · {c.label}
      </p>

      <dl className="mt-4 grid grid-cols-1 gap-x-4 gap-y-1.5 text-[15px] sm:grid-cols-[max-content_minmax(0,1fr)]">
        <dt className="text-muted-foreground">Runs from</dt>
        <dd className="break-words">
          {account.builtin
            ? "The main Claude app"
            : noCopy
              ? "Its own copy of Claude, made the next time it opens"
              : `Its own copy, version ${account.engineVersion}`}
          {account.needsSync && !noCopy && (
            <Badge variant="secondary" className="ml-2 align-middle">
              Claude {mainVersion} is out, syncs on next open
            </Badge>
          )}
        </dd>
        <dt className="text-muted-foreground">Sign-in folder</dt>
        <dd className="break-all">
          {account.dataDir}
          {onReveal && (
            <button className="ml-2 font-semibold text-[var(--accent-c)] hover:underline" onClick={() => onReveal(account.dataDir)}>
              Show
            </button>
          )}
        </dd>
        <dt className="text-muted-foreground">Shortcut</dt>
        <dd>
          {account.builtin ? "Claude Default" : `Claude ${account.name}`}, in Applications and Spotlight
          {onReveal && (
            <button className="ml-2 font-semibold text-[var(--accent-c)] hover:underline" onClick={() => onReveal(account.shortcut)}>
              Show
            </button>
          )}
        </dd>
      </dl>

      <div className="mt-5 flex flex-wrap gap-2">
        <Button
          size="lg"
          className="h-10 px-4 text-white hover:brightness-110 bg-[color-mix(in_srgb,var(--accent-c)_84%,black)] hover:bg-[color-mix(in_srgb,var(--accent-c)_84%,black)]"
          disabled={working}
          onClick={() => onOpen(account)}
        >
          {spin("open") ?? <Play />}
          {account.running ? "Bring to front" : "Open"}
        </Button>
        {account.running && (
          <Button size="lg" variant="outline" className="h-10 px-4" disabled={working} onClick={() => onQuit(account)}>
            {spin("quit") ?? <Power />}
            Quit
          </Button>
        )}
        <AlertDialog>
          <AlertDialogTrigger
            render={<Button size="lg" variant="outline" className="h-10 px-4" disabled={working || account.running} />}
          >
            {spin("reset") ?? <Eraser />}
            Clear sign-in data…
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Clear {account.name}’s sign-in data?</AlertDialogTitle>
              <AlertDialogDescription>
                Its sign-in folder goes to the Trash: the login, local chat history, settings and any local connectors
                or extensions you set up in {account.builtin ? "your usual Claude app" : "this account"}. It opens signed
                out next time. Chats saved to your Claude account aren’t touched, and you can put the folder back from
                the Trash.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <p className="rounded-md bg-muted px-3 py-2 font-mono text-[13px] break-all">{account.dataDir}</p>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction variant="destructive" onClick={() => onReset(account)}>
                Move to Trash
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        {!account.builtin && (
          <>
            <Button
              size="lg"
              variant="outline"
              className="h-10 px-4"
              disabled={working || account.running}
              onClick={() => onSync(account)}
            >
              {spin("sync") ?? <RefreshCw />}
              Sync now
            </Button>
            <AlertDialog>
              <AlertDialogTrigger
                render={
                  <Button size="lg" variant="destructive" className="h-10 px-4" disabled={working || account.running} />
                }
              >
                {spin("remove") ?? <Trash2 />}
                Remove…
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Remove {account.name}?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Its shortcut and its copy of Claude go to the Trash. Your Claude account itself isn’t touched.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <Label className="flex items-start gap-2.5 text-sm leading-snug font-normal">
                  <Checkbox checked={keepData} onCheckedChange={(v) => setKeepData(v === true)} className="mt-0.5" />
                  Keep its sign-in folder, so adding {account.name} again signs you straight back in
                </Label>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction variant="destructive" onClick={() => onRemove(account, keepData)}>
                    Move to Trash
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </>
        )}
      </div>

      <p className="mt-3 text-sm text-muted-foreground">
        {account.builtin
          ? account.running
            ? "Your usual Claude app. Quit it to clear its sign-in data."
            : "Your usual Claude app: it updates itself and can’t be removed here."
          : account.running
            ? "Quit it to sync, clear or remove it."
            : "Opening it refreshes its copy first if Claude has updated."}
      </p>
      {account.builtin ? null : <FolderHint />}
    </div>
  );
}

function FolderHint() {
  return (
    <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
      <FolderOpen className="size-3.5" /> Each account keeps its own chats, settings and connected tools.
    </p>
  );
}

function AddForm({ color, busy, takenNames, onAdd }: Props) {
  const c = colorOf(color);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const adding = busy === `add:${color}`;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const n = name.trim();
    if (!NAME_PATTERN.test(n)) return setError("Use letters, numbers, spaces or hyphens, up to 20 characters.");
    if (["claude", "default", "rainbow"].includes(n.toLowerCase()) || takenNames.some((t) => t.toLowerCase() === n.toLowerCase())) {
      return setError(`There’s already an account called ${n}.`);
    }
    setError("");
    if (await onAdd(n, color)) setName("");
  }

  return (
    <div className="min-w-0">
      <h2 className="text-[clamp(26px,3.6vw,34px)] leading-[1.05] font-semibold tracking-tight">
        Add {an(c.label.toLowerCase())} account
      </h2>
      <p className="mt-1.5 text-[15px] text-muted-foreground">
        It gets its own sign-in, its own {c.label.toLowerCase()} icon in the Dock and a “Claude …” shortcut in Spotlight.
      </p>
      <form onSubmit={submit} className="mt-4 flex flex-wrap gap-2">
        <Input
          id={`name-${color}`}
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={20}
          placeholder="Name, e.g. Lab"
          autoComplete="off"
          aria-label="Account name"
          className="h-11 min-w-0 flex-[1_1_220px] text-base"
        />
        <Button
          type="submit"
          size="lg"
          disabled={busy !== null}
          className="h-11 px-4 text-white hover:brightness-110 bg-[color-mix(in_srgb,var(--accent-c)_84%,black)] hover:bg-[color-mix(in_srgb,var(--accent-c)_84%,black)]"
        >
          {adding && <Loader2 className="animate-spin" />}
          Add account
        </Button>
      </form>
      <p className={`mt-2 text-sm ${error ? "text-destructive" : "text-muted-foreground"}`}>
        {error || "You sign in the first time it opens. Use a different Claude login for each colour."}
      </p>
    </div>
  );
}
