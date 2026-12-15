import { useCallback, useEffect, useRef, useState } from 'react';
import { EXAM_CONFIG } from '../config/examConfig';

/**
 * Mandatory proctoring hook:
 * - Monitors fullscreenchange, visibilitychange, and window.blur
 * - Increments violations (with a short debounce so simultaneous blur+fullscreen events count once)
 * - Blocks right-click, copy/cut/paste, and DevTools/source shortcuts
 * - Auto-locks when violations reach maxViolations
 */
function isFullscreenSupported() {
  return (
    typeof document !== 'undefined' &&
    Boolean(document.fullscreenEnabled && document.documentElement?.requestFullscreen)
  );
}

export function useExamProctoring({
  enabled,
  initialViolations,
  initialLog,
  onViolationUpdate,
  onMaxViolationsReached,
}) {
  const canFullscreen = isFullscreenSupported();
  const [violations, setViolations] = useState(initialViolations || 0);
  const [violationLog, setViolationLog] = useState(initialLog || []);
  const [blockReason, setBlockReason] = useState(() =>
    enabled && canFullscreen && !document.fullscreenElement ? 'FULLSCREEN_REQUIRED' : null
  );

  const violationsRef = useRef(violations);
  const logRef = useRef(violationLog);
  const blockReasonRef = useRef(blockReason);
  const lastStrikeAtRef = useRef(0);
  const resumeGraceUntilRef = useRef(0);
  const maxTriggeredRef = useRef(false);

  useEffect(() => {
    violationsRef.current = violations;
  }, [violations]);

  useEffect(() => {
    logRef.current = violationLog;
  }, [violationLog]);

  useEffect(() => {
    blockReasonRef.current = blockReason;
  }, [blockReason]);

  const recordViolation = useCallback(
    (reasonCode, humanMessage) => {
      if (!enabled || maxTriggeredRef.current) return;

      const now = Date.now();
      // Do not stack duplicate strikes while the security overlay is already paused/blocking
      if (blockReasonRef.current !== null) return;
      // Ignore brief fullscreen transition flutter right after starting or resuming
      if (reasonCode !== 'TAB_SWITCH' && now < resumeGraceUntilRef.current) return;

      // Prevent double-counting when blur + visibilitychange + fullscreenchange fire together
      if (now - lastStrikeAtRef.current < 1000) {
        blockReasonRef.current = reasonCode;
        setBlockReason((prev) => prev || reasonCode);
        return;
      }
      lastStrikeAtRef.current = now;

      const nextCount = violationsRef.current + 1;
      const entry = {
        strike: nextCount,
        reason: reasonCode,
        message: humanMessage,
        at: new Date(now).toISOString(),
      };
      const nextLog = [...logRef.current, entry];

      violationsRef.current = nextCount;
      logRef.current = nextLog;
      blockReasonRef.current = reasonCode;
      setViolations(nextCount);
      setViolationLog(nextLog);
      setBlockReason(reasonCode);

      if (onViolationUpdate) {
        onViolationUpdate(nextCount, nextLog);
      }

      if (nextCount >= EXAM_CONFIG.maxViolations) {
        maxTriggeredRef.current = true;
        if (onMaxViolationsReached) {
          onMaxViolationsReached(nextCount, nextLog);
        }
      }
    },
    [enabled, onViolationUpdate, onMaxViolationsReached]
  );

  const requestFullscreenAndResume = useCallback(async () => {
    resumeGraceUntilRef.current = Date.now() + 1200;
    if (!isFullscreenSupported()) {
      blockReasonRef.current = null;
      setBlockReason(null);
      return;
    }
    try {
      if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      }
    } catch {
      // Browser may block if not user-gesture; overlay stays if still not fullscreen
    }
    if (document.fullscreenElement) {
      blockReasonRef.current = null;
      setBlockReason(null);
    }
  }, []);

  useEffect(() => {
    if (!enabled) return;

    resumeGraceUntilRef.current = Date.now() + 1000;
    let blurTimer = null;

    const handleFullscreenChange = () => {
      if (!isFullscreenSupported()) return;
      if (!document.fullscreenElement) {
        recordViolation('FULLSCREEN_EXIT', 'Exited fullscreen mode during active exam.');
      } else if (
        blockReasonRef.current === 'FULLSCREEN_EXIT' ||
        blockReasonRef.current === 'FULLSCREEN_REQUIRED'
      ) {
        blockReasonRef.current = null;
        setBlockReason(null);
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        recordViolation('TAB_SWITCH', 'Switched browser tab or minimized window.');
      }
    };

    const handleWindowBlur = () => {
      if (blurTimer) clearTimeout(blurTimer);
      blurTimer = setTimeout(() => {
        if (!document.hasFocus()) {
          recordViolation('FOCUS_LOST', 'Window lost focus during active exam.');
        }
      }, 120);
    };

    const handleWindowFocus = () => {
      if (blurTimer) {
        clearTimeout(blurTimer);
        blurTimer = null;
      }
    };

    const handleContextMenu = (e) => {
      e.preventDefault();
    };

    const handleClipboard = (e) => {
      e.preventDefault();
    };

    const handleKeyDown = (e) => {
      const key = e.key.toUpperCase();
      const ctrlOrMeta = e.ctrlKey || e.metaKey;

      const isBlockedShortcut =
        e.key === 'F12' ||
        (ctrlOrMeta && e.shiftKey && (key === 'I' || key === 'J' || key === 'C')) ||
        (ctrlOrMeta && (key === 'U' || key === 'C' || key === 'V' || key === 'X'));

      if (isBlockedShortcut) {
        e.preventDefault();
        e.stopPropagation();
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleWindowBlur);
    window.addEventListener('focus', handleWindowFocus);
    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('copy', handleClipboard);
    document.addEventListener('cut', handleClipboard);
    document.addEventListener('paste', handleClipboard);
    window.addEventListener('keydown', handleKeyDown, true);

    return () => {
      if (blurTimer) clearTimeout(blurTimer);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleWindowBlur);
      window.removeEventListener('focus', handleWindowFocus);
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('copy', handleClipboard);
      document.removeEventListener('cut', handleClipboard);
      document.removeEventListener('paste', handleClipboard);
      window.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [enabled, recordViolation]);

  return {
    violations,
    violationLog,
    blockReason,
    requestFullscreenAndResume,
    dismissFocusWarning: () => {
      resumeGraceUntilRef.current = Date.now() + 1200;
      if (!isFullscreenSupported() || document.fullscreenElement) {
        blockReasonRef.current = null;
        setBlockReason(null);
      } else {
        blockReasonRef.current = 'FULLSCREEN_REQUIRED';
        setBlockReason('FULLSCREEN_REQUIRED');
      }
    },
  };
}
