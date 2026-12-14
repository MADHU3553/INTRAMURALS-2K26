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
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Left: Scrambled Code Pool */}
          <div className="flex flex-col border border-[#453027] bg-[#161316]">
            <div className="flex items-center justify-between border-b border-[#453027] bg-[#453027]/30 px-5 py-3 text-sm">
              <span className="font-semibold text-[#FFFFFF]">
                Scrambled Code Lines ({remainingLines.length} left)
              </span>
              <span className="text-xs text-[#BABABA]">Click to append</span>
            </div>
            <div className="space-y-2.5 p-4 sm:p-5">
              {remainingLines.length === 0 ? (
                <div className="border border-dashed border-[#453027] px-4 py-6 text-center font-mono text-sm text-[#FF6D29]">
                  All lines placed in execution order
                </div>
              ) : (
                remainingLines.map((line) => (
                  <button
                    key={line.id}
                    type="button"
                    onClick={() => handleAdd(line.id)}
                    className="flex w-full items-center gap-3.5 border border-[#453027] bg-[#161316] px-4 py-3 text-left transition-colors hover:border-[#FF6D29] hover:bg-[#453027]/35"
                  >
                    <span className="font-mono text-sm font-bold text-[#FF6D29]">+</span>
                    <code className="font-mono text-sm leading-snug break-words text-[#FFFFFF] sm:text-[15px]">
                      {line.text}
                    </code>
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Right: Ordered Execution Pipeline */}
          <div className="flex flex-col border border-[#453027] bg-[#161316]">
            <div className="flex items-center justify-between border-b border-[#453027] bg-[#453027]/30 px-5 py-3 text-sm">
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
            <div className="space-y-2.5 p-4 sm:p-5">
              {question.lines.map((_, slotIdx) => {
                const placedId = orderedIds[slotIdx];
                const placedLine = placedId ? lineMap[placedId] : null;

                if (!placedLine) {
                  return (
                    <div
                      key={slotIdx}
                      className="flex items-center gap-3.5 border border-dashed border-[#453027] px-4 py-3 font-mono text-sm text-[#BABABA]/60"
                    >
                      <span className="w-6 shrink-0">{String(slotIdx + 1).padStart(2, '0')}</span>
                      <span>[ ? line {slotIdx + 1} ]</span>
                    </div>
                  );
                }

                return (
                  <div
                    key={placedLine.id}
                    className="flex items-center justify-between gap-2.5 border border-[#FF6D29] bg-[#453027]/40 px-4 py-2.5"
                  >
                    <div className="flex min-w-0 items-center gap-3.5">
                      <span className="w-6 shrink-0 font-mono text-sm font-bold text-[#FF6D29]">
                        {String(slotIdx + 1).padStart(2, '0')}
                      </span>
                      <code className="font-mono text-sm leading-snug break-words text-[#FFFFFF] sm:text-[15px]">
                        {placedLine.text}
                      </code>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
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
