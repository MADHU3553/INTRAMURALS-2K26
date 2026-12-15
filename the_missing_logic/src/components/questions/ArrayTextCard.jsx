import React from 'react';
import QuestionShell from './QuestionShell';

export default function ArrayTextCard({
  question,
  displayNumber,
  totalQuestions,
  value,
  onChange,
}) {
  return (
    <QuestionShell
      question={question}
      displayNumber={displayNumber}
      totalQuestions={totalQuestions}
      compact
    >
      <div className="border-t border-[#453027] pt-3.5 sm:pt-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
          <label
            htmlFor={`arr-${question.id}`}
            className="shrink-0 text-xs font-semibold text-[#FFFFFF] sm:w-32 sm:text-sm"
          >
            Array Input
          </label>
          <div className="flex flex-1 items-center border border-[#453027] bg-[#161316] focus-within:border-[#FF6D29]">
            <span className="border-r border-[#453027] bg-[#453027]/40 px-3.5 py-2.5 font-mono text-xs font-bold text-[#FF6D29] sm:px-4 sm:py-3 sm:text-sm">
              a =
            </span>
            <input
              id={`arr-${question.id}`}
              type="text"
              value={value || ''}
              onChange={(e) => onChange(e.target.value)}
              placeholder="e.g. [x]"
              autoComplete="off"
              spellCheck={false}
              className="w-full bg-transparent px-3.5 py-2.5 font-mono text-sm font-semibold text-[#FFFFFF] placeholder:font-normal placeholder:text-[#BABABA]/50 focus:outline-none sm:px-4 sm:py-3 sm:text-base"
            />
          </div>
        </div>
      </div>
    </QuestionShell>
  );
}
