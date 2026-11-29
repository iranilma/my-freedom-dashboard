"use client";

import React, { useState, useRef, useEffect } from "react";
import { MoreVertical, Edit2, Archive, Trash2, Eye, Ban } from "lucide-react";

export interface ActionMenuItem {
  label: string;
  icon?: React.ElementType;
  onClick: () => void;
  variant?: "default" | "danger" | "warning";
  disabled?: boolean;
}

interface RecordActionMenuProps {
  onEdit?: () => void;
  onView?: () => void;
  onArchive?: () => void;
  onDelete?: () => void;
  onVoid?: () => void;
  isArchived?: boolean;
  customItems?: ActionMenuItem[];
}

export function RecordActionMenu({
  onEdit,
  onView,
  onArchive,
  onDelete,
  onVoid,
  isArchived = false,
  customItems,
}: RecordActionMenuProps) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [open]);

  const items: ActionMenuItem[] = [];

  if (onView) {
    items.push({ label: "View Details", icon: Eye, onClick: onView });
  }
  if (onEdit) {
    items.push({ label: "Edit", icon: Edit2, onClick: onEdit });
  }
  if (onVoid) {
    items.push({ label: "Void / Reverse", icon: Ban, onClick: onVoid, variant: "warning" });
  }
  if (onArchive) {
    items.push({
      label: isArchived ? "Restore Record" : "Archive",
      icon: Archive,
      onClick: onArchive,
    });
  }
  if (customItems) {
    items.push(...customItems);
  }
  if (onDelete) {
    items.push({ label: "Delete", icon: Trash2, onClick: onDelete, variant: "danger" });
  }

  if (items.length === 0) return null;

  return (
    <div className="relative inline-block text-left" ref={menuRef}>
      <button
        onClick={(e) => {
          e.stopPropagation();
          setOpen(!open);
        }}
        className="p-1.5 rounded-lg text-ink-secondary hover:text-ink-main hover:bg-background border border-transparent hover:border-ink-subtle transition"
        aria-label="Actions"
      >
        <MoreVertical size={15} />
      </button>

      {open && (
        <div className="absolute right-0 mt-1 w-44 rounded-xl bg-surface border border-ink-subtle shadow-dropdown py-1 z-30 animate-in fade-in zoom-in-95 duration-100">
          {items.map((item, idx) => {
            const Icon = item.icon;
            const isDanger = item.variant === "danger";
            const isWarning = item.variant === "warning";
            return (
              <button
                key={idx}
                disabled={item.disabled}
                onClick={(e) => {
                  e.stopPropagation();
                  setOpen(false);
                  item.onClick();
                }}
                className={`w-full flex items-center space-x-2.5 px-3 py-2 text-xs font-medium transition text-left ${
                  isDanger
                    ? "text-status-danger hover:bg-status-danger/10"
                    : isWarning
                    ? "text-status-warning hover:bg-status-warning/10"
                    : "text-ink-main hover:bg-background"
                } disabled:opacity-40`}
              >
                {Icon && <Icon size={14} className="flex-shrink-0" />}
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
