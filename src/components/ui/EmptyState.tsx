"use client";

import React from "react";
import { FolderOpen } from "lucide-react";

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: React.ElementType;
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
  icon: Icon = FolderOpen,
}: EmptyStateProps) {
  return (
    <div className="p-10 text-center rounded-2xl bg-surface/50 border border-dashed border-ink-subtle my-4 flex flex-col items-center justify-center">
      <div className="w-12 h-12 rounded-xl bg-background flex items-center justify-center text-ink-secondary mb-3">
        <Icon size={22} className="text-accent" />
      </div>
      <h4 className="font-serif font-bold text-primary text-base mb-1">{title}</h4>
      <p className="text-xs text-ink-secondary max-w-sm mb-4 leading-relaxed">
        {description}
      </p>
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="px-4 py-2 rounded-xl bg-primary text-white text-xs font-semibold hover:bg-primary-dark transition shadow-card"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
