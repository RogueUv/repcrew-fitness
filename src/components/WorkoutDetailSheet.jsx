import React from 'react';
import { X, Clock, Target, ArrowRight } from 'lucide-react';
import { EXERCISES } from '../data/exercises';
import ExerciseAnimation from './ExerciseAnimation';

/**
 * Detailed Workout Preview Sheet opened from the Activities Workout Library.
 * Shows exercise names, target muscles, instructions, duration/reps, rest period, and cue illustration.
 */
export default function WorkoutDetailSheet({ workout, onClose, onStart }) {
  if (!workout) return null;
  const firstEx = EXERCISES[workout.exercises[0]] || EXERCISES.bodyweightSquat;

  return (
    <div
      className="absolute inset-0 z-40 flex items-end justify-center bg-black/75 backdrop-blur-[3px]"
      role="dialog"
      aria-modal="true"
      aria-label={`${workout.title} details`}
    >
      <div className="card-surface animate-fade-up app-scroll max-h-[90%] w-full overflow-y-auto rounded-b-none rounded-t-[24px] border-b-0 p-5">
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            <span className="inline-block rounded-full border border-[#B7FF00]/30 bg-[#B7FF00]/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#B7FF00]">
              {workout.difficulty} • {workout.category.replace('-', ' ')}
            </span>
            <h2 className="mt-2 text-xl font-extrabold text-[#F4F7F2]">{workout.title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-[#F4F7F2]"
            aria-label="Close workout details"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="text-xs leading-relaxed text-[#A4AEA5]">{workout.description}</p>

        <div className="mt-3 flex flex-wrap gap-3 text-xs font-semibold text-[#F4F7F2]">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.05] px-3 py-1">
            <Clock className="h-3.5 w-3.5 text-[#B7FF00]" />
            {workout.durationMin} min
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.05] px-3 py-1">
            <Target className="h-3.5 w-3.5 text-[#7AE7C7]" />
            {workout.targetArea}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.05] px-3 py-1 text-[#A4AEA5]">
            Rest {workout.restSec}s
          </span>
        </div>

        <div className="mt-4">
          <ExerciseAnimation exerciseId={firstEx.id} staticPose paused compact badgeLabel="Reference Pose" />
        </div>

        <div className="mt-4 space-y-2.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#A4AEA5]">
            Exercises ({workout.exercises.length})
          </p>
          {workout.exercises.map((id, idx) => {
            const ex = EXERCISES[id];
            if (!ex) return null;
            return (
              <div
                key={`${id}-${idx}`}
                className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-extrabold text-[#F4F7F2]">
                      {idx + 1}. {ex.name}
                    </p>
                    <p className="mt-0.5 text-[10px] font-semibold text-[#7AE7C7]">
                      {ex.targetMuscles?.join(' • ')}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-white/[0.07] px-2.5 py-0.5 text-[10px] font-bold tabular-nums text-[#F4F7F2]">
                    {ex.mode === 'reps' ? `${ex.defaultReps} reps` : `${ex.defaultSec}s`}
                  </span>
                </div>
                <p className="mt-1.5 text-[11px] leading-relaxed text-[#A4AEA5]">
                  {ex.instructions}
                </p>
              </div>
            );
          })}
        </div>

        <div className="sticky bottom-0 mt-4 bg-gradient-to-t from-[#0E1410] via-[#0E1410] to-transparent pt-3">
          <button
            type="button"
            onClick={() => onStart(workout)}
            className="btn-primary flex items-center justify-center gap-2 py-3.5 text-sm"
          >
            Start Workout
            <ArrowRight className="h-4 w-4 stroke-[2.5]" />
          </button>
        </div>
      </div>
    </div>
  );
}
