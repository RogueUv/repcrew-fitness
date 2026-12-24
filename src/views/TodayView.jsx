import React from 'react';
import { motion } from 'framer-motion';
import {
  Sparkles,
  Clock,
  ArrowRight,
  SlidersHorizontal,
  BatteryLow,
  Smile,
  Zap,
  Footprints,
  Wind,
  Dumbbell,
  Play,
  Users,
} from 'lucide-react';
import { formatFullDate } from '../utils/helpers';
import { WORKOUT_BY_ID } from '../data/exercises';
import ProgressRing from '../components/ProgressRing';

const ENERGY_OPTIONS = [
  { id: 'low', label: 'Low energy', Icon: BatteryLow },
  { id: 'okay', label: 'Feeling okay', Icon: Smile },
  { id: 'high', label: 'High energy', Icon: Zap },
];

/**
 * Today — Personalized Fitness Dashboard
 * All numbers derive dynamically from locally stored activity records.
 */
export default function TodayView({
  dailyEnergy,
  onSelectEnergy,
  recommendation,
  personalStats,
  squadMomentum,
  friendPreview,
  activeSession,
  settings,
  onResumeSession,
  onDiscardSession,
  onStartWorkout,
  onOpenNotToday,
  onNavigateTab,
  onOpenSettings,
}) {
  const { workout, tag, reason, engineLabel, motivationalMessage } = recommendation;
  const greeting = settings.simulateMissedDay
    ? 'Welcome back'
    : personalStats.todayMinutes > 0
    ? 'Nice work today'
    : 'Ready when you are';

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24 }}
      className="space-y-4 pb-28"
    >
      {/* Header: Greeting + Date + Settings */}
      <header className="flex items-start justify-between pt-2">
        <div>
          <p className="text-[11px] font-semibold text-[#A4AEA5]">
            {formatFullDate()}
          </p>
          <h1 className="mt-0.5 text-2xl font-extrabold tracking-tight text-[#F4F7F2]">
            {greeting}
          </h1>
        </div>
        <button
          type="button"
          onClick={onOpenSettings}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-[#F4F7F2] transition hover:bg-white/[0.08]"
          aria-label="Open Settings"
        >
          <SlidersHorizontal className="h-4 w-4" />
        </button>
      </header>

      {/* Resume Interrupted Workout Banner (persisted in localStorage) */}
      {activeSession && (
        <section className="card-surface border-[#B7FF00]/45 p-3.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#B7FF00]">
                Paused Session Saved
              </p>
              <p className="text-xs font-bold text-[#F4F7F2]">
                {WORKOUT_BY_ID[activeSession.planId]?.title || 'Workout in progress'}
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onResumeSession}
                className="btn-pill-lime flex items-center gap-1 px-3 py-1.5 text-[11px]"
              >
                <Play className="h-3 w-3 fill-[#101800]" />
                Resume
              </button>
              <button
                type="button"
                onClick={onDiscardSession}
                className="btn-secondary px-2.5 py-1.5 text-[11px]"
              >
                Clear
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Daily Mood & Energy Check-In */}
      <section className="card-surface p-3.5">
        <div className="mb-2 flex items-center justify-between">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#A4AEA5]">
            How’s your energy today?
          </p>
          <span className="text-[10px] font-semibold text-[#B7FF00]">Updates pick</span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {ENERGY_OPTIONS.map(({ id, label, Icon }) => {
            const active = dailyEnergy === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectEnergy(id)}
                aria-pressed={active}
                className={`flex flex-col items-center justify-center gap-1 rounded-2xl border px-2 py-2.5 text-center transition ${
                  active
                    ? 'border-[#B7FF00] bg-[#B7FF00]/14 text-[#B7FF00]'
                    : 'border-white/[0.08] bg-white/[0.02] text-[#A4AEA5] hover:border-white/20 hover:text-[#F4F7F2]'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span className="text-[11px] font-bold leading-tight">{label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Recommended Workout Card (Rule-based, transparent explanation) */}
      <section className="card-surface relative overflow-hidden p-5">
        <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-[#B7FF00]/[0.07] blur-2xl" />

        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#B7FF00]/30 bg-[#B7FF00]/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#B7FF00]">
            <Sparkles className="h-3 w-3" />
            {tag}
          </span>
          <span className="text-[10px] font-medium text-[#A4AEA5]">{engineLabel}</span>
        </div>

        <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-[#F4F7F2]">
          {workout.title}
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-[#A4AEA5]">{reason}</p>

        <div className="mt-3 flex flex-wrap items-center gap-3 text-[11px] font-semibold text-[#F4F7F2]">
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-[#B7FF00]" />
            <span className="tabular-nums">{workout.durationMin} min</span>
          </span>
          <span className="text-white/20">•</span>
          <span>{workout.difficulty}</span>
          <span className="text-white/20">•</span>
          <span className="text-[#A4AEA5]">{workout.exercises.length} moves</span>
        </div>

        <div className="mt-4 space-y-2">
          <button
            type="button"
            onClick={() => onStartWorkout(workout)}
            className="btn-primary flex items-center justify-center gap-2 py-3.5 text-sm"
          >
            Start Workout
            <ArrowRight className="h-4 w-4 stroke-[2.6]" />
          </button>

          <button
            type="button"
            onClick={onOpenNotToday}
            className="btn-secondary w-full py-2.5 text-xs"
          >
            Need something lighter? Adjust today
          </button>
        </div>
      </section>

      {/* Daily Progress Ring + Weekly Active Minutes */}
      <section className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => onNavigateTab('progress')}
          className="card-surface flex items-center gap-3 p-3.5 text-left transition hover:border-white/20"
        >
          <ProgressRing size={62} strokeWidth={6} percent={personalStats.dailyGoalPct}>
            <span className="text-xs font-extrabold tabular-nums text-[#F4F7F2]">
              {personalStats.todayMinutes}m
            </span>
          </ProgressRing>
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#A4AEA5]">
              Today
            </p>
            <p className="text-xs font-bold text-[#F4F7F2]">
              Goal {personalStats.dailyGoalMin} min
            </p>
            <p className="text-[10px] font-semibold text-[#B7FF00] tabular-nums">
              {personalStats.dailyGoalPct}% done
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('progress')}
          className="card-surface flex flex-col justify-between p-3.5 text-left transition hover:border-white/20"
        >
          <p className="text-[10px] font-bold uppercase tracking-wider text-[#A4AEA5]">
            This Week
          </p>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-extrabold tabular-nums text-[#F4F7F2]">
              {personalStats.weeklyMinutes}
            </span>
            <span className="text-[11px] font-semibold text-[#B7FF00]">min</span>
          </div>
          <p className="text-[10px] font-semibold text-[#A4AEA5] tabular-nums">
            {personalStats.weeklyGoalPct}% of {personalStats.weeklyGoalMin}m goal
          </p>
        </button>
      </section>

      {/* Squad Momentum Strip */}
      <button
        type="button"
        onClick={() => onNavigateTab('squad')}
        className="card-surface block w-full p-4 text-left transition hover:border-white/20"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-[#B7FF00]" />
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#B7FF00]">
              Squad Momentum
            </span>
          </div>
          <span className="text-[11px] font-bold tabular-nums text-[#F4F7F2]">
            {squadMomentum.totalMin} / {squadMomentum.weeklyGoalMin} min
          </span>
        </div>

        <div className="mt-2.5 flex h-2.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
          {squadMomentum.breakdown.map((m) => {
            const widthPct = Math.min(100, (m.minutes / Math.max(1, squadMomentum.weeklyGoalMin)) * 100);
            if (widthPct <= 0) return null;
            return (
              <div
                key={m.id}
                style={{ width: `${widthPct}%`, backgroundColor: m.color }}
                className="h-full transition-all duration-500"
              />
            );
          })}
        </div>

        <p className="mt-2 text-[11px] text-[#A4AEA5]">
          Your share: <span className="font-bold text-[#F4F7F2]">{squadMomentum.youMin} min</span> • Local demo crew: <span className="font-semibold text-[#7AE7C7]">{squadMomentum.partnerMin} min</span>
        </p>
      </button>

      {/* Friend Activity Preview */}
      {friendPreview && (
        <button
          type="button"
          onClick={() => onNavigateTab('squad')}
          className="card-surface-soft flex w-full items-center gap-3 px-4 py-3 text-left transition hover:border-white/20"
        >
          <div
            style={{ backgroundColor: friendPreview.avatarColor || '#7AE7C7' }}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[11px] font-extrabold text-[#101800]"
          >
            {friendPreview.initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-bold text-[#F4F7F2]">
              {friendPreview.memberName}{' '}
              <span className="font-medium text-[#A4AEA5]">• {friendPreview.title}</span>
            </p>
            <p className="text-[11px] text-[#A4AEA5]">
              {friendPreview.durationMin} min • {friendPreview.timeLabel} (demo data)
            </p>
          </div>
        </button>
      )}

      {/* Quick Access: Walking, Stretching & Beginner */}
      <section className="space-y-2">
        <p className="text-[11px] font-bold uppercase tracking-wider text-[#A4AEA5]">
          Quick Access
        </p>
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => onStartWorkout(WORKOUT_BY_ID['pocket-walk'])}
            className="card-surface-soft flex flex-col items-center gap-1.5 py-3 text-center transition hover:border-[#B7FF00]/40"
          >
            <Footprints className="h-4 w-4 text-[#7AE7C7]" />
            <span className="text-[11px] font-bold text-[#F4F7F2]">Walking</span>
          </button>
          <button
            type="button"
            onClick={() => onStartWorkout(WORKOUT_BY_ID['desk-stretch'])}
            className="card-surface-soft flex flex-col items-center gap-1.5 py-3 text-center transition hover:border-[#B7FF00]/40"
          >
            <Wind className="h-4 w-4 text-[#9CC7FF]" />
            <span className="text-[11px] font-bold text-[#F4F7F2]">Stretching</span>
          </button>
          <button
            type="button"
            onClick={() => onStartWorkout(WORKOUT_BY_ID['quick-spark'])}
            className="card-surface-soft flex flex-col items-center gap-1.5 py-3 text-center transition hover:border-[#B7FF00]/40"
          >
            <Dumbbell className="h-4 w-4 text-[#B7FF00]" />
            <span className="text-[11px] font-bold text-[#F4F7F2]">Beginner</span>
          </button>
        </div>
      </section>

      {/* Daily Motivational Message */}
      <p className="rounded-2xl border border-white/[0.06] bg-white/[0.02] px-4 py-3 text-center text-xs leading-relaxed text-[#A4AEA5]">
        “{motivationalMessage}”
      </p>
    </motion.div>
  );
}
