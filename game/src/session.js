// One session of Lullock, from the first turn to the last breath.
// Phases: opening -> turning -> settling -> breathing -> goodnight.
// There is no score, no timer and no fail state anywhere in this file:
// the only thing that advances is the dusk, and the only thing that ends
// the session is three slow breaths.
import {
  BREATHE_IN_SECONDS,
  BREATHE_OUT_SECONDS,
  BREATHS,
  DIM_END,
  DIM_START,
  HOLD_SECONDS,
  SETTLE_PAUSE_SECONDS,
} from './config.js';
import { settleProgress } from './rings.js';

export const PHASE_OPENING = 'opening';
export const PHASE_TURNING = 'turning';
export const PHASE_BREATHING = 'breathing';
export const PHASE_GOODNIGHT = 'goodnight';

export function makeSession() {
  return {
    phase: PHASE_OPENING,
    dim: DIM_START,
    hush: 0,
    settleTimer: 0,
    breathClock: 0,
    breathsDone: 0,
    breathPhase: 'in',
    selected: 1,
  };
}

function breathCycleSeconds() {
  return BREATHE_IN_SECONDS + HOLD_SECONDS + BREATHE_OUT_SECONDS;
}

/** Advance the session by `dt` seconds. Rings are stepped by the caller. */
export function stepSession(session, rings, dt) {
  const progress = settleProgress(rings);
  const targetDim = DIM_START + (DIM_END - DIM_START) * progress;
  // The dusk only ever deepens, and only ever slowly.
  session.dim += (targetDim - session.dim) * Math.min(1, dt * 0.5);
  if (session.dim < targetDim) session.dim = Math.min(targetDim, session.dim + dt * 0.02);
  session.hush = progress;

  if (session.phase === PHASE_TURNING && rings.every((ring) => ring.settled)) {
    session.settleTimer += dt;
    if (session.settleTimer >= SETTLE_PAUSE_SECONDS) {
      session.phase = PHASE_BREATHING;
      session.breathClock = 0;
      session.breathsDone = 0;
      session.breathPhase = 'in';
    }
    return;
  }

  if (session.phase === PHASE_BREATHING) {
    session.breathClock += dt;
    const cycle = breathCycleSeconds();
    const within = session.breathClock % cycle;
    if (within < BREATHE_IN_SECONDS) session.breathPhase = 'in';
    else if (within < BREATHE_IN_SECONDS + HOLD_SECONDS) session.breathPhase = 'hold';
    else session.breathPhase = 'out';
    const done = Math.floor(session.breathClock / cycle);
    if (done >= BREATHS) {
      session.phase = PHASE_GOODNIGHT;
      session.breathsDone = BREATHS;
    } else {
      session.breathsDone = done;
    }
  }
}

/** 0 at the start of a breath in, 1 at its fullest, back toward 0 out. */
export function breathFullness(session) {
  if (session.phase !== PHASE_BREATHING) return 0;
  const cycle = breathCycleSeconds();
  const within = session.breathClock % cycle;
  if (within < BREATHE_IN_SECONDS) {
    const t = within / BREATHE_IN_SECONDS;
    return t * t * (3 - 2 * t);
  }
  if (within < BREATHE_IN_SECONDS + HOLD_SECONDS) return 1;
  const t = (within - BREATHE_IN_SECONDS - HOLD_SECONDS) / BREATHE_OUT_SECONDS;
  const eased = t * t * (3 - 2 * t);
  return 1 - eased;
}

export function beginSession(session) {
  if (session.phase === PHASE_OPENING) session.phase = PHASE_TURNING;
}

export function restartSession(session, rings, random) {
  const fresh = makeSession();
  Object.assign(session, fresh);
  session.phase = PHASE_TURNING;
  for (let i = 0; i < rings.length; i += 1) {
    const ring = rings[i];
    ring.settled = false;
    ring.glow = 0;
    ring.angle = random() * Math.PI * 2;
    ring.resting = ring.angle;
  }
}
