import type { ReactNode } from "react";
import { Inbox } from "lucide-react";
import { cn } from "@/lib/utils";

export interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-sm border border-dashed border-[#cccccc] bg-[#f9fafb] px-6 py-8 text-center",
        className
      )}
    >
      <div className="mb-2.5 flex h-10 w-10 items-center justify-center rounded-sm bg-white border border-[#d1d5db] text-[#666666]">
        {icon ?? <Inbox className="h-5 w-5" />}
      </div>
      <h3 className="text-sm font-bold text-[#222222]">{title}</h3>
      {description && (
        <p className="mt-1 max-w-sm text-xs text-[#666666] leading-relaxed">
          {description}
        </p>
      )}
      {action && <div className="mt-3.5">{action}</div>}
    </div>
  );
}
