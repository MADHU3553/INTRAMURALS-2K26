import React, { useEffect, useMemo, useRef, useState } from 'react';

const GAP_TOKEN = '[[MISSING_GAP]]';

const KEYWORDS = new Set([
  'while',
  'for',
  'if',
  'else',
  'return',
  'func',
  'function',
  'int',
  'vector',
  'to',
  'in',
  'not',
  'and',
  'or',
  'true',
  'false',
  'array',
  'of',
  'size',
  'initialized',
  'SELECT',
  'FROM',
  'LEFT',
  'JOIN',
  'ON',
  'WHERE',
  'GROUP',
  'BY',
  'HAVING',
  'NOT',
  'IN',
  'NULL',
  'AND',
  'OR',
  'AS',
  'DISTINCT',
  'AVG',
  'COUNT',
]);

const BUILTINS = new Set([
  'print',
  'swap',
  'push',
  'pop',
  'top',
  'isEmpty',
  'size',
  'front',
  'stack',
  'safeSwap',
  'isSorted',
  'isPowerOfTwo',
  'moveZeros',
  'findPeak',
  'sort012',
  'nextGreater',
  'findMax',
  'f',
]);

const TOKEN_COLORS = {
  keyword: '#FF7B3D',
  builtin: '#61AFEF',
  comment: '#7F848E',
  string: '#E5C07B',
  number: '#98C379',
  operator: '#BABABA',
  ident: '#FFFFFF',
  whitespace: '#FFFFFF',
};

function tokenizeLine(line) {
  const tokens = [];
  const regex =
    /(\/\/.*$|\s+|"[^"]*"|'[^']*'|\b\d+(?:\.\d+)?\b|\b[A-Za-z_][A-Za-z0-9_]*\b|<=|>=|==|!=|<<|>>|&&|\|\||[+\-*/^=<>()[\].,:;])/g;
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: 'ident', text: line.slice(lastIndex, match.index) });
    }
    const raw = match[0];
    let type = 'ident';
    if (raw.startsWith('//')) {
      type = 'comment';
    } else if (/^\s+$/.test(raw)) {
      type = 'whitespace';
    } else if (raw.startsWith('"') || raw.startsWith("'")) {
      type = 'string';
    } else if (/^\d/.test(raw)) {
      type = 'number';
    } else if (KEYWORDS.has(raw)) {
      type = 'keyword';
    } else if (BUILTINS.has(raw)) {
      type = 'builtin';
    } else if (/^[<=!>&|+\-*/^()[\].,:;]+$/.test(raw)) {
      type = 'operator';
    }
    tokens.push({ type, text: raw });
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < line.length) {
    tokens.push({ type: 'ident', text: line.slice(lastIndex) });
  }
  return tokens;
}

function drawSyntaxTokens(ctx, text, startX, yMid) {
  let cursorX = startX;
  const tokens = tokenizeLine(text);
  for (const tok of tokens) {
    ctx.fillStyle = TOKEN_COLORS[tok.type] || '#FFFFFF';
    ctx.fillText(tok.text, cursorX, yMid);
    cursorX += ctx.measureText(tok.text).width;
  }
  return cursorX;
}

/**
 * LeetCode-style syntax-colored non-copyable code canvas.
 * Supports:
 * - Static code snippets (numeric)
 * - Live inline [[MISSING_GAP]] patch preview (patch_slot)
 * - Interactive clickable code lines with zero DOM text exposure (spot_bug)
 */
export default function NonCopyableCodeCanvas({
  code = '',
  linesOverride = null,
  lang = 'pseudocode',
  patchPreview = '',
  interactiveLineIds = null,
  selectedLineId = '',
  onSelectLine = null,
  compact = false,
}) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const [canvasWidth, setCanvasWidth] = useState(720);

  const lines = useMemo(() => {
    if (Array.isArray(linesOverride)) return linesOverride;
    return code ? code.split('\n') : [];
  }, [code, linesOverride]);

  const isNarrow = canvasWidth < 460;
  const lineHeight = isNarrow ? 25 : compact ? 30 : 34;
  const padX = isNarrow ? 12 : compact ? 18 : 20;
  const padY = isNarrow ? 10 : compact ? 12 : 16;
  const gutterWidth = isNarrow ? 28 : compact ? 42 : 46;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return undefined;
    const updateWidth = () => {
      setCanvasWidth(Math.max(220, el.clientWidth));
    };
    updateWidth();
    window.addEventListener('resize', updateWidth);
    let ro = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(updateWidth);
      ro.observe(el);
    }
    return () => {
      window.removeEventListener('resize', updateWidth);
      if (ro) ro.disconnect();
    };
  }, []);

  const visualRows = useMemo(() => {
    const availW = Math.max(
      140,
      canvasWidth - padX * 2 - gutterWidth - (interactiveLineIds ? 74 : 6)
    );
    const approxCharW = isNarrow ? 7.0 : compact ? 8.2 : 8.8;
    const maxChars = Math.max(22, Math.floor(availW / approxCharW));

    const rows = [];
    lines.forEach((rawLine, origIdx) => {
      const lineId = interactiveLineIds ? interactiveLineIds[origIdx] : null;
      if (rawLine.includes(GAP_TOKEN) || rawLine.length <= maxChars) {
        rows.push({
          lineNumber: origIdx + 1,
          isFirst: true,
          text: rawLine,
          lineId,
        });
      } else {
        let remaining = rawLine;
        let first = true;
        while (remaining.length > 0) {
          let sliceLen = maxChars;
          if (remaining.length > maxChars) {
            const lastSpace = remaining.lastIndexOf(' ', maxChars);
            if (lastSpace > Math.floor(maxChars * 0.45)) {
              sliceLen = lastSpace + 1;
            }
          }
          rows.push({
            lineNumber: origIdx + 1,
            isFirst: first,
            text: remaining.slice(0, sliceLen),
            lineId,
          });
          remaining = remaining.slice(sliceLen);
          first = false;
        }
      }
    });
    return rows;
  }, [lines, canvasWidth, interactiveLineIds, padX, gutterWidth, compact, isNarrow]);

  const totalHeight = Math.max(72, visualRows.length * lineHeight + padY * 2);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = canvasWidth * dpr;
    canvas.height = totalHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Editor background
    ctx.fillStyle = '#1B181B';
    ctx.fillRect(0, 0, canvasWidth, totalHeight);

    // Gutter background
    ctx.fillStyle = '#161316';
    ctx.fillRect(0, 0, gutterWidth + 8, totalHeight);
    ctx.strokeStyle = 'rgba(69, 48, 39, 0.75)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(gutterWidth + 8, 0);
    ctx.lineTo(gutterWidth + 8, totalHeight);
    ctx.stroke();

    const fontSpec = isNarrow
      ? '500 11.5px "JetBrains Mono", ui-monospace, monospace'
      : compact
        ? '500 13.5px "JetBrains Mono", ui-monospace, monospace'
        : '500 14.5px "JetBrains Mono", ui-monospace, monospace';
    ctx.font = fontSpec;
    ctx.textBaseline = 'middle';

    visualRows.forEach((row, vIdx) => {
      const yTop = padY + vIdx * lineHeight;
      const yMid = yTop + lineHeight / 2;
      const isSelected = Boolean(row.lineId && selectedLineId === row.lineId);
      const hasGap = row.text.includes(GAP_TOKEN);

      if (isSelected) {
        ctx.fillStyle = 'rgba(255, 109, 41, 0.22)';
        ctx.fillRect(0, yTop, canvasWidth, lineHeight);
        ctx.fillStyle = '#FF6D29';
        ctx.fillRect(0, yTop, 4, lineHeight);
      } else if (hasGap) {
        ctx.fillStyle = 'rgba(69, 48, 39, 0.36)';
        ctx.fillRect(0, yTop, canvasWidth, lineHeight);
        ctx.fillStyle = '#FF6D29';
        ctx.fillRect(0, yTop, 3, lineHeight);
      }

      if (row.isFirst) {
        ctx.fillStyle = isSelected || hasGap ? '#FF6D29' : 'rgba(186, 186, 186, 0.52)';
        ctx.textAlign = 'right';
        ctx.fillText(String(row.lineNumber), gutterWidth - 4, yMid);
        ctx.textAlign = 'left';
      }

      const startX = gutterWidth + (isNarrow ? 14 : 22);

      if (!hasGap) {
        drawSyntaxTokens(ctx, row.text, startX, yMid);
      } else {
        const [before, after] = row.text.split(GAP_TOKEN);
        let cursorX = drawSyntaxTokens(ctx, before, startX, yMid);
        cursorX += 2;

        const isPatched = Boolean(patchPreview && String(patchPreview).trim().length > 0);
        const badgeText = isPatched ? String(patchPreview) : '[ ? ]';
        const badgePadX = isNarrow ? 5 : 8;
        const badgeW = ctx.measureText(badgeText).width + badgePadX * 2;
        const badgeH = isNarrow ? 20 : 26;
        const badgeY = yMid - badgeH / 2;

        ctx.fillStyle = isPatched ? '#FF6D29' : '#161316';
        ctx.fillRect(cursorX, badgeY, badgeW, badgeH);

        ctx.strokeStyle = '#FF6D29';
        ctx.lineWidth = 1;
        if (!isPatched) ctx.setLineDash([4, 3]);
        ctx.strokeRect(cursorX, badgeY, badgeW, badgeH);
        ctx.setLineDash([]);

        ctx.fillStyle = isPatched ? '#161316' : '#FF6D29';
        ctx.fillText(badgeText, cursorX + badgePadX, yMid);
        cursorX += badgeW + 4;

        drawSyntaxTokens(ctx, after, cursorX, yMid);
      }

      if (interactiveLineIds && isSelected && row.isFirst) {
        const tag = 'FLAGGED';
        const tagW = 64;
        const tagH = 18;
        const tagX = canvasWidth - tagW - 14;
        const tagY = yMid - tagH / 2;
        ctx.fillStyle = '#FF6D29';
        ctx.fillRect(tagX, tagY, tagW, tagH);
        ctx.fillStyle = '#161316';
        ctx.font = '700 10px "JetBrains Mono", ui-monospace, monospace';
        ctx.fillText(tag, tagX + 10, yMid);
        ctx.font = fontSpec;
      }
    });
  }, [
    visualRows,
    patchPreview,
    interactiveLineIds,
    selectedLineId,
    canvasWidth,
    totalHeight,
    lineHeight,
    padY,
    gutterWidth,
    compact,
    isNarrow,
  ]);

  const langBadge = lang === 'sql' ? 'SQL' : 'Pseudocode';

  return (
    <div
      ref={containerRef}
      onContextMenu={(e) => e.preventDefault()}
      onDragStart={(e) => e.preventDefault()}
      className="relative w-full select-none overflow-hidden rounded-sm border border-[#453027] bg-[#1B181B]"
    >
      {/* LeetCode-style Editor Header */}
      <div className="flex items-center justify-between border-b border-[#453027] bg-[#161316] px-3.5 py-2 sm:px-5 sm:py-2.5">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#FF6D29]" />
          <span className="font-mono text-xs font-semibold text-[#BABABA]">{langBadge}</span>
        </div>
        {interactiveLineIds && (
          <span className="font-mono text-xs text-[#BABABA]/60">Click Faulty Line</span>
        )}
      </div>

      <div className="relative">
        <canvas
          ref={canvasRef}
          style={{ width: `${canvasWidth}px`, height: `${totalHeight}px`, display: 'block' }}
          className="pointer-events-none select-none"
        />

        {interactiveLineIds && onSelectLine && (
          <div
            className="absolute inset-x-0"
            style={{ top: `${padY}px`, height: `${visualRows.length * lineHeight}px` }}
          >
            {visualRows.map((row, vIdx) => (
              <button
                key={vIdx}
                type="button"
                aria-label={`Select line ${row.lineNumber}`}
                onClick={() => row.lineId && onSelectLine(row.lineId)}
                style={{ height: `${lineHeight}px` }}
                className="block w-full cursor-pointer bg-transparent hover:bg-[#FF6D29]/10 focus:outline-none"
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
