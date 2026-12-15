import React, { useCallback, useMemo, useState } from 'react';
import LogicCanvasBackground from '../components/LogicCanvasBackground';
import { EXAM_CONFIG } from '../config/examConfig';
import { sha256Hex } from '../utils/hash';

function sortLeaderboard(list) {
  return [...list].sort((a, b) => {
    if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore;
    if (a.violations !== b.violations) return a.violations - b.violations;
    return (a.elapsedSeconds || 0) - (b.elapsedSeconds || 0);
  });
}

export default function AdminPage() {
  const [passcodeInput, setPasscodeInput] = useState('');
  const [verifiedPasscode, setVerifiedPasscode] = useState('');
  const [authError, setAuthError] = useState('');

  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetchError, setFetchError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [sourceLabel, setSourceLabel] = useState('');

  const loadLeaderboard = useCallback(async (passcode) => {
    setLoading(true);
    setFetchError('');
    try {
      if (EXAM_CONFIG.appsScriptUrl) {
        const url = `${EXAM_CONFIG.appsScriptUrl}?key=${encodeURIComponent(passcode)}`;
        const res = await fetch(url);
        const json = await res.json();
        if (!json.ok) {
          setFetchError(json.error || 'Failed to load sheet leaderboard.');
          setLoading(false);
          return;
        }
        setSubmissions(sortLeaderboard(json.submissions || []));
        setSourceLabel('Live Google Sheet');
      } else {
        const raw = localStorage.getItem(EXAM_CONFIG.storageKeys.adminCache);
        const parsed = raw ? JSON.parse(raw) : [];
        setSubmissions(sortLeaderboard(Array.isArray(parsed) ? parsed : []));
        setSourceLabel('Local Preview Cache (configure appsScriptUrl for live multi-device data)');
      }
    } catch {
      setFetchError('Network error loading submissions.');
    } finally {
      setLoading(false);
    }
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    const hash = sha256Hex(`TML_ADMIN::${passcodeInput.trim()}`);
    if (hash !== EXAM_CONFIG.adminPasscodeHash) {
      setAuthError('Invalid organizer passcode.');
      return;
    }
    const cleanPass = passcodeInput.trim();
    setVerifiedPasscode(cleanPass);
    loadLeaderboard(cleanPass);
  };

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return submissions;
    return submissions.filter(
      (s) =>
        String(s.fullName || '').toLowerCase().includes(q) ||
        String(s.rollNo || '').toLowerCase().includes(q) ||
        String(s.year || '').toLowerCase().includes(q) ||
        String(s.branch || '').toLowerCase().includes(q) ||
        String(s.section || '').toLowerCase().includes(q)
    );
  }, [submissions, searchQuery]);

  const topThree = submissions.slice(0, 3);
  const topScore = submissions.length > 0 ? submissions[0].totalScore : 0;
  const maxStrikesCount = submissions.filter(
    (s) => s.violations >= EXAM_CONFIG.maxViolations
  ).length;

  const handleExportCsv = () => {
    const headers = [
      'Rank',
      'Full Name',
      'Roll No',
      'Year',
      'Branch',
      'Section',
      'Email',
      'Mobile',
      'Marks',
      'Strikes',
      'Time Taken',
      'Verification Code',
    ];
    const rows = submissions.map((s, idx) => [
      idx + 1,
      `"${String(s.fullName || '').replace(/"/g, '""')}"`,
      s.rollNo,
      s.year || '',
      s.branch,
      s.section || '',
      s.email,
      s.mobile,
      s.totalScore,
      s.violations,
      s.timeTakenFormatted,
      s.verificationCode,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'the_missing_logic_leaderboard.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!verifiedPasscode) {
    return (
      <div className="relative flex min-h-screen items-center justify-center bg-[#161316] px-4 text-[#FFFFFF]">
        <LogicCanvasBackground />
        <form
          onSubmit={handleLogin}
          className="logic-panel relative z-10 w-full max-w-md space-y-5 p-6"
        >
          <div>
            <span className="bg-[#FF6D29] px-2.5 py-0.5 font-mono text-xs font-bold text-[#161316]">
              ORGANIZER CONSOLE
            </span>
            <h1 className="mt-3 text-xl font-bold text-[#FFFFFF]">
              The Missing Logic — Admin Leaderboard
            </h1>
            <p className="mt-1 text-xs text-[#BABABA]">
              Enter the organizer passcode to view live rankings and declare winners.
            </p>
          </div>

          <input
            type="password"
            required
            placeholder="Organizer passcode"
            value={passcodeInput}
            onChange={(e) => setPasscodeInput(e.target.value)}
            className="w-full border border-[#453027] bg-[#161316] px-4 py-3 font-mono text-sm text-[#FFFFFF] placeholder:text-[#BABABA]/50 focus:border-[#FF6D29] focus:outline-none"
          />

          {authError && (
            <div className="border border-[#FF6D29] bg-[#453027]/40 px-3 py-2 text-xs text-[#FF6D29]">
              {authError}
            </div>
          )}

          <button
            type="submit"
            className="w-full border border-[#FF6D29] bg-[#FF6D29] px-5 py-3 text-sm font-bold text-[#161316] hover:border-[#FFFFFF] hover:bg-[#FFFFFF]"
          >
            Unlock Dashboard
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-[#161316] px-3 py-5 text-[#FFFFFF] sm:px-4 sm:py-8">
      <LogicCanvasBackground />

      <div className="relative z-10 mx-auto max-w-7xl space-y-5 sm:space-y-6">
        {/* Top Bar */}
        <header className="logic-panel flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:gap-4 sm:px-6 sm:py-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <span className="bg-[#FF6D29] px-2.5 py-0.5 font-mono text-xs font-bold text-[#161316]">
                ADMIN LEADERBOARD
              </span>
              <span className="text-xs text-[#BABABA]">{sourceLabel}</span>
            </div>
            <h1 className="mt-1.5 text-base font-bold text-[#FFFFFF] sm:text-xl">
              Winner Standings (Ranked by Marks ↓ · Strikes ↑ · Time ↑)
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => loadLeaderboard(verifiedPasscode)}
              disabled={loading}
              className="border border-[#453027] bg-[#453027]/35 px-4 py-2 text-xs font-semibold text-[#FFFFFF] hover:border-[#FF6D29]"
            >
              {loading ? 'Refreshing...' : 'Refresh'}
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={submissions.length === 0}
              className="border border-[#FF6D29] bg-[#FF6D29] px-4 py-2 text-xs font-bold text-[#161316] hover:border-[#FFFFFF] hover:bg-[#FFFFFF] disabled:opacity-40"
            >
              Export CSV
            </button>
          </div>
        </header>

        {!EXAM_CONFIG.appsScriptUrl && (
          <div className="border border-[#FF6D29] bg-[#453027]/45 px-5 py-3.5 text-xs leading-relaxed text-[#FFFFFF]">
            <strong className="font-mono text-[#FF6D29]">MULTI-DEVICE BACKEND NOT CONNECTED:</strong>{' '}
            <code>appsScriptUrl</code> in <code>src/config/examConfig.js</code> is currently empty,
            so this dashboard only reads <code>localStorage</code> from this browser (and replaces
            entries sharing the same Roll No). Deploy <code>google_apps_script.gs</code> as a Web App
            (&ldquo;Who has access: Anyone&rdquo;) and paste its URL into <code>appsScriptUrl</code>{' '}
            so all 100+ participant devices report to one shared Google Sheet.
          </div>
        )}

        {fetchError && (
          <div className="border border-[#FF6D29] bg-[#453027]/45 px-4 py-3 text-xs text-[#FF6D29]">
            {fetchError}
          </div>
        )}

        {/* Stats Strip */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="logic-panel p-4">
            <p className="text-xs text-[#BABABA]">Total Submissions</p>
            <p className="mt-1 font-mono text-2xl font-bold text-[#FFFFFF]">
              {submissions.length}
            </p>
          </div>
          <div className="logic-panel p-4">
            <p className="text-xs text-[#BABABA]">Highest Score</p>
            <p className="mt-1 font-mono text-2xl font-bold text-[#FF6D29]">
              {topScore}{' '}
              <span className="text-sm font-normal text-[#BABABA]">
                / {EXAM_CONFIG.maxScore}
              </span>
            </p>
          </div>
          <div className="logic-panel p-4">
            <p className="text-xs text-[#BABABA]">Max-Strike Lockouts (3/3)</p>
            <p className="mt-1 font-mono text-2xl font-bold text-[#FFFFFF]">{maxStrikesCount}</p>
          </div>
        </section>

        {/* Winner Podium */}
        {topThree.length > 0 && (
          <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {topThree.map((entry, idx) => (
              <div
                key={entry.sessionId || `${entry.rollNo}-${idx}`}
                className={`logic-panel p-5 ${idx === 0 ? 'border-[#FF6D29]' : ''}`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`px-2 py-0.5 font-mono text-xs font-bold ${
                      idx === 0
                        ? 'bg-[#FF6D29] text-[#161316]'
                        : 'border border-[#453027] text-[#FF6D29]'
                    }`}
                  >
                    {idx === 0 ? 'RANK #1 · WINNER' : `RANK #${idx + 1}`}
                  </span>
                  <span className="font-mono text-xs text-[#BABABA]">
                    {entry.timeTakenFormatted}
                  </span>
                </div>
                <h2 className="mt-3 text-lg font-bold text-[#FFFFFF]">{entry.fullName}</h2>
                <p className="font-mono text-xs text-[#BABABA]">
                  {[entry.rollNo, entry.year, entry.branch, entry.section]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
                <div className="mt-4 flex items-center justify-between border-t border-[#453027] pt-3 font-mono text-xs">
                  <span className="text-[#FF6D29]">
                    Marks: <strong>{entry.totalScore}</strong>/{entry.maxScore || EXAM_CONFIG.maxScore}
                  </span>
                  <span className="text-[#BABABA]">Strikes: {entry.violations}/3</span>
                </div>
              </div>
            ))}
          </section>
        )}

        {/* Search & Full Table */}
        <section className="logic-panel overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#453027] bg-[#453027]/30 px-4 py-3 sm:px-5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#FFFFFF]">
              All Participants ({filtered.length})
            </span>
            <input
              type="text"
              placeholder="Search name, roll, year, branch, sec..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full border border-[#453027] bg-[#161316] px-3 py-1.5 text-xs text-[#FFFFFF] placeholder:text-[#BABABA]/50 focus:border-[#FF6D29] focus:outline-none sm:w-64"
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#453027] bg-[#161316] font-mono text-[#BABABA]">
                  <th className="px-4 py-3">Rank</th>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Roll No</th>
                  <th className="px-4 py-3">Year</th>
                  <th className="px-4 py-3">Branch</th>
                  <th className="px-4 py-3">Section</th>
                  <th className="px-4 py-3">Marks</th>
                  <th className="px-4 py-3">Strikes</th>
                  <th className="px-4 py-3">Time</th>
                  <th className="px-4 py-3">Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#453027]/60">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="px-4 py-8 text-center text-[#BABABA]">
                      No submissions recorded yet.
                    </td>
                  </tr>
                ) : (
                  filtered.map((row, idx) => (
                    <tr
                      key={row.sessionId || `${row.rollNo}-${idx}`}
                      className="hover:bg-[#453027]/20"
                    >
                      <td className="px-4 py-3 font-mono font-bold text-[#FF6D29]">#{idx + 1}</td>
                      <td className="px-4 py-3 font-semibold text-[#FFFFFF]">{row.fullName}</td>
                      <td className="px-4 py-3 font-mono text-[#BABABA]">{row.rollNo}</td>
                      <td className="px-4 py-3 text-[#BABABA]">{row.year || '—'}</td>
                      <td className="px-4 py-3 text-[#BABABA]">{row.branch}</td>
                      <td className="px-4 py-3 font-mono text-[#BABABA]">{row.section || '—'}</td>
                      <td className="px-4 py-3 font-mono font-bold text-[#FFFFFF]">
                        {row.totalScore}/{row.maxScore || EXAM_CONFIG.maxScore}
                      </td>
                      <td className="px-4 py-3 font-mono text-[#FF6D29]">
                        {row.violations}/{EXAM_CONFIG.maxViolations}
                      </td>
                      <td className="px-4 py-3 font-mono text-[#FFFFFF]">
                        {row.timeTakenFormatted}
                      </td>
                      <td className="px-4 py-3 font-mono text-[11px] text-[#BABABA]">
                        {row.verificationCode}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
