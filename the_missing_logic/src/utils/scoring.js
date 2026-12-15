import { EXAM_CONFIG } from '../config/examConfig.js';
import { QUESTIONS } from '../data/questions.js';
import { hashAnswer, sha256Hex } from './hash.js';

const KNIGHT_MOVES = [
  [2, 1],
  [2, -1],
  [-2, 1],
  [-2, -1],
  [1, 2],
  [1, -2],
  [-1, 2],
  [-1, -2],
];

function evaluateSingleNegativeArray(raw) {
  const cleaned = String(raw || '').replace(/\s+/g, '');
  const match = cleaned.match(/^\[(-?\d+(?:,-?\d+)*)\]$/);
  if (!match) return 'INVALID';
  const nums = match[1].split(',').map((n) => Number(n));
  if (nums.length === 1 && Number.isInteger(nums[0]) && nums[0] < 0) {
    return 'VALID_SINGLE_NEG';
  }
  return 'INVALID';
}

function evaluateFiveKnightsCoverage(raw, boardSize = 5) {
  if (!Array.isArray(raw) || raw.length !== boardSize) return 'INVALID';
  const unique = new Set(raw);
  if (unique.size !== boardSize) return 'INVALID';

  const covered = new Set();
  for (const coord of unique) {
    const [rStr, cStr] = String(coord).split(',');
    const r = Number(rStr);
    const c = Number(cStr);
    if (!Number.isInteger(r) || !Number.isInteger(c) || r < 0 || r >= boardSize || c < 0 || c >= boardSize) {
      return 'INVALID';
    }
    covered.add(`${r},${c}`);
    for (const [dr, dc] of KNIGHT_MOVES) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < boardSize && nc >= 0 && nc < boardSize) {
        covered.add(`${nr},${nc}`);
      }
    }
  }
  return covered.size === boardSize * boardSize ? 'VALID_5X5_COVERAGE' : 'INVALID';
}

export function normalizeAnswer(question, rawAnswer) {
  if (rawAnswer === undefined || rawAnswer === null) return '';

  switch (question.type) {
    case 'patch_slot':
      return String(rawAnswer).trim().toUpperCase();
    case 'arrange':
      if (!Array.isArray(rawAnswer)) return '';
      return rawAnswer.map((v) => String(v || '').trim()).join('');
    case 'numeric':
      return String(rawAnswer).trim();
    case 'array_neg':
      return evaluateSingleNegativeArray(rawAnswer);
    case 'n_horses':
      return evaluateFiveKnightsCoverage(rawAnswer, question.boardSize || 5);
    default:
      return String(rawAnswer).trim();
  }
}

export function isQuestionAnswered(question, rawAnswer) {
  if (rawAnswer === undefined || rawAnswer === null) return false;
  if (question.type === 'arrange') {
    return Array.isArray(rawAnswer) && rawAnswer.length === question.lines.length;
  }
  if (question.type === 'n_horses') {
    return Array.isArray(rawAnswer) && rawAnswer.length === (question.boardSize || 5);
  }
  return String(rawAnswer).trim().length > 0;
}

export function calculateResults(answers = {}, startTime, finishedAt, violations = 0) {
  let totalScore = 0;
  let maxScore = 0;
  let answeredCount = 0;
  let correctCount = 0;

  for (const q of QUESTIONS) {
    maxScore += q.marks;
    if (isQuestionAnswered(q, answers[q.id])) {
      answeredCount += 1;
    }
    const normalized = normalizeAnswer(q, answers[q.id]);
    if (normalized !== '' && hashAnswer(q.id, normalized) === q.answerHash) {
      totalScore += q.marks;
      correctCount += 1;
    }
  }

  const elapsedMs = startTime && finishedAt ? Math.max(0, finishedAt - startTime) : 0;
  const elapsedSeconds = Math.min(
    EXAM_CONFIG.durationSeconds,
    Math.max(0, Math.floor(elapsedMs / 1000))
  );
  const mins = Math.floor(elapsedSeconds / 60);
  const secs = elapsedSeconds % 60;
  const timeTakenFormatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  const payload = `${totalScore}|${timeTakenFormatted}|${violations}`;
  const checksum = sha256Hex(`TML_SIG::${payload}`).slice(0, 8).toUpperCase();
  const summaryCode = `TML-M${totalScore}-T${timeTakenFormatted.replace(':', '')}-S${violations}-${checksum}`;

  return {
    totalScore,
    maxScore,
    answeredCount,
    correctCount,
    totalQuestions: QUESTIONS.length,
    timeTakenFormatted,
    elapsedSeconds,
    violations,
    summaryCode,
  };
}
