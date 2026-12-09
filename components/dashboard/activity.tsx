"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type LogLine = { t: string; text: string; bad: boolean };

/** What Claude Rainbow did, newest first. */
export function Activity({ lines }: { lines: LogLine[] }) {
  const shown = [...lines].reverse().slice(0, 40);
  return (
    <Card className="mt-6 gap-2 py-4">
      <CardHeader className="px-4">
        <CardTitle className="text-base">Activity</CardTitle>
      </CardHeader>
      <CardContent className="px-4">
        <ol className="max-h-52 overflow-auto rounded-lg bg-muted/60 px-3.5 py-3 font-mono text-[13px] leading-relaxed">
          {shown.length === 0 && <li className="text-muted-foreground">Nothing yet.</li>}
          {shown.map((l, i) => (
            <li key={`${i}-${l.t}-${l.text}`} className={cn("break-words whitespace-pre-wrap", l.bad && "text-destructive")}>
              <span className="mr-2 text-muted-foreground">{l.t}</span>
              {l.text}
            </li>
          ))}
        </ol>
      </CardContent>
    </Card>
  );
}
