import { buildSeedState } from '../data/seedData';

/**
 * Versioned LocalStorage Persistence
 * Schema v2 adds:
 * - activeSession (safe in-progress workout recovery)
 * - completedSessionIds (strict duplicate-completion prevention)
 * - dailyEnergy ('low' | 'okay' | 'high')
 * - squadGoalMin (shared weekly SQUAD MOMENTUM target)
 * - challenge participation flags (joined / participants)
 */
export const STORAGE_KEY = 'repcrew_app_state_v2';
const LEGACY_KEY = 'repcrew_app_state_v1';
export const SCHEMA_VERSION = 2;

export function safeLoadState() {
  try {
    const rawV2 = localStorage.getItem(STORAGE_KEY);
    if (rawV2) {
      const parsed = JSON.parse(rawV2);
      if (isValidState(parsed)) {
        return normalizeState(parsed);
      }
    }

    // Attempt safe migration from v1 without losing user history
    const rawV1 = localStorage.getItem(LEGACY_KEY);
    if (rawV1) {
      const parsedV1 = JSON.parse(rawV1);
      if (parsedV1 && parsedV1.calendar && parsedV1.challenges) {
        const seed = buildSeedState();
        return normalizeState({
          ...seed,
          calendar: parsedV1.calendar,
          feedRecords: Array.isArray(parsedV1.feedRecords) ? parsedV1.feedRecords : seed.feedRecords,
          invites: Array.isArray(parsedV1.invites) ? parsedV1.invites : seed.invites,
          challenges: parsedV1.challenges.map((c) => ({
            ...c,
            joined: c.joined !== undefined ? c.joined : true,
            appliedSourceIds: Array.isArray(c.appliedSourceIds) ? c.appliedSourceIds : [],
          })),
          settings: { ...seed.settings, ...(parsedV1.settings || {}) },
        });
      }
    }
  } catch {
    // Corrupted JSON or unavailable storage -> return clean seed state
  }

  return buildSeedState();
}

export function safeSaveState(state) {
  try {
    const payload = {
      ...state,
      schemaVersion: SCHEMA_VERSION,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

function isValidState(obj) {
  return (
    obj &&
    typeof obj === 'object' &&
    obj.calendar &&
    typeof obj.calendar === 'object' &&
    Array.isArray(obj.challenges) &&
    Array.isArray(obj.feedRecords) &&
    Array.isArray(obj.invites) &&
    Array.isArray(obj.members)
  );
}

function normalizeState(parsed) {
  const seed = buildSeedState();
  return {
    schemaVersion: SCHEMA_VERSION,
    members: parsed.members.length > 0 ? parsed.members : seed.members,
    calendar: parsed.calendar || {},
    challenges: parsed.challenges.map((c) => ({
      ...c,
      joined: c.joined !== undefined ? Boolean(c.joined) : true,
      appliedSourceIds: Array.isArray(c.appliedSourceIds) ? c.appliedSourceIds : [],
      celebratedMilestones: Array.isArray(c.celebratedMilestones) ? c.celebratedMilestones : [],
      contributions: c.contributions && typeof c.contributions === 'object' ? c.contributions : {},
    })),
    feedRecords: parsed.feedRecords || [],
    invites: parsed.invites || [],
    completedSessionIds: Array.isArray(parsed.completedSessionIds)
      ? parsed.completedSessionIds
      : [],
    squadMomentum: {
      weeklyGoalMin: Number(parsed.squadMomentum?.weeklyGoalMin) || 120,
      cheersCount: Number(parsed.squadMomentum?.cheersCount) || 6,
      lastCheerAt: parsed.squadMomentum?.lastCheerAt || null,
    },
    dailyEnergy: ['low', 'okay', 'high'].includes(parsed.dailyEnergy)
      ? parsed.dailyEnergy
      : 'okay',
    activeSession:
      parsed.activeSession && parsed.activeSession.planId ? parsed.activeSession : null,
    settings: {
      ...seed.settings,
      ...(parsed.settings || {}),
    },
  };
}
