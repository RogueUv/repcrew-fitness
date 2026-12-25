import { useEffect, useRef, useState } from "react";
import "./RepCrewSplash.css";

function RepCrewMark() {
  return (
    <svg
      className="rc-splash__mark"
      viewBox="0 0 240 240"
      role="img"
      aria-label="RepCrew mark"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="rc-mark-fill" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#E6FF8A" />
          <stop offset="48%" stopColor="#B7FF00" />
          <stop offset="100%" stopColor="#79C900" />
        </linearGradient>
        <filter id="rc-mark-glow" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="7" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Speed trails sit behind the letterform. */}
      <path className="rc-mark-trail rc-mark-trail--one" d="M8 72H77" />
      <path className="rc-mark-trail rc-mark-trail--two" d="M0 91H64" />
      <path className="rc-mark-trail rc-mark-trail--three" d="M18 110H76" />

      {/* Custom geometric R. */}
      <path
        className="rc-mark-core"
        d="M72 28H143C190 28 215 53 215 91C215 120 198 141 168 150L222 213H165L119 157H112V213H72V28ZM112 65V120H143C163 120 175 110 175 92C175 74 163 65 143 65H112Z"
        fill="url(#rc-mark-fill)"
        fillRule="evenodd"
        filter="url(#rc-mark-glow)"
      />
      <path className="rc-mark-cut" d="M113 157L153 213H119L91 174Z" />

      {/* Orbiting motion arc. */}
      <path className="rc-mark-orbit" d="M54 184C14 132 34 48 103 21C157 0 211 26 225 69" />
      <circle className="rc-mark-orbit-dot" cx="225" cy="69" r="5" />
    </svg>
  );
}

/**
 * Mount this once at the application root. Keep `ready` false while essential
 * app initialization is running; the splash exits after `minimumDuration`.
 */
export default function RepCrewSplash({
  ready = true,
  minimumDuration = 1550,
  onComplete,
}) {
  const [isLeaving, setIsLeaving] = useState(false);
  const mountedAt = useRef(Date.now());
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    if (!ready) return undefined;

    const elapsed = Date.now() - mountedAt.current;
    const waitBeforeExit = Math.max(0, minimumDuration - elapsed);
    let finishTimer;

    const exitTimer = window.setTimeout(() => {
      setIsLeaving(true);
      finishTimer = window.setTimeout(() => {
        onCompleteRef.current?.();
      }, 700);
    }, waitBeforeExit);

    return () => {
      window.clearTimeout(exitTimer);
      if (finishTimer) window.clearTimeout(finishTimer);
    };
  }, [ready, minimumDuration]);

  return (
    <div
      className={`rc-splash${isLeaving ? " rc-splash--leaving" : ""}`}
      role="status"
      aria-live="polite"
      aria-label="RepCrew is getting ready"
    >
      <div className="rc-splash__ambient rc-splash__ambient--left" aria-hidden="true" />
      <div className="rc-splash__ambient rc-splash__ambient--right" aria-hidden="true" />
      <div className="rc-splash__grid" aria-hidden="true" />

      <main className="rc-splash__content">
        <div className="rc-splash__emblem-wrap" aria-hidden="true">
          <div className="rc-splash__emblem-halo" />
          <div className="rc-splash__emblem-sweep" />
          <RepCrewMark />
        </div>

        <div className="rc-splash__wordmark" aria-label="RepCrew">
          <span className="rc-splash__wordmark-rep">Rep</span>
          <span className="rc-splash__wordmark-crew">Crew</span>
        </div>

        <p className="rc-splash__tagline">
          <span>EVERY REP</span> MOVES YOU FORWARD.
        </p>

        <div className="rc-splash__pulse-line" aria-hidden="true">
          <span />
        </div>

        <p className="rc-splash__subline">YOUR FITNESS. YOUR CREW. YOUR MOMENTUM.</p>
      </main>

      <div className="rc-splash__footer" aria-hidden="true">
        <div className="rc-splash__loading-copy">
          <span className="rc-splash__status-dot" />
          <span>GETTING YOUR CREW READY</span>
        </div>
        <div className="rc-splash__progress-track">
          <span className="rc-splash__progress-fill" />
        </div>
      </div>
    </div>
  );
}
