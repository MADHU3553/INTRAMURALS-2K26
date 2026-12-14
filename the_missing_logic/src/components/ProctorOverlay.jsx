import React from 'react';
import { EXAM_CONFIG } from '../config/examConfig';

export default function ProctorOverlay({
  blockReason,
  violations,
  onReturnFullscreen,
  onDismissFocus,
}) {
  if (!blockReason) return null;

  const isFullscreenBlock =
    blockReason === 'FULLSCREEN_EXIT' || blockReason === 'FULLSCREEN_REQUIRED';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#161316]/95 p-4">
      <div className="w-full max-w-lg border border-[#FF6D29] bg-[#161316]">
        <div className="flex items-center justify-between border-b border-[#453027] bg-[#453027]/60 px-5 py-3">
          <span className="font-mono text-xs font-bold tracking-wider text-[#FF6D29]">
            SECURITY INTERRUPT · {blockReason}
          </span>
          <span className="border border-[#FF6D29] bg-[#161316] px-2.5 py-0.5 font-mono text-xs font-bold text-[#FF6D29]">
            Strike {violations} / {EXAM_CONFIG.maxViolations}
          </span>
        </div>

        <div className="space-y-4 p-6">
          <h2 className="text-lg font-bold text-[#FFFFFF]">
            {blockReason === 'FULLSCREEN_REQUIRED'
              ? 'Fullscreen Mode Required'
              : blockReason === 'FULLSCREEN_EXIT'
                ? 'Fullscreen Lock Broken'
                : 'Tab Switch / Focus Loss Detected'}
          </h2>

          <p className="text-sm leading-relaxed text-[#BABABA]">
            {blockReason === 'FULLSCREEN_REQUIRED'
              ? 'The Missing Logic must remain in fullscreen mode. Click below to lock fullscreen and resume.'
              : 'Leaving fullscreen or switching tabs/windows is prohibited and has been logged as a violation. Reaching 3 strikes automatically locks and submits your exam.'}
          </p>

          <div className="border border-[#453027] bg-[#453027]/25 p-3 font-mono text-xs text-[#FFFFFF]">
            Strikes remaining:{' '}
            <span className="font-bold text-[#FF6D29]">
              {Math.max(0, EXAM_CONFIG.maxViolations - violations)}
            </span>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            {isFullscreenBlock ? (
              <button
                type="button"
                onClick={onReturnFullscreen}
                className="border border-[#FF6D29] bg-[#FF6D29] px-5 py-2.5 text-xs font-bold text-[#161316] hover:bg-[#FFFFFF] hover:border-[#FFFFFF]"
              >
                Return to Fullscreen
              </button>
            ) : (
              <button
                type="button"
                onClick={onDismissFocus}
                className="border border-[#FF6D29] bg-[#FF6D29] px-5 py-2.5 text-xs font-bold text-[#161316] hover:bg-[#FFFFFF] hover:border-[#FFFFFF]"
              >
                Acknowledge &amp; Resume Exam
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
