import React, { useEffect, useState } from 'react';
import { Dumbbell } from 'lucide-react';
import { getExerciseMedia } from '../data/exerciseMedia';

/**
 * Predefined Exercise Demonstration Viewer
 * ----------------------------------------
 * Displays authentic, locally stored 512×512 RepDB Free Tier WebP illustrations.
 * - Preserves original 1:1 aspect ratio (`object-contain`), zero cropping or stretching.
 * - Cycles smoothly between real `start` & `peak` pose frames for 2-frame moves.
 * - Freezes cleanly on the reference pose when paused, during Rest, or under `prefers-reduced-motion`.
 * - Includes loading state and graceful fallback if an asset ever fails to load.
 */
export default function ExerciseAnimation({
  exerciseId,
  anim,
  paused = false,
  resetKey = '',
  staticPose = false,
  badgeLabel,
  compact = false,
}) {
  const lookupKey = exerciseId || anim;
  const media = getExerciseMedia(lookupKey);

  const [frameIdx, setFrameIdx] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  const [prefersReduced, setPrefersReduced] = useState(() =>
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  );

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mq) return;
    const onChange = (e) => setPrefersReduced(e.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  // Reset frame cleanly when exercise changes, skips, swaps, or restarts
  useEffect(() => {
    setFrameIdx(0);
    setFailed(false);
  }, [lookupKey, resetKey, staticPose]);

  // Alternate start <-> peak frames cleanly when active & multi-frame
  const hasMultipleFrames = Boolean(media && media.frames.length > 1);
  useEffect(() => {
    if (!hasMultipleFrames || paused || staticPose || prefersReduced) {
      return;
    }
    const interval = setInterval(() => {
      setFrameIdx((prev) => (prev + 1) % media.frames.length);
    }, media.intervalMs || 1200);
    return () => clearInterval(interval);
  }, [hasMultipleFrames, paused, staticPose, prefersReduced, media, resetKey]);

  const activeFrameIdx = staticPose ? 0 : frameIdx % (media?.frames?.length || 1);
  const currentSrc = media?.frames?.[activeFrameIdx] || null;
  const currentFrameLabel = media?.frameLabels?.[activeFrameIdx] || 'Reference';
  const badgeText =
    badgeLabel ||
    (staticPose
      ? 'Rest Pose'
      : paused
      ? 'Paused'
      : currentFrameLabel);

  const containerH = compact ? 'h-40' : 'h-52';

  return (
    <div
      className={`relative flex ${containerH} w-full items-center justify-center overflow-hidden rounded-2xl border border-white/[0.1] bg-[#F4F7F2] p-2 shadow-inner`}
    >
      {/* Loading skeleton */}
      {!loaded && !failed && currentSrc && (
        <div className="absolute inset-0 animate-pulse bg-[#E5EBE6]" aria-hidden="true" />
      )}

      {/* Predefined authentic demonstration image */}
      {currentSrc && !failed ? (
        <div className="relative flex h-full w-full items-center justify-center">
          {/* Render both frames stacked with instant opacity switch for zero flicker/layout shift */}
          {media.frames.map((src, idx) => (
            <img
              key={src}
              src={src}
              alt={media.alt}
              onLoad={() => setLoaded(true)}
              onError={() => setFailed(true)}
              draggable={false}
              className={`absolute inset-0 m-auto h-full w-full object-contain transition-opacity duration-200 ${
                idx === activeFrameIdx ? 'opacity-100' : 'opacity-0'
              }`}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center px-4 text-center text-[#2B352D]">
          <Dumbbell className="h-8 w-8 opacity-60" />
          <p className="mt-2 text-xs font-bold">Follow the written instructions below</p>
          <p className="text-[10px] opacity-75">Demonstration image unavailable</p>
        </div>
      )}

      {/* Top-right status / frame pill */}
      <div className="pointer-events-none absolute right-2.5 top-2.5 flex items-center gap-1.5 rounded-full border border-black/15 bg-[#050706]/85 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#B7FF00] backdrop-blur-sm">
        <span
          className={`h-1.5 w-1.5 rounded-full bg-[#B7FF00] ${
            paused || staticPose || !hasMultipleFrames ? 'opacity-50' : 'animate-pulse'
          }`}
        />
        {badgeText}
      </div>

      {/* Bottom-left subtle start/peak step dots for 2-frame exercises */}
      {hasMultipleFrames && !staticPose && (
        <div className="pointer-events-none absolute bottom-2.5 left-2.5 flex items-center gap-1 rounded-full bg-[#050706]/75 px-2 py-1">
          {media.frames.map((_, idx) => (
            <span
              key={idx}
              className={`h-1.5 rounded-full transition-all duration-200 ${
                idx === activeFrameIdx ? 'w-3.5 bg-[#B7FF00]' : 'w-1.5 bg-white/40'
              }`}
            />
          ))}
        </div>
      )}

      {/* Bottom-right concise attribution required by RepDB Free Tier */}
      <span className="pointer-events-none absolute bottom-2 right-2.5 rounded bg-[#050706]/65 px-1.5 py-0.5 text-[9px] font-semibold text-[#F4F7F2]/90">
        © RepDB
      </span>
    </div>
  );
}
