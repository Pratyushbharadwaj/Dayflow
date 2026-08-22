import * as React from "react";
import { cn } from "@/lib/utils";
import { LucideIcon, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { Card, CardContent } from "./card";

export interface KpiCardProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string;
  value: string | number;
  icon: LucideIcon;
  iconColor?: string;
  trend?: {
    value: string;
    direction: "up" | "down" | "neutral";
    label?: string;
  };
  subtitle?: string;
}

export function KpiCard({
  title,
  value,
  icon: Icon,
  iconColor = "text-brand",
  trend,
  subtitle,
  className,
  ...props
}: KpiCardProps) {
  return (
    <Card className={cn("bg-surface border-border shadow-card", className)} {...props}>
      <CardContent className="p-5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-text-secondary">{title}</span>
          <div className={cn("h-8 w-8 rounded-card bg-surface-elevated border border-border flex items-center justify-center", iconColor)}>
            <Icon className="h-4 w-4" aria-hidden="true" />
          </div>
        </div>

        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-2xl font-bold tracking-tight text-text-primary">
            {value}
          </span>
          {trend && (
            <span
              className={cn(
                "inline-flex items-center gap-0.5 text-xs font-medium",
                trend.direction === "up" && "text-status-success",
                trend.direction === "down" && "text-status-danger",
                trend.direction === "neutral" && "text-text-muted"
              )}
            >
              {trend.direction === "up" && <TrendingUp className="h-3 w-3" />}
              {trend.direction === "down" && <TrendingDown className="h-3 w-3" />}
              {trend.direction === "neutral" && <Minus className="h-3 w-3" />}
              {trend.value}
            </span>
          )}
        </div>

        {(subtitle || trend?.label) && (
          <p className="mt-1 text-[11px] text-text-muted truncate">
            {trend?.label || subtitle}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
