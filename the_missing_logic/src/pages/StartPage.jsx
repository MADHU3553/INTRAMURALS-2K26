import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import LogicCanvasBackground from '../components/LogicCanvasBackground';
import { EXAM_CONFIG } from '../config/examConfig';
import { loadExamState, saveStartTime, setFormConfirmed } from '../utils/storage';

export default function StartPage() {
  const navigate = useNavigate();
  const [examState] = useState(() => loadExamState());
  const [checked, setChecked] = useState(examState.formConfirmed);
  const [fsError, setFsError] = useState('');

  useEffect(() => {
    if (examState.locked) {
      navigate('/done', { replace: true });
    }
  }, [examState.locked, navigate]);

  const handleCheckbox = (e) => {
    const val = e.target.checked;
    setChecked(val);
    setFormConfirmed(val);
  };

  const handleStartExam = async () => {
    if (!checked && !examState.startTime) return;
    setFsError('');

    try {
      if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      }
    } catch {
      setFsError('Fullscreen permission was blocked by the browser. Please allow fullscreen to continue.');
      return;
    }

    if (!examState.startTime) {
      saveStartTime(Date.now());
    }
    navigate('/exam');
  };

  const hasActiveSession = Boolean(examState.startTime && !examState.locked);

  return (
    <div className="min-h-screen bg-[#161316] text-[#FFFFFF]">
      {/* Section 1: Hero with Mobile-Safe Full Poster + Desktop Widescreen Cover */}
      <section className="relative z-10 flex min-h-[100dvh] flex-col justify-between border-b border-[#453027] bg-[#161316] sm:justify-end">
        {/* Desktop Full-Bleed Poster */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden bg-cover bg-center bg-no-repeat sm:block"
          style={{ backgroundImage: "url('/poster.jpg')" }}
        />

        {/* Mobile Full Uncropped Poster */}
        <div className="flex flex-1 items-center justify-center bg-[#161316] pt-4 sm:hidden">
          <img
            src="/poster.jpg"
            alt="The Missing Logic"
            className="w-full max-h-[65dvh] object-contain"
          />
        </div>

        <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-col items-center justify-end px-4 py-5 sm:pb-6 sm:pt-0">
          <div className="flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row sm:gap-4">
            <a
              href="#registration-section"
              className="w-full border border-[#FF6D29] bg-[#FF6D29] px-6 py-3 text-center text-sm font-bold text-[#161316] hover:border-[#FFFFFF] hover:bg-[#FFFFFF] sm:w-auto sm:px-7"
            >
              Register &amp; Start ↓
            </a>
            {hasActiveSession && (
              <button
                type="button"
                onClick={handleStartExam}
                className="w-full border border-[#FFFFFF] bg-[#161316] px-6 py-3 text-sm font-semibold text-[#FFFFFF] hover:border-[#FF6D29] hover:text-[#FF6D29] sm:w-auto"
              >
                Resume Active Event →
              </button>
            )}
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="relative z-10 border-t border-[#453027] bg-[#161316]/90 px-4 py-3 sm:px-5">
          <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-1 text-center text-xs text-[#BABABA] sm:flex-row">
            <span>Max Violations: {EXAM_CONFIG.maxViolations}</span>
            <a href="#registration-section" className="font-medium text-[#FF6D29] hover:underline">
              Scroll down for Registration Form ↓
            </a>
          </div>
        </div>
      </section>

      {/* Section 2: Embedded Registration Form & Start Gate */}
      <main id="registration-section" className="relative px-3 py-8 sm:px-4 sm:py-12">
        <LogicCanvasBackground />

        <div className="relative z-10 mx-auto max-w-5xl space-y-4 sm:space-y-6">
          {/* Embedded Google Form (iframe) */}
          <section className="border border-[#453027] bg-[#161316]/90 p-1.5 sm:p-3">
            <iframe
              title="Initial Registration Form"
              src={EXAM_CONFIG.initialFormEmbedUrl}
              className="h-[500px] w-full border border-[#453027] bg-[#161316] sm:h-[560px]"
              loading="lazy"
            >
              Loading registration form...
            </iframe>
          </section>

          {/* Confirmation & Start Event Gate */}
          <section className="border border-[#FF6D29] bg-[#161316]/90 p-4 sm:p-6">
            <div className="space-y-4">
              {!hasActiveSession && (
                <label className="flex cursor-pointer items-center gap-3 border border-[#453027] bg-[#453027]/25 px-3.5 py-3 hover:border-[#FF6D29] sm:px-4">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={handleCheckbox}
                    className="h-4 w-4 shrink-0 accent-[#FF6D29]"
                  />
                  <span className="text-sm font-medium text-[#FFFFFF]">
                    I have submitted the Initial Form
                  </span>
                </label>
              )}

              {fsError && (
                <div className="border border-[#FF6D29] bg-[#453027]/60 px-4 py-2.5 text-xs text-[#FF6D29]">
                  {fsError}
                </div>
              )}

              <div className="flex flex-col items-stretch justify-between gap-3 pt-1 sm:flex-row sm:items-center sm:gap-4">
                <span className="text-xs text-[#BABABA]">
                  {hasActiveSession
                    ? 'Active session found — your progress is preserved.'
                    : 'The 45-minute timer starts when you enter fullscreen.'}
                </span>
                <button
                  type="button"
                  disabled={!checked && !hasActiveSession}
                  onClick={handleStartExam}
                  className={`w-full border px-6 py-3 text-sm font-semibold sm:w-auto ${
                    checked || hasActiveSession
                      ? 'border-[#FF6D29] bg-[#FF6D29] text-[#161316] hover:border-[#FFFFFF] hover:bg-[#FFFFFF] cursor-pointer'
                      : 'border-[#453027] bg-[#453027]/30 text-[#BABABA] cursor-not-allowed'
                  }`}
                >
                  {hasActiveSession
                    ? 'Resume Fullscreen Event'
                    : 'Enter Fullscreen & Start Event'}
                </button>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
