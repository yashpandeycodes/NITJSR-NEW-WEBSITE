"use client";

import { AlertTriangle } from "lucide-react";
import { Modal } from "./Modal";
import { Button } from "./Button";

export interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title = "Confirm Deletion",
  message,
  confirmLabel = "Delete",
  cancelLabel = "Cancel",
  destructive = true,
}: ConfirmDialogProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            {cancelLabel}
          </Button>
          <Button
            variant={destructive ? "danger" : "primary"}
            onClick={() => {
              onConfirm();
              onClose();
            }}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="flex items-start gap-3">
        <div
          className={
            destructive
              ? "flex h-9 w-9 shrink-0 items-center justify-center rounded-sm bg-[#fdecec] border border-[#f3c2c0] text-[#c9302c]"
              : "flex h-9 w-9 shrink-0 items-center justify-center rounded-sm bg-[#fff6e5] border border-[#f2d08f] text-[#8a5300]"
          }
        >
          <AlertTriangle className="h-4.5 w-4.5" />
        </div>
        <p className="text-[13px] leading-relaxed text-[#333333] pt-0.5">
          {message}
        </p>
      </div>
    </Modal>
  );
}
