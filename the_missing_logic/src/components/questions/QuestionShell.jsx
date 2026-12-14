import React from 'react';
import NonCopyableCodeCanvas from '../NonCopyableCodeCanvas';
import { LockersDiagram, MarbleBoxVisual } from '../visuals/PuzzleVisuals';

function CornerGlowFrame({ children, className = '' }) {
  return (
    <div className={`logic-panel ${className}`}>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-px -left-px h-3 w-3 border-t-2 border-l-2 border-[#FF6D29]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-px -right-px h-3 w-3 border-t-2 border-r-2 border-[#FF6D29]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-px -left-px h-3 w-3 border-b-2 border-l-2 border-[#FF6D29]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-px -right-px h-3 w-3 border-b-2 border-r-2 border-[#FF6D29]"
      />
      {children}
    </div>
  );
}

export default function QuestionShell({
  question,
  displayNumber,
  totalQuestions,
  patchPreview = '',
  interactiveLineIds = null,
  selectedLineId = '',
  onSelectLine = null,
  fullWidthBody = null,
  rightPane = null,
  compact = false,
  children,
}) {
  const renderMedia = () => (
    <>
      {(question.image || Array.isArray(question.specs)) && (
        <div
          onContextMenu={(e) => e.preventDefault()}
          className="flex flex-col justify-center gap-5 border border-[#453027] bg-[#161316] p-5 sm:flex-row sm:items-center sm:justify-start sm:gap-7"
        >
          {question.image && (
            <div className="shrink-0 self-center border border-[#453027] bg-[#FFFFFF] p-2 sm:self-auto">
              <img
                src={question.image}
                alt={question.imageAlt || 'Puzzle diagram'}
                draggable={false}
                className="pointer-events-none h-48 w-48 select-none object-contain sm:h-52 sm:w-52"
              />
            </div>
          )}
          {Array.isArray(question.specs) && (
            <div className="flex-1 space-y-2.5 font-mono text-sm">
              {question.specs.map((item, idx) => (
                <div
                  key={idx}
                  className="border border-[#453027] bg-[#453027]/20 px-4 py-3 text-[#FFFFFF]"
                >
                  <span className="text-[#BABABA]">{item.label}: </span>
                  <strong className="text-[#FF6D29]">{item.value}</strong>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {question.visualType === 'lockers' && <LockersDiagram />}
      {question.visualType === 'marbles' && <MarbleBoxVisual />}

      {(question.code || question.codeLines) && (
        <NonCopyableCodeCanvas
          code={question.code || ''}
          linesOverride={question.codeLines ? question.codeLines.map((l) => l.text) : null}
          lang={question.lang || 'pseudocode'}
          patchPreview={patchPreview}
          interactiveLineIds={interactiveLineIds}
          selectedLineId={selectedLineId}
          onSelectLine={onSelectLine}
          compact={compact}
        />
      )}
    </>
  );

  return (
    <CornerGlowFrame
      className={`mx-auto flex w-full flex-col ${compact ? 'max-w-[760px]' : ''}`}
    >
      {/* Unified Header — left counter only, nothing in right corner */}
      <div className="flex items-center border-b border-[#453027] bg-[#453027]/30 px-6 py-3.5">
        <span className="font-mono text-sm font-semibold tracking-wide text-[#FF6D29]">
          Challenge {displayNumber} of {totalQuestions}
        </span>
      </div>

      <div className={compact ? 'space-y-4 p-6' : 'space-y-5 p-6 sm:p-7'}>
        <p className="text-base leading-relaxed font-medium text-[#FFFFFF] sm:text-lg">
          {question.prompt}
        </p>

        {fullWidthBody ? (
          fullWidthBody
        ) : rightPane ? (
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">{renderMedia()}</div>
            <div className="lg:col-span-5">{rightPane}</div>
          </div>
        ) : (
          <div className={compact ? 'space-y-4' : 'space-y-5'}>
            {renderMedia()}
            {children}
          </div>
        )}
      </div>
    </CornerGlowFrame>
  );
}
