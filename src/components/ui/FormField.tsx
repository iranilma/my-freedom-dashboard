"use client";

import React from "react";

interface FormFieldProps {
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}

export function FormField({
  label,
  required,
  error,
  hint,
  children,
}: FormFieldProps) {
  return (
    <div className="space-y-1 text-xs">
      <div className="flex items-center justify-between">
        <label className="block font-semibold text-ink-main uppercase tracking-wider text-[11px]">
          {label} {required && <span className="text-status-danger">*</span>}
        </label>
        {hint && <span className="text-[10px] text-ink-secondary">{hint}</span>}
      </div>
      {children}
      {error && (
        <p className="text-[11px] text-status-danger font-medium">{error}</p>
      )}
    </div>
  );
}
