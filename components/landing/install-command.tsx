"use client";

import { Check, Copy } from "lucide-react";
import { useState, useSyncExternalStore } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** The one-line installer, with this site's own address filled in. */
export function InstallCommand({ readFirst = false, className }: { readFirst?: boolean; className?: string }) {
  const origin = useSyncExternalStore(
    () => () => {},
    () => window.location.origin,
    () => "https://<this site>",
  );
  const [copied, setCopied] = useState(false);

  const command = readFirst
    ? `curl -fsSL ${origin}/install.sh -o install.sh && less install.sh && bash install.sh`
    : `curl -fsSL ${origin}/install.sh | bash`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(command);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className={cn("flex w-full max-w-full min-w-0 items-center gap-2 rounded-xl border bg-zinc-950 py-1.5 pr-1.5 pl-4 text-zinc-100 dark:bg-zinc-900", className)}>
      <code className="min-w-0 flex-1 overflow-x-auto font-mono text-[13.5px] whitespace-nowrap">
        <span className="text-zinc-500 select-none">$ </span>
        {command}
      </code>
      <Button
        size="lg"
        variant="secondary"
        className="h-9 shrink-0 bg-zinc-800 px-3 text-zinc-100 hover:bg-zinc-700"
        onClick={copy}
        aria-label="Copy the install command"
      >
        {copied ? <Check /> : <Copy />}
        {copied ? "Copied" : "Copy"}
      </Button>
    </div>
  );
}
