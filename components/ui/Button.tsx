"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg" | "icon";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-[#337ab7] text-white hover:bg-[#286090] focus-visible:ring-[#286090]/40 border border-[#2e6da4]",
  secondary:
    "bg-[#5bc0de] text-white hover:bg-[#31b0d5] focus-visible:ring-[#31b0d5]/40 border border-[#46b8da]",
  outline:
    "bg-[#f5f5f5] text-[#222222] hover:bg-[#e6e6e6] focus-visible:ring-slate-400/30 border border-[#adadad]",
  ghost:
    "bg-transparent text-[#333333] hover:bg-[#eeeeee] hover:text-[#000000] focus-visible:ring-slate-400/30 border border-transparent",
  danger:
    "bg-[#d9534f] text-white hover:bg-[#c9302c] focus-visible:ring-[#c9302c]/40 border border-[#d43f3a]",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-7 px-2.5 text-[11.5px] gap-1",
  md: "h-8 px-3.5 text-[12.5px] gap-1.5",
  lg: "h-9 px-4.5 text-[13px] gap-1.5",
  icon: "h-7.5 w-7.5 p-0 justify-center",
};

export function Button({
  variant = "primary",
  size = "md",
  leftIcon,
  rightIcon,
  className,
  type = "button",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex items-center justify-center rounded-[2px] font-normal transition-colors cursor-pointer whitespace-nowrap",
        "focus-visible:outline-none focus-visible:ring-2 disabled:opacity-50 disabled:pointer-events-none",
        variantClasses[variant],
        sizeClasses[size],
        className
      )}
      {...props}
    >
      {leftIcon}
      {children}
      {rightIcon}
    </button>
  );
}
