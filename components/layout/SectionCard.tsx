import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui";

export interface SectionCardProps {
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  contentClassName?: string;
}

export function SectionCard({
  title,
  description,
  actions,
  children,
  className,
  contentClassName,
}: SectionCardProps) {
  return (
    <Card padding="none" className={cn("overflow-hidden", className)}>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-[#cccccc] bg-[#f2f2f2] px-3.5 py-2 sm:px-4">
        <div className="space-y-0.5">
          <h3 className="text-[14px] font-normal text-[#111111]">
            {title}
          </h3>
          {description && (
            <p className="text-[11px] text-[#555555]">{description}</p>
          )}
        </div>
        {actions && (
          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            {actions}
          </div>
        )}
      </div>
      <div className={cn("p-3.5 sm:p-4", contentClassName)}>{children}</div>
    </Card>
  );
}
