import React from 'react';

const PASS_ROWS = [
  {
    label: 'Initial',
    rule: 'All closed',
    states: Array.from({ length: 12 }, (_, idx) => ({
      num: idx + 1,
      open: false,
      toggled: false,
    })),
  },
  {
    label: 'Pass 1',
    rule: 'Toggle every 1st',
    states: Array.from({ length: 12 }, (_, idx) => ({
      num: idx + 1,
      open: true,
      toggled: true,
    })),
  },
  {
    label: 'Pass 2',
    rule: 'Toggle every 2nd',
    states: Array.from({ length: 12 }, (_, idx) => {
      const n = idx + 1;
      const open = n % 2 !== 0;
      return { num: n, open, toggled: n % 2 === 0 };
    }),
  },
  {
    label: 'Pass 3',
    rule: 'Toggle every 3rd',
    states: Array.from({ length: 12 }, (_, idx) => {
      const n = idx + 1;
      let toggles = 0;
      for (let p = 1; p <= 3; p++) {
        if (n % p === 0) toggles += 1;
      }
      return { num: n, open: toggles % 2 === 1, toggled: n % 3 === 0 };
    }),
  },
];

const MARBLE_BOXES = [
  { key: 'red', label: 'Red', count: 12, bg: '#B91C1C', border: '#EF4444' },
  { key: 'blue', label: 'Blue', count: 15, bg: '#1D4ED8', border: '#60A5FA' },
  { key: 'green', label: 'Green', count: 9, bg: '#15803D', border: '#4ADE80' },
  { key: 'yellow', label: 'Yellow', count: 7, bg: '#A16207', border: '#FACC15' },
];

/**
 * 1. Static Sample Trace Diagram for "1,000 Lockers / Doors" (Lockers #1–#12, Initial + Passes 1–3).
 * Purely representational with zero user-modifiable state.
 */
export function LockersDiagram() {
  return (
    <div className="space-y-3 border border-[#453027] bg-[#161316] p-3.5 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
        <span className="font-semibold text-[#FFFFFF]">
          Sample Pass Trace (First 12 of 1,000 Lockers)
        </span>
        <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] sm:gap-4 sm:text-xs">
          <span className="flex items-center gap-1.5 text-[#FFFFFF]">
            <span className="inline-block h-2.5 w-2.5 bg-[#FF6D29]" />
            OPEN
          </span>
          <span className="flex items-center gap-1.5 text-[#BABABA]">
            <span className="inline-block h-2.5 w-2.5 border border-[#453027] bg-[#453027]/30" />
            SHUT
          </span>
          <span className="flex items-center gap-1.5 text-[#BABABA]">
            <span className="inline-block h-2.5 w-2.5 border border-[#FFFFFF]" />
            Toggled
          </span>
        </div>
      </div>

      {/* Mobile: 6-column x 2-row compact trace per Pass (zero horizontal scroll) */}
      <div className="space-y-2.5 sm:hidden">
        {PASS_ROWS.map((row) => (
          <div key={row.label} className="space-y-1.5 border border-[#453027]/70 bg-[#453027]/10 p-2.5">
            <div className="flex items-baseline justify-between font-mono text-xs">
              <span className="font-bold text-[#FF6D29]">{row.label}</span>
              <span className="text-[11px] text-[#BABABA]">{row.rule}</span>
            </div>
            <div className="grid grid-cols-6 gap-1">
              {row.states.map((cell) => (
                <div
                  key={cell.num}
                  className={`flex flex-col items-center justify-center border py-1 font-mono ${
                    cell.open
                      ? 'border-[#FF6D29] bg-[#FF6D29] text-[#161316]'
                      : 'border-[#453027] bg-[#453027]/20 text-[#BABABA]'
                  } ${cell.toggled ? 'ring-1 ring-[#FFFFFF]' : ''}`}
                >
                  <span className="text-[11px] font-bold">#{cell.num}</span>
                  <span className="text-[8px] font-semibold leading-tight">
                    {cell.open ? 'OPEN' : 'SHUT'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Tablet/Desktop: Single 12-column row trace per Pass */}
      <div className="hidden space-y-2.5 overflow-x-auto sm:block">
        {PASS_ROWS.map((row) => (
          <div
            key={row.label}
            className="grid min-w-[640px] grid-cols-[135px_repeat(12,minmax(0,1fr))] items-center gap-1.5"
          >
            <div className="pr-2">
              <div className="font-mono text-xs font-bold text-[#FF6D29]">{row.label}</div>
              <div className="text-[11px] text-[#BABABA]">{row.rule}</div>
            </div>
            {row.states.map((cell) => (
              <div
                key={cell.num}
                className={`flex flex-col items-center justify-center border py-1.5 font-mono ${
                  cell.open
                    ? 'border-[#FF6D29] bg-[#FF6D29] text-[#161316]'
                    : 'border-[#453027] bg-[#453027]/20 text-[#BABABA]'
                } ${cell.toggled ? 'ring-1 ring-[#FFFFFF]' : ''}`}
              >
                <span className="text-xs font-bold">#{cell.num}</span>
                <span className="text-[9px] font-semibold">
                  {cell.open ? 'OPEN' : 'SHUT'}
                </span>
              </div>
            ))}
          </div>
        ))}
      </div>

      <p className="text-[11px] text-[#BABABA] sm:text-xs">
        Pattern continues sequentially for Pass 4, Pass 5, …, Pass 1000 across all 1,000 lockers.
      </p>
    </div>
  );
}

/**
 * 2. Static Colored-Box Visual for "Guaranteed Color Match" Marbles.
 * Displays each color's count clearly on its colored box without interactive mutations.
 */
export function MarbleBoxVisual() {
  const totalMarbles = MARBLE_BOXES.reduce((sum, item) => sum + item.count, 0);

  return (
    <div className="space-y-3 border border-[#453027] bg-[#161316] p-3.5 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
        <span className="font-semibold text-[#FFFFFF]">Box Contents</span>
        <span className="font-mono text-[#BABABA]">
          Total Marbles: <strong className="text-[#FF6D29]">{totalMarbles}</strong>
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
        {MARBLE_BOXES.map((box) => (
          <div
            key={box.key}
            style={{ backgroundColor: box.bg, borderColor: box.border }}
            className="flex flex-col items-center justify-center border-2 px-3 py-3.5 text-[#FFFFFF] sm:px-4 sm:py-5"
          >
            <span className="text-xs font-semibold uppercase tracking-wider opacity-95 sm:text-sm">
              {box.label}
            </span>
            <span className="mt-1 font-mono text-3xl font-bold leading-none sm:mt-1.5 sm:text-4xl">
              {box.count}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
