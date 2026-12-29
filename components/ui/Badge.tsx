import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type BadgeVariant =
  | "neutral"
  | "navy"
  | "success"
  | "warning"
  | "danger"
  | "info";

export interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

const variantClasses: Record<BadgeVariant, string> = {
  neutral: "bg-[#f2f2f2] text-[#333333] border-[#bdbdbd]",
  navy: "bg-[#d9edf7] text-[#31708f] border-[#bce8f1]",
  success: "bg-[#dff0d8] text-[#3c763d] border-[#d6e9c6]",
  warning: "bg-[#fcf8e3] text-[#8a6d3b] border-[#faebcc]",
  danger: "bg-[#f2dede] text-[#a94442] border-[#ebccd1]",
  info: "bg-[#d9edf7] text-[#245269] border-[#9acfea]",
};

export function Badge({
  children,
  variant = "neutral",
  className,
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-none border px-1.5 py-0.5 text-[10.5px] font-semibold whitespace-nowrap",
        variantClasses[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
