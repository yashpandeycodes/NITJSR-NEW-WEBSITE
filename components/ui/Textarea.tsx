"use client";

import { useId, type TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export interface TextareaProps
  extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  helperText?: string;
  error?: string;
}

export function Textarea({
  label,
  helperText,
  error,
  className,
  id,
  required,
  rows = 4,
  ...props
}: TextareaProps) {
  const generatedId = useId();
  const textareaId = id ?? generatedId;

  return (
    <div className="w-full space-y-1">
      {label && (
        <label
          htmlFor={textareaId}
          className="block text-[12px] font-bold text-[#111111]"
        >
          {label}
          {required && <span className="ml-0.5 text-[#cc0000]">*</span>}
        </label>
      )}
      <textarea
        id={textareaId}
        rows={rows}
        required={required}
        className={cn(
          "block w-full rounded-none border bg-white px-2 py-1.5 text-[12.5px] text-[#111111] placeholder:text-[#888888] leading-relaxed",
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
