import React from 'react';
import QuestionShell from './QuestionShell';

export default function ArrangeCard({
  question,
  displayNumber,
  totalQuestions,
  value,
  onChange,
}) {
  const lineMap = Object.fromEntries(question.lines.map((l) => [l.id, l]));
  const orderedIds = Array.isArray(value) ? value.filter((id) => Boolean(lineMap[id])) : [];
  const remainingLines = question.lines.filter((l) => !orderedIds.includes(l.id));

  const handleAdd = (id) => {
    onChange((prev) => {
      const arr = Array.isArray(prev) ? prev.filter((item) => Boolean(lineMap[item])) : [];
      return arr.includes(id) ? arr : [...arr, id];
    });
  };

  const handleRemove = (id) => {
    onChange((prev) =>
      Array.isArray(prev) ? prev.filter((item) => item !== id && Boolean(lineMap[item])) : []
    );
  };

  const handleMove = (index, direction) => {
    onChange((prev) => {
      const arr = Array.isArray(prev) ? prev.filter((item) => Boolean(lineMap[item])) : [];
      const target = index + direction;
      if (target < 0 || target >= arr.length) return arr;
      const copy = [...arr];
      [copy[index], copy[target]] = [copy[target], copy[index]];
      return copy;
    });
  };

  const handleClear = () => {
    onChange([]);
  };

  return (
    <QuestionShell
      question={question}
      displayNumber={displayNumber}
      totalQuestions={totalQuestions}
      fullWidthBody={
        <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-2">
          {/* Left: Scrambled Code Pool */}
          <div className="flex flex-col border border-[#453027] bg-[#161316]">
            <div className="flex items-center justify-between border-b border-[#453027] bg-[#453027]/30 px-3.5 py-2.5 text-xs sm:px-5 sm:py-3 sm:text-sm">
              <span className="font-semibold text-[#FFFFFF]">
                Scrambled Lines ({remainingLines.length} left)
              </span>
              <span className="text-[11px] text-[#BABABA] sm:text-xs">Tap to add</span>
            </div>
            <div className="space-y-2 p-3 sm:space-y-2.5 sm:p-5">
              {remainingLines.length === 0 ? (
                <div className="border border-dashed border-[#453027] px-4 py-5 text-center font-mono text-xs text-[#FF6D29] sm:py-6 sm:text-sm">
                  All lines placed in execution order
                </div>
              ) : (
                remainingLines.map((line) => (
                  <button
                    key={`pool-${line.id}`}
                    type="button"
                    onClick={() => handleAdd(line.id)}
                    className="flex w-full items-center gap-2.5 border border-[#453027] bg-[#161316] px-3 py-2.5 text-left transition-colors hover:border-[#FF6D29] hover:bg-[#453027]/35 sm:gap-3.5 sm:px-4 sm:py-3"
                  >
                    <span className="shrink-0 font-mono text-xs font-bold text-[#FF6D29] sm:text-sm">
                      +
                    </span>
                    <code className="min-w-0 flex-1 font-mono text-xs leading-snug break-words text-[#FFFFFF] sm:text-[15px]">
                      {line.text}
                    </code>
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Right: Ordered Execution Pipeline */}
          <div className="flex flex-col border border-[#453027] bg-[#161316]">
            <div className="flex items-center justify-between border-b border-[#453027] bg-[#453027]/30 px-3.5 py-2.5 text-xs sm:px-5 sm:py-3 sm:text-sm">
              <span className="font-semibold text-[#FFFFFF]">
                Execution Order ({orderedIds.length}/{question.lines.length})
              </span>
              {orderedIds.length > 0 && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="text-xs font-semibold text-[#FF6D29] hover:underline sm:text-sm"
                >
                  Reset
                </button>
              )}
            </div>
            <div className="space-y-2 p-3 sm:space-y-2.5 sm:p-5">
              {question.lines.map((_, slotIdx) => {
                const placedId = orderedIds[slotIdx];
                const placedLine = placedId ? lineMap[placedId] : null;

                if (!placedLine) {
                  return (
                    <div
                      key={`empty-${slotIdx}`}
                      className="flex items-center gap-2.5 border border-dashed border-[#453027] px-3 py-2.5 font-mono text-xs text-[#BABABA]/60 sm:gap-3.5 sm:px-4 sm:py-3 sm:text-sm"
                    >
                      <span className="w-5 shrink-0 sm:w-6">
                        {String(slotIdx + 1).padStart(2, '0')}
                      </span>
                      <span>[ ? line {slotIdx + 1} ]</span>
                    </div>
                  );
                }

                return (
                  <div
                    key={`placed-${placedLine.id}`}
                    className="flex items-center justify-between gap-2 border border-[#FF6D29] bg-[#453027]/40 px-3 py-2 sm:gap-2.5 sm:px-4 sm:py-2.5"
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3.5">
                      <span className="w-5 shrink-0 font-mono text-xs font-bold text-[#FF6D29] sm:w-6 sm:text-sm">
                        {String(slotIdx + 1).padStart(2, '0')}
                      </span>
                      <code className="min-w-0 flex-1 font-mono text-xs leading-snug break-words text-[#FFFFFF] sm:text-[15px]">
                        {placedLine.text}
                      </code>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        aria-label="Move line up"
                        disabled={slotIdx === 0}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleMove(slotIdx, -1);
                        }}
                        className="min-w-[28px] border border-[#453027] bg-[#161316] px-2.5 py-1.5 font-mono text-xs font-bold text-[#BABABA] hover:border-[#FF6D29] hover:text-[#FFFFFF] disabled:opacity-30"
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        aria-label="Move line down"
                        disabled={slotIdx === orderedIds.length - 1}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleMove(slotIdx, 1);
                        }}
                        className="min-w-[28px] border border-[#453027] bg-[#161316] px-2.5 py-1.5 font-mono text-xs font-bold text-[#BABABA] hover:border-[#FF6D29] hover:text-[#FFFFFF] disabled:opacity-30"
                      >
                        ↓
                      </button>
                      <button
                        type="button"
                        aria-label="Remove line"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemove(placedLine.id);
                        }}
                        className="min-w-[28px] border border-[#453027] bg-[#161316] px-2.5 py-1.5 font-mono text-xs font-bold text-[#FF6D29] hover:border-[#FF6D29] hover:bg-[#FF6D29] hover:text-[#161316]"
                      >
                        ×
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      }
    />
  );
}
