import React, { useState } from 'react';
import { X, Copy, Check, ImagePlus, Moon, Sparkles } from 'lucide-react';
import { COMEBACK_PLANS } from '../data/exercises';

function SheetShell({ title, subtitle, onClose, children }) {
  return (
    <div className="absolute inset-0 z-40 flex items-end justify-center bg-black/70 backdrop-blur-[3px]">
      <div className="card-surface animate-fade-up max-h-[88%] w-full overflow-y-auto rounded-b-none rounded-t-[24px] border-b-0 p-5 app-scroll">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-[#F4F7F2]">{title}</h2>
            {subtitle && <p className="mt-0.5 text-xs text-[#A4AEA5]">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-[#F4F7F2] hover:bg-white/[0.1]"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

/**
 * Guilt-free "Not Today" / AI Comeback Adjustment Sheet
 */
export function NotTodaySheet({ onClose, onSelectComebackPlan, onTakeRestDay }) {
  return (
    <SheetShell
      title="Totally okay to take it easy"
      subtitle="Zero guilt. Pick a tiny win or rest up—both keep your rhythm warm."
      onClose={onClose}
    >
      <div className="space-y-2.5">
        {COMEBACK_PLANS.map((plan) => (
          <button
            key={plan.id}
            type="button"
            onClick={() => {
              onClose();
              onSelectComebackPlan(plan);
            }}
            className="flex w-full items-center justify-between rounded-2xl border border-[#B7FF00]/30 bg-[#B7FF00]/[0.06] p-4 text-left transition hover:bg-[#B7FF00]/[0.11]"
          >
            <div>
              <p className="flex items-center gap-1.5 text-sm font-extrabold text-[#F4F7F2]">
                <Sparkles className="h-3.5 w-3.5 text-[#B7FF00]" />
                {plan.title}
              </p>
              <p className="mt-0.5 text-xs text-[#A4AEA5]">
                {plan.durationMin || plan.estMinutes} min • {plan.difficulty || 'Gentle'} • {plan.targetArea || 'Full Body'}
              </p>
            </div>
            <span className="btn-pill-lime px-3 py-1 text-[11px]">Start</span>
          </button>
        ))}

        <button
          type="button"
          onClick={() => {
            onTakeRestDay();
            onClose();
          }}
          className="flex w-full items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-left transition hover:bg-white/[0.07]"
        >
          <div className="flex items-center gap-3">
            <Moon className="h-4 w-4 text-[#7AE7C7]" />
            <div>
              <p className="text-sm font-bold text-[#F4F7F2]">Take an intentional Rest Day</p>
              <p className="text-xs text-[#A4AEA5]">Marked calmly on your Comeback Calendar</p>
            </div>
          </div>
          <span className="text-xs font-semibold text-[#A4AEA5]">Rest</span>
        </button>
      </div>
    </SheetShell>
  );
}

/**
 * Create Shared Squad Challenge Sheet (3-day or 7-day co-op)
 */
export function CreateChallengeSheet({ onClose, onCreate }) {
  const [title, setTitle] = useState('60 Combined Active Minutes');
  const [durationDays, setDurationDays] = useState(7);
  const [metric, setMetric] = useState('minutes');
  const [goal, setGoal] = useState(60);

  const presets = [
    { metric: 'minutes', label: 'Active Minutes', defaultGoal: 60, unit: 'min', title: '60 Combined Active Minutes' },
    { metric: 'squats', label: 'Squad Squats', defaultGoal: 300, unit: 'squats', title: '300 Squad Squats Together' },
    { metric: 'km', label: 'Easy Walks (km)', defaultGoal: 15, unit: 'km', title: '15 km Easy Walks Together' },
  ];

  const activePreset = presets.find((p) => p.metric === metric) || presets[0];

  const handleSelectMetric = (p) => {
    setMetric(p.metric);
    setGoal(p.defaultGoal);
    setTitle(p.title);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onCreate({
      title: title.trim() || activePreset.title,
      durationDays,
      metric,
      unit: activePreset.unit,
      goal: Math.max(5, Number(goal) || activePreset.defaultGoal),
    });
    onClose();
  };

  return (
    <SheetShell
      title="Create Shared Challenge"
      subtitle="Everyone contributes at their own pace toward one combined bar."
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-[#A4AEA5]">
            Choose Goal Type
          </p>
          <div className="grid grid-cols-3 gap-2">
            {presets.map((p) => (
              <button
                key={p.metric}
                type="button"
                onClick={() => handleSelectMetric(p)}
                className={`rounded-xl border px-2 py-2.5 text-[11px] font-bold transition ${
                  metric === p.metric
                    ? 'border-[#B7FF00] bg-[#B7FF00]/15 text-[#B7FF00]'
                    : 'border-white/10 bg-white/[0.02] text-[#A4AEA5]'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#A4AEA5]">
            Challenge Title
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-xl border border-white/15 bg-[#050706]/80 px-3.5 py-2.5 text-sm font-semibold text-[#F4F7F2] focus:border-[#B7FF00] focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-[#A4AEA5]">
              Duration
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              {[3, 7].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDurationDays(d)}
                  className={`rounded-xl border py-2 text-xs font-bold transition ${
                    durationDays === d
                      ? 'border-[#B7FF00] bg-[#B7FF00] text-[#101800]'
                      : 'border-white/10 bg-white/[0.03] text-[#F4F7F2]'
                  }`}
                >
                  {d} Days
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#A4AEA5]">
              Combined Goal ({activePreset.unit})
            </label>
            <input
              type="number"
              min="5"
              max="2000"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-[#050706]/80 px-3 py-2 text-sm font-bold tabular-nums text-[#F4F7F2] focus:border-[#B7FF00] focus:outline-none"
            />
          </div>
        </div>

        <button type="submit" className="btn-primary py-3 text-sm">
          Launch Squad Challenge
        </button>
      </form>
    </SheetShell>
  );
}

/**
 * Strava-Inspired Log / Upload Record Sheet
 * Supports optional client-side image preview via FileReader (stored in localStorage)
 */
export function UploadRecordSheet({ onClose, onUpload }) {
  const [type, setType] = useState('Walk');
  const [title, setTitle] = useState('');
  const [durationMin, setDurationMin] = useState(15);
  const [distanceKm, setDistanceKm] = useState('');
  const [reps, setReps] = useState('');
  const [effort, setEffort] = useState('Just right');
  const [note, setNote] = useState('');
  const [imageUrl, setImageUrl] = useState(null);

  const handleImagePick = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1_200_000) {
      // Keep localStorage light and safe
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setImageUrl(reader.result);
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onUpload({
      type,
      title: title.trim() || `${type} Session`,
      durationMin: Math.max(1, Number(durationMin) || 10),
      distanceKm: distanceKm ? Number(distanceKm) : null,
      reps: reps ? Number(reps) : null,
      effort,
      note: note.trim(),
      imageUrl,
    });
    onClose();
  };

  return (
    <SheetShell
      title="Log / Upload Record"
      subtitle="Automatically updates your Comeback Calendar and Squad Challenge bar."
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-0.5">
          {['Home Workout', 'Walk', 'Run', 'Cycle', 'Stretch'].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setType(t)}
              className={`shrink-0 rounded-full border px-3 py-1.5 text-[11px] font-bold transition ${
                type === t
                  ? 'border-[#B7FF00] bg-[#B7FF00] text-[#101800]'
                  : 'border-white/10 bg-white/[0.03] text-[#A4AEA5]'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Title (e.g., Sunset Park Walk)"
          className="w-full rounded-xl border border-white/15 bg-[#050706]/80 px-3.5 py-2.5 text-sm font-semibold text-[#F4F7F2] placeholder:text-[#A4AEA5]/60 focus:border-[#B7FF00] focus:outline-none"
        />

        <div className="grid grid-cols-3 gap-2">
          <div>
            <label className="mb-1 block text-[10px] font-bold uppercase text-[#A4AEA5]">
              Minutes
            </label>
            <input
              type="number"
              min="1"
              value={durationMin}
              onChange={(e) => setDurationMin(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-[#050706]/80 px-3 py-2 text-sm font-bold tabular-nums text-[#F4F7F2] focus:border-[#B7FF00] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-[10px] font-bold uppercase text-[#A4AEA5]">
              Dist (km)
            </label>
            <input
              type="number"
              step="0.1"
              min="0"
              value={distanceKm}
              onChange={(e) => setDistanceKm(e.target.value)}
              placeholder="Opt."
              className="w-full rounded-xl border border-white/15 bg-[#050706]/80 px-3 py-2 text-sm font-bold tabular-nums text-[#F4F7F2] placeholder:text-[#A4AEA5]/40 focus:border-[#B7FF00] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-[10px] font-bold uppercase text-[#A4AEA5]">
              Reps
            </label>
            <input
              type="number"
              min="0"
              value={reps}
              onChange={(e) => setReps(e.target.value)}
              placeholder="Opt."
              className="w-full rounded-xl border border-white/15 bg-[#050706]/80 px-3 py-2 text-sm font-bold tabular-nums text-[#F4F7F2] placeholder:text-[#A4AEA5]/40 focus:border-[#B7FF00] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {['Too easy', 'Just right', 'Tough'].map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setEffort(f)}
              className={`rounded-xl border py-2 text-[11px] font-bold transition ${
                effort === f
                  ? 'border-[#B7FF00] bg-[#B7FF00]/15 text-[#B7FF00]'
                  : 'border-white/10 bg-white/[0.02] text-[#A4AEA5]'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        <textarea
          rows={2}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Short note (optional) — how did it feel?"
          className="w-full rounded-xl border border-white/15 bg-[#050706]/80 px-3.5 py-2 text-xs text-[#F4F7F2] placeholder:text-[#A4AEA5]/60 focus:border-[#B7FF00] focus:outline-none"
        />

        {/* Local proof image preview */}
        <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-white/20 bg-white/[0.02] px-3 py-2.5 text-xs font-semibold text-[#A4AEA5] transition hover:border-[#B7FF00]/50 hover:text-[#F4F7F2]">
          <ImagePlus className="h-4 w-4 text-[#B7FF00]" />
          {imageUrl ? 'Photo attached (tap to replace)' : 'Add optional photo snapshot'}
          <input type="file" accept="image/*" onChange={handleImagePick} className="hidden" />
        </label>
        {imageUrl && (
          <img
            src={imageUrl}
            alt="Preview"
            className="h-28 w-full rounded-xl border border-white/10 object-cover"
          />
        )}

        <button type="submit" className="btn-primary py-3 text-sm">
          Post Record & Sync Progress
        </button>
      </form>
    </SheetShell>
  );
}

/**
 * Create Activity Invite Card Sheet (Walk / Run / Home Session / Stretch)
 */
export function CreateInviteSheet({ onClose, onCreate }) {
  const [type, setType] = useState('Walk');
  const [title, setTitle] = useState('Evening Park Walk');
  const [when, setWhen] = useState('Today • 6:30 PM');
  const [target, setTarget] = useState('20 min • Easy pace');
  const [spot, setSpot] = useState('Near main gate');
  const [pace, setPace] = useState('Chill');

  const handleSubmit = (e) => {
    e.preventDefault();
    onCreate({
      type,
      title: title.trim() || `${type} Together`,
      when: when.trim() || 'Soon',
      target: target.trim() || '15 min',
      spot: spot.trim(),
      pace,
    });
    onClose();
  };

  return (
    <SheetShell
      title="Send an Activity Invite"
      subtitle="Friends tap Confirm & Join to appear live on the roster."
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
          {['Walk', 'Run', 'Home Session', 'Stretch'].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setType(t)}
              className={`shrink-0 rounded-full border px-3 py-1.5 text-[11px] font-bold transition ${
                type === t
                  ? 'border-[#B7FF00] bg-[#B7FF00] text-[#101800]'
                  : 'border-white/10 bg-white/[0.03] text-[#A4AEA5]'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Invite title"
          className="w-full rounded-xl border border-white/15 bg-[#050706]/80 px-3.5 py-2.5 text-sm font-semibold text-[#F4F7F2] focus:border-[#B7FF00] focus:outline-none"
        />

        <div className="grid grid-cols-2 gap-2.5">
          <input
            type="text"
            value={when}
            onChange={(e) => setWhen(e.target.value)}
            placeholder="Date & time"
            className="w-full rounded-xl border border-white/15 bg-[#050706]/80 px-3 py-2 text-xs font-semibold text-[#F4F7F2] focus:border-[#B7FF00] focus:outline-none"
          />
          <input
            type="text"
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            placeholder="Target (e.g. 2 km)"
            className="w-full rounded-xl border border-white/15 bg-[#050706]/80 px-3 py-2 text-xs font-semibold text-[#F4F7F2] focus:border-[#B7FF00] focus:outline-none"
          />
        </div>

        <input
          type="text"
          value={spot}
          onChange={(e) => setSpot(e.target.value)}
          placeholder="Optional meeting spot (e.g., Central Park Gate 2)"
          className="w-full rounded-xl border border-white/15 bg-[#050706]/80 px-3.5 py-2 text-xs text-[#F4F7F2] focus:border-[#B7FF00] focus:outline-none"
        />

        <div className="grid grid-cols-3 gap-2">
          {['Chill', 'Beginner', 'Moderate'].map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPace(p)}
              className={`rounded-xl border py-2 text-[11px] font-bold transition ${
                pace === p
                  ? 'border-[#B7FF00] bg-[#B7FF00]/15 text-[#B7FF00]'
                  : 'border-white/10 bg-white/[0.02] text-[#A4AEA5]'
              }`}
            >
              {p}
            </button>
          ))}
        </div>

        <button type="submit" className="btn-primary py-3 text-sm">
          Post Invite Card
        </button>
      </form>
    </SheetShell>
  );
}

/**
 * Simple Shareable Squad Invite Link Sheet
 */
export function InviteFriendsSheet({ onClose }) {
  const [copied, setCopied] = useState(false);
  const link = 'https://repcrew.app/join/crew-4821';

  const handleCopy = () => {
    navigator.clipboard?.writeText(link).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <SheetShell
      title="Invite a Friend"
      subtitle="Working out feels way easier with even one friend in your corner."
      onClose={onClose}
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2 rounded-2xl border border-white/12 bg-[#050706]/80 px-3.5 py-3">
          <span className="truncate text-xs font-semibold text-[#F4F7F2]">{link}</span>
          <button
            type="button"
            onClick={handleCopy}
            className="btn-pill-lime flex shrink-0 items-center gap-1 px-3 py-1.5 text-xs"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
        <p className="text-center text-[11px] text-[#A4AEA5]">
          Zero login required in this demo preview—friends can join right away.
        </p>
      </div>
    </SheetShell>
  );
}
