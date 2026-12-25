import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { MotionConfig, AnimatePresence } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { buildSeedState } from './data/seedData';
import { WORKOUT_BY_ID } from './data/exercises';
import { safeLoadState, safeSaveState } from './utils/storage';
import { getRecommendedWorkout } from './utils/recommendationEngine';
import {
  toDateKey,
  isComebackEligible,
  derivePersonalStats,
  computeSquadMomentum,
  computeWeeklySummary,
  computeAchievements,
  getChallengeStats,
  detectNewMilestone,
  getNextProgression,
} from './utils/helpers';
import BottomNav from './components/BottomNav';
import RepCrewSplash from './components/RepCrewSplash';
import WorkoutPlayerModal from './components/WorkoutPlayerModal';
import WorkoutDetailSheet from './components/WorkoutDetailSheet';
import ConfettiBurst from './components/ConfettiBurst';
import {
  NotTodaySheet,
  CreateChallengeSheet,
  UploadRecordSheet,
  CreateInviteSheet,
  InviteFriendsSheet,
} from './components/ActionSheets';
import TodayView from './views/TodayView';
import SquadView from './views/SquadView';
import ActivitiesView from './views/ActivitiesView';
import ProgressView from './views/ProgressView';

const DEMO_PARTNERS = [
  { name: 'Kabir', note: 'Joining for the first 10 min!' },
  { name: 'Riya', note: 'Easy pace works great for me' },
  { name: 'Neil', note: 'Count me in — no rush' },
];

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [state, setState] = useState(safeLoadState);
  const [activeTab, setActiveTab] = useState('today');
  const [activePlan, setActivePlan] = useState(null);
  const [resumeSessionObj, setResumeSessionObj] = useState(null);
  const [detailWorkout, setDetailWorkout] = useState(null);
  const [openSheet, setOpenSheet] = useState(null);
  const [milestoneBanner, setMilestoneBanner] = useState(null);
  const [showGlobalConfetti, setShowGlobalConfetti] = useState(false);
  const [toast, setToast] = useState(null);

  // Persist every change via versioned storage schema
  useEffect(() => {
    safeSaveState(state);
  }, [state]);

  const showToast = useCallback((message) => {
    setToast(message);
    setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 2900);
  }, []);

  const triggerCelebration = useCallback((title, subtitle) => {
    setMilestoneBanner({ title, subtitle });
    setShowGlobalConfetti(true);
    setTimeout(() => setShowGlobalConfetti(false), 1200);
    setTimeout(() => setMilestoneBanner(null), 4200);
  }, []);

  const todayKey = toDateKey(new Date());

  // Derived analytics (100% computed from locally stored records)
  const personalStats = useMemo(
    () => derivePersonalStats(state.feedRecords, state.calendar, state.settings),
    [state.feedRecords, state.calendar, state.settings]
  );

  const squadMomentum = useMemo(
    () =>
      computeSquadMomentum(
        state.feedRecords,
        state.members,
        state.squadMomentum?.weeklyGoalMin || 100
      ),
    [state.feedRecords, state.members, state.squadMomentum?.weeklyGoalMin]
  );

  const weeklySummary = useMemo(
    () => computeWeeklySummary(state.feedRecords),
    [state.feedRecords]
  );

  const recommendation = useMemo(
    () =>
      getRecommendedWorkout({
        energy: state.dailyEnergy,
        calendar: state.calendar,
        activityRecords: state.feedRecords,
        settings: state.settings,
      }),
    [state.dailyEnergy, state.calendar, state.feedRecords, state.settings]
  );

  const friendPreview = useMemo(
    () => state.feedRecords.find((r) => r.memberId !== 'you') || null,
    [state.feedRecords]
  );

  /**
   * Persist in-progress workout safely to localStorage
   */
  const handlePersistSession = useCallback((session) => {
    setState((prev) => {
      if (prev.activeSession === session) return prev;
      return { ...prev, activeSession: session };
    });
  }, []);

  /**
   * Helper: apply contribution to JOINED challenges with strict duplicate-source guard
   */
  const applyJoinedChallengeContribution = (
    prevChallenges,
    sourceId,
    { minutes = 0, squats = 0, km = 0 }
  ) => {
    let newlyCelebrated = null;
    const updated = prevChallenges.map((ch) => {
      if (!ch.joined) return ch;
      const applied = ch.appliedSourceIds || [];
      if (applied.includes(sourceId)) return ch;

      const addVal =
        ch.metric === 'minutes' ? minutes : ch.metric === 'squats' ? squats : km;
      if (!addVal || addVal <= 0) return ch;

      const { pct: prevPct } = getChallengeStats(ch);
      const nextContributions = {
        ...ch.contributions,
        you: Math.round(((Number(ch.contributions?.you) || 0) + addVal) * 10) / 10,
      };
      const nextCh = {
        ...ch,
        contributions: nextContributions,
        appliedSourceIds: [...applied, sourceId],
      };
      const { pct: nextPct } = getChallengeStats(nextCh);
      const ms = detectNewMilestone(ch, prevPct, nextPct);

      if (ms) {
        newlyCelebrated = {
          title:
            ms === 100
              ? 'Challenge 100% Complete!'
              : `Squad reached ${ms}% together!`,
          subtitle: ch.title,
        };
        return {
          ...nextCh,
          celebratedMilestones: [...(ch.celebratedMilestones || []), ms],
        };
      }
      return nextCh;
    });

    return { updated, newlyCelebrated };
  };

  /**
   * Workout Completion Handler (with strict duplicate-completion prevention)
   */
  const handleCompleteWorkout = ({
    sessionId,
    planTitle,
    minutes,
    actualSec,
    reps,
    squatBonus,
    kmBonus,
    feel,
  }) => {
    if (state.completedSessionIds.includes(sessionId)) {
      return { unlockedBadges: [], milestoneHit: null };
    }

    const prevBadges = computeAchievements(
      state.feedRecords,
      state.calendar,
      state.challenges
    );
    const progression = getNextProgression(state.settings, feel);

    const comeback = isComebackEligible(
      state.calendar,
      todayKey,
      state.settings.simulateMissedDay
    );
    const existingDay = state.calendar[todayKey];
    const nextStatus =
      existingDay?.status === 'comeback' || comeback ? 'comeback' : 'active';

    const newRecord = {
      id: sessionId,
      memberId: 'you',
      memberName: 'You',
      initials: 'YO',
      avatarColor: '#B7FF00',
      type: 'Home Workout',
      title: planTitle,
      durationMin: minutes,
      actualSec,
      distanceKm: kmBonus > 0 ? kmBonus : null,
      reps: reps || null,
      effort: feel === 'easy' ? 'Too easy' : feel === 'tough' ? 'Tough' : 'Just right',
      note: comeback
        ? 'Came back gently — every rep moves you forward.'
        : 'Completed in the guided RepCrew workout player.',
      proofTag: comeback ? 'Comeback Day' : 'Zero equipment',
      imageUrl: null,
      dateKey: todayKey,
      timeLabel: 'Just now',
      kudosCount: 0,
      kudosByYou: false,
    };

    const nextCalendar = {
      ...state.calendar,
      [todayKey]: {
        status: nextStatus,
        minutes: (existingDay?.minutes || 0) + minutes,
        sessions: [
          ...(existingDay?.sessions || []),
          { title: planTitle, minutes, type: 'Home Workout' },
        ],
      },
    };

    const { updated: nextChallenges, newlyCelebrated } =
      applyJoinedChallengeContribution(state.challenges, sessionId, {
        minutes,
        squats: squatBonus || 0,
        km: kmBonus || 0,
      });

    const nextFeed = [newRecord, ...state.feedRecords];
    const nextBadges = computeAchievements(nextFeed, nextCalendar, nextChallenges);
    const unlockedBadges = nextBadges
      .filter((nb) => nb.achieved && !prevBadges.find((pb) => pb.id === nb.id && pb.achieved))
      .map((b) => b.title);

    setState((prev) => ({
      ...prev,
      calendar: nextCalendar,
      challenges: nextChallenges,
      feedRecords: nextFeed,
      completedSessionIds: [...prev.completedSessionIds, sessionId],
      activeSession: null,
      settings: {
        ...prev.settings,
        progressionBonusReps: progression.progressionBonusReps,
        progressionBonusSec: progression.progressionBonusSec,
        simulateMissedDay: false,
      },
    }));

    if (newlyCelebrated) {
      triggerCelebration(newlyCelebrated.title, newlyCelebrated.subtitle);
    } else if (unlockedBadges.length > 0) {
      triggerCelebration(`Badge Unlocked: ${unlockedBadges[0]}`, planTitle);
    } else {
      showToast(`Saved! ${progression.message}`);
    }

    return { unlockedBadges, milestoneHit: newlyCelebrated };
  };

  /**
   * Manual Activity Upload Handler (deduplicated & synced everywhere)
   */
  const handleUploadRecord = (recordData) => {
    const sourceId = `manual-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    let bannerToFire = null;

    setState((prev) => {
      const comeback = isComebackEligible(
        prev.calendar,
        todayKey,
        prev.settings.simulateMissedDay
      );
      const existing = prev.calendar[todayKey];
      const nextStatus =
        existing?.status === 'comeback' || comeback ? 'comeback' : 'active';

      const { updated: nextChallenges, newlyCelebrated } =
        applyJoinedChallengeContribution(prev.challenges, sourceId, {
          minutes: recordData.durationMin,
          squats: recordData.type === 'Home Workout' ? recordData.reps || 0 : 0,
          km: recordData.distanceKm || 0,
        });
      if (newlyCelebrated) bannerToFire = newlyCelebrated;

      const newRecord = {
        id: sourceId,
        memberId: 'you',
        memberName: 'You',
        initials: 'YO',
        avatarColor: '#B7FF00',
        type: recordData.type,
        title: recordData.title,
        durationMin: recordData.durationMin,
        distanceKm: recordData.distanceKm,
        reps: recordData.reps,
        effort: recordData.effort,
        note: recordData.note,
        proofTag: recordData.imageUrl ? 'Photo added' : 'Manual log',
        imageUrl: recordData.imageUrl,
        dateKey: todayKey,
        timeLabel: 'Just now',
        kudosCount: 0,
        kudosByYou: false,
      };

      return {
        ...prev,
        calendar: {
          ...prev.calendar,
          [todayKey]: {
            status: nextStatus,
            minutes: (existing?.minutes || 0) + recordData.durationMin,
            sessions: [
              ...(existing?.sessions || []),
              { title: recordData.title, minutes: recordData.durationMin, type: recordData.type },
            ],
          },
        },
        challenges: nextChallenges,
        feedRecords: [newRecord, ...prev.feedRecords],
        settings: { ...prev.settings, simulateMissedDay: false },
      };
    });

    if (bannerToFire) {
      triggerCelebration(bannerToFire.title, bannerToFire.subtitle);
    } else {
      showToast('Activity logged & synced to Progress + Squad!');
    }
  };

  const handleToggleKudos = (recordId) => {
    setState((prev) => ({
      ...prev,
      feedRecords: prev.feedRecords.map((rec) => {
        if (rec.id !== recordId) return rec;
        const nextLiked = !rec.kudosByYou;
        return {
          ...rec,
          kudosByYou: nextLiked,
          kudosCount: Math.max(0, rec.kudosCount + (nextLiked ? 1 : -1)),
        };
      }),
    }));
  };

  const handleSendSquadCheer = () => {
    setState((prev) => ({
      ...prev,
      squadMomentum: {
        ...prev.squadMomentum,
        cheersCount: (prev.squadMomentum?.cheersCount || 0) + 1,
        lastCheerAt: Date.now(),
      },
    }));
    showToast('Sent encouragement to the crew!');
  };

  const handleCreateChallenge = ({ title, durationDays, metric, unit, goal }) => {
    const newChallenge = {
      id: `ch-${Date.now()}`,
      title,
      description: 'Every small effort fills the same bar — go at your own pace.',
      durationDays,
      daysLeft: durationDays,
      metric,
      unit,
      goal,
      joined: true,
      appliedSourceIds: [],
      contributions: { you: 0, aarav: 0, diya: 0, kabir: 0 },
      celebratedMilestones: [],
      createdAt: todayKey,
    };
    setState((prev) => ({ ...prev, challenges: [newChallenge, ...prev.challenges] }));
    setActiveTab('squad');
    showToast('Shared challenge created & joined!');
  };

  const handleToggleJoinChallenge = (challengeId) => {
    setState((prev) => ({
      ...prev,
      challenges: prev.challenges.map((ch) => {
        if (ch.id !== challengeId) return ch;
        const nextJoined = !ch.joined;
        showToast(nextJoined ? `Joined "${ch.title}"` : `Left "${ch.title}"`);
        return { ...ch, joined: nextJoined };
      }),
    }));
  };

  const handleCreateInvite = (invData) => {
    const newInvite = {
      id: `inv-${Date.now()}`,
      creatorName: 'You',
      ...invData,
      attendees: [{ name: 'You', note: 'Hosting — all paces welcome!', isYou: true }],
    };
    setState((prev) => ({ ...prev, invites: [newInvite, ...prev.invites] }));
    setActiveTab('squad');
    showToast('Activity invitation posted!');
  };

  // Duplicate RSVP prevention
  const handleJoinInvite = (inviteId, name, note) => {
    const target = state.invites.find((i) => i.id === inviteId);
    if (!target) return false;
    const lower = name.toLowerCase();
    const duplicate = target.attendees.some(
      (a) => a.isYou || a.name.trim().toLowerCase() === lower
    );
    if (duplicate) return false;

    setState((prev) => ({
      ...prev,
      invites: prev.invites.map((inv) => {
        if (inv.id !== inviteId) return inv;
        return {
          ...inv,
          attendees: [...inv.attendees, { name, note, isYou: true }],
        };
      }),
    }));
    showToast(`${name} added to the RSVP roster!`);
    return true;
  };

  const handleLeaveInvite = (inviteId) => {
    setState((prev) => ({
      ...prev,
      invites: prev.invites.map((inv) => {
        if (inv.id !== inviteId) return inv;
        return { ...inv, attendees: inv.attendees.filter((a) => !a.isYou) };
      }),
    }));
    showToast('Removed from RSVP — join anytime.');
  };

  const handleSimulatePartnerRsvp = (inviteId) => {
    const target = state.invites.find((i) => i.id === inviteId);
    if (!target) return;
    const candidate = DEMO_PARTNERS.find(
      (p) => !target.attendees.some((a) => a.name.toLowerCase() === p.name.toLowerCase())
    );
    if (!candidate) {
      showToast('All demo partners have already RSVPed!');
      return;
    }
    setState((prev) => ({
      ...prev,
      invites: prev.invites.map((inv) =>
        inv.id !== inviteId
          ? inv
          : {
              ...inv,
              attendees: [
                ...inv.attendees,
                { name: candidate.name, note: candidate.note, isYou: false },
              ],
            }
      ),
    }));
    showToast(`${candidate.name} (demo) joined the roster!`);
  };

  const handleMarkRestDay = (dateKey) => {
    setState((prev) => {
      const nextCalendar = { ...prev.calendar };
      if (nextCalendar[dateKey]?.status === 'rest') delete nextCalendar[dateKey];
      else nextCalendar[dateKey] = { status: 'rest', note: 'Intentional rest day' };
      return { ...prev, calendar: nextCalendar };
    });
    showToast('Calendar updated — rest is part of progress.');
  };

  const handleToggleSimulateMissedDay = () => {
    setState((prev) => {
      const nextVal = !prev.settings.simulateMissedDay;
      showToast(
        nextVal
          ? 'Missed day simulated — check Today’s comeback pick!'
          : 'Simulated missed day disabled.'
      );
      return {
        ...prev,
        settings: { ...prev.settings, simulateMissedDay: nextVal },
      };
    });
  };

  const handleUpdateSettings = (patch) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  };

  const handleResetDemoData = () => {
    const fresh = buildSeedState();
    setState(fresh);
    setActivePlan(null);
    setResumeSessionObj(null);
    setDetailWorkout(null);
    setActiveTab('today');
    showToast('Demo data reset cleanly!');
  };

  const handleResumeSavedSession = () => {
    if (!state.activeSession) return;
    const plan =
      WORKOUT_BY_ID[state.activeSession.planId] || WORKOUT_BY_ID['everyday-energy'];
    setResumeSessionObj(state.activeSession);
    setActivePlan(plan);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen w-full items-center justify-center bg-[#020302] sm:py-6">
        <div className="app-canvas relative flex h-[100dvh] w-full max-w-[430px] flex-col overflow-hidden sm:h-[min(860px,calc(100vh-3rem))] sm:rounded-[38px] sm:border sm:border-white/[0.12] sm:shadow-phoneFrame">
          {showSplash && (
            <RepCrewSplash
              ready
              minimumDuration={1550}
              onComplete={() => setShowSplash(false)}
            />
          )}

          <ConfettiBurst active={showGlobalConfetti} />

          {/* Mobile Frame Status Bar */}
          <div className="hidden items-center justify-between px-7 pb-1 pt-3 text-[11px] font-bold text-[#A4AEA5]/80 sm:flex">
            <span className="tabular-nums">9:41</span>
            <div className="h-4 w-20 rounded-full bg-black/70" />
            <span className="text-[10px] tracking-wider text-[#B7FF00]">REPCREW</span>
          </div>

          {/* Celebration Banner */}
          {milestoneBanner && (
            <div className="animate-banner-drop absolute left-4 right-4 top-10 z-50 rounded-2xl border border-[#B7FF00]/55 bg-[#0E1410]/95 p-3.5 shadow-limeGlow backdrop-blur-md">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#B7FF00] text-[#101800]">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-extrabold text-[#B7FF00]">
                    {milestoneBanner.title}
                  </p>
                  <p className="text-xs font-semibold text-[#F4F7F2]">
                    {milestoneBanner.subtitle}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Toast Notification */}
          {toast && !milestoneBanner && (
            <div
              role="status"
              aria-live="polite"
              className="animate-banner-drop pointer-events-none absolute left-4 right-4 top-10 z-50 flex justify-center"
            >
              <div className="rounded-full border border-white/15 bg-[#121A14]/95 px-4 py-2 text-xs font-bold text-[#F4F7F2] shadow-lg backdrop-blur-md">
                {toast}
              </div>
            </div>
          )}

          {/* Main Scrollable Screen */}
          <main className="app-scroll flex-1 overflow-y-auto px-5 pt-2">
            {activeTab === 'today' && (
              <TodayView
                dailyEnergy={state.dailyEnergy}
                onSelectEnergy={(energy) =>
                  setState((prev) => ({ ...prev, dailyEnergy: energy }))
                }
                recommendation={recommendation}
                personalStats={personalStats}
                squadMomentum={squadMomentum}
                friendPreview={friendPreview}
                activeSession={state.activeSession}
                settings={state.settings}
                onResumeSession={handleResumeSavedSession}
                onDiscardSession={() =>
                  setState((prev) => ({ ...prev, activeSession: null }))
                }
                onStartWorkout={(workout) => {
                  setResumeSessionObj(null);
                  setActivePlan(workout);
                }}
                onOpenNotToday={() => setOpenSheet('not-today')}
                onNavigateTab={setActiveTab}
                onOpenSettings={() => setActiveTab('progress')}
              />
            )}

            {activeTab === 'squad' && (
              <SquadView
                members={state.members}
                squadMomentum={squadMomentum}
                squadCheers={state.squadMomentum?.cheersCount || 0}
                challenges={state.challenges}
                invites={state.invites}
                onSendSquadCheer={handleSendSquadCheer}
                onOpenCreateChallenge={() => setOpenSheet('create-challenge')}
                onToggleJoinChallenge={handleToggleJoinChallenge}
                onOpenCreateInvite={() => setOpenSheet('create-invite')}
                onJoinInvite={handleJoinInvite}
                onLeaveInvite={handleLeaveInvite}
                onSimulatePartnerRsvp={handleSimulatePartnerRsvp}
                onOpenInviteFriends={() => setOpenSheet('invite-friends')}
              />
            )}

            {activeTab === 'activities' && (
              <ActivitiesView
                feedRecords={state.feedRecords}
                weeklySummary={weeklySummary}
                onSelectWorkout={(w) => setDetailWorkout(w)}
                onOpenUploadModal={() => setOpenSheet('upload-record')}
                onToggleKudos={handleToggleKudos}
              />
            )}

            {activeTab === 'progress' && (
              <ProgressView
                calendar={state.calendar}
                feedRecords={state.feedRecords}
                challenges={state.challenges}
                personalStats={personalStats}
                settings={state.settings}
                onMarkRestDay={handleMarkRestDay}
                onToggleSimulateMissedDay={handleToggleSimulateMissedDay}
                onUpdateSettings={handleUpdateSettings}
                onResetDemoData={handleResetDemoData}
              />
            )}
          </main>

          {/* Bottom Navigation Bar */}
          <BottomNav activeTab={activeTab} onChangeTab={setActiveTab} />

          {/* Workout Detail Preview Sheet */}
          {detailWorkout && (
            <WorkoutDetailSheet
              workout={detailWorkout}
              onClose={() => setDetailWorkout(null)}
              onStart={(w) => {
                setDetailWorkout(null);
                setResumeSessionObj(null);
                setActivePlan(w);
              }}
            />
          )}

          {/* Full-Screen Guided Workout Player */}
          <AnimatePresence>
            {activePlan && (
              <WorkoutPlayerModal
                key={resumeSessionObj?.sessionId || activePlan.id}
                plan={activePlan}
                settings={state.settings}
                initialSession={resumeSessionObj}
                currentTodayMinutes={personalStats.todayMinutes}
                currentSquadMinutes={squadMomentum.totalMin}
                onPersistSession={handlePersistSession}
                onClose={() => {
                  setActivePlan(null);
                  setResumeSessionObj(null);
                }}
                onComplete={handleCompleteWorkout}
              />
            )}
          </AnimatePresence>

          {/* Action Sheets */}
          {openSheet === 'not-today' && (
            <NotTodaySheet
              onClose={() => setOpenSheet(null)}
              onSelectComebackPlan={(plan) => {
                setResumeSessionObj(null);
                setActivePlan(plan);
              }}
              onTakeRestDay={() => handleMarkRestDay(todayKey)}
            />
          )}

          {openSheet === 'create-challenge' && (
            <CreateChallengeSheet
              onClose={() => setOpenSheet(null)}
              onCreate={handleCreateChallenge}
            />
          )}

          {openSheet === 'upload-record' && (
            <UploadRecordSheet
              onClose={() => setOpenSheet(null)}
              onUpload={handleUploadRecord}
            />
          )}

          {openSheet === 'create-invite' && (
            <CreateInviteSheet
              onClose={() => setOpenSheet(null)}
              onCreate={handleCreateInvite}
            />
          )}

          {openSheet === 'invite-friends' && (
            <InviteFriendsSheet onClose={() => setOpenSheet(null)} />
          )}
        </div>
      </div>
    </MotionConfig>
  );
}
