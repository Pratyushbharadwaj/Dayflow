import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-badge px-2.5 py-0.5 text-xs font-medium transition-colors border",
  {
    variants: {
      variant: {
        default: "border-border bg-surface-elevated text-text-primary",
        brand: "border-brand/30 bg-brand-light text-brand",
        success: "border-status-success/30 bg-status-success-bg text-status-success",
        warning: "border-status-warning/30 bg-status-warning-bg text-status-warning",
        danger: "border-status-danger/30 bg-status-danger-bg text-status-danger",
        info: "border-status-info/30 bg-status-info-bg text-status-info",
        outline: "border-border text-text-secondary",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {
  dot?: boolean;
}

function Badge({ className, variant, dot, children, ...props }: BadgeProps) {
  const dotColorClass = {
    default: "bg-text-secondary",
    brand: "bg-brand",
    success: "bg-status-success",
    warning: "bg-status-warning",
    danger: "bg-status-danger",
    info: "bg-status-info",
    outline: "bg-text-muted",
  }[variant || "default"];

  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props}>
      {dot && (
        <span
          className={cn("h-1.5 w-1.5 rounded-full", dotColorClass)}
          aria-hidden="true"
        />
      )}
      {children}
    </div>
  );
}

export { Badge, badgeVariants };
