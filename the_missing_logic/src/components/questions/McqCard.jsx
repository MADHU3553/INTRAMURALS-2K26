import React from 'react';
import QuestionShell from './QuestionShell';

const DISPLAY_LABELS = ['A', 'B', 'C', 'D'];

export default function McqCard({
  question,
  displayNumber,
  totalQuestions,
  optionOrder,
  value,
  onChange,
}) {
  const orderedIds =
    Array.isArray(optionOrder) && optionOrder.length === question.options.length
      ? optionOrder
      : question.options.map((o) => o.id);

  const optionMap = Object.fromEntries(question.options.map((o) => [o.id, o]));
  const selectedOption = optionMap[value];

  return (
    <QuestionShell
      question={question}
      displayNumber={displayNumber}
      totalQuestions={totalQuestions}
      patchPreview={selectedOption ? selectedOption.text : ''}
      rightPane={
        <div className="space-y-2.5 sm:space-y-3.5">
          <p className="text-xs text-[#BABABA] sm:text-sm">
            Select a patch below to inject it live into the <span className="font-mono text-[#FF6D29]">[ ? ]</span> slot:
          </p>

          {/* Vertical 4-option stack */}
          <div className="flex flex-col gap-2.5 sm:gap-3">
            {orderedIds.map((stableId, idx) => {
              const opt = optionMap[stableId];
              if (!opt) return null;
              const isSelected = value === opt.id;
              const displayKey = DISPLAY_LABELS[idx] || String(idx + 1);

              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChange(opt.id)}
                  className={`flex w-full items-center justify-between gap-2.5 border px-3 py-3 text-left transition-colors sm:gap-3 sm:px-4 sm:py-3.5 ${
                    isSelected
                      ? 'border-[#FF6D29] bg-[#453027]/55 text-[#FFFFFF]'
                      : 'border-[#453027] bg-[#161316] text-[#BABABA] hover:border-[#FF6D29] hover:text-[#FFFFFF]'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2.5 sm:gap-3.5">
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center border font-mono text-xs font-bold sm:h-8 sm:w-8 sm:text-sm ${
                        isSelected
                          ? 'border-[#FF6D29] bg-[#FF6D29] text-[#161316]'
                          : 'border-[#453027] bg-[#453027]/30 text-[#BABABA]'
                      }`}
                    >
                      {displayKey}
                    </span>
                    <code className="font-mono text-xs leading-snug break-words text-[#FFFFFF] sm:text-[15px]">
                      {opt.text}
                    </code>
                  </div>
                  <span className="shrink-0 font-mono text-[10px] font-bold text-[#FF6D29] sm:text-xs">
                    {isSelected ? 'APPLIED' : ''}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      }
    />
  );
}
