// Drawing Lullock: a quiet night meadow, the three rings of the lock, and
// the breathing circle that closes the session. Everything is drawn with
// canvas paths — no images, no fonts from anywhere — in a low-contrast
// palette that stays readable as the dusk deepens over it.
import {
  BREATH,
  GLYPH_KINDS,
  GOLD,
  INK,
  INK_DIM,
  RING_FILL,
  RING_LINE,
  RING_RADII,
  RING_WIDTH,
  SKY,
  VIEW,
} from './config.js';
import { PHASE_BREATHING, PHASE_GOODNIGHT, PHASE_OPENING, breathFullness } from './session.js';
import { STEP, TAU } from './rings.js';

const CENTRE = { x: VIEW.width / 2, y: VIEW.height / 2 + 40 };

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const starRandom = mulberry32(20261128);
const STARS = Array.from({ length: 90 }, () => ({
  x: starRandom() * VIEW.width,
  y: starRandom() * VIEW.height * 0.55,
  r: 0.6 + starRandom() * 1.5,
  twinkle: starRandom() * TAU,
}));
const fireflyRandom = mulberry32(77);
const FIREFLIES = Array.from({ length: 14 }, (_, i) => ({
  x: fireflyRandom() * VIEW.width,
  y: VIEW.height * 0.55 + fireflyRandom() * VIEW.height * 0.35,
  phase: i * 0.9,
  speed: 0.12 + fireflyRandom() * 0.1,
}));

function drawGlyph(ctx, kind, x, y, radius, colour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = colour;
  ctx.fillStyle = colour;
  ctx.lineWidth = Math.max(1.4, radius * 0.11);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (kind === 'crescent') {
    ctx.beginPath();
    ctx.arc(0, 0, radius, Math.PI * 0.35, Math.PI * 1.65);
    ctx.arc(radius * 0.45, -radius * 0.18, radius * 0.82, Math.PI * 1.55, Math.PI * 0.45, true);
    ctx.closePath();
    ctx.fill();
  } else if (kind === 'star') {
    ctx.beginPath();
    for (let i = 0; i < 10; i += 1) {
      const r = i % 2 === 0 ? radius : radius * 0.45;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
  } else if (kind === 'cloud') {
    ctx.beginPath();
    ctx.arc(-radius * 0.45, radius * 0.15, radius * 0.42, 0, TAU);
    ctx.arc(0, -radius * 0.25, radius * 0.55, 0, TAU);
    ctx.arc(radius * 0.5, radius * 0.15, radius * 0.42, 0, TAU);
    ctx.fill();
    ctx.fillRect(-radius * 0.85, radius * 0.1, radius * 1.7, radius * 0.42);
  } else if (kind === 'feather') {
    ctx.beginPath();
    ctx.ellipse(0, 0, radius * 0.42, radius * 0.95, -0.5, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = SKY.top;
    ctx.beginPath();
    ctx.moveTo(radius * 0.28, -radius * 0.85);
    ctx.lineTo(-radius * 0.3, radius * 0.9);
    ctx.stroke();
  } else if (kind === 'droplet') {
    ctx.beginPath();
    ctx.moveTo(0, -radius);
    ctx.bezierCurveTo(radius * 0.8, -radius * 0.1, radius * 0.75, radius * 0.55, 0, radius * 0.8);
    ctx.bezierCurveTo(-radius * 0.75, radius * 0.55, -radius * 0.8, -radius * 0.1, 0, -radius);
    ctx.fill();
  } else if (kind === 'leaf') {
    ctx.beginPath();
    ctx.moveTo(0, -radius);
    ctx.bezierCurveTo(radius * 0.9, -radius * 0.3, radius * 0.7, radius * 0.8, 0, radius);
    ctx.bezierCurveTo(-radius * 0.7, radius * 0.8, -radius * 0.9, -radius * 0.3, 0, -radius);
    ctx.fill();
    ctx.strokeStyle = SKY.top;
    ctx.beginPath();
    ctx.moveTo(0, -radius * 0.8);
    ctx.lineTo(0, radius * 0.85);
    ctx.stroke();
  } else if (kind === 'shell') {
    ctx.beginPath();
    ctx.arc(0, radius * 0.25, radius * 0.85, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    for (let i = -2; i <= 2; i += 1) {
      ctx.strokeStyle = SKY.top;
      ctx.beginPath();
      ctx.moveTo(0, radius * 0.2);
      ctx.lineTo(i * radius * 0.38, -radius * 0.55);
      ctx.stroke();
    }
  } else {
    // candle: a small flame over a short candle, the last light to rest.
    ctx.beginPath();
    ctx.moveTo(0, -radius);
    ctx.bezierCurveTo(radius * 0.45, -radius * 0.4, radius * 0.35, radius * 0.1, 0, radius * 0.25);
    ctx.bezierCurveTo(-radius * 0.35, radius * 0.1, -radius * 0.45, -radius * 0.4, 0, -radius);
    ctx.fill();
    ctx.fillRect(-radius * 0.42, radius * 0.38, radius * 0.84, radius * 0.6);
  }
  ctx.restore();
}

function drawSky(ctx, time, dim) {
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  sky.addColorStop(0, SKY.top);
  sky.addColorStop(0.55, SKY.middle);
  sky.addColorStop(0.82, SKY.horizon);
  sky.addColorStop(1, SKY.hill);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // Stars, a little brighter as the night deepens.
  for (const star of STARS) {
    const glow = 0.35 + 0.3 * Math.sin(time * 0.4 + star.twinkle) + dim * 0.35;
    ctx.fillStyle = `rgba(242, 233, 213, ${Math.max(0.08, Math.min(0.9, glow))})`;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, TAU);
    ctx.fill();
  }
  // The moon, high and quiet.
  const moon = ctx.createRadialGradient(150, 120, 8, 150, 120, 90);
  moon.addColorStop(0, 'rgba(242, 233, 213, 0.85)');
  moon.addColorStop(0.35, 'rgba(242, 233, 213, 0.22)');
  moon.addColorStop(1, 'rgba(242, 233, 213, 0)');
  ctx.fillStyle = moon;
  ctx.beginPath();
  ctx.arc(150, 120, 90, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#f2e9d5';
  ctx.beginPath();
  ctx.arc(150, 120, 34, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(35, 38, 77, 0.25)';
  ctx.beginPath();
  ctx.arc(140, 112, 7, 0, TAU);
  ctx.arc(160, 130, 5, 0, TAU);
  ctx.fill();
}

function drawMeadow(ctx, time, dim) {
  ctx.fillStyle = SKY.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, 640);
  ctx.bezierCurveTo(300, 600, 600, 668, 900, 632);
  ctx.bezierCurveTo(1080, 612, 1200, 648, 1280, 636);
  ctx.lineTo(1280, 800);
  ctx.lineTo(0, 800);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = SKY.hill;
  ctx.beginPath();
  ctx.moveTo(0, 700);
  ctx.bezierCurveTo(260, 668, 560, 716, 820, 690);
  ctx.bezierCurveTo(1020, 672, 1180, 706, 1280, 694);
  ctx.lineTo(1280, 800);
  ctx.lineTo(0, 800);
  ctx.closePath();
  ctx.fill();
  // Fireflies drifting low, never hurried.
  for (const fly of FIREFLIES) {
    const x = fly.x + Math.sin(time * fly.speed + fly.phase) * 26;
    const y = fly.y + Math.cos(time * fly.speed * 0.7 + fly.phase) * 12;
    const alpha = (0.25 + 0.45 * (0.5 + 0.5 * Math.sin(time * 0.5 + fly.phase))) * (1 - dim * 0.4);
    ctx.fillStyle = `rgba(232, 201, 138, ${alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, TAU);
    ctx.fill();
  }
  drawSleepingFox(ctx);
}

function drawSleepingFox(ctx) {
  // A small fox curled asleep at the foot of the lock, drawn from soft arcs.
  ctx.save();
  ctx.translate(1050, 742);
  ctx.fillStyle = '#8a5a3c';
  ctx.beginPath();
  ctx.ellipse(0, 0, 52, 20, -0.08, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(-38, -16, 26, 16, -0.5, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-58, -30);
  ctx.lineTo(-50, -52);
  ctx.lineTo(-40, -32);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8c98a';
  ctx.beginPath();
  ctx.ellipse(34, 6, 30, 12, 0.5, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(242, 233, 213, 0.5)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(-40, -14, 4, Math.PI * 1.1, Math.PI * 1.9);
  ctx.stroke();
  ctx.restore();
}

function drawRings(ctx, rings, selected, phase) {
  for (const ring of rings) {
    const { radius } = ring;
    ctx.save();
    ctx.beginPath();
    ctx.arc(CENTRE.x, CENTRE.y, radius + RING_WIDTH / 2, 0, TAU);
    ctx.arc(CENTRE.x, CENTRE.y, radius - RING_WIDTH / 2, 0, TAU, true);
    ctx.fillStyle = RING_FILL;
    ctx.fill();
    ctx.strokeStyle = ring.settled
      ? `rgba(232, 201, 138, ${0.45 + ring.glow * 0.4})`
      : RING_LINE;
    ctx.lineWidth = ring.index === selected && phase !== PHASE_GOODNIGHT ? 2.4 : 1.2;
    ctx.stroke();
    for (let slot = 0; slot < GLYPH_KINDS.length; slot += 1) {
      const angle = ring.angle + slot * STEP;
      const x = CENTRE.x + Math.cos(angle) * radius;
      const y = CENTRE.y + Math.sin(angle) * radius;
      const kind = ring.kinds[slot];
      const isTarget = kind === ring.targetKind;
      const colour = ring.settled && isTarget ? GOLD : INK_DIM;
      drawGlyph(ctx, kind, x, y, 15, colour);
      if (isTarget && ring.settled) {
        ctx.strokeStyle = `rgba(232, 201, 138, ${0.5 + ring.glow * 0.4})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(x, y, 22, 0, TAU);
        ctx.stroke();
      }
    }
    ctx.restore();
  }
  // The crescent marker at the top: where every ring's glyph must come to rest.
  const top = CENTRE.y - RING_RADII[0] - RING_WIDTH / 2 - 26;
  drawGlyph(ctx, 'crescent', CENTRE.x, top, 15, GOLD);
}

function drawCaption(ctx, session, rings) {
  ctx.textAlign = 'center';
  ctx.fillStyle = INK;
  ctx.font = '300 34px Georgia, serif';
  ctx.fillText('Lullock', CENTRE.x, 72);
  ctx.fillStyle = INK_DIM;
  ctx.font = 'italic 300 17px Georgia, serif';
  if (session.phase === PHASE_OPENING) {
    ctx.fillText('one slow puzzle, to dim you to sleep', CENTRE.x, 102);
    ctx.fillText('drag a ring to turn it · arrow keys turn the chosen ring', CENTRE.x, 742);
  } else if (session.phase === PHASE_BREATHING || session.phase === PHASE_GOODNIGHT) {
    ctx.fillText('the lock is open — nothing left to solve', CENTRE.x, 102);
  } else {
    const settled = rings.filter((ring) => ring.settled).length;
    const words = ['turn slowly, nothing is waiting', 'one ring rests — the dusk deepens', 'two rings rest — nearly night', 'the lock is opening…'];
    ctx.fillText(words[settled], CENTRE.x, 102);
    ctx.fillText('drag a ring · ← → turn · tab chooses a ring', CENTRE.x, 742);
  }
}

function drawBreathing(ctx, session, time) {
  const fullness = breathFullness(session);
  const radius = 84 + fullness * 92;
  const glow = ctx.createRadialGradient(CENTRE.x, CENTRE.y, 10, CENTRE.x, CENTRE.y, radius + 70);
  glow.addColorStop(0, `rgba(207, 227, 216, ${0.16 + fullness * 0.14})`);
  glow.addColorStop(1, 'rgba(207, 227, 216, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(CENTRE.x, CENTRE.y, radius + 70, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = BREATH;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(CENTRE.x, CENTRE.y, radius, 0, TAU);
  ctx.stroke();
  ctx.fillStyle = `rgba(207, 227, 216, ${0.28 + fullness * 0.2})`;
  ctx.beginPath();
  ctx.arc(CENTRE.x, CENTRE.y, radius * 0.82, 0, TAU);
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  ctx.font = '300 30px Georgia, serif';
  const word = session.breathPhase === 'in' ? 'breathe in…' : session.breathPhase === 'out' ? '…breathe out' : 'hold, softly';
  ctx.fillText(word, CENTRE.x, CENTRE.y - radius - 34);
  ctx.fillStyle = INK_DIM;
  ctx.font = 'italic 300 17px Georgia, serif';
  ctx.fillText('three slow breaths, then sleep', CENTRE.x, CENTRE.y + radius + 44);
  for (let i = 0; i < 3; i += 1) {
    ctx.fillStyle = i < session.breathsDone ? BREATH : 'rgba(207, 227, 216, 0.3)';
    ctx.beginPath();
    ctx.arc(CENTRE.x - 26 + i * 26, CENTRE.y + radius + 76, 5, 0, TAU);
    ctx.fill();
  }
  void time;
}

function drawGoodnight(ctx) {
  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  ctx.font = '300 40px Georgia, serif';
  ctx.fillText('goodnight', CENTRE.x, CENTRE.y - 20);
  ctx.fillStyle = INK_DIM;
  ctx.font = 'italic 300 19px Georgia, serif';
  ctx.fillText('the lock is open, the night is quiet — sleep well', CENTRE.x, CENTRE.y + 22);
}

/** Paint one frame. `time` is seconds since the page opened. */
export function paint(ctx, session, rings, time) {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  drawSky(ctx, time, session.dim);
  drawMeadow(ctx, time, session.dim);
  if (session.phase === PHASE_BREATHING) {
    drawBreathing(ctx, session, time);
  } else if (session.phase === PHASE_GOODNIGHT) {
    drawGoodnight(ctx);
  } else {
    drawRings(ctx, rings, session.selected, session.phase);
  }
  drawCaption(ctx, session, rings);
  // The dusk itself: one slow veil that only ever deepens.
  if (session.dim > 0.001) {
    ctx.fillStyle = `rgba(12, 14, 38, ${session.dim.toFixed(3)})`;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  }
}
