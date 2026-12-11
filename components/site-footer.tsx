import { RainbowMark } from "@/components/rainbow-mark";
import { AUTHOR, IS_LOCAL, LICENSE_URL, REPO_URL, VERSION, WRITEUP_URL } from "@/lib/config";
import { cn } from "@/lib/utils";

const YEAR = 2026;

/**
 * The bar at the bottom of every page, on the public site and on your Mac:
 * who made it, which version this is, and the legal notices.
 * `children` go on the right of the first row (the dashboard's Stop button).
 */
export function SiteFooter({ width, children }: { width: string; children?: React.ReactNode }) {
  const external = { target: "_blank", rel: "noopener noreferrer" } as const;
  return (
    <footer className="border-t bg-muted/30 text-sm text-muted-foreground">
      <div className={cn("mx-auto w-full px-[max(4vw,16px)] py-6", width)}>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <span className="flex items-center gap-2">
            <RainbowMark className="h-4 w-7 shrink-0" />
            <span className="font-medium text-foreground">Claude Rainbow</span>
            <span className="font-mono text-xs">v{VERSION}</span>
          </span>
          <span>
            Developed by{" "}
            <a href={AUTHOR.url} {...external} className="font-medium text-foreground underline-offset-4 hover:underline">
              {AUTHOR.name}
            </a>
          </span>
          <a href={WRITEUP_URL} {...external} className="underline-offset-4 hover:text-foreground hover:underline">
            How it was built
          </a>
          <a href={REPO_URL} {...external} className="underline-offset-4 hover:text-foreground hover:underline">
            Source code
          </a>
          {children && <div className="ml-auto flex items-center gap-2">{children}</div>}
        </div>
        <p className="mt-3 max-w-[78em] text-xs leading-relaxed">
          Claude Rainbow is an independent project. It is not affiliated with, endorsed by or sponsored by Anthropic.
          “Claude” is a trademark of Anthropic, PBC. Provided “as is”, without warranty of any kind; use it at your own
          risk.{" "}
          {IS_LOCAL
            ? "This dashboard runs only on this Mac and sends nothing anywhere."
            : "This site uses no analytics and no tracking cookies."}{" "}
          © {YEAR} {AUTHOR.name}. Released under the{" "}
          <a href={LICENSE_URL} {...external} className="underline underline-offset-4 hover:text-foreground">
            MIT License
          </a>
          .
        </p>
      </div>
    </footer>
  );
}
