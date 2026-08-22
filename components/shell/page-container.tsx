import * as React from "react";
import { cn } from "@/lib/utils";

export interface PageContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string;
  description?: string;
  badge?: React.ReactNode;
  actions?: React.ReactNode;
}

export function PageContainer({
  title,
  description,
  badge,
  actions,
  children,
  className,
  ...props
}: PageContainerProps) {
  return (
    <div className={cn("space-y-6 animate-in fade-in-50 duration-200", className)} {...props}>
      {(title || description || actions) && (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-border/40">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              {title && (
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-text-primary">
                  {title}
                </h1>
              )}
              {badge}
            </div>
            {description && (
              <p className="text-xs sm:text-sm text-text-secondary max-w-2xl">
                {description}
              </p>
            )}
          </div>

          {actions && (
            <div className="flex items-center gap-2.5 shrink-0">
              {actions}
            </div>
          )}
        </div>
      )}

      {children}
    </div>
  );
}
