// The three rings of the lock: their angles, their glyphs, and the slow,
// damped way they turn and settle. A ring never spins fast and never snaps
// suddenly; it eases home when it is close, and then it rests.
import {
  DRAG_EASE,
  GLYPH_KINDS,
  KEY_STEP_DEGREES,
  MAX_TURN_DEGREES_PER_FRAME,
  RING_RADII,
  SNAP_DEGREES,
  TARGET_KIND,
} from './config.js';

const TAU = Math.PI * 2;
const STEP = TAU / GLYPH_KINDS.length;

function wrapAngle(angle) {
  let a = angle % TAU;
  if (a > Math.PI) a -= TAU;
  if (a < -Math.PI) a += TAU;
  return a;
}

function degreesToRadians(degrees) {
  return (degrees * Math.PI) / 180;
}

export function makeRings(random) {
  return RING_RADII.map((radius, index) => {
    const targetKind = TARGET_KIND[index];
    // Start each ring turned away from its answer by a wide, gentle margin.
    let start = random() * TAU;
    const targetAngle = -Math.PI / 2 - GLYPH_KINDS.indexOf(targetKind) * STEP;
    while (Math.abs(wrapAngle(start - targetAngle)) < degreesToRadians(55)) {
      start = random() * TAU;
    }
    return {
      index,
      radius,
      kinds: [...GLYPH_KINDS],
      targetKind,
      targetAngle,
      angle: start,
      resting: start,
      settled: false,
      glow: 0,
      previousAngle: start,
    };
  });
}

/** Turn a ring toward `delta` radians, capped so the turn stays gentle. */
export function nudgeRing(ring, delta) {
  if (ring.settled) return;
  const cap = degreesToRadians(MAX_TURN_DEGREES_PER_FRAME);
  const capped = Math.min(cap, Math.max(-cap, delta));
  ring.resting = wrapAngle(ring.resting + capped);
}

/** Ease every ring toward where the player's hands left it; settle the close ones. */
export function stepRings(rings, onSettled) {
  for (const ring of rings) {
    if (ring.settled) {
      ring.glow = Math.min(1, ring.glow + 0.02);
      continue;
    }
    const gap = wrapAngle(ring.resting - ring.angle);
    ring.angle = wrapAngle(ring.angle + gap * DRAG_EASE);
    // A ring settles when its glyph is home and the ring itself is moving
    // slowly — a slow hand is caught, a fast fling sails straight past.
    const moved = Math.abs(wrapAngle(ring.angle - ring.previousAngle));
    ring.previousAngle = ring.angle;
    const home = wrapAngle(ring.targetAngle - ring.angle);
    if (Math.abs(home) < degreesToRadians(SNAP_DEGREES) && moved < degreesToRadians(2)) {
      ring.angle = ring.targetAngle;
      ring.resting = ring.targetAngle;
      ring.settled = true;
      ring.glow = 0.4;
      onSettled(ring.index);
    }
  }
}

/** Which ring, if any, lies under a point at this distance from the centre. */
export function ringAtDistance(rings, distance) {
  let best = null;
  let bestGap = Infinity;
  for (const ring of rings) {
    const gap = Math.abs(distance - ring.radius);
    if (gap < bestGap) {
      bestGap = gap;
      best = ring;
    }
  }
  return bestGap <= 34 ? best : null;
}

export function keyStep(ring, direction) {
  nudgeRing(ring, direction * degreesToRadians(KEY_STEP_DEGREES));
}

/** Smooth progress: settled rings count whole, a near ring counts in part. */
export function settleProgress(rings) {
  let total = 0;
  for (const ring of rings) {
    if (ring.settled) {
      total += 1;
      continue;
    }
    const home = Math.abs(wrapAngle(ring.targetAngle - ring.angle));
    const closeness = 1 - Math.min(1, home / (Math.PI / 2));
    total += closeness * closeness * 0.25;
  }
  return total / rings.length;
}

export { STEP, TAU, wrapAngle };
