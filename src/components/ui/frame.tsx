import * as React from "react";

import { cn } from "@/lib/utils";

// Same structure as care_fe's `Frame`, at its "sm" spacing, with the border colours set explicitly
// because the plugin's scoped preflight resets them to currentColor.
function Frame({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="frame"
      className={cn(
        "relative flex min-w-0 flex-col gap-0.5 rounded-(--frame-radius) border border-border bg-muted/50 bg-clip-padding p-0.5 [--frame-radius:calc(var(--radius,0.625rem)+4px)]",
        className,
      )}
      {...props}
    />
  );
}

function FramePanel({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="frame-panel"
      className={cn(
        "relative grow rounded-[calc(var(--frame-radius)-4px)] border border-border bg-background bg-clip-padding shadow-xs dark:bg-clip-border",
        className,
      )}
      {...props}
    />
  );
}

function FrameHeader({ className, ...props }: React.ComponentProps<"header">) {
  return (
    <header
      data-slot="frame-header"
      className={cn("flex flex-col gap-1 p-1", className)}
      {...props}
    />
  );
}

function FrameFooter({ className, ...props }: React.ComponentProps<"footer">) {
  return (
    <footer
      data-slot="frame-footer"
      className={cn("flex flex-col gap-1 p-1", className)}
      {...props}
    />
  );
}

export { Frame, FrameFooter, FrameHeader, FramePanel };
