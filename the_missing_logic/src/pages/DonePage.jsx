import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import LogicCanvasBackground from '../components/LogicCanvasBackground';
import { EXAM_CONFIG } from '../config/examConfig';
import { calculateResults } from '../utils/scoring';
import { loadExamState, lockExam } from '../utils/storage';

async function postWithBackoff(url, payload, maxAttempts = 4) {
  let lastError = 'Submission failed. Please retry or use the link below.';
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timeoutId = controller ? setTimeout(() => controller.abort(), 9000) : null;
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload),
        signal: controller ? controller.signal : undefined,
      });
      if (!res.ok) {
        lastError = `Server busy (HTTP ${res.status}). Retrying or please click submit again.`;
      } else {
        let json;
        try {
          json = await res.json();
        } catch {
          return {
            ok: false,
            fatal: true,
            error:
              'Backend configuration error: ensure Apps Script is deployed with access set to Anyone.',
          };
        }
        if (json.ok) {
          return { ok: true };
        }
        lastError = json.error || lastError;
      }
    } catch {
      lastError = 'Network timeout or high traffic while saving result. Please retry.';
    } finally {
      if (timeoutId) clearTimeout(timeoutId);
    }

    if (attempt < maxAttempts) {
      const jitterMs = attempt * 1500 + Math.floor(Math.random() * 2000);
      await new Promise((resolve) => setTimeout(resolve, jitterMs));
    }
  }
  return { ok: false, error: lastError };
}

function buildPrefilledFormUrl(results, participant = {}) {
  const keys = EXAM_CONFIG.finalFormPrefillKeys;
  if (!keys) return EXAM_CONFIG.finalFormUrl;

  const params = new URLSearchParams();
  params.set('usp', 'pp_url');
  const fullName = String(participant.fullName || '').trim();
  const rollNo = String(participant.rollNo || '').trim().toUpperCase();
  const email = String(participant.email || '').trim();
  const branch = String(participant.branch || '').trim().toUpperCase();
  const mobile = String(participant.mobile || '').trim();

  if (keys.fullName && fullName) params.set(keys.fullName, fullName);
  if (keys.rollNo && rollNo) params.set(keys.rollNo, rollNo);
  if (keys.email && email) params.set(keys.email, email);
  if (keys.branch && branch) params.set(keys.branch, branch);
  if (keys.mobile && mobile) params.set(keys.mobile, mobile);
  if (keys.totalScore) params.set(keys.totalScore, String(results.totalScore));
  if (keys.violations) params.set(keys.violations, String(results.violations));
  if (keys.timeTaken) params.set(keys.timeTaken, String(results.timeTakenFormatted || '00:00'));

  const separator = EXAM_CONFIG.finalFormUrl.includes('?') ? '&' : '?';
  return `${EXAM_CONFIG.finalFormUrl}${separator}${params.toString()}`;
}

export default function DonePage() {
  const navigate = useNavigate();

  const [state] = useState(() => {
    const loaded = loadExamState();
    if (loaded.startTime && !loaded.locked) {
      const finishedAt = lockExam('DIRECT_FINISH');
      return { ...loaded, locked: true, finishedAt };
    }
    return { ...loaded, finishedAt: loaded.finishedAt || Date.now() };
  });

  const [formData, setFormData] = useState({
    fullName: '',
    rollNo: '',
    email: '',
    year: '',
    branch: '',
    section: '',
    mobile: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submittedRecord, setSubmittedRecord] = useState(() => {
    try {
      const raw = localStorage.getItem(EXAM_CONFIG.storageKeys.submittedResult);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (!state.startTime) {
      navigate('/', { replace: true });
    }
  }, [state.startTime, navigate]);

  const results = useMemo(
    () =>
      calculateResults(
        state.answers,
        state.startTime,
        state.finishedAt,
        state.violations
      ),
    [state.answers, state.startTime, state.finishedAt, state.violations]
  );

  const prefilledBackupFormUrl = useMemo(
    () => buildPrefilledFormUrl(results, submittedRecord || formData),
    [results, formData, submittedRecord]
  );

  const handleFieldChange = (field, val) => {
    setFormData((prev) => ({ ...prev, [field]: val }));
  };

  const handleOfficialSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');

    if (
      !formData.fullName.trim() ||
      !formData.rollNo.trim() ||
      !formData.email.trim() ||
      !formData.year.trim() ||
      !formData.branch.trim() ||
      !formData.section.trim() ||
      !formData.mobile.trim()
    ) {
      setSubmitError('Please fill in all participant details before submitting.');
      return;
    }

    const payload = {
      submittedAt: new Date().toISOString(),
      fullName: formData.fullName.trim(),
      rollNo: formData.rollNo.trim().toUpperCase(),
      email: formData.email.trim(),
      year: formData.year.trim(),
      branch: formData.branch.trim().toUpperCase(),
      section: formData.section.trim().toUpperCase(),
      mobile: formData.mobile.trim(),
      totalScore: results.totalScore,
      maxScore: results.maxScore,
      violations: results.violations,
      timeTakenFormatted: results.timeTakenFormatted,
      elapsedSeconds: results.elapsedSeconds,
      verificationCode: results.summaryCode,
      sessionId: state.sessionId,
    };

    setSubmitting(true);
    try {
      if (EXAM_CONFIG.appsScriptUrl) {
        const result = await postWithBackoff(EXAM_CONFIG.appsScriptUrl, payload);
        if (!result.ok) {
          setSubmitError(result.error || 'Submission failed. Please retry or use the link below.');
          setSubmitting(false);
          return;
        }
      }

      // Cache locally for instant confirmation & local admin preview (allow re-exam/duplicate Roll Nos)
      localStorage.setItem(EXAM_CONFIG.storageKeys.submittedResult, JSON.stringify(payload));
      try {
        const rawCache = localStorage.getItem(EXAM_CONFIG.storageKeys.adminCache);
        const list = rawCache ? JSON.parse(rawCache) : [];
        localStorage.setItem(
          EXAM_CONFIG.storageKeys.adminCache,
          JSON.stringify([payload, ...(Array.isArray(list) ? list : [])])
        );
      } catch {
        // Ignore cache write errors
      }

      setSubmittedRecord(payload);
      window.location.assign(buildPrefilledFormUrl(results, payload));
    } catch {
      setSubmitError('Network error while saving result. Please retry.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!state.startTime) return null;

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-[#161316] px-3 py-6 text-[#FFFFFF] sm:px-4 sm:py-10">
      <LogicCanvasBackground />

      <div className="logic-panel relative z-10 w-full max-w-xl">
        <div className="flex items-center justify-between border-b border-[#453027] bg-[#453027]/35 px-4 py-3.5 sm:px-6 sm:py-4">
          <h1 className="text-base font-bold text-[#FFFFFF] sm:text-lg">Exam Completed</h1>
          <span className="font-mono text-xs text-[#FF6D29]">LOCKED</span>
        </div>

        <div className="space-y-5 p-4 sm:space-y-6 sm:p-6">
          {/* Locked Metrics: Marks, Strikes, Time Taken */}
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            <div className="border border-[#FF6D29] bg-[#161316] p-2.5 text-center sm:p-4">
              <p className="text-[11px] font-medium text-[#BABABA] sm:text-xs">Marks</p>
              <p className="mt-1 font-mono text-lg font-bold text-[#FF6D29] sm:mt-1.5 sm:text-2xl">
                {results.totalScore}
                <span className="text-xs font-normal text-[#BABABA] sm:text-sm">/{results.maxScore}</span>
              </p>
            </div>

            <div className="border border-[#453027] bg-[#161316] p-2.5 text-center sm:p-4">
              <p className="text-[11px] font-medium text-[#BABABA] sm:text-xs">Strikes</p>
              <p className="mt-1 font-mono text-lg font-bold text-[#FFFFFF] sm:mt-1.5 sm:text-2xl">
                {results.violations}
                <span className="text-xs font-normal text-[#BABABA] sm:text-sm">
                  /{EXAM_CONFIG.maxViolations}
                </span>
              </p>
            </div>

            <div className="border border-[#453027] bg-[#161316] p-2.5 text-center sm:p-4">
              <p className="text-[11px] font-medium text-[#BABABA] sm:text-xs">Time Taken</p>
              <p className="mt-1 font-mono text-lg font-bold text-[#FFFFFF] sm:mt-1.5 sm:text-2xl">
                {results.timeTakenFormatted}
              </p>
            </div>
          </div>

          {submittedRecord ? (
            <div className="space-y-4 border border-[#FF6D29] bg-[#453027]/25 p-5">
              <div className="font-mono text-xs font-bold text-[#FF6D29]">
                OFFICIAL SUBMISSION RECORDED ✓
              </div>
              <div className="grid grid-cols-1 gap-2 text-xs text-[#BABABA] sm:grid-cols-2">
                <div>
                  Name: <strong className="text-[#FFFFFF]">{submittedRecord.fullName}</strong>
                </div>
                <div>
                  Roll No: <strong className="text-[#FFFFFF]">{submittedRecord.rollNo}</strong>
                </div>
                <div>
                  Academic:{' '}
                  <strong className="text-[#FFFFFF]">
                    {[submittedRecord.year, submittedRecord.branch, submittedRecord.section]
                      .filter(Boolean)
                      .join(' · ')}
                  </strong>
                </div>
                <div>
                  Mobile: <strong className="text-[#FFFFFF]">{submittedRecord.mobile}</strong>
                </div>
              </div>
              <a
                href={prefilledBackupFormUrl}
                className="inline-flex w-full items-center justify-center border border-[#FF6D29] bg-[#FF6D29] px-5 py-3 text-sm font-bold text-[#161316] hover:border-[#FFFFFF] hover:bg-[#FFFFFF]"
              >
                Continue to Google Form →
              </a>
            </div>
          ) : (
            <form onSubmit={handleOfficialSubmit} className="space-y-3">
              <p className="text-xs text-[#BABABA]">
                Your Marks, Strikes, and Time Taken are locked above. Enter your details below to
                submit your official entry to the leaderboard.
              </p>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  placeholder="Full Name"
                  value={formData.fullName}
                  onChange={(e) => handleFieldChange('fullName', e.target.value)}
                  className="border border-[#453027] bg-[#161316] px-3.5 py-2.5 text-sm text-[#FFFFFF] placeholder:text-[#BABABA]/50 focus:border-[#FF6D29] focus:outline-none"
                />
                <input
                  type="text"
                  required
                  placeholder="Roll No"
                  value={formData.rollNo}
                  onChange={(e) => handleFieldChange('rollNo', e.target.value)}
                  className="border border-[#453027] bg-[#161316] px-3.5 py-2.5 font-mono text-sm uppercase text-[#FFFFFF] placeholder:normal-case placeholder:text-[#BABABA]/50 focus:border-[#FF6D29] focus:outline-none"
                />
                <input
                  type="email"
                  required
                  placeholder="Email"
                  value={formData.email}
                  onChange={(e) => handleFieldChange('email', e.target.value)}
                  className="border border-[#453027] bg-[#161316] px-3.5 py-2.5 text-sm text-[#FFFFFF] placeholder:text-[#BABABA]/50 focus:border-[#FF6D29] focus:outline-none"
                />
                <input
                  type="tel"
                  required
                  placeholder="Mobile Number"
                  value={formData.mobile}
                  onChange={(e) => handleFieldChange('mobile', e.target.value)}
                  className="border border-[#453027] bg-[#161316] px-3.5 py-2.5 font-mono text-sm text-[#FFFFFF] placeholder:font-sans placeholder:text-[#BABABA]/50 focus:border-[#FF6D29] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <select
                  required
                  value={formData.year}
                  onChange={(e) => handleFieldChange('year', e.target.value)}
                  className={`border border-[#453027] bg-[#161316] px-3.5 py-2.5 text-sm focus:border-[#FF6D29] focus:outline-none ${
                    formData.year ? 'text-[#FFFFFF]' : 'text-[#BABABA]/60'
                  }`}
                >
                  <option value="" disabled>
                    Select Year
                  </option>
                  <option value="1st Year" className="bg-[#161316] text-[#FFFFFF]">
                    1st Year
                  </option>
                  <option value="2nd Year" className="bg-[#161316] text-[#FFFFFF]">
                    2nd Year
                  </option>
                  <option value="3rd Year" className="bg-[#161316] text-[#FFFFFF]">
                    3rd Year
                  </option>
                  <option value="4th Year" className="bg-[#161316] text-[#FFFFFF]">
                    4th Year
                  </option>
                </select>
                <input
                  type="text"
                  required
                  placeholder="Branch (e.g. CSE)"
                  value={formData.branch}
                  onChange={(e) => handleFieldChange('branch', e.target.value)}
                  className="border border-[#453027] bg-[#161316] px-3.5 py-2.5 text-sm uppercase text-[#FFFFFF] placeholder:normal-case placeholder:text-[#BABABA]/50 focus:border-[#FF6D29] focus:outline-none"
                />
                <input
                  type="text"
                  required
                  placeholder="Section (e.g. A)"
                  value={formData.section}
                  onChange={(e) => handleFieldChange('section', e.target.value)}
                  className="border border-[#453027] bg-[#161316] px-3.5 py-2.5 text-sm uppercase text-[#FFFFFF] placeholder:normal-case placeholder:text-[#BABABA]/50 focus:border-[#FF6D29] focus:outline-none"
                />
              </div>

              {submitError && (
                <div className="border border-[#FF6D29] bg-[#453027]/40 px-3.5 py-2 text-xs text-[#FF6D29]">
                  {submitError}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full border border-[#FF6D29] bg-[#FF6D29] px-5 py-3 text-sm font-bold text-[#161316] hover:border-[#FFFFFF] hover:bg-[#FFFFFF] disabled:opacity-60"
              >
                {submitting ? 'Submitting...' : 'Submit Official Entry'}
              </button>
            </form>
          )}

          {!submittedRecord && (
            <div className="flex items-center justify-end border-t border-[#453027]/60 pt-4 text-xs">
              <a
                href={prefilledBackupFormUrl}
                className="font-semibold text-[#FF6D29] hover:underline"
              >
                Direct Google Form Link ↗
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
