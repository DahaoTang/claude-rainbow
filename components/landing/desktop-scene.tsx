"use client";

import { useState } from "react";

import { Shelf } from "@/components/dashboard/shelf";
import { DEMO_STATUS } from "@/lib/demo";
import { colorOf, type ColorId } from "@/lib/palette";

const WINDOWS = [
  { name: "", color: "orange" as ColorId, lines: ["Quarterly report outline", "Draft the methods section"] },
  { name: "Personal", color: "blue" as ColorId, lines: ["Plan a weekend in Kyoto", "Sourdough timings"] },
];

/** The hero picture: two Claude windows side by side, the coloured Dock beneath. */
export function DesktopScene() {
  const [selected, setSelected] = useState<ColorId>("blue");
  return (
    <div className="relative overflow-hidden rounded-[28px] border bg-gradient-to-b from-zinc-100 to-zinc-200/70 p-[clamp(14px,3vw,28px)] dark:from-zinc-900 dark:to-zinc-950">
      <div className="mb-[clamp(14px,3vw,26px)] grid grid-cols-1 gap-[clamp(10px,2vw,18px)] sm:grid-cols-2">
        {WINDOWS.map((w) => {
          const hex = colorOf(w.color).hex;
          return (
            <div key={w.name} className="overflow-hidden rounded-2xl border bg-background shadow-[0_18px_40px_-24px_rgba(0,0,0,.45)]">
              <div className="flex items-center gap-2 border-b px-3.5 py-2.5">
                <span className="size-2.5 rounded-full bg-[#ff5f57]" />
                <span className="size-2.5 rounded-full bg-[#febc2e]" />
                <span className="size-2.5 rounded-full bg-[#28c840]" />
                <span className="ml-2 flex items-center gap-1.5 text-[13px] font-semibold">
                  <span className="size-3 rounded-[4px]" style={{ background: hex }} />
                  {w.name ? `Claude · ${w.name}` : "Claude"}
                </span>
              </div>
              <div className="grid grid-cols-[minmax(0,0.42fr)_minmax(0,1fr)]">
                <ul className="space-y-1.5 border-r bg-muted/40 p-3 text-[13px] text-muted-foreground">
                  {w.lines.map((l) => (
                    <li key={l} className="truncate">{l}</li>
                  ))}
                </ul>
                <div className="space-y-2 p-3.5">
                  <div className="h-2.5 w-4/5 rounded-full bg-muted" />
                  <div className="h-2.5 w-3/5 rounded-full bg-muted" />
                  <div className="ml-auto h-8 w-2/3 rounded-xl" style={{ background: `${hex}26` }} />
                  <div className="h-2.5 w-2/3 rounded-full bg-muted" />
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <Shelf accounts={DEMO_STATUS.profiles} selected={selected} onSelect={setSelected} />
    </div>
  );
}
