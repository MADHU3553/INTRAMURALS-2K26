import React, { useMemo, useState } from 'react';
import QuestionShell from './QuestionShell';

const KNIGHT_MOVES = [
  [2, 1],
  [2, -1],
  [-2, 1],
  [-2, -1],
  [1, 2],
  [1, -2],
  [-1, 2],
  [-1, -2],
];

export default function NHorsesCard({
  question,
  displayNumber,
  totalQuestions,
  value,
  onChange,
}) {
  const placed = useMemo(() => (Array.isArray(value) ? value : []), [value]);
  const maxHorses = question.boardSize || 5;
  const [checkResult, setCheckResult] = useState(null); // null | { valid, coveredCount, message }

  const computeCoverage = (coords) => {
    const cov = new Set();
    for (const coord of coords) {
      const [rStr, cStr] = coord.split(',');
      const r = Number(rStr);
      const c = Number(cStr);
      if (Number.isNaN(r) || Number.isNaN(c)) continue;
      cov.add(`${r},${c}`);
      for (const [dr, dc] of KNIGHT_MOVES) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= 0 && nr < maxHorses && nc >= 0 && nc < maxHorses) {
          cov.add(`${nr},${nc}`);
        }
      }
    }
    return cov;
  };

  const toggleSquare = (r, c) => {
    const key = `${r},${c}`;
    setCheckResult(null);
    if (placed.includes(key)) {
      onChange(placed.filter((item) => item !== key));
      return;
    }
    if (placed.length >= maxHorses) return;
    onChange([...placed, key]);
  };

  const handleCheck = () => {
    if (placed.length < maxHorses) {
      setCheckResult({
        valid: false,
        coveredCount: 0,
        coveredSet: new Set(),
        message: `Place all ${maxHorses} horses first (${placed.length}/${maxHorses} placed).`,
      });
      return;
    }

    const cov = computeCoverage(placed);
    const total = maxHorses * maxHorses;
    if (cov.size === total) {
      setCheckResult({
        valid: true,
        coveredCount: cov.size,
        coveredSet: cov,
        message: `Valid! All ${total}/${total} squares are covered. You can click Next.`,
      });
    } else {
      setCheckResult({
        valid: false,
        coveredCount: cov.size,
        coveredSet: cov,
        message: `Incomplete: ${cov.size}/${total} squares covered. Adjust your horses and check again.`,
      });
    }
  };

  const handleClear = () => {
    onChange([]);
    setCheckResult(null);
  };

  const highlightedCoverage = checkResult ? checkResult.coveredSet : null;

  return (
    <QuestionShell
      question={question}
      displayNumber={displayNumber}
      totalQuestions={totalQuestions}
      fullWidthBody={
        <div className="grid grid-cols-1 items-center gap-5 sm:gap-8 lg:grid-cols-12">
          {/* Interactive 5x5 Chessboard */}
          <div className="flex justify-center lg:col-span-6">
            <div className="grid grid-cols-5 border-2 border-[#FF6D29] bg-[#161316]">
              {Array.from({ length: maxHorses }).map((_, r) =>
                Array.from({ length: maxHorses }).map((__, c) => {
                  const key = `${r},${c}`;
                  const hasHorse = placed.includes(key);
                  const isCovered = highlightedCoverage ? highlightedCoverage.has(key) : false;
                  const isDark = (r + c) % 2 === 1;

                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => toggleSquare(r, c)}
                      aria-label={`Row ${r + 1} Column ${c + 1}`}
                      className={`relative flex h-12 w-12 items-center justify-center border border-[#453027]/70 text-xl transition-colors sm:h-16 sm:w-16 sm:text-2xl xl:h-[74px] xl:w-[74px] xl:text-3xl ${
                        hasHorse
                          ? 'bg-[#FF6D29] text-[#161316]'
                          : isCovered
                            ? 'bg-[#453027]/70 text-[#FF6D29]'
                            : isDark
                              ? 'bg-[#161316] text-[#BABABA] hover:border-[#FF6D29]'
                              : 'bg-[#453027]/20 text-[#BABABA] hover:border-[#FF6D29]'
                      }`}
                    >
                      {hasHorse ? (
                        <span className="font-bold">&#9822;</span>
                      ) : isCovered ? (
                        <span className="h-2 w-2 rounded-full bg-[#FF6D29] sm:h-2.5 sm:w-2.5" />
                      ) : null}
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Controls + Check Validation */}
          <div className="space-y-3 sm:space-y-4 lg:col-span-6">
            <div className="border border-[#453027] bg-[#161316] p-3.5 font-mono text-xs sm:p-5 sm:text-sm">
              <div className="text-[#BABABA]">Horses Placed</div>
              <div className="mt-1 text-2xl font-bold text-[#FF6D29] sm:text-3xl">
                {placed.length} / {maxHorses}
              </div>
            </div>

            <div className="border border-[#453027] bg-[#453027]/15 p-3.5 text-xs leading-relaxed text-[#BABABA] sm:p-4 sm:text-sm">
              Click squares to place or remove <strong className="text-[#FFFFFF]">5 horses (&#9822;)</strong>,
              then click <strong className="text-[#FF6D29]">Check Placement</strong> to verify that
              all 25 squares are occupied or attacked.
            </div>

            {checkResult && (
              <div
                className={`border px-4 py-3.5 font-mono text-xs font-semibold sm:text-sm ${
                  checkResult.valid
                    ? 'border-[#22C55E] bg-[#0F291A] text-[#22C55E]'
                    : 'border-[#FF6D29] bg-[#453027]/45 text-[#FF6D29]'
                }`}
              >
                {checkResult.message}
              </div>
            )}

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleCheck}
                className="flex-1 border border-[#FF6D29] bg-[#FF6D29] px-6 py-3 text-sm font-bold text-[#161316] hover:border-[#FFFFFF] hover:bg-[#FFFFFF]"
              >
                Check Placement
              </button>
              {placed.length > 0 && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="border border-[#453027] bg-[#161316] px-5 py-3 text-sm font-semibold text-[#FF6D29] hover:border-[#FF6D29]"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
        </div>
      }
    />
  );
}
