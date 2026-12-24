import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Award,
  Sparkles,
  Moon,
  CheckCircle2,
  RotateCcw,
  SlidersHorizontal,
  Bell,
  Trophy,
  History,
  BarChart3,
} from 'lucide-react';
import {
  buildCalendarWindow,
  buildWeeklyChartData,
  computeAchievements,
  computePersonalMilestones,
  formatShortDate,
  formatDayName,
} from '../utils/helpers';

/**
 * Progress — Personal Fitness Journey
 * All statistics derive directly from real locally stored activity records.
 */
export default function ProgressView({
  calendar,
  feedRecords,
  challenges,
  personalStats,
  settings,
  onMarkRestDay,
  onToggleSimulateMissedDay,
  onUpdateSettings,
  onResetDemoData,
}) {
  const days = useMemo(() => buildCalendarWindow(42), []);
  const chart = useMemo(() => buildWeeklyChartData(feedRecords), [feedRecords]);
  const achievements = useMemo(
    () => computeAchievements(feedRecords, calendar, challenges),
    [feedRecords, calendar, challenges]
  );
  const milestones = useMemo(
    () => computePersonalMilestones(calendar, feedRecords),
    [calendar, feedRecords]
  );
  const recentHistory = useMemo(
    () => feedRecords.filter((r) => r.memberId === 'you').slice(0, 6),
    [feedRecords]
  );

  const [selectedDayKey, setSelectedDayKey] = useState(days[days.length - 1]?.dateKey);
  const selectedDayInfo = calendar[selectedDayKey];

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24 }}
      className="space-y-4 pb-28"
    >
      {/* Header + Activity Level */}
      <header className="flex items-start justify-between gap-2 pt-2">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#B7FF00]">
            Personal Journey
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#F4F7F2]">
            Progress
          </h1>
        </div>
        <span className="mt-1 rounded-full border border-[#B7FF00]/35 bg-[#B7FF00]/12 px-3 py-1 text-[10px] font-extrabold text-[#B7FF00]">
          {personalStats.activityLevel}
        </span>
      </header>

      {/* Core Derived KPIs */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="card-surface p-3 text-center">
          <p className="text-2xl font-extrabold tabular-nums text-[#B7FF00]">
            {personalStats.totalMinutes}
          </p>
          <p className="mt-0.5 text-[10px] font-bold uppercase tracking-wider text-[#A4AEA5]">
            Total Min
          </p>
        </div>
        <div className="card-surface p-3 text-center">
          <p className="text-2xl font-extrabold tabular-nums text-[#F4F7F2]">
            {personalStats.workoutCount}
          </p>
          <p className="mt-0.5 text-[10px] font-bold uppercase tracking-wider text-[#A4AEA5]">
            Completed
          </p>
        </div>
        <div className="card-surface p-3 text-center">
          <p className="text-2xl font-extrabold tabular-nums text-[#7AE7C7]">
            {personalStats.comebackCount}
          </p>
          <p className="mt-0.5 text-[10px] font-bold uppercase tracking-wider text-[#A4AEA5]">
            Comebacks
          </p>
        </div>
      </div>

      {/* Weekly Activity Chart & Goal Completion */}
      <section className="card-surface p-4">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#A4AEA5]">
            <BarChart3 className="h-3.5 w-3.5 text-[#B7FF00]" />
            Weekly Activity
          </h2>
          <span className="text-xs font-bold tabular-nums text-[#B7FF00]">
            {personalStats.weeklyMinutes} / {personalStats.weeklyGoalMin} min ({personalStats.weeklyGoalPct}%)
          </span>
        </div>

        <div className="mt-4 grid h-28 grid-cols-7 items-end gap-2">
          {chart.days.map((d) => {
            const heightPct = d.minutes > 0 ? Math.max(12, Math.round((d.minutes / chart.maxMin) * 100)) : 6;
            return (
              <div key={d.dateKey} className="flex h-full flex-col items-center justify-end gap-1.5">
                <span className="text-[9px] font-bold tabular-nums text-[#A4AEA5]">
                  {d.minutes > 0 ? `${d.minutes}` : ''}
                </span>
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${heightPct}%` }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className={`w-full rounded-t-lg ${
                    d.minutes > 0
                      ? d.isToday
                        ? 'bg-[#B7FF00]'
                        : 'bg-[#B7FF00]/65'
                      : 'bg-white/[0.08]'
                  }`}
                />
                <span
                  className={`text-[10px] font-bold ${
                    d.isToday ? 'text-[#B7FF00]' : 'text-[#A4AEA5]'
                  }`}
                >
                  {d.label}
                </span>
              </div>
            );
          })}
        </div>

        {/* Weekly goal progress bar */}
        <div className="mt-3.5 h-2 w-full overflow-hidden rounded-full bg-white/[0.08]">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${personalStats.weeklyGoalPct}%` }}
            transition={{ duration: 0.5 }}
            className="h-full rounded-full bg-[#B7FF00]"
          />
        </div>
      </section>

      {/* Achievement Badge Collection (all 5 required badges) */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-1.5 text-sm font-extrabold text-[#F4F7F2]">
            <Trophy className="h-4 w-4 text-[#B7FF00]" />
            Achievements
          </h2>
          <span className="text-[11px] font-bold tabular-nums text-[#A4AEA5]">
            {achievements.filter((a) => a.achieved).length}/{achievements.length} unlocked
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {achievements.map((badge) => (
            <div
              key={badge.id}
              className={`rounded-2xl border p-3 transition ${
                badge.achieved
                  ? 'border-[#B7FF00]/40 bg-[#B7FF00]/[0.08]'
                  : 'border-white/[0.08] bg-white/[0.02] opacity-75'
              }`}
            >
              <div className="flex items-center justify-between">
                <Award
                  className={`h-4 w-4 ${badge.achieved ? 'text-[#B7FF00]' : 'text-[#A4AEA5]'}`}
                />
                <span
                  className={`text-[10px] font-bold tabular-nums ${
                    badge.achieved ? 'text-[#B7FF00]' : 'text-[#A4AEA5]'
                  }`}
                >
                  {badge.achieved ? 'Earned' : badge.progress}
                </span>
              </div>
              <p className="mt-1.5 text-xs font-extrabold text-[#F4F7F2]">{badge.title}</p>
              <p className="mt-0.5 text-[10px] leading-snug text-[#A4AEA5]">
                {badge.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Comeback Calendar (Zero Red / Zero Guilt) */}
      <section className="card-surface p-4">
        <div className="mb-3 flex items-center justify-between">
          <p className="text-xs font-bold uppercase tracking-wider text-[#A4AEA5]">
            Comeback Calendar (6 Weeks)
          </p>
          <span className="text-[10px] font-semibold text-[#B7FF00]">Tap any day</span>
        </div>

        <div className="grid grid-cols-7 gap-2">
          {days.map((d) => {
            const entry = calendar[d.dateKey];
            const status = entry?.status || 'unlogged';
            const isSelected = selectedDayKey === d.dateKey;

            let cellStyle =
              'border border-white/15 bg-transparent text-[#A4AEA5] hover:border-white/30';
            if (status === 'active') {
              cellStyle = 'bg-[#B7FF00] text-[#101800] font-extrabold border border-[#B7FF00]';
            } else if (status === 'rest') {
              cellStyle = 'bg-[#2A3A31] text-[#D7E2D8] border border-white/10 font-bold';
            } else if (status === 'comeback') {
              cellStyle = 'bg-[#B7FF00]/20 text-[#B7FF00] font-extrabold animate-comeback-glow';
            }

            return (
              <button
                key={d.dateKey}
                type="button"
                onClick={() => setSelectedDayKey(d.dateKey)}
                aria-label={`${formatShortDate(d.dateKey)} ${status}`}
                className={`relative flex aspect-square items-center justify-center rounded-xl text-[11px] tabular-nums transition-transform active:scale-90 ${cellStyle} ${
                  isSelected
                    ? 'scale-105 ring-2 ring-[#F4F7F2]/80 ring-offset-2 ring-offset-[#0E1410]'
                    : ''
                }`}
              >
                {d.dayNum}
                {d.isToday && (
                  <span className="absolute -bottom-1 h-1 w-1 rounded-full bg-[#F4F7F2]" />
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.07] pt-3 text-[10px] font-semibold text-[#A4AEA5]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-[4px] bg-[#B7FF00]" /> Active
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-[4px] border border-[#B7FF00] bg-[#B7FF00]/25" /> Comeback
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-[4px] bg-[#2A3A31]" /> Rest Day
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-[4px] border border-white/25" /> Unlogged
          </span>
        </div>

        {/* Selected Day Panel */}
        {selectedDayKey && (
          <div className="mt-3 rounded-xl border border-white/[0.07] bg-white/[0.025] p-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#B7FF00]">
                  {formatDayName(selectedDayKey)} • {formatShortDate(selectedDayKey)}
                </p>
                <p className="mt-0.5 text-xs font-extrabold text-[#F4F7F2]">
                  {selectedDayInfo?.status === 'comeback'
                    ? 'Comeback Day — Welcome back!'
                    : selectedDayInfo?.status === 'active'
                    ? 'Active Day — Nicely done'
                    : selectedDayInfo?.status === 'rest'
                    ? 'Intentional Rest Day'
                    : 'Quiet Day — Always welcome back'}
                </p>
              </div>
              {selectedDayInfo?.status !== 'active' && selectedDayInfo?.status !== 'comeback' && (
                <button
                  type="button"
                  onClick={() => onMarkRestDay(selectedDayKey)}
                  className="btn-secondary flex shrink-0 items-center gap-1 px-2.5 py-1 text-[10px]"
                >
                  <Moon className="h-3 w-3 text-[#7AE7C7]" />
                  {selectedDayInfo?.status === 'rest' ? 'Unmark' : 'Rest Day'}
                </button>
              )}
            </div>
            {selectedDayInfo?.sessions?.length > 0 && (
              <div className="mt-2 space-y-1">
                {selectedDayInfo.sessions.map((s, idx) => (
                  <div key={idx} className="flex items-center justify-between text-[11px]">
                    <span className="flex items-center gap-1.5 text-[#F4F7F2]">
                      <CheckCircle2 className="h-3 w-3 text-[#B7FF00]" />
                      {s.title}
                    </span>
                    <span className="tabular-nums text-[#A4AEA5]">{s.minutes} min</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Personal Milestones Row */}
      <section className="space-y-2">
        <h2 className="flex items-center gap-1.5 text-sm font-extrabold text-[#F4F7F2]">
          <Sparkles className="h-4 w-4 text-[#B7FF00]" />
          Personal Milestones
        </h2>
        <div className="grid grid-cols-2 gap-2">
          {milestones.map((ms) => (
            <div
              key={ms.id}
              className={`rounded-xl border px-3 py-2.5 ${
                ms.achieved
                  ? 'border-[#B7FF00]/35 bg-[#B7FF00]/[0.06]'
                  : 'border-white/[0.07] bg-white/[0.02] opacity-75'
              }`}
            >
              <p className="text-xs font-extrabold text-[#F4F7F2]">{ms.title}</p>
              <p className="text-[10px] text-[#A4AEA5]">{ms.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Recent Activity History */}
      <section className="card-surface space-y-2.5 p-4">
        <h2 className="flex items-center gap-1.5 text-sm font-extrabold text-[#F4F7F2]">
          <History className="h-4 w-4 text-[#7AE7C7]" />
          Recent Activity History
        </h2>
        {recentHistory.length === 0 ? (
          <p className="text-xs text-[#A4AEA5]">Complete your first workout to see it here.</p>
        ) : (
          <div className="space-y-2">
            {recentHistory.map((rec) => (
              <div
                key={rec.id}
                className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2"
              >
                <div className="min-w-0 pr-2">
                  <p className="truncate text-xs font-bold text-[#F4F7F2]">{rec.title}</p>
                  <p className="text-[10px] text-[#A4AEA5]">
                    {rec.type} • {formatShortDate(rec.dateKey)}
                  </p>
                </div>
                <span className="shrink-0 text-xs font-extrabold tabular-nums text-[#B7FF00]">
                  {rec.durationMin}m
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Settings & Demo Controls */}
      <section className="card-surface space-y-3 p-4">
        <h2 className="flex items-center gap-1.5 text-sm font-extrabold text-[#F4F7F2]">
          <SlidersHorizontal className="h-4 w-4 text-[#B7FF00]" />
          Preferences & Demo Controls
        </h2>

        <div className="flex items-center justify-between rounded-xl border border-white/[0.07] bg-white/[0.02] px-3 py-2.5">
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-[#A4AEA5]" />
            <div>
              <p className="text-xs font-bold text-[#F4F7F2]">Daily Reminder</p>
              <p className="text-[10px] text-[#A4AEA5]">
                {settings.reminderEnabled ? `On • ${settings.reminderTime}` : 'Off'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onUpdateSettings({ reminderEnabled: !settings.reminderEnabled })}
            aria-label="Toggle daily reminder"
            aria-pressed={settings.reminderEnabled}
            className={`h-6 w-11 rounded-full p-0.5 transition ${
              settings.reminderEnabled ? 'bg-[#B7FF00]' : 'bg-white/15'
            }`}
          >
            <span
              className={`block h-5 w-5 rounded-full bg-[#050706] transition-transform ${
                settings.reminderEnabled ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <label className="text-[10px] font-bold uppercase text-[#A4AEA5]">
            Daily Goal (min)
            <input
              type="number"
              min="3"
              max="120"
              value={settings.dailyGoalMin}
              onChange={(e) =>
                onUpdateSettings({ dailyGoalMin: Math.max(3, Math.min(120, Number(e.target.value) || 10)) })
              }
              className="mt-1 w-full rounded-xl border border-white/15 bg-[#050706] px-3 py-1.5 text-xs font-bold tabular-nums text-[#F4F7F2] focus:border-[#B7FF00] focus:outline-none"
            />
          </label>
          <label className="text-[10px] font-bold uppercase text-[#A4AEA5]">
            Preferred Length (min)
            <input
              type="number"
              min="3"
              max="30"
              value={settings.preferredDurationMin}
              onChange={(e) =>
                onUpdateSettings({
                  preferredDurationMin: Math.max(3, Math.min(30, Number(e.target.value) || 7)),
                })
              }
              className="mt-1 w-full rounded-xl border border-white/15 bg-[#050706] px-3 py-1.5 text-xs font-bold tabular-nums text-[#F4F7F2] focus:border-[#B7FF00] focus:outline-none"
            />
          </label>
        </div>

        <div className="grid grid-cols-2 gap-2 border-t border-white/[0.07] pt-3">
          <button
            type="button"
            onClick={onToggleSimulateMissedDay}
            className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition ${
              settings.simulateMissedDay
                ? 'border-[#B7FF00] bg-[#B7FF00] text-[#101800]'
                : 'border-white/15 bg-white/[0.04] text-[#F4F7F2]'
            }`}
          >
            {settings.simulateMissedDay ? 'Missed Day: ON' : 'Simulate Missed Day'}
          </button>

          <button
            type="button"
            onClick={onResetDemoData}
            className="btn-secondary flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Demo
          </button>
        </div>

        {/* Required RepDB Free Tier Attribution */}
        <p className="pt-1 text-center text-[10px] text-[#A4AEA5]/80">
          Exercise data by{' '}
          <a
            href="https://repdb.co"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[#B7FF00] underline-offset-2 hover:underline"
          >
            RepDB (repdb.co)
          </a>
        </p>
      </section>
    </motion.div>
  );
}
