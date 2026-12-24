import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Play,
  Pause,
  SkipForward,
  ChevronLeft,
  RefreshCw,
  Check,
  Sparkles,
  Flame,
  Wind,
  Trophy,
  Clock,
} from 'lucide-react';
import { EXERCISES, WARMUP_IDS, COOLDOWN_IDS } from '../data/exercises';
import { formatElapsedMMSS } from '../utils/helpers';
import ExerciseAnimation from './ExerciseAnimation';
import ConfettiBurst from './ConfettiBurst';
import ProgressRing from './ProgressRing';

/**
 * Reliable Full-Screen Guided Workout Player
 * - Uses Date.now() elapsed timestamps (never assumes setInterval ticks on time in background tabs)
 * - Tracks actual session elapsed seconds
 * - Persists in-progress state safely so refresh doesn't lose progress
 * - Prevents duplicate completion submissions via unique sessionId + ref lock
 */
export default function WorkoutPlayerModal({
  plan,
  settings,
  initialSession = null,
  currentTodayMinutes = 0,
  currentSquadMinutes = 0,
  onPersistSession,
  onClose,
  onComplete,
}) {
  const sessionIdRef = useRef(
    initialSession?.sessionId || `sess-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
  );
  const completedOnceRef = useRef(false);

  const [stage, setStage] = useState(initialSession?.stage || 'prep'); // 'prep' | 'active' | 'rest' | 'done'
  const [includeWarmup, setIncludeWarmup] = useState(
    initialSession?.includeWarmup !== undefined ? initialSession.includeWarmup : true
  );
  const [includeCooldown, setIncludeCooldown] = useState(
    initialSession?.includeCooldown !== undefined ? initialSession.includeCooldown : true
  );
  const [exerciseIds, setExerciseIds] = useState(
    initialSession?.exerciseIds?.length ? initialSession.exerciseIds : plan.exercises
  );
  const [currentIdx, setCurrentIdx] = useState(initialSession?.currentIdx || 0);
  const [completedStepIndices, setCompletedStepIndices] = useState(
    initialSession?.completedStepIndices || []
  );
  const [isPaused, setIsPaused] = useState(Boolean(initialSession?.isPaused));
  const [totalStepSec, setTotalStepSec] = useState(initialSession?.totalStepSec || 30);
  const [secondsLeft, setSecondsLeft] = useState(initialSession?.secondsLeft || 30);
  const [stepElapsedAccumMs, setStepElapsedAccumMs] = useState(
    initialSession?.stepElapsedAccumMs || 0
  );
  const [stepStartedAtMs, setStepStartedAtMs] = useState(
    initialSession && !initialSession.isPaused ? Date.now() : null
  );

  // Overall actual elapsed session tracking (timestamp-based)
  const [sessionAccumMs, setSessionAccumMs] = useState(initialSession?.sessionAccumMs || 0);
  const [sessionRunStartMs, setSessionRunStartMs] = useState(
    initialSession && !initialSession.isPaused && initialSession.stage !== 'prep' && initialSession.stage !== 'done'
      ? Date.now()
      : null
  );
  const [displayElapsedSec, setDisplayElapsedSec] = useState(
    Math.floor((initialSession?.sessionAccumMs || 0) / 1000)
  );

  const [selectedFeel, setSelectedFeel] = useState('just-right');
  const [showConfetti, setShowConfetti] = useState(false);
  const [swapNote, setSwapNote] = useState(null);
  const [completionSummary, setCompletionSummary] = useState(null);
  const [animResetTick, setAnimResetTick] = useState(0);

  const queue = useMemo(() => {
    const list = [];
    if (includeWarmup) WARMUP_IDS.forEach((id) => list.push({ id, phase: 'Warm-Up' }));
    exerciseIds.forEach((id) => list.push({ id, phase: 'Main Move' }));
    if (includeCooldown) COOLDOWN_IDS.forEach((id) => list.push({ id, phase: 'Cool-Down' }));
    return list;
  }, [includeWarmup, includeCooldown, exerciseIds]);

  const currentItem = queue[currentIdx] || queue[0];
  const currentExercise = EXERCISES[currentItem?.id] || EXERCISES.bodyweightSquat;

  const bonusReps = settings?.progressionBonusReps || 0;
  const bonusSec = settings?.progressionBonusSec || 0;

  const getEffectiveTarget = useCallback(
    (ex, phase) => {
      if (phase !== 'Main Move') return { mode: 'time', value: ex.defaultSec || 30 };
      if (ex.mode === 'reps') {
        return { mode: 'reps', value: Math.max(4, (ex.defaultReps || 8) + bonusReps) };
      }
      return { mode: 'time', value: Math.max(15, (ex.defaultSec || 30) + bonusSec) };
    },
    [bonusReps, bonusSec]
  );

  const effectiveTarget = getEffectiveTarget(currentExercise, currentItem?.phase);

  // Persist active in-progress session safely
  useEffect(() => {
    if (!onPersistSession) return;
    if (stage === 'done') {
      onPersistSession(null);
      return;
    }
    if (stage === 'prep') return;

    onPersistSession({
      sessionId: sessionIdRef.current,
      planId: plan.id,
      stage,
      includeWarmup,
      includeCooldown,
      exerciseIds,
      currentIdx,
      completedStepIndices,
      isPaused,
      totalStepSec,
      secondsLeft,
      stepElapsedAccumMs,
      sessionAccumMs,
      updatedAt: Date.now(),
    });
  }, [
    stage,
    includeWarmup,
    includeCooldown,
    exerciseIds,
    currentIdx,
    completedStepIndices,
    isPaused,
    totalStepSec,
    secondsLeft,
    stepElapsedAccumMs,
    sessionAccumMs,
    plan.id,
    onPersistSession,
  ]);

  const finalizeSessionClock = useCallback(() => {
    const now = Date.now();
    const totalMs = sessionAccumMs + (sessionRunStartMs ? now - sessionRunStartMs : 0);
    setSessionAccumMs(totalMs);
    setSessionRunStartMs(null);
    return Math.max(1, Math.round(totalMs / 1000));
  }, [sessionAccumMs, sessionRunStartMs]);

  const startStep = useCallback(
    (index) => {
      const item = queue[index];
      if (!item) {
        const elapsedSec = finalizeSessionClock();
        setDisplayElapsedSec(elapsedSec);
        setStage('done');
        setShowConfetti(true);
        return;
      }
      const ex = EXERCISES[item.id];
      const target = getEffectiveTarget(ex, item.phase);
      const dur = target.mode === 'time' ? target.value : ex.estSec || 35;
      const now = Date.now();
      setCurrentIdx(index);
      setTotalStepSec(dur);
      setSecondsLeft(dur);
      setStepElapsedAccumMs(0);
      setStepStartedAtMs(now);
      setSessionRunStartMs((prev) => prev || now);
      setIsPaused(false);
      setStage('active');
      setSwapNote(null);
      setAnimResetTick((t) => t + 1);
    },
    [queue, getEffectiveTarget, finalizeSessionClock]
  );

  const handleStartWorkout = () => {
    const now = Date.now();
    setSessionAccumMs(0);
    setSessionRunStartMs(now);
    startStep(0);
  };

  const handleNextOrRest = useCallback(() => {
    setCompletedStepIndices((prev) =>
      prev.includes(currentIdx) ? prev : [...prev, currentIdx]
    );

    if (currentIdx >= queue.length - 1) {
      const elapsedSec = finalizeSessionClock();
      setDisplayElapsedSec(elapsedSec);
      setStage('done');
      setShowConfetti(true);
      return;
    }

    const restDur = plan.restSec || 12;
    const now = Date.now();
    setTotalStepSec(restDur);
    setSecondsLeft(restDur);
    setStepElapsedAccumMs(0);
    setStepStartedAtMs(now);
    setIsPaused(false);
    setStage('rest');
  }, [currentIdx, queue.length, plan.restSec, finalizeSessionClock]);

  const handleSkipRest = () => {
    startStep(currentIdx + 1);
  };

  const handlePrev = () => {
    if (currentIdx > 0) startStep(currentIdx - 1);
  };

  const handleTogglePause = () => {
    const now = Date.now();
    if (!isPaused) {
      // Pausing: fold elapsed ms into accumulators
      if (stepStartedAtMs) {
        setStepElapsedAccumMs((prev) => prev + (now - stepStartedAtMs));
        setStepStartedAtMs(null);
      }
      if (sessionRunStartMs) {
        setSessionAccumMs((prev) => prev + (now - sessionRunStartMs));
        setSessionRunStartMs(null);
      }
      setIsPaused(true);
    } else {
      // Resuming: start new timestamp anchor
      setStepStartedAtMs(now);
      setSessionRunStartMs(now);
      setIsPaused(false);
    }
  };

  // Accurate elapsed-timestamp polling (handles background tab throttling reliably)
  useEffect(() => {
    if ((stage !== 'active' && stage !== 'rest') || isPaused) return;
    const id = setInterval(() => {
      const now = Date.now();
      const stepMs = stepElapsedAccumMs + (stepStartedAtMs ? now - stepStartedAtMs : 0);
      const remaining = Math.max(0, Math.ceil((totalStepSec * 1000 - stepMs) / 1000));
      setSecondsLeft(remaining);

      const overallMs = sessionAccumMs + (sessionRunStartMs ? now - sessionRunStartMs : 0);
      setDisplayElapsedSec(Math.floor(overallMs / 1000));

      if (remaining <= 0) {
        if (stage === 'rest') {
          startStep(currentIdx + 1);
        } else {
          handleNextOrRest();
        }
      }
    }, 250);
    return () => clearInterval(id);
  }, [
    stage,
    isPaused,
    stepElapsedAccumMs,
    stepStartedAtMs,
    sessionAccumMs,
    sessionRunStartMs,
    totalStepSec,
    currentIdx,
    startStep,
    handleNextOrRest,
  ]);

  const handleSwapExercise = () => {
    if (currentItem.phase !== 'Main Move') return;
    const swaps = currentExercise.swaps || [];
    if (swaps.length === 0) return;

    const mainOffset = includeWarmup ? WARMUP_IDS.length : 0;
    const mainIdx = currentIdx - mainOffset;
    if (mainIdx < 0 || mainIdx >= exerciseIds.length) return;

    const nextId = swaps[0];
    const nextEx = EXERCISES[nextId];
    if (!nextEx) return;

    const updated = [...exerciseIds];
    updated[mainIdx] = nextId;
    setExerciseIds(updated);

    const newTarget = getEffectiveTarget(nextEx, 'Main Move');
    const newDur = newTarget.mode === 'time' ? newTarget.value : nextEx.estSec || 35;
    setTotalStepSec(newDur);
    setSecondsLeft(newDur);
    setStepElapsedAccumMs(0);
    setStepStartedAtMs(isPaused ? null : Date.now());
    setSwapNote(`Swapped to ${nextEx.name}`);
    setAnimResetTick((t) => t + 1);
  };

  const handleFinishAndLog = () => {
    if (completedOnceRef.current) return;
    completedOnceRef.current = true;

    const actualSec = Math.max(15, displayElapsedSec);
    // Earned active minutes: use actual elapsed rounded up, minimum 1 min
    const earnedMinutes = Math.max(1, Math.round(actualSec / 60));
    const finalMinutes = Math.max(earnedMinutes, Math.min(plan.durationMin || plan.estMinutes || 5, earnedMinutes + 1));

    const totalReps = queue.reduce((sum, item) => {
      const ex = EXERCISES[item.id];
      return sum + (ex.mode === 'reps' ? Math.max(4, (ex.defaultReps || 8) + bonusReps) : 0);
    }, 0);

    const squatBonus = exerciseIds.some((id) => id.toLowerCase().includes('squat'))
      ? Math.max(10, plan.squatCountBonus || 10)
      : plan.squatCountBonus || 0;

    const result = onComplete({
      sessionId: sessionIdRef.current,
      planTitle: plan.title,
      category: plan.category || 'full-body',
      minutes: finalMinutes,
      actualSec,
      exercisesCompleted: Math.max(completedStepIndices.length, queue.length),
      reps: totalReps || null,
      squatBonus,
      kmBonus: plan.kmBonus || 0,
      feel: selectedFeel,
    });

    setCompletionSummary({
      minutes: finalMinutes,
      actualSec,
      exercisesCompleted: Math.max(completedStepIndices.length, queue.length),
      unlockedBadges: result?.unlockedBadges || [],
      milestoneHit: result?.milestoneHit || null,
    });
  };

  const stepPct = totalStepSec > 0 ? ((totalStepSec - secondsLeft) / totalStepSec) * 100 : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className="app-canvas absolute inset-0 z-50 flex flex-col overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label={`Workout player for ${plan.title}`}
    >
      <ConfettiBurst active={showConfetti} />

      {/* Top Bar */}
      <div className="flex items-center justify-between px-5 pb-3 pt-5">
        <button
          type="button"
          onClick={onClose}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-[#F4F7F2] transition hover:bg-white/[0.08]"
          aria-label="Close workout player"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="min-w-0 px-2 text-center">
          <p className="text-[10px] font-bold uppercase tracking-widest text-[#B7FF00]">
            {stage === 'prep'
              ? 'Zero Equipment'
              : stage === 'rest'
              ? 'Rest & Breathe'
              : stage === 'done'
              ? 'Session Complete'
              : currentItem.phase}
          </p>
          <h2 className="truncate text-sm font-bold text-[#F4F7F2]">{plan.title}</h2>
        </div>

        <div className="flex min-w-[44px] items-center justify-end gap-1 text-[11px] font-bold tabular-nums text-[#A4AEA5]">
          {(stage === 'active' || stage === 'rest') && (
            <>
              <Clock className="h-3 w-3 text-[#B7FF00]" />
              {formatElapsedMMSS(displayElapsedSec)}
            </>
          )}
        </div>
      </div>

      {/* Step progress bar */}
      {(stage === 'active' || stage === 'rest') && (
        <div className="px-5 pb-3">
          <div className="mb-1 flex items-center justify-between text-[10px] font-semibold text-[#A4AEA5]">
            <span>
              Step {currentIdx + 1} of {queue.length}
            </span>
            <span>{isPaused ? 'Paused' : 'In progress'}</span>
          </div>
          <div className="flex gap-1">
            {queue.map((_, idx) => (
              <div
                key={idx}
                className={`h-1 flex-1 rounded-full transition-all duration-300 ${
                  idx < currentIdx
                    ? 'bg-[#B7FF00]'
                    : idx === currentIdx
                    ? 'bg-[#B7FF00]/65'
                    : 'bg-white/10'
                }`}
              />
            ))}
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="app-scroll flex-1 overflow-y-auto px-5 pb-6">
        <AnimatePresence mode="wait">
          {stage === 'prep' && (
            <motion.div
              key="prep"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4 pt-1"
            >
              <div className="card-surface p-5">
                <span className="inline-block rounded-full border border-[#B7FF00]/30 bg-[#B7FF00]/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#B7FF00]">
                  {plan.difficulty || 'Beginner'} • ~{plan.durationMin || plan.estMinutes} min
                </span>
                <h3 className="mt-2.5 text-2xl font-extrabold tracking-tight text-[#F4F7F2]">
                  {plan.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#A4AEA5]">
                  {plan.description || 'Zero equipment needed. Swap any move in one tap if it feels awkward.'}
                </p>

                {/* Warm-Up & Cool-Down Toggles */}
                <div className="mt-4 space-y-2">
                  <button
                    type="button"
                    onClick={() => setIncludeWarmup((v) => !v)}
                    aria-pressed={includeWarmup}
                    className={`flex w-full items-center justify-between rounded-2xl border px-3.5 py-2.5 text-left transition ${
                      includeWarmup
                        ? 'border-[#B7FF00]/45 bg-[#B7FF00]/[0.08]'
                        : 'border-white/10 bg-white/[0.02]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Flame className={`h-4 w-4 ${includeWarmup ? 'text-[#B7FF00]' : 'text-[#A4AEA5]'}`} />
                      <div>
                        <p className="text-xs font-bold text-[#F4F7F2]">Quick Warm-Up (+1 min)</p>
                        <p className="text-[11px] text-[#A4AEA5]">Arm circles & gentle march</p>
                      </div>
                    </div>
                    <div
                      className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                        includeWarmup
                          ? 'border-[#B7FF00] bg-[#B7FF00] text-[#101800]'
                          : 'border-white/25'
                      }`}
                    >
                      {includeWarmup && <Check className="h-3 w-3 stroke-[3]" />}
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIncludeCooldown((v) => !v)}
                    aria-pressed={includeCooldown}
                    className={`flex w-full items-center justify-between rounded-2xl border px-3.5 py-2.5 text-left transition ${
                      includeCooldown
                        ? 'border-[#B7FF00]/45 bg-[#B7FF00]/[0.08]'
                        : 'border-white/10 bg-white/[0.02]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Wind className={`h-4 w-4 ${includeCooldown ? 'text-[#B7FF00]' : 'text-[#A4AEA5]'}`} />
                      <div>
                        <p className="text-xs font-bold text-[#F4F7F2]">Cool-Down Stretch (+1 min)</p>
                        <p className="text-[11px] text-[#A4AEA5]">Side reach & calm breathing</p>
                      </div>
                    </div>
                    <div
                      className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                        includeCooldown
                          ? 'border-[#B7FF00] bg-[#B7FF00] text-[#101800]'
                          : 'border-white/25'
                      }`}
                    >
                      {includeCooldown && <Check className="h-3 w-3 stroke-[3]" />}
                    </div>
                  </button>
                </div>
              </div>

              <div className="card-surface p-4">
                <div className="mb-2.5 flex items-center justify-between">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#A4AEA5]">
                    Workout Flow ({queue.length} steps)
                  </p>
                  <span className="text-[11px] font-semibold text-[#B7FF00]">
                    Rest: {plan.restSec || 12}s
                  </span>
                </div>
                <div className="space-y-2">
                  {queue.map((item, idx) => {
                    const ex = EXERCISES[item.id];
                    const t = getEffectiveTarget(ex, item.phase);
                    return (
                      <div
                        key={`${item.id}-${idx}`}
                        className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2"
                      >
                        <div className="min-w-0 pr-2">
                          <p className="truncate text-xs font-bold text-[#F4F7F2]">{ex.name}</p>
                          <p className="text-[10px] text-[#A4AEA5]">
                            {item.phase} • {ex.targetMuscles?.slice(0, 2).join(', ')}
                          </p>
                        </div>
                        <span className="shrink-0 rounded-full bg-white/[0.06] px-2.5 py-0.5 text-[11px] font-bold tabular-nums text-[#F4F7F2]">
                          {t.mode === 'reps' ? `${t.value} reps` : `${t.value}s`}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}

          {stage === 'active' && (
            <motion.div
              key={`active-${currentIdx}-${currentExercise.id}`}
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -18 }}
              transition={{ duration: 0.22 }}
              className="space-y-3.5"
            >
              <ExerciseAnimation
                exerciseId={currentExercise.id}
                paused={isPaused}
                resetKey={`${currentIdx}-${currentExercise.id}-${animResetTick}`}
              />

              <div className="card-surface p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="inline-block rounded-full bg-white/[0.06] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#B7FF00]">
                      {currentExercise.tag}
                    </span>
                    <h3 className="mt-1.5 text-xl font-extrabold text-[#F4F7F2]">
                      {currentExercise.name}
                    </h3>
                    {currentExercise.targetMuscles && (
                      <p className="mt-0.5 text-[11px] font-semibold text-[#7AE7C7]">
                        Target: {currentExercise.targetMuscles.join(' • ')}
                      </p>
                    )}
                  </div>
                  {currentItem.phase === 'Main Move' && currentExercise.swaps?.length > 0 && (
                    <button
                      type="button"
                      onClick={handleSwapExercise}
                      className="btn-pill-lime flex shrink-0 items-center gap-1 px-3 py-1.5 text-xs"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      Swap
                    </button>
                  )}
                </div>

                {swapNote && (
                  <p className="mt-2 animate-pop-in rounded-xl border border-[#B7FF00]/30 bg-[#B7FF00]/10 px-3 py-1.5 text-xs font-semibold text-[#B7FF00]">
                    {swapNote}
                  </p>
                )}

                <p className="mt-2.5 text-xs leading-relaxed text-[#F4F7F2]/90">
                  {currentExercise.instructions || currentExercise.tip}
                </p>
                <p className="mt-1.5 text-[11px] text-[#A4AEA5]">
                  Tip: {currentExercise.tip}
                </p>
              </div>

              {/* Circular Timer Ring */}
              <div className="card-surface flex items-center justify-between px-5 py-3">
                <ProgressRing size={80} strokeWidth={7} percent={stepPct}>
                  <span className="text-2xl font-extrabold tabular-nums text-[#F4F7F2]">
                    {secondsLeft}
                  </span>
                  <span className="text-[9px] font-bold uppercase text-[#A4AEA5]">sec</span>
                </ProgressRing>

                <div className="flex-1 pl-4">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#A4AEA5]">
                    Target
                  </p>
                  <p className="text-3xl font-extrabold tabular-nums text-[#B7FF00]">
                    {effectiveTarget.mode === 'reps'
                      ? `${effectiveTarget.value} reps`
                      : `${effectiveTarget.value} sec`}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#A4AEA5]">
                    {isPaused ? 'Paused — resume anytime' : 'Elapsed time tracked accurately'}
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {stage === 'rest' && (
            <motion.div
              key="rest"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              className="flex flex-col items-center justify-center space-y-5 py-10 text-center"
            >
              <ProgressRing size={108} strokeWidth={7} percent={stepPct} indicatorColor="#7AE7C7">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#7AE7C7]">
                  Rest
                </span>
                <span className="text-3xl font-extrabold tabular-nums text-[#F4F7F2]">
                  {secondsLeft}
                </span>
              </ProgressRing>

              <div className="w-full">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#A4AEA5]">
                  Up Next
                </p>
                <h3 className="mt-1 text-lg font-extrabold text-[#F4F7F2]">
                  {EXERCISES[queue[currentIdx + 1]?.id]?.name || 'Finish'}
                </h3>
                {EXERCISES[queue[currentIdx + 1]?.id] && (
                  <div className="mt-3">
                    <ExerciseAnimation
                      exerciseId={queue[currentIdx + 1].id}
                      staticPose
                      paused
                      compact
                      badgeLabel="Next Pose"
                    />
                  </div>
                )}
                <p className="mt-2 text-xs text-[#A4AEA5]">
                  Sip water, shake out your limbs, breathe calmly.
                </p>
              </div>

              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={handleTogglePause}
                  className="btn-secondary px-4 py-2.5 text-xs"
                >
                  {isPaused ? 'Resume' : 'Pause'}
                </button>
                <button
                  type="button"
                  onClick={handleSkipRest}
                  className="btn-pill-lime px-5 py-2.5 text-xs"
                >
                  Skip Rest & Go
                </button>
              </div>
            </motion.div>
          )}

          {stage === 'done' && (
            <motion.div
              key="done"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-4 pt-2 text-center"
            >
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#B7FF00] text-[#101800] shadow-limeGlow">
                <Sparkles className="h-8 w-8" />
              </div>

              <div>
                <h3 className="text-2xl font-extrabold text-[#F4F7F2]">
                  Every rep moved you forward!
                </h3>
                <p className="mt-1 text-xs text-[#A4AEA5]">
                  {completionSummary
                    ? 'Saved to your history, Comeback Calendar, and Squad Momentum.'
                    : 'Choose how it felt to log your session and tune future picks.'}
                </p>
              </div>

              {/* Actual Session Breakdown */}
              <div className="grid grid-cols-3 gap-2">
                <div className="card-surface p-3">
                  <p className="text-xl font-extrabold tabular-nums text-[#B7FF00]">
                    {formatElapsedMMSS(completionSummary?.actualSec ?? displayElapsedSec)}
                  </p>
                  <p className="mt-0.5 text-[10px] font-bold uppercase text-[#A4AEA5]">
                    Elapsed
                  </p>
                </div>
                <div className="card-surface p-3">
                  <p className="text-xl font-extrabold tabular-nums text-[#F4F7F2]">
                    {completionSummary?.exercisesCompleted ?? Math.max(completedStepIndices.length, queue.length)}
                  </p>
                  <p className="mt-0.5 text-[10px] font-bold uppercase text-[#A4AEA5]">
                    Exercises
                  </p>
                </div>
                <div className="card-surface p-3">
                  <p className="text-xl font-extrabold tabular-nums text-[#7AE7C7]">
                    +{completionSummary?.minutes ?? Math.max(1, Math.round(displayElapsedSec / 60))}m
                  </p>
                  <p className="mt-0.5 text-[10px] font-bold uppercase text-[#A4AEA5]">
                    Earned
                  </p>
                </div>
              </div>

              {/* Updated Progress Snapshot */}
              {completionSummary && (
                <div className="card-surface space-y-2 p-4 text-left">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#B7FF00]">
                    Updated Progress
                  </p>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#A4AEA5]">Today’s active minutes</span>
                    <span className="font-bold tabular-nums text-[#F4F7F2]">
                      {currentTodayMinutes} min
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#A4AEA5]">Squad Momentum total</span>
                    <span className="font-bold tabular-nums text-[#7AE7C7]">
                      {currentSquadMinutes} min
                    </span>
                  </div>
                  {completionSummary.unlockedBadges?.length > 0 && (
                    <div className="mt-2 rounded-xl border border-[#B7FF00]/40 bg-[#B7FF00]/10 p-2.5">
                      <p className="flex items-center gap-1.5 text-xs font-extrabold text-[#B7FF00]">
                        <Trophy className="h-3.5 w-3.5" />
                        Unlocked: {completionSummary.unlockedBadges.join(', ')}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {!completionSummary && (
                <div className="card-surface p-4 text-left">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#A4AEA5]">
                    How did that feel? (Tunes future picks gently)
                  </p>
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    {[
                      { id: 'easy', label: 'Too easy', sub: '+1 rep / +5s' },
                      { id: 'just-right', label: 'Just right', sub: 'Keep pace' },
                      { id: 'tough', label: 'Tough', sub: 'Go lighter' },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSelectedFeel(opt.id)}
                        aria-pressed={selectedFeel === opt.id}
                        className={`rounded-2xl border px-2 py-2.5 text-center transition ${
                          selectedFeel === opt.id
                            ? 'border-[#B7FF00] bg-[#B7FF00]/15 text-[#F4F7F2]'
                            : 'border-white/10 bg-white/[0.02] text-[#A4AEA5]'
                        }`}
                      >
                        <p className="text-xs font-bold">{opt.label}</p>
                        <p className="mt-0.5 text-[10px] opacity-80">{opt.sub}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Sticky Action */}
      {(stage === 'prep' || stage === 'active' || stage === 'done') && (
        <div className="border-t border-white/[0.08] bg-[#050706]/95 px-5 pb-5 pt-3 backdrop-blur-md">
          {stage === 'prep' ? (
            <button type="button" onClick={handleStartWorkout} className="btn-primary py-3.5 text-sm">
              Start Workout ({queue.length} steps)
            </button>
          ) : stage === 'active' ? (
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handlePrev}
                disabled={currentIdx === 0}
                className="btn-secondary flex h-12 w-12 shrink-0 items-center justify-center disabled:opacity-35"
                aria-label="Previous exercise"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>

              <button
                type="button"
                onClick={handleTogglePause}
                className="btn-secondary flex h-12 flex-1 items-center justify-center gap-2 text-sm"
              >
                {isPaused ? (
                  <Play className="h-4 w-4 text-[#B7FF00]" />
                ) : (
                  <Pause className="h-4 w-4" />
                )}
                {isPaused ? 'Resume' : 'Pause'}
              </button>

              <button
                type="button"
                onClick={handleNextOrRest}
                className="btn-pill-lime flex h-12 flex-1 items-center justify-center gap-1.5 text-sm"
              >
                {currentIdx >= queue.length - 1 ? 'Finish' : 'Next'}
                <SkipForward className="h-4 w-4" />
              </button>
            </div>
          ) : !completionSummary ? (
            <button type="button" onClick={handleFinishAndLog} className="btn-primary py-3.5 text-sm">
              Save & Celebrate Session
            </button>
          ) : (
            <button type="button" onClick={onClose} className="btn-primary py-3.5 text-sm">
              Done — Back to RepCrew
            </button>
          )}
        </div>
      )}
    </motion.div>
  );
}
