"use client";

import { useRef, type ChangeEvent } from "react";
import { FileText, Image as ImageIcon, Upload, X } from "lucide-react";
import type { UploadedFile } from "@/types/department";
import { cn, formatFileSize } from "@/lib/utils";
import { Button } from "./Button";

export interface FileUploadProps {
  label?: string;
  helperText?: string;
  accept?: string;
  value: UploadedFile | null;
  onChange: (file: UploadedFile | null) => void;
  previewType?: "image" | "file";
  className?: string;
}

export function FileUpload({
  label,
  helperText,
  accept = "image/*",
  value,
  onChange,
  previewType = "image",
  className,
}: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    onChange({
      name: file.name,
      url: objectUrl,
      size: formatFileSize(file.size),
    });
    event.target.value = "";
  };

  return (
    <div className={cn("w-full space-y-1", className)}>
      {label && (
        <span className="block text-[12.5px] font-bold text-[#222222]">
          {label}
        </span>
      )}

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={handleFileChange}
      />

      {value ? (
        <div className="flex items-center gap-3 rounded-sm border border-[#d1d5db] bg-[#f8f9fa] p-2">
          {previewType === "image" ? (
            <div className="h-12 w-18 shrink-0 overflow-hidden rounded-sm border border-[#d1d5db] bg-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={value.url}
                alt={value.name}
                className="h-full w-full object-cover"
              />
            </div>
          ) : (
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm border border-[#d1d5db] bg-white text-[#1a569c]">
              <FileText className="h-4.5 w-4.5" />
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-semibold text-[#222222]">
              {value.name}
            </p>
            {value.size && (
              <p className="text-[11px] text-[#666666]">{value.size}</p>
            )}
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <Button
              variant="outline"
              size="sm"
              onClick={() => inputRef.current?.click()}
            >
              Replace
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Remove file"
              onClick={() => onChange(null)}
            >
              <X className="h-4 w-4 text-[#c9302c]" />
            </Button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className={cn(
            "flex w-full flex-col items-center justify-center gap-1 rounded-sm border border-dashed border-[#bbbbbb] bg-[#f9fafb] px-4 py-4 text-center transition-colors cursor-pointer",
            "hover:border-[#286090] hover:bg-[#f0f5fa]"
          )}
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-sm bg-white border border-[#d1d5db] text-[#555555]">
            {previewType === "image" ? (
              <ImageIcon className="h-4 w-4" />
            ) : (
              <Upload className="h-4 w-4" />
            )}
          </div>
          <p className="text-[12.5px] font-semibold text-[#1a569c]">
            Click to select {previewType === "image" ? "an image" : "a file"}
          </p>
          {helperText && (
            <p className="text-[11px] text-[#666666]">{helperText}</p>
          )}
        </button>
      )}

      {value && helperText && (
        <p className="text-[11px] text-[#666666]">{helperText}</p>
      )}
    </div>
  );
}
