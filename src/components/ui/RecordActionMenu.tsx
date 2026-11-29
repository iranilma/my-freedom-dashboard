"use client";

import React, { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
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
  const [mounted, setMounted] = useState(false);
  const [position, setPosition] = useState<{ top: number; left: number; placement: "top" | "bottom" }>({
    top: 0,
    left: 0,
    placement: "bottom",
  });

  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const updatePosition = () => {
    if (!buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    const menuWidth = 180;
    const estimatedHeight = 190;

    const spaceBelow = window.innerHeight - rect.bottom;
    const placeAbove = spaceBelow < estimatedHeight && rect.top > estimatedHeight;

    let left = rect.right - menuWidth;
    if (left < 12) left = 12;
    if (left + menuWidth > window.innerWidth - 12) {
      left = window.innerWidth - menuWidth - 12;
    }

    const top = placeAbove ? rect.top - 6 : rect.bottom + 6;

    setPosition({
      top,
      left,
      placement: placeAbove ? "top" : "bottom",
    });
  };

  useEffect(() => {
    if (!open) return;

    updatePosition();

    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        menuRef.current &&
        !menuRef.current.contains(target) &&
        buttonRef.current &&
        !buttonRef.current.contains(target)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
      }
    };

    const handleScrollOrResize = () => {
      setOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("scroll", handleScrollOrResize, true);
    window.addEventListener("resize", handleScrollOrResize);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("scroll", handleScrollOrResize, true);
      window.removeEventListener("resize", handleScrollOrResize);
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
    <div className="relative inline-block text-left">
      <button
        ref={buttonRef}
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((prev) => !prev);
        }}
        className="p-1.5 rounded-lg text-ink-secondary hover:text-ink-main hover:bg-background border border-transparent hover:border-ink-subtle transition"
        aria-label="Actions"
      >
        <MoreVertical size={15} />
      </button>

      {open &&
        mounted &&
        createPortal(
          <div
            ref={menuRef}
            style={{
              position: "fixed",
              top: `${position.top}px`,
              left: `${position.left}px`,
              transform: position.placement === "top" ? "translateY(-100%)" : "none",
            }}
            className="w-44 rounded-xl bg-surface border border-ink-subtle shadow-dropdown py-1 z-[9999] animate-in fade-in zoom-in-95 duration-100"
          >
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
          </div>,
          document.body
        )}
    </div>
  );
}
