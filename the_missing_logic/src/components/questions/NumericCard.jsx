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
      <div className="border-t border-[#453027] pt-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <label
            htmlFor={`num-${question.id}`}
            className="shrink-0 text-sm font-semibold text-[#FFFFFF] sm:w-32"
          >
            Your Answer
          </label>
          <div className="flex flex-1 items-center border border-[#453027] bg-[#161316] focus-within:border-[#FF6D29]">
            <span className="border-r border-[#453027] bg-[#453027]/40 px-4 py-3 font-mono text-sm font-bold text-[#FF6D29]">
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
              className="w-full bg-transparent px-4 py-3 font-mono text-base font-semibold text-[#FFFFFF] placeholder:text-[#BABABA]/50 focus:outline-none"
            />
          </div>
        </div>
      </div>
    </QuestionShell>
  );
}
