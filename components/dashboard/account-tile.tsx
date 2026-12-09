import { colorOf, type ColorId } from "@/lib/palette";
import type { Account } from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * A Dock-style tile. On your Mac it shows the real coloured icon made at
 * install time; on the public site, a plain tile with the account's initial.
 */
export function AccountTile({
  color,
  account,
  iconSrc,
  className,
}: {
  color: ColorId;
  account?: Account;
  iconSrc?: string;
  className?: string;
}) {
  const hex = colorOf(color).hex;
  if (!account) {
    return (
      <span
        className={cn(
          "grid aspect-square w-full place-items-center rounded-[23%] border-2 border-dashed text-[clamp(20px,4vw,34px)] font-light",
          className,
        )}
        style={{ borderColor: `${hex}b3`, background: `${hex}1f`, color: hex }}
      >
        +
      </span>
    );
  }
  if (iconSrc) {
    return (
      <span className={cn("relative block aspect-square w-full", className)}>
        {/* The icon file includes macOS's standard padding, so it's scaled to match the other tiles. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={iconSrc} alt="" className="absolute -inset-[12%] size-[124%] max-w-none" draggable={false} />
      </span>
    );
  }
  return (
    <span
      className={cn(
        "grid aspect-square w-full place-items-center rounded-[23%] text-[clamp(18px,3.4vw,32px)] font-bold text-white shadow-sm",
        className,
      )}
      style={{ background: `linear-gradient(160deg, ${hex}dd, ${hex})` }}
    >
      {account.name.charAt(0).toUpperCase()}
    </span>
  );
}
