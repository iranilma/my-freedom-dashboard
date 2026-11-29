"use client";

import React from "react";
import { AlertTriangle, AlertCircle, Info } from "lucide-react";

interface ConfirmationDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message?: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "danger" | "warning" | "info";
  isLoading?: boolean;
}

export function ConfirmationDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  variant = "danger",
  isLoading = false,
}: ConfirmationDialogProps) {
  if (!isOpen) return null;

  const iconConfig = {
    danger: { icon: AlertTriangle, color: "text-status-danger", bg: "bg-status-danger/10" },
    warning: { icon: AlertCircle, color: "text-status-warning", bg: "bg-status-warning/10" },
    info: { icon: Info, color: "text-status-info", bg: "bg-status-info/10" },
  }[variant];

  const Icon = iconConfig.icon;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink-main/45 backdrop-blur-sm">
      <div className="relative w-full max-w-md bg-surface rounded-2xl border border-ink-subtle shadow-elevated p-6 space-y-4">
        <div className="flex items-center space-x-3">
          <div className={`p-2.5 rounded-xl ${iconConfig.bg} ${iconConfig.color}`}>
            <Icon size={20} />
          </div>
          <div>
            <h4 className="font-serif font-bold text-primary text-lg">{title}</h4>
          </div>
        </div>

        <p className="text-xs text-ink-secondary leading-relaxed pl-1">{message || description}</p>

        <div className="flex items-center justify-end space-x-2.5 pt-3 border-t border-ink-subtle">
          <button
            type="button"
            disabled={isLoading}
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-ink-secondary hover:text-ink-main hover:bg-background transition"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={isLoading}
            onClick={() => {
              onConfirm();
            }}
            className={`px-4 py-2 rounded-xl text-xs font-semibold text-white shadow-card transition ${
              variant === "danger"
                ? "bg-status-danger hover:bg-red-700"
                : variant === "warning"
                ? "bg-status-warning hover:bg-amber-700"
                : "bg-primary hover:bg-primary-dark"
            } disabled:opacity-50`}
          >
            {isLoading ? "Processing..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
