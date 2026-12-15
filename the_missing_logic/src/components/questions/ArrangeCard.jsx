import React from 'react';
import QuestionShell from './QuestionShell';

export default function ArrangeCard({
  question,
  displayNumber,
  totalQuestions,
  value,
  onChange,
}) {
  const orderedIds = Array.isArray(value) ? value : [];
  const lineMap = Object.fromEntries(question.lines.map((l) => [l.id, l]));
  const remainingLines = question.lines.filter((l) => !orderedIds.includes(l.id));

  const handleAdd = (id) => {
    if (!orderedIds.includes(id)) {
      onChange([...orderedIds, id]);
    }
  };

  const handleRemove = (id) => {
    onChange(orderedIds.filter((item) => item !== id));
  };

  const handleMove = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= orderedIds.length) return;
    const copy = [...orderedIds];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    onChange(copy);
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
                    key={line.id}
                    type="button"
                    onClick={() => handleAdd(line.id)}
                    className="flex w-full items-center gap-2.5 border border-[#453027] bg-[#161316] px-3 py-2.5 text-left transition-colors hover:border-[#FF6D29] hover:bg-[#453027]/35 sm:gap-3.5 sm:px-4 sm:py-3"
                  >
                    <span className="font-mono text-xs font-bold text-[#FF6D29] sm:text-sm">+</span>
                    <code className="font-mono text-xs leading-snug break-words text-[#FFFFFF] sm:text-[15px]">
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
                      key={slotIdx}
                      className="flex items-center gap-2.5 border border-dashed border-[#453027] px-3 py-2.5 font-mono text-xs text-[#BABABA]/60 sm:gap-3.5 sm:px-4 sm:py-3 sm:text-sm"
                    >
                      <span className="w-5 shrink-0 sm:w-6">{String(slotIdx + 1).padStart(2, '0')}</span>
                      <span>[ ? line {slotIdx + 1} ]</span>
                    </div>
                  );
                }

                return (
                  <div
                    key={placedLine.id}
                    className="flex items-center justify-between gap-2 border border-[#FF6D29] bg-[#453027]/40 px-3 py-2 sm:gap-2.5 sm:px-4 sm:py-2.5"
                  >
                    <div className="flex min-w-0 items-center gap-2.5 sm:gap-3.5">
                      <span className="w-5 shrink-0 font-mono text-xs font-bold text-[#FF6D29] sm:w-6 sm:text-sm">
                        {String(slotIdx + 1).padStart(2, '0')}
                      </span>
                      <code className="font-mono text-xs leading-snug break-words text-[#FFFFFF] sm:text-[15px]">
                        {placedLine.text}
                      </code>
                    </div>
                    <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
                      <button
                        type="button"
                        disabled={slotIdx === 0}
                        onClick={() => handleMove(slotIdx, -1)}
                        className="border border-[#453027] bg-[#161316] px-2 py-1 font-mono text-xs text-[#BABABA] hover:border-[#FF6D29] hover:text-[#FFFFFF] disabled:opacity-30"
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        disabled={slotIdx === orderedIds.length - 1}
                        onClick={() => handleMove(slotIdx, 1)}
                        className="border border-[#453027] bg-[#161316] px-2 py-1 font-mono text-xs text-[#BABABA] hover:border-[#FF6D29] hover:text-[#FFFFFF] disabled:opacity-30"
                      >
                        ↓
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemove(placedLine.id)}
                        className="border border-[#453027] bg-[#161316] px-2 py-1 font-mono text-xs text-[#FF6D29] hover:border-[#FF6D29]"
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
