"use client";

import { useId } from "react";
import { cn } from "@/lib/utils";

export interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  description?: string;
  disabled?: boolean;
  className?: string;
}

export function Toggle({
  checked,
  onChange,
  label,
  description,
  disabled = false,
  className,
}: ToggleProps) {
  const id = useId();

  return (
    <div className={cn("flex items-start gap-2.5", className)}>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative mt-0.5 inline-flex h-5 w-9 shrink-0 items-center rounded-sm border transition-colors cursor-pointer",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#286090]/35 disabled:opacity-50 disabled:cursor-not-allowed",
          checked
            ? "bg-[#286090] border-[#204d74]"
            : "bg-[#d5d8dc] border-[#b8bdc4]"
        )}
      >
        <span
          className={cn(
            "pointer-events-none inline-block h-3.5 w-3.5 rounded-[2px] bg-white transition-transform",
            checked ? "translate-x-[18px]" : "translate-x-[2px]"
          )}
        />
      </button>
      {(label || description) && (
        <label
          htmlFor={id}
          className={cn(
            "select-none",
            disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"
          )}
        >
          {label && (
            <span className="block text-[12.5px] font-bold text-[#222222] leading-5">
              {label}
            </span>
          )}
          {description && (
            <span className="block text-[11px] text-[#666666] mt-0.5">
              {description}
            </span>
          )}
        </label>
      )}
    </div>
  );
}
