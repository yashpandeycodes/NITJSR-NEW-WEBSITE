"use client";

import { useId, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  error?: string;
}

export function Input({
  label,
  helperText,
  error,
  className,
  id,
  required,
  ...props
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  return (
    <div className="w-full space-y-1">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-[12px] font-bold text-[#111111]"
        >
          {label}
          {required && <span className="ml-0.5 text-[#cc0000]">*</span>}
        </label>
      )}
      <input
        id={inputId}
        required={required}
        className={cn(
          "block w-full rounded-none border bg-white px-2 py-1.5 text-[12.5px] text-[#111111] placeholder:text-[#888888]",
          "focus:border-[#2e6da4] focus:outline-none focus:ring-1 focus:ring-[#2e6da4]/30 disabled:bg-[#efefef] disabled:text-[#555555]",
          error ? "border-[#c9302c]" : "border-[#999999]",
          className
        )}
        {...props}
      />
      {error ? (
        <p className="text-[11px] text-[#c9302c]">{error}</p>
      ) : helperText ? (
        <p className="text-[11px] text-[#555555]">{helperText}</p>
      ) : null}
    </div>
  );
}
