import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Search,
  Clock,
  Target,
  Dumbbell,
  Upload,
  Heart,
  X,
  RotateCcw,
} from 'lucide-react';
import { WORKOUT_CATEGORIES, WORKOUT_LIBRARY } from '../data/exercises';

/**
 * Activities View
 * 1) Complete Beginner Workout Library (8 categories, search, duration & difficulty filters, detailed preview)
 * 2) Mutual Feed & Manual Upload Log (preserved from existing app, synced to Squad Momentum & Progress)
 */
export default function ActivitiesView({
  feedRecords,
  weeklySummary,
  onSelectWorkout,
  onOpenUploadModal,
  onToggleKudos,
}) {
  const [subTab, setSubTab] = useState('library'); // 'library' | 'feed'
  const [category, setCategory] = useState('all');
  const [durationFilter, setDurationFilter] = useState('all'); // 'all' | 'short' (<=5) | 'medium' (6-8) | 'longer' (9+)
  const [difficultyFilter, setDifficultyFilter] = useState('all'); // 'all' | 'Gentle' | 'Beginner' | 'Steady'
  const [query, setQuery] = useState('');
  const [kudosAnimId, setKudosAnimId] = useState(null);

  const filteredWorkouts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return WORKOUT_LIBRARY.filter((w) => {
      if (category !== 'all' && w.category !== category) return false;
      if (difficultyFilter !== 'all' && w.difficulty !== difficultyFilter) return false;
      if (durationFilter === 'short' && w.durationMin > 5) return false;
      if (durationFilter === 'medium' && (w.durationMin < 6 || w.durationMin > 8)) return false;
      if (durationFilter === 'longer' && w.durationMin < 9) return false;
      if (
        q &&
        !w.title.toLowerCase().includes(q) &&
        !w.targetArea.toLowerCase().includes(q) &&
        !w.description.toLowerCase().includes(q) &&
        !w.category.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [category, durationFilter, difficultyFilter, query]);

  const hasFilters =
    category !== 'all' || durationFilter !== 'all' || difficultyFilter !== 'all' || query.trim() !== '';

  const clearFilters = () => {
    setCategory('all');
    setDurationFilter('all');
    setDifficultyFilter('all');
    setQuery('');
  };

  const handleKudos = (id) => {
    setKudosAnimId(id);
    onToggleKudos(id);
    setTimeout(() => setKudosAnimId(null), 360);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24 }}
      className="space-y-4 pb-28"
    >
      {/* Header */}
      <header className="flex items-center justify-between pt-2">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#B7FF00]">
            Beginner Library
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#F4F7F2]">
            Activities
          </h1>
        </div>
        <button
          type="button"
          onClick={onOpenUploadModal}
          className="btn-pill-lime flex items-center gap-1.5 px-3.5 py-2 text-xs"
        >
          <Upload className="h-3.5 w-3.5 stroke-[2.5]" />
          Log Activity
        </button>
      </header>

      {/* Segmented Switch */}
      <div className="grid grid-cols-2 rounded-full border border-white/10 bg-white/[0.03] p-1">
        <button
          type="button"
          onClick={() => setSubTab('library')}
          className={`rounded-full py-2 text-xs font-bold transition ${
            subTab === 'library'
              ? 'bg-[#B7FF00] text-[#101800]'
              : 'text-[#A4AEA5] hover:text-[#F4F7F2]'
          }`}
        >
          Workouts ({WORKOUT_LIBRARY.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab('feed')}
          className={`rounded-full py-2 text-xs font-bold transition ${
            subTab === 'feed'
              ? 'bg-[#B7FF00] text-[#101800]'
              : 'text-[#A4AEA5] hover:text-[#F4F7F2]'
          }`}
        >
          Activity Feed ({feedRecords.length})
        </button>
      </div>

      {/* Sub-view 1: Complete Beginner Workout Library */}
      {subTab === 'library' && (
        <div className="space-y-3.5">
          {/* Search Bar */}
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A4AEA5]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search workouts, core, walk, stretch..."
              aria-label="Search workouts"
              className="w-full rounded-2xl border border-white/10 bg-[#0E1410] py-2.5 pl-10 pr-9 text-xs font-semibold text-[#F4F7F2] placeholder:text-[#A4AEA5]/60 focus:border-[#B7FF00] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A4AEA5] hover:text-[#F4F7F2]"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* 8 Category Chips */}
          <div className="no-scrollbar -mx-5 flex gap-1.5 overflow-x-auto px-5 py-0.5">
            {WORKOUT_CATEGORIES.map((cat) => {
              const active = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`shrink-0 rounded-full border px-3 py-1.5 text-[11px] font-bold transition ${
                    active
                      ? 'border-[#B7FF00] bg-[#B7FF00] text-[#101800]'
                      : 'border-white/10 bg-white/[0.03] text-[#A4AEA5] hover:text-[#F4F7F2]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          {/* Duration & Difficulty Filters */}
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={durationFilter}
              onChange={(e) => setDurationFilter(e.target.value)}
              aria-label="Filter by duration"
              className="rounded-xl border border-white/12 bg-[#0E1410] px-2.5 py-1.5 text-[11px] font-semibold text-[#F4F7F2] focus:border-[#B7FF00] focus:outline-none"
            >
              <option value="all">Any duration</option>
              <option value="short">Quick (≤ 5 min)</option>
              <option value="medium">Medium (6–8 min)</option>
              <option value="longer">Longer (9+ min)</option>
            </select>

            <select
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value)}
              aria-label="Filter by difficulty"
              className="rounded-xl border border-white/12 bg-[#0E1410] px-2.5 py-1.5 text-[11px] font-semibold text-[#F4F7F2] focus:border-[#B7FF00] focus:outline-none"
            >
              <option value="all">Any difficulty</option>
              <option value="Gentle">Gentle</option>
              <option value="Beginner">Beginner</option>
              <option value="Steady">Steady</option>
            </select>

            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="ml-auto inline-flex items-center gap-1 text-[11px] font-bold text-[#B7FF00] hover:underline"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            )}
          </div>

          {/* Workout Cards or Empty State */}
          {filteredWorkouts.length === 0 ? (
            <div className="card-surface flex flex-col items-center justify-center px-5 py-10 text-center">
              <Dumbbell className="h-7 w-7 text-[#A4AEA5]" />
              <p className="mt-2.5 text-sm font-bold text-[#F4F7F2]">No matching workouts</p>
              <p className="mt-1 text-xs text-[#A4AEA5]">
                Try loosening your search or filters to see all beginner routines.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="btn-pill-lime mt-4 px-4 py-2 text-xs"
              >
                Show All Workouts
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredWorkouts.map((w) => (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => onSelectWorkout(w)}
                  className="card-surface group block w-full p-4 text-left transition hover:border-[#B7FF00]/40"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="rounded-full bg-[#B7FF00]/12 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#B7FF00]">
                      {w.difficulty}
                    </span>
                    <span className="text-[11px] font-bold tabular-nums text-[#A4AEA5]">
                      {w.exercises.length} moves
                    </span>
                  </div>

                  <h3 className="mt-2 text-base font-extrabold text-[#F4F7F2] group-hover:text-[#B7FF00] transition-colors">
                    {w.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#A4AEA5]">{w.description}</p>

                  <div className="mt-3 flex flex-wrap items-center gap-3 text-[11px] font-semibold">
                    <span className="inline-flex items-center gap-1 text-[#F4F7F2]">
                      <Clock className="h-3.5 w-3.5 text-[#B7FF00]" />
                      <span className="tabular-nums">{w.durationMin} min</span>
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#7AE7C7]">
                      <Target className="h-3.5 w-3.5" />
                      {w.targetArea}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Sub-view 2: Mutual Partner & Personal Activity Feed */}
      {subTab === 'feed' && (
        <div className="space-y-3.5">
          <div className="card-surface grid grid-cols-2 gap-3 p-4">
            <div className="rounded-xl border border-white/[0.06] bg-white/[0.025] p-3">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#A4AEA5]">You (7d)</p>
              <p className="mt-0.5 text-2xl font-extrabold tabular-nums text-[#B7FF00]">
                {weeklySummary.youMin} <span className="text-xs font-semibold">min</span>
              </p>
            </div>
            <div className="rounded-xl border border-white/[0.06] bg-white/[0.025] p-3">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#A4AEA5]">Demo Crew (7d)</p>
              <p className="mt-0.5 text-2xl font-extrabold tabular-nums text-[#7AE7C7]">
                {weeklySummary.partnerMin} <span className="text-xs font-semibold">min</span>
              </p>
            </div>
          </div>

          {feedRecords.length === 0 ? (
            <div className="card-surface p-8 text-center">
              <p className="text-sm font-bold text-[#F4F7F2]">No activities logged yet</p>
              <p className="mt-1 text-xs text-[#A4AEA5]">
                Complete a workout or tap Log Activity above to begin.
              </p>
            </div>
          ) : (
            feedRecords.map((rec) => (
              <article key={rec.id} className="card-surface p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div
                      style={{ backgroundColor: rec.avatarColor || '#B7FF00' }}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[10px] font-extrabold text-[#101800]"
                    >
                      {rec.initials}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-[#F4F7F2]">
                        {rec.memberName}{' '}
                        <span className="font-medium text-[#A4AEA5]">• {rec.type}</span>
                      </p>
                      <p className="text-[10px] text-[#A4AEA5]">{rec.timeLabel}</p>
                    </div>
                  </div>
                  {rec.proofTag && (
                    <span className="rounded-full border border-white/10 bg-white/[0.03] px-2 py-0.5 text-[10px] font-semibold text-[#A4AEA5]">
                      {rec.proofTag}
                    </span>
                  )}
                </div>

                <h3 className="mt-2.5 text-sm font-extrabold text-[#F4F7F2]">{rec.title}</h3>

                <div className="mt-2 flex flex-wrap gap-2 text-[11px]">
                  <span className="rounded-lg bg-white/[0.05] px-2 py-0.5 font-bold tabular-nums text-[#F4F7F2]">
                    {rec.durationMin} min
                  </span>
                  {rec.distanceKm && (
                    <span className="rounded-lg bg-white/[0.05] px-2 py-0.5 font-bold tabular-nums text-[#7AE7C7]">
                      {rec.distanceKm} km
                    </span>
                  )}
                  {rec.reps && (
                    <span className="rounded-lg bg-white/[0.05] px-2 py-0.5 font-bold tabular-nums text-[#B7FF00]">
                      {rec.reps} reps
                    </span>
                  )}
                  <span className="rounded-lg bg-white/[0.05] px-2 py-0.5 font-medium text-[#A4AEA5]">
                    {rec.effort}
                  </span>
                </div>

                {rec.note && (
                  <p className="mt-2 text-xs leading-relaxed text-[#A4AEA5]">{rec.note}</p>
                )}

                {rec.imageUrl && (
                  <img
                    src={rec.imageUrl}
                    alt={`${rec.title} snapshot`}
                    className="mt-2.5 h-36 w-full rounded-xl border border-white/10 object-cover"
                  />
                )}

                <div className="mt-3 border-t border-white/[0.07] pt-2.5">
                  <button
                    type="button"
                    onClick={() => handleKudos(rec.id)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-extrabold transition ${
                      rec.kudosByYou
                        ? 'bg-[#B7FF00] text-[#101800]'
                        : 'border border-white/15 bg-white/[0.04] text-[#F4F7F2]'
                    } ${kudosAnimId === rec.id ? 'animate-kudos-pop' : ''}`}
                  >
                    <Heart className={`h-3 w-3 ${rec.kudosByYou ? 'fill-[#101800]' : ''}`} />
                    {rec.kudosByYou ? 'Cheered!' : 'Cheer'} ({rec.kudosCount})
                  </button>
                </div>
              </article>
            ))
          )}
        </div>
      )}
    </motion.div>
  );
}
