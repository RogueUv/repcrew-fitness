import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Plus,
  Users,
  Trophy,
  Sparkles,
  Heart,
  MapPin,
  Clock,
  Check,
  UserPlus,
  LogOut,
  Info,
} from 'lucide-react';
import { getChallengeStats } from '../utils/helpers';

const MILESTONES = [25, 50, 75, 100];

/**
 * Squad — Social Fitness Experience
 * Signature Feature: SQUAD MOMENTUM
 * Honest note: Crew members & demo contributions are stored locally for this preview.
 */
export default function SquadView({
  members,
  squadMomentum,
  squadCheers,
  challenges,
  invites,
  onSendSquadCheer,
  onOpenCreateChallenge,
  onToggleJoinChallenge,
  onOpenCreateInvite,
  onJoinInvite,
  onLeaveInvite,
  onSimulatePartnerRsvp,
  onOpenInviteFriends,
}) {
  const [cheerPop, setCheerPop] = useState(false);
  const [activeRsvpInviteId, setActiveRsvpInviteId] = useState(null);
  const [rsvpName, setRsvpName] = useState('You');
  const [rsvpNote, setRsvpNote] = useState('');
  const [rsvpError, setRsvpError] = useState('');

  const handleCheer = () => {
    setCheerPop(true);
    onSendSquadCheer();
    setTimeout(() => setCheerPop(false), 380);
  };

  const handleConfirmRsvp = (e, inviteId) => {
    e.preventDefault();
    const cleaned = rsvpName.trim();
    if (!cleaned) {
      setRsvpError('Please enter your name to join.');
      return;
    }
    const ok = onJoinInvite(inviteId, cleaned, rsvpNote.trim());
    if (ok) {
      setRsvpError('');
      setRsvpNote('');
      setActiveRsvpInviteId(null);
    } else {
      setRsvpError(`${cleaned} is already on this roster.`);
    }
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
            Better Together
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#F4F7F2]">
            Squad
          </h1>
        </div>
        <button
          type="button"
          onClick={onOpenInviteFriends}
          className="btn-pill-lime flex items-center gap-1 px-3.5 py-2 text-xs"
        >
          <UserPlus className="h-3.5 w-3.5" />
          Invite
        </button>
      </header>

      {/* Honest Demo Notice */}
      <div className="flex items-center gap-2 rounded-xl border border-white/[0.07] bg-white/[0.025] px-3 py-2 text-[11px] text-[#A4AEA5]">
        <Info className="h-3.5 w-3.5 shrink-0 text-[#7AE7C7]" />
        <span>Local demo crew data stored on your device (not a live multi-user server).</span>
      </div>

      {/* Signature Feature: SQUAD MOMENTUM */}
      <section className="card-surface relative overflow-hidden p-5">
        <div className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full bg-[#B7FF00]/[0.08] blur-2xl" />

        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#B7FF00]/12 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#B7FF00]">
              <Sparkles className="h-3 w-3" />
              Squad Momentum
            </span>
            <h2 className="mt-2 text-lg font-extrabold text-[#F4F7F2]">
              Shared Weekly Goal
            </h2>
            <p className="text-[11px] text-[#A4AEA5]">
              Walking, stretching & workouts all count toward one bar.
            </p>
          </div>
          <span className="text-lg font-extrabold tabular-nums text-[#B7FF00]">
            {squadMomentum.pct}%
          </span>
        </div>

        <div className="mt-4 flex items-baseline gap-1.5">
          <span className="text-4xl font-extrabold leading-none tabular-nums text-[#F4F7F2]">
            {squadMomentum.totalMin}
          </span>
          <span className="text-xs font-semibold tabular-nums text-[#A4AEA5]">
            / {squadMomentum.weeklyGoalMin} combined min
          </span>
        </div>

        {/* Animated collective progress bar */}
        <div className="mt-3 flex h-3.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
          {squadMomentum.breakdown.map((m) => {
            const widthPct = Math.min(
              100,
              (m.minutes / Math.max(1, squadMomentum.weeklyGoalMin)) * 100
            );
            if (widthPct <= 0) return null;
            return (
              <motion.div
                key={m.id}
                initial={{ width: 0 }}
                animate={{ width: `${widthPct}%` }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                style={{ backgroundColor: m.color }}
                className="h-full border-r border-[#050706]/50 last:border-r-0"
                title={`${m.name}: ${m.minutes} min`}
              />
            );
          })}
        </div>

        {/* Individual contribution breakdown (pace-free, zero rankings) */}
        <div className="mt-4 grid grid-cols-2 gap-2">
          {squadMomentum.breakdown.map((m) => (
            <div
              key={m.id}
              className="flex items-center justify-between rounded-xl border border-white/[0.07] bg-white/[0.025] px-2.5 py-2"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span
                  style={{ backgroundColor: m.color }}
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[9px] font-extrabold text-[#101800]"
                >
                  {m.initials}
                </span>
                <span className="truncate text-xs font-bold text-[#F4F7F2]">{m.name}</span>
              </div>
              <span className="text-xs font-bold tabular-nums text-[#A4AEA5]">
                {m.minutes}m
              </span>
            </div>
          ))}
        </div>

        {/* Cheer & Encouragement */}
        <div className="mt-4 flex items-center justify-between border-t border-white/[0.07] pt-3">
          <button
            type="button"
            onClick={handleCheer}
            className={`btn-pill-lime inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs ${
              cheerPop ? 'animate-kudos-pop' : ''
            }`}
          >
            <Heart className="h-3.5 w-3.5 fill-[#101800]" />
            Send Crew Cheer
          </button>
          <span className="text-[11px] font-semibold tabular-nums text-[#A4AEA5]">
            {squadCheers} cheers shared
          </span>
        </div>
      </section>

      {/* Challenges Section */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-1.5 text-sm font-extrabold text-[#F4F7F2]">
            <Trophy className="h-4 w-4 text-[#B7FF00]" />
            Shared Challenges
          </h2>
          <button
            type="button"
            onClick={onOpenCreateChallenge}
            className="btn-secondary flex items-center gap-1 px-3 py-1.5 text-[11px]"
          >
            <Plus className="h-3.5 w-3.5 text-[#B7FF00]" />
            New
          </button>
        </div>

        {challenges.map((ch) => {
          const { total, pct } = getChallengeStats(ch);
          return (
            <div key={ch.id} className="card-surface p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="inline-block rounded-full bg-white/[0.06] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#B7FF00]">
                    {ch.durationDays}-Day • {ch.daysLeft}d left
                  </span>
                  <h3 className="mt-1.5 text-base font-extrabold text-[#F4F7F2]">{ch.title}</h3>
                  <p className="mt-0.5 text-[11px] text-[#A4AEA5]">{ch.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleJoinChallenge(ch.id)}
                  className={
                    ch.joined
                      ? 'btn-secondary shrink-0 px-3 py-1.5 text-[11px]'
                      : 'btn-pill-lime shrink-0 px-3 py-1.5 text-[11px]'
                  }
                >
                  {ch.joined ? 'Leave' : 'Join'}
                </button>
              </div>

              <div className="mt-3 flex items-baseline justify-between text-xs">
                <span className="font-bold tabular-nums text-[#F4F7F2]">
                  {total}{' '}
                  <span className="font-medium text-[#A4AEA5]">
                    / {ch.goal} {ch.unit}
                  </span>
                </span>
                <span className="font-extrabold tabular-nums text-[#B7FF00]">{pct}%</span>
              </div>

              <div className="mt-2 flex h-2.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
                {members.map((m) => {
                  const val = Number(ch.contributions?.[m.id]) || 0;
                  const widthPct = Math.min(100, (val / Math.max(1, ch.goal)) * 100);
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

              <div className="mt-2.5 grid grid-cols-4 gap-1.5">
                {MILESTONES.map((ms) => (
                  <div
                    key={ms}
                    className={`rounded-full border py-0.5 text-center text-[10px] font-bold tabular-nums ${
                      pct >= ms
                        ? 'border-[#B7FF00]/45 bg-[#B7FF00]/15 text-[#B7FF00]'
                        : 'border-white/[0.07] text-[#A4AEA5]/50'
                    }`}
                  >
                    {ms}%
                  </div>
                ))}
              </div>
              <p className="mt-2 text-[10px] text-[#A4AEA5]">
                {ch.joined
                  ? 'Joined — completed workouts automatically contribute here (no duplicates).'
                  : 'Tap Join to auto-contribute your completed workouts.'}
              </p>
            </div>
          );
        })}
      </section>

      {/* Activity Invitations & RSVP Roster */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-1.5 text-sm font-extrabold text-[#F4F7F2]">
            <Users className="h-4 w-4 text-[#7AE7C7]" />
            Activity Invitations & RSVP
          </h2>
          <button
            type="button"
            onClick={onOpenCreateInvite}
            className="btn-secondary flex items-center gap-1 px-3 py-1.5 text-[11px]"
          >
            <Plus className="h-3.5 w-3.5 text-[#7AE7C7]" />
            Invite
          </button>
        </div>

        {invites.map((inv) => {
          const youJoined = inv.attendees.some((a) => a.isYou);
          const isFormOpen = activeRsvpInviteId === inv.id;

          return (
            <div key={inv.id} className="card-surface p-4">
              <div className="flex items-center gap-1.5">
                <span className="rounded-full bg-[#B7FF00]/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#B7FF00]">
                  {inv.type}
                </span>
                <span className="rounded-full border border-white/10 px-2 py-0.5 text-[10px] font-semibold text-[#A4AEA5]">
                  {inv.pace} pace
                </span>
              </div>
              <h3 className="mt-1.5 text-base font-extrabold text-[#F4F7F2]">{inv.title}</h3>
              <div className="mt-2 space-y-1 text-xs text-[#A4AEA5]">
                <p className="flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-[#B7FF00]" />
                  {inv.when} • {inv.target}
                </p>
                {inv.spot && (
                  <p className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-[#7AE7C7]" />
                    {inv.spot}
                  </p>
                )}
              </div>

              {/* Attendee Roster */}
              <div className="mt-3 rounded-xl border border-white/[0.07] bg-white/[0.02] p-2.5">
                <p className="text-[11px] font-bold text-[#F4F7F2]">
                  <span className="text-[#B7FF00] tabular-nums">{inv.attendees.length}</span> Going
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {inv.attendees.map((att, idx) => (
                    <span
                      key={`${att.name}-${idx}`}
                      className="animate-chip-enter inline-flex flex-col rounded-lg border border-white/10 bg-white/[0.05] px-2 py-1 text-[10px]"
                    >
                      <span className="flex items-center gap-1 font-bold text-[#F4F7F2]">
                        <Check className="h-2.5 w-2.5 text-[#B7FF00]" />
                        {att.name}
                      </span>
                      {att.note && <span className="text-[#A4AEA5]">{att.note}</span>}
                    </span>
                  ))}
                </div>
              </div>

              {!isFormOpen ? (
                <div className="mt-3 flex flex-wrap gap-2">
                  {!youJoined ? (
                    <button
                      type="button"
                      onClick={() => {
                        setRsvpError('');
                        setActiveRsvpInviteId(inv.id);
                      }}
                      className="btn-pill-lime flex items-center gap-1 px-3.5 py-1.5 text-xs"
                    >
                      <Check className="h-3.5 w-3.5" />
                      I’m In
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onLeaveInvite(inv.id)}
                      className="btn-secondary flex items-center gap-1 px-3 py-1.5 text-xs"
                    >
                      <LogOut className="h-3 w-3" />
                      Leave
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onSimulatePartnerRsvp(inv.id)}
                    className="btn-secondary px-3 py-1.5 text-xs"
                  >
                    + Demo Partner RSVP
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={(e) => handleConfirmRsvp(e, inv.id)}
                  className="mt-3 space-y-2 rounded-xl border border-[#B7FF00]/30 bg-[#B7FF00]/[0.04] p-3"
                >
                  <input
                    type="text"
                    value={rsvpName}
                    onChange={(e) => {
                      setRsvpName(e.target.value);
                      setRsvpError('');
                    }}
                    placeholder="Your name"
                    className="w-full rounded-lg border border-white/15 bg-[#050706]/80 px-3 py-1.5 text-xs font-semibold text-[#F4F7F2] focus:border-[#B7FF00] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={rsvpNote}
                    onChange={(e) => setRsvpNote(e.target.value)}
                    placeholder="Optional note (e.g., Joining for 15 min)"
                    className="w-full rounded-lg border border-white/15 bg-[#050706]/80 px-3 py-1.5 text-xs text-[#F4F7F2] focus:border-[#B7FF00] focus:outline-none"
                  />
                  {rsvpError && (
                    <p className="text-[11px] font-semibold text-[#B7FF00]">{rsvpError}</p>
                  )}
                  <div className="flex gap-2">
                    <button type="submit" className="btn-pill-lime flex-1 py-1.5 text-xs">
                      Confirm RSVP
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveRsvpInviteId(null)}
                      className="btn-secondary px-3 py-1.5 text-xs"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          );
        })}
      </section>
    </motion.div>
  );
}
