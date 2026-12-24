/**
 * Central Exercise Demonstration Media Mapping
 * --------------------------------------------
 * Source: RepDB Free Tier (https://repdb.co) — 512×512 flat WebP illustrations.
 * License: Free for personal and commercial in-app use with attribution.
 * Attribution: "Exercise data by RepDB (repdb.co)"
 *
 * Every asset path points to a local file stored inside `/public/exercises/`.
 * - Exercises with `frames: [start, peak]` show the authentic start & peak poses.
 * - Isometric holds, stretches, and single-pose cardio moves use `frames: [main]`.
 *
 * Note: We intentionally do NOT use Gym visual GIFs from hasaneyldrm/exercises-dataset
 * because those media files remain proprietary to gymvisual.com (not MIT-licensed).
 * We also do NOT use RepDB paid-tier preview animations (`premium-samples/`), which
 * are evaluation-only.
 */

export const EXERCISE_MEDIA_SOURCE = {
  name: 'RepDB',
  url: 'https://repdb.co',
  license: 'RepDB Free Tier License v1.0',
  creditText: 'Exercise data by RepDB (repdb.co)',
};

export const EXERCISE_MEDIA_MAP = {
  // Warm-up & Mobility
  armCircles: {
    repdbId: 'bodyweight-lateral-raise',
    mode: 'pair',
    frames: [
      '/exercises/bodyweight-lateral-raise-start.webp',
      '/exercises/bodyweight-lateral-raise-peak.webp',
    ],
    frameLabels: ['Start', 'Raise'],
    intervalMs: 1100,
    alt: 'Lateral arm raise demonstration showing arms lifting out to shoulder height',
  },
  shoulderRolls: {
    repdbId: 'cross-body-shoulder-stretch',
    mode: 'static',
    frames: ['/exercises/cross-body-shoulder-stretch-main.webp'],
    frameLabels: ['Hold Stretch'],
    alt: 'Cross-body shoulder stretch reference posture',
  },
  marchInPlace: {
    repdbId: 'high-knees',
    mode: 'static',
    frames: ['/exercises/high-knees-main.webp'],
    frameLabels: ['Reference Pose'],
    alt: 'High knees marching demonstration posture',
  },

  // Push-Up Progression
  wallPushup: {
    repdbId: 'wall-push-ups',
    mode: 'pair',
    frames: [
      '/exercises/wall-push-ups-start.webp',
      '/exercises/wall-push-ups-peak.webp',
    ],
    frameLabels: ['Start', 'Lower'],
    intervalMs: 1200,
    alt: 'Wall push-ups demonstration from start to lowered position',
  },
  kneePushup: {
    repdbId: 'knee-push-ups',
    mode: 'pair',
    frames: [
      '/exercises/knee-push-ups-start.webp',
      '/exercises/knee-push-ups-peak.webp',
    ],
    frameLabels: ['Start', 'Lower'],
    intervalMs: 1200,
    alt: 'Knee push-ups demonstration from start plank to lowered chest',
  },
  standardPushup: {
    repdbId: 'push-up',
    mode: 'pair',
    frames: [
      '/exercises/push-up-start.webp',
      '/exercises/push-up-peak.webp',
    ],
    frameLabels: ['Plank', 'Lower'],
    intervalMs: 1200,
    alt: 'Standard push-up demonstration from high plank to lowered chest',
  },
  armPulses: {
    repdbId: 'incline-push-ups',
    mode: 'pair',
    frames: [
      '/exercises/incline-push-ups-start.webp',
      '/exercises/incline-push-ups-peak.webp',
    ],
    frameLabels: ['Start', 'Lower'],
    intervalMs: 1200,
    alt: 'Incline push-up demonstration using a raised surface',
  },

  // Squat Progression
  chairSquat: {
    repdbId: 'box-squat',
    mode: 'pair',
    frames: [
      '/exercises/box-squat-start.webp',
      '/exercises/box-squat-peak.webp',
    ],
    frameLabels: ['Stand', 'Sit Back'],
    intervalMs: 1250,
    alt: 'Box or chair squat demonstration showing hips sitting back to seat height',
  },
  bodyweightSquat: {
    repdbId: 'bodyweight-squat',
    mode: 'pair',
    frames: [
      '/exercises/bodyweight-squat-start.webp',
      '/exercises/bodyweight-squat-peak.webp',
    ],
    frameLabels: ['Stand', 'Squat'],
    intervalMs: 1250,
    alt: 'Bodyweight squat demonstration from standing to bent-knee depth',
  },
  sumoSquat: {
    repdbId: 'sumo-squat',
    mode: 'pair',
    frames: [
      '/exercises/sumo-squat-start.webp',
      '/exercises/sumo-squat-peak.webp',
    ],
    frameLabels: ['Stand', 'Wide Squat'],
    intervalMs: 1250,
    alt: 'Sumo squat demonstration with wide stance',
  },

  // Core
  deadBug: {
    repdbId: 'dead-bug',
    mode: 'pair',
    frames: [
      '/exercises/dead-bug-start.webp',
      '/exercises/dead-bug-peak.webp',
    ],
    frameLabels: ['Start', 'Extend'],
    intervalMs: 1350,
    alt: 'Dead bug core exercise showing alternating arm and leg extension',
  },
  standingMarchCore: {
    repdbId: 'cross-body-crunch',
    mode: 'pair',
    frames: [
      '/exercises/cross-body-crunch-start.webp',
      '/exercises/cross-body-crunch-peak.webp',
    ],
    frameLabels: ['Start', 'Crunch'],
    intervalMs: 1150,
    alt: 'Cross-body crunch demonstration curling elbow toward opposite knee',
  },
  plank: {
    repdbId: 'plank',
    mode: 'static',
    frames: ['/exercises/plank-main.webp'],
    frameLabels: ['Hold Pose'],
    alt: 'Forearm plank static hold posture',
  },

  // Cardio / Full Body
  stepJacks: {
    repdbId: 'step-ups',
    mode: 'pair',
    frames: [
      '/exercises/step-ups-start.webp',
      '/exercises/step-ups-peak.webp',
    ],
    frameLabels: ['Start', 'Step Up'],
    intervalMs: 1150,
    alt: 'Step-ups demonstration stepping onto a low sturdy platform',
  },
  jumpingJacks: {
    repdbId: 'jumping-jacks',
    mode: 'pair',
    frames: [
      '/exercises/jumping-jacks-start.webp',
      '/exercises/jumping-jacks-peak.webp',
    ],
    frameLabels: ['Together', 'Wide'],
    intervalMs: 750,
    alt: 'Jumping jacks demonstration from arms down to arms overhead',
  },

  // Lower Body
  reverseLunge: {
    repdbId: 'bodyweight-reverse-lunge',
    mode: 'pair',
    frames: [
      '/exercises/bodyweight-reverse-lunge-start.webp',
      '/exercises/bodyweight-reverse-lunge-peak.webp',
    ],
    frameLabels: ['Stand', 'Lunge'],
    intervalMs: 1300,
    alt: 'Bodyweight reverse lunge stepping back into both-knee bend',
  },
  gluteBridge: {
    repdbId: 'glute-bridge',
    mode: 'pair',
    frames: [
      '/exercises/glute-bridge-start.webp',
      '/exercises/glute-bridge-peak.webp',
    ],
    frameLabels: ['Start', 'Lift Hips'],
    intervalMs: 1250,
    alt: 'Glute bridge demonstration lifting hips while shoulders and feet stay grounded',
  },
  calfRaises: {
    repdbId: 'bodyweight-calf-raise',
    mode: 'pair',
    frames: [
      '/exercises/bodyweight-calf-raise-start.webp',
      '/exercises/bodyweight-calf-raise-peak.webp',
    ],
    frameLabels: ['Flat', 'Lift Heels'],
    intervalMs: 1050,
    alt: 'Bodyweight calf raise lifting onto the balls of the feet',
  },

  // Upper Body
  tricepDip: {
    repdbId: 'bench-dips',
    mode: 'pair',
    frames: [
      '/exercises/bench-dips-start.webp',
      '/exercises/bench-dips-peak.webp',
    ],
    frameLabels: ['Top', 'Lower'],
    intervalMs: 1200,
    alt: 'Bench or chair tricep dip demonstration',
  },

  // Walking & Jogging
  easyWalk: {
    repdbId: 'walking',
    mode: 'static',
    frames: ['/exercises/walking-main.webp'],
    frameLabels: ['Walk Pose'],
    alt: 'Walking stride reference posture',
  },
  briskWalk: {
    repdbId: 'walking',
    mode: 'static',
    frames: ['/exercises/walking-main.webp'],
    frameLabels: ['Brisk Walk'],
    alt: 'Brisk walking stride reference posture',
  },
  lightJog: {
    repdbId: 'running',
    mode: 'static',
    frames: ['/exercises/running-main.webp'],
    frameLabels: ['Jog Pose'],
    alt: 'Light jogging stride reference posture',
  },

  // Stretching & Recovery
  catCow: {
    repdbId: 'standing-side-bend-flow',
    mode: 'pair',
    frames: [
      '/exercises/standing-side-bend-flow-start.webp',
      '/exercises/standing-side-bend-flow-peak.webp',
    ],
    frameLabels: ['Tall', 'Side Reach'],
    intervalMs: 1500,
    alt: 'Standing side bend stretch flow',
  },
  deepBreath: {
    repdbId: 'easy-pose',
    mode: 'static',
    frames: ['/exercises/easy-pose-main.webp'],
    frameLabels: ['Breathe Calmly'],
    alt: 'Seated easy pose for calm deep breathing',
  },
  hamstringStretch: {
    repdbId: 'standing-forward-fold-to-half-lift',
    mode: 'pair',
    frames: [
      '/exercises/standing-forward-fold-to-half-lift-start.webp',
      '/exercises/standing-forward-fold-to-half-lift-peak.webp',
    ],
    frameLabels: ['Fold', 'Half Lift'],
    intervalMs: 1600,
    alt: 'Standing forward fold to half lift hamstring mobility demonstration',
  },

  // Extra ready-to-use local assets
  crunches: {
    repdbId: 'crunches',
    mode: 'pair',
    frames: [
      '/exercises/crunches-start.webp',
      '/exercises/crunches-peak.webp',
    ],
    frameLabels: ['Start', 'Crunch'],
    intervalMs: 1150,
    alt: 'Abdominal crunches demonstration',
  },
  mountainClimbers: {
    repdbId: 'mountain-climbers',
    mode: 'pair',
    frames: [
      '/exercises/mountain-climbers-start.webp',
      '/exercises/mountain-climbers-peak.webp',
    ],
    frameLabels: ['Plank', 'Knee Drive'],
    intervalMs: 750,
    alt: 'Mountain climbers demonstration from plank position',
  },
  childsPose: {
    repdbId: 'childs-pose',
    mode: 'static',
    frames: ['/exercises/childs-pose-main.webp'],
    frameLabels: ['Rest Pose'],
    alt: 'Child’s pose resting stretch posture',
  },
};

/**
 * Returns verified media config for an exercise ID (or null if missing).
 */
export function getExerciseMedia(exerciseId) {
  return EXERCISE_MEDIA_MAP[exerciseId] || null;
}

/**
 * Validation helper to detect any exercise IDs missing a mapped local asset.
 */
export function validateExerciseMedia(exerciseIds = []) {
  const missing = exerciseIds.filter((id) => !EXERCISE_MEDIA_MAP[id]?.frames?.length);
  return { valid: missing.length === 0, missing };
}
