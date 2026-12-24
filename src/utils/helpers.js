/**
 * RepCrew Pure Analytics & Helper Functions
 * All dashboard, squad, and progress stats derive directly from locally stored records.
 */

export function toDateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDays(date, days) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

export function formatShortDate(dateKey) {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function formatFullDate(date = new Date()) {
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDayName(dateKey) {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-US', { weekday: 'short' });
}

export function formatElapsedMMSS(totalSec) {
  const safe = Math.max(0, Math.floor(totalSec));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

/**
 * Comeback Calendar Day Classification (strictly guilt-free, zero red states):
 * Returns true if logging on `dateKey` counts as a Comeback Day.
 */
export function isComebackEligible(calendar, dateKey, simulateMissedDay = false) {
  if (simulateMissedDay) return true;
  const [y, m, d] = dateKey.split('-').map(Number);
  const base = new Date(y, m - 1, d);
  const prev1 = calendar[toDateKey(addDays(base, -1))];
  const prev2 = calendar[toDateKey(addDays(base, -2))];
  const activeOrRest = (e) => e && (e.status === 'active' || e.status === 'comeback' || e.status === 'rest');
  return !activeOrRest(prev1) && !activeOrRest(prev2);
}

/**
 * Generates the last N days (default 42 / 6 weeks) ending today.
 */
export function buildCalendarWindow(daysCount = 42) {
  const today = new Date();
  const list = [];
  for (let i = daysCount - 1; i >= 0; i--) {
    const dt = addDays(today, -i);
    list.push({
      dateKey: toDateKey(dt),
      dayNum: dt.getDate(),
      isToday: i === 0,
      weekday: dt.toLocaleDateString('en-US', { weekday: 'narrow' }),
    });
  }
  return list;
}

/**
 * Derives personal dashboard & progress stats directly from stored records.
 */
export function derivePersonalStats(feedRecords = [], calendar = {}, settings = {}) {
  const todayKey = toDateKey(new Date());
  const cutoffKey = toDateKey(addDays(new Date(), -6)); // last 7 calendar days including today

  const yourRecords = feedRecords.filter((r) => r.memberId === 'you');
  const todayMinutes = yourRecords
    .filter((r) => r.dateKey === todayKey)
    .reduce((sum, r) => sum + (Number(r.durationMin) || 0), 0);

  const weeklyMinutes = yourRecords
    .filter((r) => r.dateKey >= cutoffKey)
    .reduce((sum, r) => sum + (Number(r.durationMin) || 0), 0);

  const totalMinutes = yourRecords.reduce(
    (sum, r) => sum + (Number(r.durationMin) || 0),
    0
  );

  const workoutCount = yourRecords.length;

  const dailyGoalMin = Number(settings.dailyGoalMin) || 10;
  const weeklyGoalMin = Number(settings.weeklyGoalMin) || 45;

  let activityLevel = 'Starting Fresh';
  if (workoutCount >= 12 || totalMinutes >= 120) activityLevel = 'Consistent Crew';
  else if (workoutCount >= 6 || totalMinutes >= 60) activityLevel = 'Steady Mover';
  else if (workoutCount >= 2 || totalMinutes >= 20) activityLevel = 'Building Rhythm';

  const comebackCount = Object.values(calendar).filter(
    (d) => d && d.status === 'comeback'
  ).length;

  return {
    todayMinutes,
    weeklyMinutes,
    totalMinutes,
    workoutCount,
    dailyGoalMin,
    dailyGoalPct: Math.min(100, Math.round((todayMinutes / dailyGoalMin) * 100)),
    weeklyGoalMin,
    weeklyGoalPct: Math.min(100, Math.round((weeklyMinutes / weeklyGoalMin) * 100)),
    activityLevel,
    comebackCount,
  };
}

/**
 * Derives 7-day bar chart data for Progress view from stored records.
 */
export function buildWeeklyChartData(feedRecords = []) {
  const today = new Date();
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const dt = addDays(today, -i);
    const key = toDateKey(dt);
    const minutes = feedRecords
      .filter((r) => r.memberId === 'you' && r.dateKey === key)
      .reduce((sum, r) => sum + (Number(r.durationMin) || 0), 0);
    days.push({
      dateKey: key,
      label: dt.toLocaleDateString('en-US', { weekday: 'short' }).slice(0, 2),
      minutes,
      isToday: i === 0,
    });
  }
  const maxMin = Math.max(10, ...days.map((d) => d.minutes));
  return { days, maxMin };
}

/**
 * Calculates SQUAD MOMENTUM shared weekly goal from all members' recent records.
 */
export function computeSquadMomentum(feedRecords = [], members = [], weeklyGoalMin = 120) {
  const cutoffKey = toDateKey(addDays(new Date(), -6));
  const byMember = {};
  members.forEach((m) => {
    byMember[m.id] = 0;
  });

  feedRecords.forEach((rec) => {
    if (rec.dateKey >= cutoffKey) {
      const id = rec.memberId || 'you';
      byMember[id] = (byMember[id] || 0) + (Number(rec.durationMin) || 0);
    }
  });

  const breakdown = members.map((m) => ({
    ...m,
    minutes: Math.round(byMember[m.id] || 0),
  }));

  const totalMin = breakdown.reduce((sum, m) => sum + m.minutes, 0);
  const pct = Math.min(100, Math.round((totalMin / Math.max(1, weeklyGoalMin)) * 100));
  const youMin = byMember.you || 0;
  const partnerMin = totalMin - youMin;

  return {
    totalMin,
    youMin,
    partnerMin,
    weeklyGoalMin,
    pct,
    breakdown,
  };
}

/**
 * Combined total & percentage for a Squad Challenge.
 */
export function getChallengeStats(challenge) {
  const total = Object.values(challenge.contributions || {}).reduce(
    (sum, val) => sum + (Number(val) || 0),
    0
  );
  const pct = Math.min(100, Math.round((total / Math.max(1, challenge.goal)) * 100));
  return { total: Math.round(total * 10) / 10, pct };
}

export function detectNewMilestone(challenge, prevPct, nextPct) {
  const thresholds = [25, 50, 75, 100];
  const already = new Set(challenge.celebratedMilestones || []);
  let crossed = null;
  for (const t of thresholds) {
    if (prevPct < t && nextPct >= t && !already.has(t)) {
      crossed = t;
    }
  }
  return crossed;
}

/**
 * Computes the 5 required achievement badges from real locally stored records.
 */
export function computeAchievements(feedRecords = [], calendar = {}, challenges = []) {
  const yourRecords = feedRecords.filter((r) => r.memberId === 'you');
  const totalMinutes = yourRecords.reduce((sum, r) => sum + (Number(r.durationMin) || 0), 0);
  const workoutCount = yourRecords.length;
  const comebackCount = Object.values(calendar).filter((d) => d && d.status === 'comeback').length;
  const hasSquadContribution =
    challenges.some((ch) => (Number(ch.contributions?.you) || 0) > 0) ||
    yourRecords.length > 0;

  return [
    {
      id: 'first-move',
      title: 'First Move',
      description: 'First completed activity',
      progress: `${Math.min(workoutCount, 1)}/1`,
      achieved: workoutCount >= 1,
    },
    {
      id: 'back-again',
      title: 'Back Again',
      description: 'First workout after a missed day',
      progress: comebackCount > 0 ? `${comebackCount} comeback${comebackCount > 1 ? 's' : ''}` : '0/1',
      achieved: comebackCount >= 1,
    },
    {
      id: 'thirty-strong',
      title: '30 Minutes Strong',
      description: '30 cumulative active minutes',
      progress: `${Math.min(totalMinutes, 30)}/30 min`,
      achieved: totalMinutes >= 30,
    },
    {
      id: 'squad-player',
      title: 'Squad Player',
      description: 'First shared squad contribution',
      progress: hasSquadContribution ? '1/1' : '0/1',
      achieved: hasSquadContribution,
    },
    {
      id: 'consistency-builder',
      title: 'Consistency Builder',
      description: 'Complete five activities',
      progress: `${Math.min(workoutCount, 5)}/5`,
      achieved: workoutCount >= 5,
    },
  ];
}

/**
 * Computes personal uplifting milestones row.
 */
export function computePersonalMilestones(calendar = {}, feedRecords = []) {
  const activeEntries = Object.entries(calendar).filter(
    ([, v]) => v && (v.status === 'active' || v.status === 'comeback')
  );
  const comebackCount = Object.values(calendar).filter(
    (v) => v && v.status === 'comeback'
  ).length;
  const weeksSet = new Set();
  activeEntries.forEach(([dateKey]) => {
    const [y, m, d] = dateKey.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    weeksSet.add(Math.floor(dt.getTime() / (7 * 24 * 60 * 60 * 1000)));
  });

  const yourCount = feedRecords.filter((r) => r.memberId === 'you').length;

  return [
    {
      id: 'first-session',
      title: 'First session',
      detail: yourCount >= 1 ? 'You showed up' : 'Ready when you are',
      achieved: yourCount >= 1,
    },
    {
      id: 'five-workouts',
      title: '5 activities',
      detail: `${Math.min(yourCount, 5)}/5 logged`,
      achieved: yourCount >= 5,
    },
    {
      id: 'first-comeback',
      title: 'First comeback',
      detail: comebackCount > 0 ? `${comebackCount} logged` : 'Normal after breaks',
      achieved: comebackCount >= 1,
    },
    {
      id: 'three-weeks',
      title: '3 weeks moving',
      detail: `${Math.min(weeksSet.size, 3)}/3 weeks active`,
      achieved: weeksSet.size >= 3,
    },
  ];
}

export function getNextProgression(settings, feel) {
  if (feel === 'easy') {
    return {
      progressionBonusReps: Math.min(6, (settings.progressionBonusReps || 0) + 1),
      progressionBonusSec: Math.min(20, (settings.progressionBonusSec || 0) + 5),
      message: 'Nice! We gently added +1 rep / +5 sec for next time.',
    };
  }
  if (feel === 'tough') {
    return {
      progressionBonusReps: Math.max(-2, (settings.progressionBonusReps || 0) - 1),
      progressionBonusSec: Math.max(-10, (settings.progressionBonusSec || 0) - 5),
      message: 'Got it — we’ll keep your next session a touch lighter.',
    };
  }
  return {
    progressionBonusReps: settings.progressionBonusReps || 0,
    progressionBonusSec: settings.progressionBonusSec || 0,
    message: 'Sweet spot! Staying right at this comfortable pace.',
  };
}

export function computeWeeklySummary(feedRecords = []) {
  const cutoffKey = toDateKey(addDays(new Date(), -6));
  let youMin = 0;
  let partnerMin = 0;
  feedRecords.forEach((rec) => {
    if (rec.dateKey >= cutoffKey) {
      if (rec.memberId === 'you') youMin += Number(rec.durationMin) || 0;
      else partnerMin += Number(rec.durationMin) || 0;
    }
  });
  return { youMin, partnerMin };
}
