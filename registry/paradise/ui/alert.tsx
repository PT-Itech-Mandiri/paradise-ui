import {
  IconAlertTriangle,
  IconCircleCheck,
  IconInfoCircle,
  IconX,
  IconXboxX,
} from "@tabler/icons-react";
import { cn } from "cn";
import type * as React from "react";
import { Button } from "@/registry/paradise/ui/button";

const TONE = {
  info: { look: "bg-info-soft [--tone:var(--info)]", Icon: IconInfoCircle },
  success: { look: "bg-success-soft [--tone:var(--success)]", Icon: IconCircleCheck },
  warning: { look: "bg-warning-soft [--tone:var(--warning)]", Icon: IconAlertTriangle },
  destructive: { look: "bg-destructive-soft [--tone:var(--destructive)]", Icon: IconXboxX },
};
/** News about the page itself. `banner` runs from edge to edge above it. */
export function Alert({
  className,
  tone = "info",
  title,
  children,
  action,
  onClose,
  banner = false,
  ...props
}: Omit<React.ComponentProps<"div">, "title"> & {
  tone?: keyof typeof TONE;
  title: string;
  action?: React.ReactNode;
  onClose?: () => void;
  banner?: boolean;
}) {
  const { look, Icon } = TONE[tone];
  return (
    <div
      data-slot="alert"
      role={tone === "destructive" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-3 text-(length:--fs-control) text-foreground",
        look,
        banner
          ? "items-center border-b-(length:--bw-control) border-(--fill-line) px-(--pad-box) py-2"
          : "rounded-[min(var(--r-box),14px)] border-(length:--bw-control) border-(--fill-line) px-4 py-3",
        className,
      )}
      {...props}
    >
      <Icon aria-hidden className="mt-[0.1em] size-[1.4em] shrink-0 text-(--tone)" />
      <div className={cn("min-w-0 flex-1", banner && "flex flex-wrap gap-x-2")}>
        <p className="font-semibold">{title}</p>
        {children && <div className="leading-normal text-foreground/85">{children}</div>}
      </div>
      {action}
      {onClose && (
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Dismiss"
          onClick={onClose}
          className="-my-1 -mr-1.5"
        >
          <IconX aria-hidden />
        </Button>
      )}
    </div>
  );
}
