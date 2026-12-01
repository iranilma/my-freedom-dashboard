"use client";

import React, { useRef, useState } from "react";
import { Bold, Heading2, List, ListOrdered, Eye, Edit3 } from "lucide-react";
import { FormattedText } from "./FormattedText";

interface RichTextAreaProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
  className?: string;
}

export function RichTextArea({
  value,
  onChange,
  placeholder,
  rows = 5,
  className = "",
}: RichTextAreaProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [previewMode, setPreviewMode] = useState(false);

  const applyWrap = (prefix: string, suffix: string, fallbackText: string) => {
    const el = textareaRef.current;
    if (!el) return;

    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = value.slice(start, end) || fallbackText;
    const nextValue = value.slice(0, start) + prefix + selected + suffix + value.slice(end);
    onChange(nextValue);

    requestAnimationFrame(() => {
      el.focus();
      const cursorStart = start + prefix.length;
      const cursorEnd = cursorStart + selected.length;
      el.setSelectionRange(cursorStart, cursorEnd);
    });
  };

  const applyLinePrefix = (linePrefix: string) => {
    const el = textareaRef.current;
    if (!el) return;

    const start = el.selectionStart;
    const end = el.selectionEnd;

    // Expand selection to full lines
    const lineStart = value.lastIndexOf("\n", start - 1) + 1;
    const lineEndIdx = value.indexOf("\n", end);
    const lineEnd = lineEndIdx === -1 ? value.length : lineEndIdx;

    const block = value.slice(lineStart, lineEnd);
    const lines = block.split("\n");
    const updatedBlock = lines
      .map((line, idx) => {
        if (line.trim() === "" && lines.length > 1) return line;
        if (linePrefix === "1. ") {
          return `${idx + 1}. ${line.replace(/^\d+\.\s+/, "")}`;
        }
        if (line.startsWith(linePrefix)) return line;
        return `${linePrefix}${line}`;
      })
      .join("\n");

    const nextValue = value.slice(0, lineStart) + updatedBlock + value.slice(lineEnd);
    onChange(nextValue);

    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(lineStart, lineStart + updatedBlock.length);
    });
  };

  return (
    <div className="rounded-xl border border-ink-subtle bg-background overflow-hidden focus-within:ring-1 focus-within:ring-primary transition">
      {/* Formatting Toolbar */}
      <div className="flex items-center justify-between px-2.5 py-1.5 bg-surface/80 border-b border-ink-subtle/70">
        <div className="flex items-center space-x-1">
          <button
            type="button"
            disabled={previewMode}
            onClick={() => applyWrap("**", "**", "bold text")}
            title="Bold (**text**)"
            className="p-1.5 rounded-lg text-ink-secondary hover:text-primary hover:bg-background disabled:opacity-40 transition"
          >
            <Bold size={13} />
          </button>
          <button
            type="button"
            disabled={previewMode}
            onClick={() => applyLinePrefix("### ")}
            title="Heading (### Heading)"
            className="p-1.5 rounded-lg text-ink-secondary hover:text-primary hover:bg-background disabled:opacity-40 transition"
          >
            <Heading2 size={13} />
          </button>
          <button
            type="button"
            disabled={previewMode}
            onClick={() => applyLinePrefix("- ")}
            title="Bullet List (- item)"
            className="p-1.5 rounded-lg text-ink-secondary hover:text-primary hover:bg-background disabled:opacity-40 transition"
          >
            <List size={13} />
          </button>
          <button
            type="button"
            disabled={previewMode}
            onClick={() => applyLinePrefix("1. ")}
            title="Numbered List (1. item)"
            className="p-1.5 rounded-lg text-ink-secondary hover:text-primary hover:bg-background disabled:opacity-40 transition"
          >
            <ListOrdered size={13} />
          </button>
        </div>

        <button
          type="button"
          onClick={() => setPreviewMode((prev) => !prev)}
          className="inline-flex items-center space-x-1 px-2 py-1 rounded-lg text-[10px] font-semibold text-ink-secondary hover:text-primary hover:bg-background transition"
        >
          {previewMode ? (
            <>
              <Edit3 size={12} />
              <span>Edit</span>
            </>
          ) : (
            <>
              <Eye size={12} />
              <span>Preview</span>
            </>
          )}
        </button>
      </div>

      {previewMode ? (
        <div className={`p-3 min-h-[110px] text-xs bg-background/60 ${className}`}>
          <FormattedText content={value} emptyPlaceholder="Nothing written yet..." />
        </div>
      ) : (
        <textarea
          ref={textareaRef}
          rows={rows}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`w-full p-3 bg-transparent text-xs text-ink-main focus:outline-none leading-relaxed resize-y ${className}`}
        />
      )}
    </div>
  );
}
