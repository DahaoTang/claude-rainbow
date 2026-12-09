import { ArrowRight, Gauge, HardDrive, Info, Lock, RefreshCw, Search, Terminal } from "lucide-react";
import Link from "next/link";

import { RainbowMark } from "@/components/rainbow-mark";
import { buttonVariants } from "@/components/ui/button";
import { PALETTE } from "@/lib/palette";
import { cn } from "@/lib/utils";
import { DesktopScene } from "./desktop-scene";
import { InstallCommand } from "./install-command";

const STEPS = [
  {
    title: "Run the installer",
    body: "One line in Terminal. It finds your Claude app, keeps any account you already set up, and opens the dashboard.",
  },
  {
    title: "Fill a colour",
    body: "Pick an empty slot, give it a name, and sign in to that Claude account the first time it opens.",
  },
  {
    title: "Open from Spotlight",
    body: "Type “Claude Personal” or “Claude Lab”. Each account runs side by side, in its own colour in the Dock.",
  },
];

const FACTS = [
  { icon: HardDrive, title: "Almost no disk space", body: "Each account's copy of Claude is an APFS clone of the real app, sharing its storage." },
  { icon: RefreshCw, title: "Stays up to date", body: "When Claude updates, each copy is refreshed the next time you open that account." },
  { icon: Lock, title: "Nothing leaves your Mac", body: "The dashboard runs at 127.0.0.1 only, behind a session key, and stops itself after 30 minutes unused." },
  { icon: Search, title: "Your sign-ins stay put", body: "Each account keeps its own sign-in folder, chats, settings and connected tools." },
  { icon: Gauge, title: "Light when closed", body: "Closed accounts use no memory. Open ones are full Claude apps, so several at once add up." },
  { icon: Terminal, title: "Scriptable", body: "Everything the dashboard does is also a command: status, add, open, quit, sync, remove." },
];

const CAVEATS = [
  "Claude Rainbow is a personal tool. It isn't made or supported by Anthropic, and a Claude update could change how it behaves.",
  "Each colour needs its own Claude login. Your usual Claude app stays exactly as it is, in orange.",
  "The first time it sets an icon, macOS may ask you to allow it under Privacy & Security > App Management.",
  "If a copy restarts itself to install an update, it can come back signed in as your usual Claude account. Quit it and open the account from its shortcut again.",
];

export function Landing() {
  return (
    <div className="flex min-h-full flex-col">
      <header className="mx-auto flex w-full max-w-[1120px] items-center gap-3 px-[max(4vw,16px)] py-5">
        <RainbowMark className="h-6 w-10" />
        <span className="font-semibold tracking-tight whitespace-nowrap">Claude Rainbow</span>
        <nav className="ml-auto flex items-center gap-1 text-sm">
          <a href="#how" className="hidden rounded-md px-2.5 py-2 text-muted-foreground hover:text-foreground sm:inline">How it works</a>
          <Link href="/dashboard" className="rounded-md px-2.5 py-2 text-muted-foreground hover:text-foreground">Demo</Link>
          <a href="#install" className={cn(buttonVariants({ size: "lg" }), "ml-1 h-9 px-3.5")}>Install</a>
        </nav>
      </header>

      <main className="flex-1">
        <section className="mx-auto grid w-full max-w-[1120px] items-center gap-x-12 gap-y-8 px-[max(4vw,16px)] pt-6 pb-16 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <div className="min-w-0">
            <h1 className="text-[clamp(38px,5.4vw,56px)] leading-[1.03] font-semibold tracking-[-0.025em] text-balance">
              Every Claude account open at once, each in its own colour.
            </h1>
            <p className="mt-5 max-w-[34em] text-[17px] leading-relaxed text-muted-foreground">
              Claude Rainbow gives up to seven Claude accounts their own copy of the Mac app, their own sign-in and
              their own colour in the Dock. Work, personal and everything else, side by side, no signing out.
            </p>
            <InstallCommand className="mt-7 max-w-xl" />
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
              <Link href="/dashboard" className="inline-flex items-center gap-1 font-medium text-foreground hover:underline">
                Try the dashboard demo <ArrowRight className="size-4" />
              </Link>
              <span>macOS · Claude in Applications · Node.js 20.9+</span>
            </div>
          </div>
          <div className="min-w-0">
            <DesktopScene />
          </div>
        </section>

        <section id="how" className="border-y bg-muted/30">
          <div className="mx-auto w-full max-w-[1120px] px-[max(4vw,16px)] py-16">
            <h2 className="text-[clamp(28px,3.4vw,36px)] leading-tight font-semibold tracking-tight">Three steps, then it stays out of the way</h2>
            <ol className="mt-8 grid gap-6 md:grid-cols-3">
              {STEPS.map((s, i) => (
                <li key={s.title} className="rounded-2xl border bg-background p-6">
                  <span
                    className="grid size-9 place-items-center rounded-[10px] text-sm font-bold text-white"
                    style={{ background: PALETTE[[0, 3, 4][i]].hex }}
                  >
                    {i + 1}
                  </span>
                  <h3 className="mt-4 text-lg font-semibold">{s.title}</h3>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-muted-foreground">{s.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="mx-auto w-full max-w-[1120px] px-[max(4vw,16px)] py-16">
          <h2 className="text-[clamp(28px,3.4vw,36px)] leading-tight font-semibold tracking-tight">How it works underneath</h2>
          <div className="mt-8 grid gap-x-8 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
            {FACTS.map(({ icon: Icon, title, body }) => (
              <div key={title}>
                <Icon className="size-5 text-muted-foreground" />
                <h3 className="mt-3 font-semibold">{title}</h3>
                <p className="mt-1 text-[15px] leading-relaxed text-muted-foreground">{body}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="install" className="border-t bg-muted/30">
          <div className="mx-auto grid w-full max-w-[1120px] gap-10 px-[max(4vw,16px)] py-16 lg:grid-cols-2">
            <div className="min-w-0">
              <h2 className="text-[clamp(28px,3.4vw,36px)] leading-tight font-semibold tracking-tight">Install</h2>
              <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
                Paste this into Terminal. Run it again any time to update; your accounts and sign-ins are kept.
              </p>
              <InstallCommand className="mt-5" />
              <p className="mt-6 text-[15px] leading-relaxed text-muted-foreground">Prefer to read the script first:</p>
              <InstallCommand readFirst className="mt-3" />
              <p className="mt-6 text-[15px] leading-relaxed text-muted-foreground">
                To uninstall, delete the Claude shortcuts from your Applications folder and the folder
                <code className="mx-1 rounded bg-muted px-1.5 py-0.5 font-mono text-[13px] break-all">~/Library/Application Support/Claude Rainbow.noindex</code>.
                Sign-in folders named Claude-<i>Name</i> sit beside it; delete those too to sign out for good.
              </p>
            </div>
            <div className="min-w-0">
              <h3 className="text-lg font-semibold">Before you install</h3>
              <ul className="mt-4 space-y-3">
                {CAVEATS.map((c) => (
                  <li key={c} className="flex gap-3 text-[15px] leading-relaxed">
                    <Info className="mt-1 size-4 shrink-0 text-muted-foreground" aria-hidden />
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </main>

      <footer className="mx-auto flex w-full max-w-[1120px] flex-wrap items-center gap-3 px-[max(4vw,16px)] py-8 text-sm text-muted-foreground">
        <RainbowMark className="h-4 w-7" />
        <span>Claude Rainbow is an independent project, not affiliated with Anthropic. Claude is a trademark of Anthropic.</span>
      </footer>
    </div>
  );
}
