"use client";

import { PALETTE, type ColorId } from "@/lib/palette";
import type { Account } from "@/lib/types";
import { cn } from "@/lib/utils";
import { AccountTile } from "./account-tile";

/** Seven slots in rainbow order, like the Dock: a dot under each open account. */
export function Shelf({
  accounts,
  selected,
  onSelect,
  iconSrc,
}: {
  accounts: Account[];
  selected: ColorId;
  onSelect: (color: ColorId) => void;
  iconSrc?: (color: ColorId) => string | undefined;
}) {
  return (
    <div
      role="group"
      aria-label="Accounts by colour"
      className="grid grid-cols-7 gap-[clamp(6px,1.6vw,16px)] rounded-[26px] border bg-muted/60 px-[clamp(8px,2vw,18px)] pt-[clamp(10px,2vw,18px)] pb-2.5 backdrop-blur"
    >
      {PALETTE.map((c) => {
        const account = accounts.find((a) => a.color === c.id);
        const isSelected = selected === c.id;
        return (
          <button
            key={c.id}
            type="button"
            onClick={() => onSelect(c.id)}
            aria-pressed={isSelected}
            aria-label={account ? `${account.name}, ${c.label}${account.running ? ", open" : ""}` : `Add an account in ${c.label}`}
            className="group flex min-w-0 cursor-pointer flex-col items-center gap-1.5 rounded-2xl py-1 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <span
              className={cn(
                "block w-full max-w-[92px] transition-transform duration-200 ease-out group-hover:-translate-y-1 group-hover:scale-105 motion-reduce:transition-none",
                isSelected && "-translate-y-1.5 scale-[1.08] group-hover:-translate-y-1.5 group-hover:scale-[1.08]",
              )}
            >
              <AccountTile color={c.id} account={account} iconSrc={account ? iconSrc?.(c.id) : undefined} />
            </span>
            <span className={cn("max-w-full truncate text-[13px]", account ? "font-semibold" : "text-muted-foreground")}>
              {account ? account.name : "Add"}
            </span>
            <span className={cn("size-1.5 rounded-full bg-foreground", account?.running ? "opacity-75" : "opacity-0")} />
          </button>
        );
      })}
    </div>
  );
}
