import React from 'react';
import QuestionShell from './QuestionShell';

export default function NumericCard({
  question,
  displayNumber,
  totalQuestions,
  value,
  onChange,
}) {
  const handleNumericChange = (e) => {
    const raw = e.target.value;
    const sanitized = raw.replace(/(?!^)-|[^0-9-]/g, '');
    onChange(sanitized);
  };

  const isCompact =
    !question.image &&
    !question.visualType &&
    !question.code &&
    !Array.isArray(question.specs);

  return (
    <QuestionShell
      question={question}
      displayNumber={displayNumber}
      totalQuestions={totalQuestions}
      compact={isCompact}
    >
      <div className="border-t border-[#453027] pt-3.5 sm:pt-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
          <label
            htmlFor={`num-${question.id}`}
            className="shrink-0 text-xs font-semibold text-[#FFFFFF] sm:w-32 sm:text-sm"
          >
            Your Answer
          </label>
          <div className="flex flex-1 items-center border border-[#453027] bg-[#161316] focus-within:border-[#FF6D29]">
            <span className="border-r border-[#453027] bg-[#453027]/40 px-3.5 py-2.5 font-mono text-xs font-bold text-[#FF6D29] sm:px-4 sm:py-3 sm:text-sm">
              INT
            </span>
            <input
              id={`num-${question.id}`}
              type="number"
              step="1"
              value={value || ''}
              onChange={handleNumericChange}
              placeholder="Enter integer"
              autoComplete="off"
              className="w-full bg-transparent px-3.5 py-2.5 font-mono text-sm font-semibold text-[#FFFFFF] placeholder:text-[#BABABA]/50 focus:outline-none sm:px-4 sm:py-3 sm:text-base"
            />
          </div>
        </div>
      </div>
    </QuestionShell>
  );
}
