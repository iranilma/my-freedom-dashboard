"use client";

import React from "react";

interface FormattedTextProps {
  content?: string | null;
  className?: string;
  emptyPlaceholder?: string;
}

/**
 * Safely renders structured plain text / Markdown-lite into React elements
 * without using dangerouslySetInnerHTML.
 *
 * Supports:
 * - Headings (#, ##, ###)
 * - Unordered bullet lists (-, *, •)
 * - Ordered numbered lists (1., 2., ...)
 * - Paragraphs separated by blank lines
 * - Single line breaks within paragraphs
 * - Inline **bold** / __bold__ and *italic*
 */
export function FormattedText({
  content,
  className = "",
  emptyPlaceholder = "—",
}: FormattedTextProps) {
  if (!content || !content.trim()) {
    return <span className="text-ink-muted italic">{emptyPlaceholder}</span>;
  }

  const normalized = content.replace(/\r\n/g, "\n");
  const lines = normalized.split("\n");

  const blocks: React.ReactNode[] = [];
  let i = 0;
  let blockKey = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    // Skip blank lines (they act as block separators)
    if (trimmed === "") {
      i++;
      continue;
    }

    // Heading (#, ##, ###)
    const headingMatch = trimmed.match(/^(#{1,3})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const text = headingMatch[2];
      const headingClass =
        level === 1
          ? "font-serif font-bold text-primary text-sm pt-1"
          : level === 2
          ? "font-serif font-bold text-primary text-[13px] pt-1"
          : "font-sans font-bold text-primary text-xs uppercase tracking-wide pt-1";

      blocks.push(
        <div key={`h-${blockKey++}`} className={headingClass}>
          {renderInlineFormatting(text)}
        </div>
      );
      i++;
      continue;
    }

    // Unordered list (- , * , • )
    if (/^[-*•]\s+/.test(trimmed)) {
      const listItems: string[] = [];
      while (i < lines.length && /^[-*•]\s+/.test(lines[i].trim())) {
        listItems.push(lines[i].trim().replace(/^[-*•]\s+/, ""));
        i++;
      }
      blocks.push(
        <ul key={`ul-${blockKey++}`} className="list-disc pl-5 space-y-1 text-ink-main">
          {listItems.map((item, idx) => (
            <li key={idx} className="leading-relaxed">
              {renderInlineFormatting(item)}
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Ordered list (1. , 2. , ...)
    if (/^\d+\.\s+/.test(trimmed)) {
      const listItems: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        listItems.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
        i++;
      }
      blocks.push(
        <ol key={`ol-${blockKey++}`} className="list-decimal pl-5 space-y-1 text-ink-main">
          {listItems.map((item, idx) => (
            <li key={idx} className="leading-relaxed">
              {renderInlineFormatting(item)}
            </li>
          ))}
        </ol>
      );
      continue;
    }

    // Standard paragraph (collect consecutive non-blank, non-list, non-heading lines)
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !/^(#{1,3})\s+/.test(lines[i].trim()) &&
      !/^[-*•]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i]);
      i++;
    }

    blocks.push(
      <p key={`p-${blockKey++}`} className="leading-relaxed text-ink-main">
        {paraLines.map((pLine, idx) => (
          <React.Fragment key={idx}>
            {renderInlineFormatting(pLine)}
            {idx < paraLines.length - 1 && <br />}
          </React.Fragment>
        ))}
      </p>
    );
  }

  return <div className={`space-y-2.5 ${className}`}>{blocks}</div>;
}

/**
 * Parses inline **bold**, __bold__, and *italic* safely into React nodes.
 */
function renderInlineFormatting(text: string): React.ReactNode[] {
  const tokens: React.ReactNode[] = [];
  // Match **bold**, __bold__, or *italic*
  const pattern = /(\*\*[^*]+\*\*|__[^_]+__|\*[^*\n]+\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    if (token.startsWith("**") && token.endsWith("**")) {
      tokens.push(
        <strong key={`b-${key++}`} className="font-semibold text-primary">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith("__") && token.endsWith("__")) {
      tokens.push(
        <strong key={`b-${key++}`} className="font-semibold text-primary">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith("*") && token.endsWith("*")) {
      tokens.push(
        <em key={`i-${key++}`} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    }

    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    tokens.push(text.slice(lastIndex));
  }

  return tokens.length > 0 ? tokens : [text];
}
