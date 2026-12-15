/**
 * Google Apps Script for "The Missing Logic" — Leaderboard & Submission Backend
 *
 * SETUP:
 * 1. Open your Google Sheet -> Extensions -> Apps Script.
 * 2. Paste this entire file and save.
 * 3. Click Deploy -> New deployment -> Web app:
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 4. Copy the Web App URL into `src/config/examConfig.js` -> `appsScriptUrl`.
 */

const SHEET_NAME = 'Leaderboard';
const ADMIN_PASSCODE = 'ACM2K26';

function getOrCreateSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.appendRow([
      'Timestamp',
      'Full Name',
      'Roll No',
      'Email',
      'Year',
      'Branch',
      'Section',
      'Mobile',
      'Marks',
      'Max Marks',
      'Strikes',
      'Time Taken',
      'Elapsed Seconds',
      'Verification Code',
      'Session ID',
    ]);
  }
  return sheet;
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    // Queue concurrent submissions safely for simultaneous participants
    lock.waitLock(20000);
    const rawBody = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    const data = JSON.parse(rawBody);
    const sheet = getOrCreateSheet();

    const rollNoUpper = String(data.rollNo || '').trim().toUpperCase();
    const mobileStr = String(data.mobile || '').trim();
    const timeStr = String(data.timeTakenFormatted || '00:00').trim();

    // Duplicate Roll Nos are accepted to support re-exams or recovery attempts
    // Prefix mobile & MM:SS time with apostrophe so Google Sheets stores plain text instead of Date/Number
    sheet.appendRow([
      new Date().toISOString(),
      String(data.fullName || '').trim(),
      rollNoUpper,
      String(data.email || '').trim(),
      String(data.year || '').trim(),
      String(data.branch || '').trim(),
      String(data.section || '').trim(),
      mobileStr ? "'" + mobileStr : '',
      Number(data.totalScore || 0),
      Number(data.maxScore || 30),
      Number(data.violations || 0),
      "'" + timeStr,
      Number(data.elapsedSeconds || 0),
      String(data.verificationCode || ''),
      String(data.sessionId || ''),
    ]);
    SpreadsheetApp.flush();

    return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(
      ContentService.MimeType.JSON
    );
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ ok: false, error: String(err) })
    ).setMimeType(ContentService.MimeType.JSON);
  } finally {
    if (lock.hasLock()) {
      lock.releaseLock();
    }
  }
}

function formatElapsedMmSs(elapsedSec) {
  const safe = Math.max(0, Number(elapsedSec || 0));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return (mins < 10 ? '0' : '') + mins + ':' + (secs < 10 ? '0' : '') + secs;
}

function doGet(e) {
  const key = e && e.parameter ? e.parameter.key : '';
  if (key !== ADMIN_PASSCODE) {
    return ContentService.createTextOutput(
      JSON.stringify({ ok: false, error: 'UNAUTHORIZED' })
    ).setMimeType(ContentService.MimeType.JSON);
  }

  const sheet = getOrCreateSheet();
  const rows = sheet.getDataRange().getValues();
  const submissions = [];

  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    const elapsedSeconds = Number(r[12] || 0);
    const rawTime = r[11];
    const timeTakenFormatted =
      rawTime instanceof Date || !rawTime
        ? formatElapsedMmSs(elapsedSeconds)
        : String(rawTime);

    submissions.push({
      submittedAt: r[0],
      fullName: r[1],
      rollNo: r[2],
      email: r[3],
      year: r[4],
      branch: r[5],
      section: r[6],
      mobile: String(r[7] || ''),
      totalScore: Number(r[8] || 0),
      maxScore: Number(r[9] || 30),
      violations: Number(r[10] || 0),
      timeTakenFormatted: timeTakenFormatted,
      elapsedSeconds: elapsedSeconds,
      verificationCode: String(r[13] || ''),
      sessionId: String(r[14] || ''),
    });
  }

  // Rank: 1. Highest Marks -> 2. Lowest Strikes -> 3. Fastest Time
  submissions.sort((a, b) => {
    if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore;
    if (a.violations !== b.violations) return a.violations - b.violations;
    return a.elapsedSeconds - b.elapsedSeconds;
  });

  return ContentService.createTextOutput(
    JSON.stringify({ ok: true, submissions })
  ).setMimeType(ContentService.MimeType.JSON);
}
