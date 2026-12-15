/**
 * Central configuration for "The Missing Logic" (Single 45-Minute Event | 15 Questions | 30 Marks).
 */
export const EXAM_CONFIG = {
  eventTitle: 'THE MISSING LOGIC',
  eventTagline: 'Find the gap. Write the logic. Make it work.',
  durationSeconds: 45 * 60, // 45 minutes
  maxViolations: 3,
  maxScore: 30,

  // Form 1: Initial Registration Form (https://forms.gle/GFR1pN67VFCELjwm6)
  initialFormUrl:
    'https://docs.google.com/forms/d/e/1FAIpQLSd_uttijbN0T_MzXUTeVfYw2GsNF0zMi5LMR-Ky76OPWd3qFQ/viewform',
  initialFormEmbedUrl:
    'https://docs.google.com/forms/d/e/1FAIpQLSd_uttijbN0T_MzXUTeVfYw2GsNF0zMi5LMR-Ky76OPWd3qFQ/viewform?embedded=true',

  // Backup External Form 2 URL (used if Google Apps Script endpoint is not yet set)
  finalFormUrl:
    'https://docs.google.com/forms/d/e/1FAIpQLSdUqUfYDwjBppXU7xGZQGQXUcQfp81aKWUzCFKskBOyGKisPQ/viewform',
  finalFormPrefillKeys: {
    fullName: 'entry.1678347786',
    rollNo: 'entry.487942322',
    email: 'entry.415234638',
    branch: 'entry.1156551139',
    mobile: 'entry.100363023',
    totalScore: 'entry.986004324',
    violations: 'entry.1343347884',
    timeTaken: 'entry.1712831295',
  },

  // Google Apps Script Web App URL for Google Sheet + /admin Leaderboard
  appsScriptUrl:
    'https://script.google.com/macros/s/AKfycbwiMsL4rCWK1z1VovCuHFqTSCuBaS4ew_vwIQ6Et8YM9aIpXAeSQ68ZcmqPrZk9Ugs/exec',

  // Salted SHA-256 hash of organizer admin passcode
  adminPasscodeHash: 'a11ce826790b835906d2c20f935e0a70325c16e2be34cef4db6bf2e3ad3dd6e1',

  storageKeys: {
    startTime: 'tml_exam_start_time',
    answers: 'tml_exam_answers',
    scratchpads: 'tml_exam_scratchpads',
    flagged: 'tml_exam_flagged',
    violations: 'tml_exam_violations',
    violationLog: 'tml_exam_violation_log',
    locked: 'tml_exam_locked',
    finishedAt: 'tml_exam_finished_at',
    lockReason: 'tml_exam_lock_reason',
    formConfirmed: 'tml_initial_form_confirmed',
    sessionId: 'tml_session_id',
    questionOrder: 'tml_exam_question_order',
    optionOrders: 'tml_exam_option_orders',
    currentIndex: 'tml_exam_current_index',
    submittedResult: 'tml_exam_submitted_result',
    adminCache: 'tml_admin_submissions_cache',
  },
};
