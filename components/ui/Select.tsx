"use client";

import { useId, type SelectHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export interface SelectOption {
  label: string;
  value: string;
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  helperText?: string;
  error?: string;
  options: SelectOption[];
  placeholder?: string;
}

export function Select({
  label,
  helperText,
  error,
  options,
  placeholder,
  className,
  id,
  required,
  ...props
}: SelectProps) {
  const generatedId = useId();
  const selectId = id ?? generatedId;

  return (
    <div className="w-full space-y-1">
      {label && (
        <label
          htmlFor={selectId}
          className="block text-[12px] font-bold text-[#111111]"
        >
          {label}
          {required && <span className="ml-0.5 text-[#cc0000]">*</span>}
        </label>
      )}
      <select
        id={selectId}
        required={required}
        className={cn(
          "block w-full rounded-none border bg-white px-2 py-1.5 text-[12.5px] text-[#111111]",
          "focus:border-[#2e6da4] focus:outline-none focus:ring-1 focus:ring-[#2e6da4]/30 disabled:bg-[#efefef] disabled:text-[#555555]",
          error ? "border-[#c9302c]" : "border-[#999999]",
          className
        )}
        {...props}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error ? (
        <p className="text-[11px] text-[#c9302c]">{error}</p>
      ) : helperText ? (
        <p className="text-[11px] text-[#555555]">{helperText}</p>
      ) : null}
    </div>
  );
}
