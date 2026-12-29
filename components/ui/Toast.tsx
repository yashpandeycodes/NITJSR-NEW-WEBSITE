"use client";

import { useEffect } from "react";
import { CheckCircle2, Info, X, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export type ToastTone = "success" | "info" | "error";

export interface ToastMessage {
  id: string;
  message: string;
  tone?: ToastTone;
}

export interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

function ToastItem({
  toast,
  onDismiss,
}: {
  toast: ToastMessage;
  onDismiss: (id: string) => void;
}) {
  useEffect(() => {
    const timer = window.setTimeout(() => {
      onDismiss(toast.id);
    }, 3200);
    return () => window.clearTimeout(timer);
  }, [toast.id, onDismiss]);

  const tone = toast.tone ?? "success";

  return (
    <div
      role="status"
      className={cn(
        "pointer-events-auto flex w-full max-w-sm items-center gap-2.5 rounded-sm border-l-4 border px-3.5 py-2.5 text-[13px] shadow-md bg-white",
        tone === "success" && "border-[#b7e1c4] border-l-[#1b6e35] text-[#222222]",
        tone === "info" && "border-[#bdd4ef] border-l-[#1a569c] text-[#222222]",
        tone === "error" && "border-[#f3c2c0] border-l-[#c9302c] text-[#222222]"
      )}
    >
      {tone === "success" && (
        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1b6e35]" />
      )}
      {tone === "info" && (
        <Info className="h-4 w-4 shrink-0 text-[#1a569c]" />
      )}
      {tone === "error" && (
        <AlertCircle className="h-4 w-4 shrink-0 text-[#c9302c]" />
      )}
      <span className="flex-1 font-medium leading-snug">{toast.message}</span>
      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        aria-label="Dismiss notification"
        className="rounded-sm p-0.5 text-[#777777] hover:bg-[#f1f2f4] hover:text-[#222222] cursor-pointer"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  if (toasts.length === 0) return null;
  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[60] flex flex-col gap-2 items-end max-w-[calc(100vw-2rem)]">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onDismiss={onDismiss} />
      ))}
    </div>
  );
}
