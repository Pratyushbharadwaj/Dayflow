import * as React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Clock, ShieldAlert, CheckCircle2, User, Calendar, Bell } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ActivityItem {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  type: "attendance" | "leave" | "profile" | "security" | "system";
}

interface RecentActivityProps {
  items?: ActivityItem[];
  title?: string;
  description?: string;
  className?: string;
}

export function RecentActivity({
  items = [],
  title = "Recent Activity & Alerts",
  description = "Chronological system notifications and security events",
  className,
}: RecentActivityProps) {
  const getIconConfig = (type: ActivityItem["type"]) => {
    switch (type) {
      case "attendance":
        return { icon: Clock, color: "text-status-success", bg: "bg-status-success-bg" };
      case "leave":
        return { icon: Calendar, color: "text-status-warning", bg: "bg-status-warning-bg" };
      case "profile":
        return { icon: User, color: "text-brand", bg: "bg-brand/10" };
      case "security":
        return { icon: ShieldAlert, color: "text-status-danger", bg: "bg-status-danger-bg" };
      default:
        return { icon: CheckCircle2, color: "text-status-info", bg: "bg-status-info-bg" };
    }
  };

  return (
    <Card className={cn("bg-surface border-border", className)}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Bell className="h-4 w-4 text-brand" />
              <span>{title}</span>
            </CardTitle>
            <CardDescription className="text-xs">{description}</CardDescription>
          </div>
          <span className="text-[10px] text-text-muted font-mono">{items.length} Events</span>
        </div>
      </CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <EmptyState
            icon={Clock}
            title="No Recent Activity"
            description="No actions or alerts have been recorded in this session."
          />
        ) : (
          <div className="space-y-3 divide-y divide-border/40 max-h-80 overflow-y-auto pr-1">
            {items.map((item, idx) => {
              const { icon: Icon, color, bg } = getIconConfig(item.type);
              return (
                <div
                  key={item.id}
                  className={cn(
                    "flex items-start justify-between gap-3 text-xs",
                    idx > 0 && "pt-3"
                  )}
                >
                  <div className="flex items-start gap-3">
                    <div className={cn("h-7 w-7 rounded-md flex items-center justify-center shrink-0 mt-0.5", bg, color)}>
                      <Icon className="h-3.5 w-3.5" />
                    </div>
                    <div className="space-y-0.5">
                      <p className="font-semibold text-text-primary">{item.title}</p>
                      <p className="text-[11px] text-text-secondary leading-tight">{item.description}</p>
                    </div>
                  </div>

                  <span className="font-mono text-[10px] text-text-muted shrink-0">
                    {item.timestamp}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
