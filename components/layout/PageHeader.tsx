import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface PageHeaderProps {
  title: string;
  description?: string;
  actions?: ReactNode;
  className?: string;
}

export function PageHeader({
  title,
  description,
  actions,
  className,
}: PageHeaderProps) {
  return (
    <div className={cn("space-y-2.5", className)}>
      <div className="border-b border-[#cccccc] pb-2.5 text-center">
        <h2 className="text-[21px] sm:text-[23px] font-normal text-[#e02020] tracking-normal">
          {title}
        </h2>
        {description && (
          <p className="mt-0.5 text-[12px] text-[#444444] max-w-3xl mx-auto">
            {description}
          </p>
        )}
      </div>
      {actions && (
        <div className="flex flex-wrap items-center justify-end gap-2">
          {actions}
        </div>
      )}
    </div>
  );
}
