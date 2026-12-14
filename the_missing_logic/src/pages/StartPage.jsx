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
      {/* Section 1: Full-Viewport Hero with Widescreen Poster Background */}
      <section
        className="relative z-10 flex min-h-screen flex-col justify-end border-b border-[#453027] bg-[#161316] bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/poster.jpg')" }}
      >
        <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-col items-center justify-end px-4 pb-6">
          <div className="flex flex-wrap items-center justify-center gap-4">
            <a
              href="#registration-section"
              className="border border-[#FF6D29] bg-[#FF6D29] px-7 py-3 text-sm font-bold text-[#161316] hover:border-[#FFFFFF] hover:bg-[#FFFFFF]"
            >
              Register &amp; Start ↓
            </a>
            {hasActiveSession && (
              <button
                type="button"
                onClick={handleStartExam}
                className="border border-[#FFFFFF] bg-[#161316] px-6 py-3 text-sm font-semibold text-[#FFFFFF] hover:border-[#FF6D29] hover:text-[#FF6D29]"
              >
                Resume Active Event →
              </button>
            )}
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="relative z-10 border-t border-[#453027] bg-[#161316]/90 px-5 py-3">
          <div className="mx-auto flex max-w-5xl items-center justify-between text-xs text-[#BABABA]">
            <span>Max Violations: {EXAM_CONFIG.maxViolations}</span>
            <a href="#registration-section" className="font-medium text-[#FF6D29] hover:underline">
              Scroll down for Registration Form ↓
            </a>
          </div>
        </div>
      </section>

      {/* Section 2: Embedded Registration Form & Start Gate */}
      <main id="registration-section" className="relative px-4 py-12">
        <LogicCanvasBackground />

        <div className="relative z-10 mx-auto max-w-5xl space-y-6">
          {/* Embedded Google Form (iframe) */}
          <section className="border border-[#453027] bg-[#161316]/90 p-3">
            <iframe
              title="Initial Registration Form"
              src={EXAM_CONFIG.initialFormEmbedUrl}
              className="h-[560px] w-full border border-[#453027] bg-[#161316]"
              loading="lazy"
            >
              Loading registration form...
            </iframe>
          </section>

          {/* Confirmation & Start Exam Gate */}
          <section className="border border-[#FF6D29] bg-[#161316]/90 p-6">
            <div className="space-y-4">
              {!hasActiveSession && (
                <label className="flex cursor-pointer items-center gap-3 border border-[#453027] bg-[#453027]/25 px-4 py-3 hover:border-[#FF6D29]">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={handleCheckbox}
                    className="h-4 w-4 accent-[#FF6D29]"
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

              <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                <span className="text-xs text-[#BABABA]">
                  {hasActiveSession
                    ? 'Active session found — your progress is preserved.'
                    : 'The 45-minute timer starts when you enter fullscreen.'}
                </span>
                <button
                  type="button"
                  disabled={!checked && !hasActiveSession}
                  onClick={handleStartExam}
                  className={`border px-6 py-3 text-sm font-semibold ${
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
