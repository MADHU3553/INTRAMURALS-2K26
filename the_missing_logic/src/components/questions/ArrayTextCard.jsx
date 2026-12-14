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
      <div className="border-t border-[#453027] pt-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <label
            htmlFor={`arr-${question.id}`}
            className="shrink-0 text-sm font-semibold text-[#FFFFFF] sm:w-32"
          >
            Array Input
          </label>
          <div className="flex flex-1 items-center border border-[#453027] bg-[#161316] focus-within:border-[#FF6D29]">
            <span className="border-r border-[#453027] bg-[#453027]/40 px-4 py-3 font-mono text-sm font-bold text-[#FF6D29]">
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
              className="w-full bg-transparent px-4 py-3 font-mono text-base font-semibold text-[#FFFFFF] placeholder:font-normal placeholder:text-[#BABABA]/50 focus:outline-none"
            />
          </div>
        </div>
      </div>
    </QuestionShell>
  );
}
