import { EXAM_CONFIG } from '../config/examConfig.js';
import { QUESTIONS } from '../data/questions.js';

const { storageKeys } = EXAM_CONFIG;

export function fisherYatesShuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function getOrCreateSessionId() {
  let id = localStorage.getItem(storageKeys.sessionId);
  if (!id) {
    id = `TML-${Math.random().toString(36).slice(2, 6).toUpperCase()}-${Date.now().toString(36).slice(-4).toUpperCase()}`;
    localStorage.setItem(storageKeys.sessionId, id);
  }
  return id;
}

export function ensureRandomizedOrder() {
  const expectedIds = QUESTIONS.map((q) => q.id);

  let questionOrder = null;
  try {
    const raw = localStorage.getItem(storageKeys.questionOrder);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (
        Array.isArray(parsed) &&
        parsed.length === expectedIds.length &&
        expectedIds.every((id) => parsed.includes(id))
      ) {
        questionOrder = parsed;
      }
    }
  } catch {
    questionOrder = null;
  }

  if (!questionOrder) {
    questionOrder = fisherYatesShuffle(expectedIds);
    localStorage.setItem(storageKeys.questionOrder, JSON.stringify(questionOrder));
  }

  let optionOrders = null;
  try {
    const rawOpts = localStorage.getItem(storageKeys.optionOrders);
    if (rawOpts) {
      const parsed = JSON.parse(rawOpts);
      const allValid = QUESTIONS.filter((q) => q.type === 'patch_slot').every(
        (q) =>
          Array.isArray(parsed[q.id]) &&
          parsed[q.id].length === q.options.length &&
          q.options.every((o) => parsed[q.id].includes(o.id))
      );
      if (allValid) optionOrders = parsed;
    }
  } catch {
    optionOrders = null;
  }

  if (!optionOrders) {
    optionOrders = {};
    for (const q of QUESTIONS) {
      if (q.type === 'patch_slot') {
        optionOrders[q.id] = fisherYatesShuffle(q.options.map((o) => o.id));
      }
    }
    localStorage.setItem(storageKeys.optionOrders, JSON.stringify(optionOrders));
  }

  return { questionOrder, optionOrders };
}

export function loadExamState() {
  const startTimeRaw = localStorage.getItem(storageKeys.startTime);
  const answersRaw = localStorage.getItem(storageKeys.answers);
  const scratchpadsRaw = localStorage.getItem(storageKeys.scratchpads);
  const flaggedRaw = localStorage.getItem(storageKeys.flagged);
  const violationsRaw = localStorage.getItem(storageKeys.violations);
  const violationLogRaw = localStorage.getItem(storageKeys.violationLog);
  const lockedRaw = localStorage.getItem(storageKeys.locked);
  const finishedAtRaw = localStorage.getItem(storageKeys.finishedAt);
  const lockReason = localStorage.getItem(storageKeys.lockReason) || '';
  const formConfirmed = localStorage.getItem(storageKeys.formConfirmed) === 'true';
  const currentIndexRaw = localStorage.getItem(storageKeys.currentIndex);

  let answers = {};
  let scratchpads = {};
  let flagged = {};
  let violationLog = [];
  let questionOrder = [];
  let optionOrders = {};

  try {
    if (answersRaw) answers = JSON.parse(answersRaw);
  } catch {
    answers = {};
  }
  try {
    if (scratchpadsRaw) scratchpads = JSON.parse(scratchpadsRaw);
  } catch {
    scratchpads = {};
  }
  try {
    if (flaggedRaw) flagged = JSON.parse(flaggedRaw);
  } catch {
    flagged = {};
  }
  try {
    if (violationLogRaw) violationLog = JSON.parse(violationLogRaw);
  } catch {
    violationLog = [];
  }

  if (startTimeRaw) {
    const ensured = ensureRandomizedOrder();
    questionOrder = ensured.questionOrder;
    optionOrders = ensured.optionOrders;
  }

  return {
    sessionId: getOrCreateSessionId(),
    startTime: startTimeRaw ? Number(startTimeRaw) : null,
    answers,
    scratchpads,
    flagged,
    violations: violationsRaw ? Number(violationsRaw) : 0,
    violationLog,
    locked: lockedRaw === 'true',
    finishedAt: finishedAtRaw ? Number(finishedAtRaw) : null,
    lockReason,
    formConfirmed,
    questionOrder,
    optionOrders,
    currentIndex: currentIndexRaw ? Number(currentIndexRaw) : 0,
  };
}

export function saveStartTime(ts) {
  localStorage.setItem(storageKeys.startTime, String(ts));
  ensureRandomizedOrder();
}

export function saveAnswers(answers) {
  localStorage.setItem(storageKeys.answers, JSON.stringify(answers));
}

export function saveScratchpads(scratchpads) {
  localStorage.setItem(storageKeys.scratchpads, JSON.stringify(scratchpads));
}

export function saveFlagged(flagged) {
  localStorage.setItem(storageKeys.flagged, JSON.stringify(flagged));
}

export function saveViolations(count, log) {
  localStorage.setItem(storageKeys.violations, String(count));
  localStorage.setItem(storageKeys.violationLog, JSON.stringify(log));
}

export function saveCurrentIndex(index) {
  localStorage.setItem(storageKeys.currentIndex, String(index));
}

export function lockExam(reason = 'SUBMITTED') {
  const existingFinishedAt = Number(localStorage.getItem(storageKeys.finishedAt) || 0);
  const finishedAt = existingFinishedAt > 0 ? existingFinishedAt : Date.now();
  localStorage.setItem(storageKeys.locked, 'true');
  localStorage.setItem(storageKeys.lockReason, reason);
  if (!existingFinishedAt) {
    localStorage.setItem(storageKeys.finishedAt, String(finishedAt));
  }
  return finishedAt;
}

export function setFormConfirmed(value) {
  localStorage.setItem(storageKeys.formConfirmed, value ? 'true' : 'false');
}

export function clearExamState() {
  Object.entries(storageKeys).forEach(([name, key]) => {
    if (name !== 'adminCache') {
      localStorage.removeItem(key);
    }
  });
}
