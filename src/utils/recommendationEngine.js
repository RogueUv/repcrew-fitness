import { WORKOUT_BY_ID, WORKOUT_LIBRARY } from '../data/exercises';
import { addDays, toDateKey } from './helpers';

/**
 * Transparent Rule-Based Fitness Companion
 * ----------------------------------------
 * Note: This is an honest, deterministic rule-based engine (NOT generative AI).
 * It is structured cleanly behind a single function signature so a secure backend
 * AI endpoint can be plugged in later without changing any UI component or exposing keys.
 */

const MOTIVATIONAL_BY_ENERGY = {
  low: 'Showing up gently still counts. Tiny resets keep the rhythm alive.',
  okay: 'You don’t need a perfect day—seven steady minutes is more than enough.',
  high: 'Great spark today! Keep it smooth, controlled, and finish wanting more.',
};

/**
 * Computes days since the user's last logged active/comeback session.
 */
function getDaysSinceLastActivity(calendar, simulateMissedDay = false) {
  if (simulateMissedDay) return 3;
  const today = new Date();
  for (let i = 0; i < 30; i++) {
    const key = toDateKey(addDays(today, -i));
    const entry = calendar[key];
    if (entry && (entry.status === 'active' || entry.status === 'comeback')) {
      return i;
    }
  }
  return 14;
}

/**
 * Rule-based recommendation selector.
 * Considers: energy level, previous workout, recent activity, preferred duration,
 * recent inactivity, and difficulty preference.
 */
export function getRecommendedWorkout({
  energy = 'okay',
  calendar = {},
  activityRecords = [],
  settings = {},
}) {
  const daysInactive = getDaysSinceLastActivity(calendar, settings.simulateMissedDay);
  const preferredDur = Number(settings.preferredDurationMin) || 7;
  const level = settings.fitnessLevel || 'Starting Fresh';
  const lastUserWorkout = activityRecords.find((r) => r.memberId === 'you');
  const lastTitle = lastUserWorkout?.title || null;

  let chosen = WORKOUT_BY_ID['everyday-energy'];
  let tag = 'Balanced Pick';
  let reason = 'Matches a steady beginner pace without equipment.';

  // Rule 1: Returning after 2+ missed/inactive days -> short comeback session
  if (daysInactive >= 2) {
    chosen = energy === 'high' ? WORKOUT_BY_ID['quick-spark'] : WORKOUT_BY_ID['easy-comeback-recovery'];
    tag = 'Comeback Reset';
    reason = settings.simulateMissedDay
      ? 'Simulated break detected — offering a short, zero-pressure comeback session.'
      : `It’s been ${daysInactive} days since your last session, so starting short makes returning easy.`;
  }
  // Rule 2: Low energy -> gentle stretching or short walk
  else if (energy === 'low') {
    chosen =
      lastTitle === 'Desk Reset Stretch'
        ? WORKOUT_BY_ID['pocket-walk']
        : WORKOUT_BY_ID['desk-stretch'];
    tag = 'Low-Energy Friendly';
    reason =
      chosen.id === 'pocket-walk'
        ? 'You stretched recently, so a relaxed walk keeps your mood light today.'
        : 'Since your energy is low, gentle stretching helps you move without draining you.';
  }
  // Rule 3: High energy -> slightly more challenging beginner workout (still safe & zero equipment)
  else if (energy === 'high') {
    if (level === 'Starting Fresh' && preferredDur <= 7) {
      chosen =
        lastTitle === 'Steady Legs Starter'
          ? WORKOUT_BY_ID['upper-boost']
          : WORKOUT_BY_ID['steady-legs'];
      tag = 'Energy Boost';
      reason = 'High energy paired with your short duration preference—great time for a focused strength set.';
    } else {
      chosen = WORKOUT_BY_ID['confident-push'];
      tag = 'Step-Up Circuit';
      reason = 'High energy today! A slightly longer beginner circuit lets you use that momentum safely.';
    }
  }
  // Rule 4: Medium / "okay" energy -> rotate beginner full-body, core, or upper body
  else {
    const candidates = [
      WORKOUT_BY_ID['everyday-energy'],
      WORKOUT_BY_ID['calm-core'],
      WORKOUT_BY_ID['upper-boost'],
      WORKOUT_BY_ID['steady-legs'],
    ].filter((w) => w && w.title !== lastTitle);

    // Prefer closest to user's preferred duration
    candidates.sort(
      (a, b) =>
        Math.abs(a.durationMin - preferredDur) - Math.abs(b.durationMin - preferredDur)
    );
    chosen = candidates[0] || WORKOUT_LIBRARY[0];
    tag = 'Smart Rotation';
    reason = lastTitle
      ? `Rotated away from "${lastTitle}" and matched your ~${preferredDur}-min preference.`
      : `Balanced beginner pick tailored to your ~${preferredDur}-min preference.`;
  }

  return {
    workout: chosen,
    tag,
    reason,
    daysInactive,
    engineLabel: 'Rule-based companion',
    motivationalMessage:
      daysInactive >= 2
        ? 'Welcome back! There are no broken streaks here—only your next step.'
        : MOTIVATIONAL_BY_ENERGY[energy] || MOTIVATIONAL_BY_ENERGY.okay,
  };
}
