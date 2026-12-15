import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import LogicCanvasBackground from '../components/LogicCanvasBackground';
import ProctorOverlay from '../components/ProctorOverlay';
import ArrangeCard from '../components/questions/ArrangeCard';
import ArrayTextCard from '../components/questions/ArrayTextCard';
import McqCard from '../components/questions/McqCard';
import NHorsesCard from '../components/questions/NHorsesCard';
import NumericCard from '../components/questions/NumericCard';
import { EXAM_CONFIG } from '../config/examConfig';
import { QUESTIONS } from '../data/questions';
import { useExamProctoring } from '../hooks/useExamProctoring';
import { isQuestionAnswered } from '../utils/scoring';
import {
  ensureRandomizedOrder,
  loadExamState,
  lockExam,
  saveAnswers,
  saveCurrentIndex,
  saveViolations,
} from '../utils/storage';

function formatCountdown(seconds) {
  const safe = Math.max(0, seconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function ExamPage() {
  const navigate = useNavigate();
  const [initialState] = useState(() => loadExamState());

  const [{ questionOrder, optionOrders }] = useState(() => {
    if (initialState.questionOrder && initialState.questionOrder.length === QUESTIONS.length) {
      return {
        questionOrder: initialState.questionOrder,
        optionOrders: initialState.optionOrders,
      };
    }
    return ensureRandomizedOrder();
  });

  const [answers, setAnswers] = useState(initialState.answers);
  const [currentIndex, setCurrentIndex] = useState(() => {
    const idx = initialState.currentIndex || 0;
    return idx >= 0 && idx < QUESTIONS.length ? idx : 0;
  });
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);

  const orderedQuestions = useMemo(() => {
    const map = Object.fromEntries(QUESTIONS.map((q) => [q.id, q]));
    return questionOrder.map((id) => map[id]).filter(Boolean);
  }, [questionOrder]);

  const computeRemaining = useCallback(() => {
    if (!initialState.startTime) return 0;
    const endTime = initialState.startTime + EXAM_CONFIG.durationSeconds * 1000;
    return Math.max(0, Math.ceil((endTime - Date.now()) / 1000));
  }, [initialState.startTime]);

  const [secondsLeft, setSecondsLeft] = useState(computeRemaining);

  useEffect(() => {
    if (initialState.locked) {
      navigate('/done', { replace: true });
      return;
    }
    if (!initialState.startTime) {
      navigate('/', { replace: true });
      return;
    }
    if ((initialState.violations || 0) >= EXAM_CONFIG.maxViolations) {
      lockExam('VIOLATION_LIMIT');
      navigate('/done', { replace: true });
    }
  }, [initialState.locked, initialState.startTime, initialState.violations, navigate]);

  const finishAndLock = useCallback(
    (reason) => {
      lockExam(reason);
      if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
      navigate('/done', { replace: true });
    },
    [navigate]
  );

  useEffect(() => {
    if (!initialState.startTime || initialState.locked) return;

    const tick = () => {
      const rem = computeRemaining();
      setSecondsLeft(rem);
      if (rem <= 0) {
        finishAndLock('TIME_EXPIRED');
      }
    };

    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [initialState.startTime, initialState.locked, computeRemaining, finishAndLock]);

  const {
    violations,
    blockReason,
    requestFullscreenAndResume,
    dismissFocusWarning,
  } = useExamProctoring({
    enabled: Boolean(initialState.startTime && !initialState.locked),
    initialViolations: initialState.violations,
    initialLog: initialState.violationLog,
    onViolationUpdate: (count, log) => saveViolations(count, log),
    onMaxViolationsReached: () => finishAndLock('VIOLATION_LIMIT'),
  });

  const handleAnswerChange = (questionId, valOrUpdater) => {
    setAnswers((prev) => {
      const nextVal =
        typeof valOrUpdater === 'function' ? valOrUpdater(prev[questionId]) : valOrUpdater;
      const next = { ...prev, [questionId]: nextVal };
      saveAnswers(next);
      return next;
    });
  };

  const goToIndex = (idx) => {
    setCurrentIndex(idx);
    saveCurrentIndex(idx);
  };

  const totalAnswered = useMemo(
    () => orderedQuestions.filter((q) => isQuestionAnswered(q, answers[q.id])).length,
    [orderedQuestions, answers]
  );

  const currentQuestion = orderedQuestions[currentIndex] || null;
  const isTimeCritical = secondsLeft <= 300;
  const isCompactQuestion =
    Boolean(currentQuestion) &&
    (currentQuestion.type === 'array_neg' ||
      (currentQuestion.type === 'numeric' &&
        !currentQuestion.image &&
        !currentQuestion.visualType &&
        !currentQuestion.code &&
        !Array.isArray(currentQuestion.specs)));

  if (!initialState.startTime || initialState.locked || !currentQuestion) {
    return null;
  }

  return (
    <div className="relative flex min-h-screen flex-col select-none bg-[#161316] text-[#FFFFFF]">
      <LogicCanvasBackground />

      {/* Blocking Security Overlay */}
      <ProctorOverlay
        blockReason={blockReason}
        violations={violations}
        onReturnFullscreen={requestFullscreenAndResume}
        onDismissFocus={dismissFocusWarning}
      />

      {/* Final Submit Confirmation Modal */}
      {showSubmitConfirm && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#161316]/90 p-4">
          <div className="w-full max-w-md border border-[#FF6D29] bg-[#161316]">
            <div className="border-b border-[#453027] bg-[#453027]/45 px-5 py-3 text-sm font-semibold text-[#FF6D29]">
              Confirm Final Submission
            </div>
            <div className="space-y-4 p-5">
              <p className="text-sm text-[#BABABA]">
                You have answered <strong className="text-[#FF6D29]">{totalAnswered}</strong> of{' '}
                <strong className="text-[#FFFFFF]">{orderedQuestions.length}</strong> challenges.
                Once submitted, your exam will be locked.
              </p>
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowSubmitConfirm(false)}
                  className="border border-[#453027] bg-[#161316] px-4 py-2 text-xs font-semibold text-[#BABABA] hover:border-[#FFFFFF] hover:text-[#FFFFFF]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => finishAndLock('USER_SUBMITTED')}
                  className="border border-[#FF6D29] bg-[#FF6D29] px-4 py-2 text-xs font-bold text-[#161316] hover:border-[#FFFFFF] hover:bg-[#FFFFFF]"
                >
                  Lock &amp; Submit
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Responsive Header Bar */}
      <header className="sticky top-0 z-30 border-b border-[#453027] bg-[#161316]/95">
        <div className="mx-auto flex w-full max-w-[1220px] flex-wrap items-center justify-between gap-2 px-3 py-2.5 sm:gap-4 sm:px-6 sm:py-3.5">
          <div className="flex items-center">
            <span className="bg-[#FF6D29] px-2.5 py-1 text-xs font-bold tracking-wide text-[#161316] sm:px-3.5 sm:py-1.5 sm:text-sm">
              The Missing Logic
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-3">
            {/* Strike Indicator */}
            <div className="flex items-center gap-1.5 border border-[#453027] bg-[#161316] px-2 py-1 sm:gap-2 sm:px-3 sm:py-1.5">
              <span className="text-[11px] font-medium text-[#BABABA] sm:text-sm">
                Strikes
              </span>
              {Array.from({ length: EXAM_CONFIG.maxViolations }).map((_, i) => (
                <span
                  key={i}
                  className={`h-2.5 w-2.5 border sm:h-3 sm:w-3.5 ${
                    i < violations
                      ? 'border-[#FF6D29] bg-[#FF6D29]'
                      : 'border-[#453027] bg-[#453027]/30'
                  }`}
                />
              ))}
              <span className="ml-0.5 font-mono text-xs font-bold text-[#FFFFFF] sm:text-sm">
                {violations}/{EXAM_CONFIG.maxViolations}
              </span>
            </div>

            {/* 45-Minute Countdown Timer */}
            <div
              className={`border px-2.5 py-1 font-mono text-xs font-bold sm:px-3.5 sm:py-1.5 sm:text-base ${
                isTimeCritical
                  ? 'border-[#FF6D29] bg-[#FF6D29] text-[#161316]'
                  : 'border-[#453027] bg-[#453027]/40 text-[#FF6D29]'
              }`}
            >
              {formatCountdown(secondsLeft)}
            </div>

            <button
              type="button"
              onClick={() => setShowSubmitConfirm(true)}
              className="border border-[#FF6D29] bg-[#FF6D29] px-3 py-1.5 text-xs font-bold text-[#161316] hover:border-[#FFFFFF] hover:bg-[#FFFFFF] sm:px-5 sm:py-2 sm:text-sm"
            >
              Finish
            </button>
          </div>
        </div>
      </header>

      {/* Main Interactive Arena — clean mobile margins, ~80% desktop container */}
      <main
        className={`relative z-10 mx-auto flex w-full max-w-[1220px] flex-1 flex-col justify-center gap-3 px-3 py-3 sm:gap-4 sm:px-6 sm:py-5 ${
          blockReason ? 'pointer-events-none blur-sm' : ''
        }`}
      >
        <div className={`mx-auto w-full space-y-4 ${isCompactQuestion ? 'max-w-[760px]' : ''}`}>
          {currentQuestion.type === 'patch_slot' && (
            <McqCard
              question={currentQuestion}
              displayNumber={currentIndex + 1}
              totalQuestions={orderedQuestions.length}
              optionOrder={optionOrders[currentQuestion.id]}
              value={answers[currentQuestion.id] || ''}
              onChange={(val) => handleAnswerChange(currentQuestion.id, val)}
            />
          )}

          {currentQuestion.type === 'arrange' && (
            <ArrangeCard
              question={currentQuestion}
              displayNumber={currentIndex + 1}
              totalQuestions={orderedQuestions.length}
              value={answers[currentQuestion.id] || []}
              onChange={(val) => handleAnswerChange(currentQuestion.id, val)}
            />
          )}

          {currentQuestion.type === 'numeric' && (
            <NumericCard
              question={currentQuestion}
              displayNumber={currentIndex + 1}
              totalQuestions={orderedQuestions.length}
              value={answers[currentQuestion.id] || ''}
              onChange={(val) => handleAnswerChange(currentQuestion.id, val)}
            />
          )}

          {currentQuestion.type === 'array_neg' && (
            <ArrayTextCard
              question={currentQuestion}
              displayNumber={currentIndex + 1}
              totalQuestions={orderedQuestions.length}
              value={answers[currentQuestion.id] || ''}
              onChange={(val) => handleAnswerChange(currentQuestion.id, val)}
            />
          )}

          {currentQuestion.type === 'n_horses' && (
            <NHorsesCard
              question={currentQuestion}
              displayNumber={currentIndex + 1}
              totalQuestions={orderedQuestions.length}
              value={answers[currentQuestion.id] || []}
              onChange={(val) => handleAnswerChange(currentQuestion.id, val)}
            />
          )}

          {/* Footer Dock — Clean without Flag for Review, rail-aligned with active frame */}
          <div className="flex items-center justify-between gap-2 border border-[#453027] bg-[#161316]/95 px-3.5 py-2.5 sm:px-6 sm:py-3.5">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => goToIndex(Math.max(0, currentIndex - 1))}
              className={`border px-4 py-2 text-xs font-semibold sm:px-5 sm:py-2.5 sm:text-sm ${
                currentIndex === 0
                  ? 'border-[#453027]/50 bg-[#161316] text-[#BABABA]/40 cursor-not-allowed'
                  : 'border-[#453027] bg-[#453027]/30 text-[#FFFFFF] hover:border-[#FF6D29]'
              }`}
            >
              ← Previous
            </button>

            {currentIndex < orderedQuestions.length - 1 ? (
              <button
                type="button"
                onClick={() => goToIndex(Math.min(orderedQuestions.length - 1, currentIndex + 1))}
                className="border border-[#FF6D29] bg-[#FF6D29] px-5 py-2 text-xs font-bold text-[#161316] hover:border-[#FFFFFF] hover:bg-[#FFFFFF] sm:px-6 sm:py-2.5 sm:text-sm"
              >
                Next →
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setShowSubmitConfirm(true)}
                className="border border-[#FF6D29] bg-[#FF6D29] px-5 py-2 text-xs font-bold text-[#161316] hover:border-[#FFFFFF] hover:bg-[#FFFFFF] sm:px-6 sm:py-2.5 sm:text-sm"
              >
                Finish &amp; Submit →
              </button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
