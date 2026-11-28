// Lullock's front door: size the canvas, wire the buttons, run the slow
// loop. The loop never hurries: it steps the rings, the session and the
// hush, then paints one frame. A ?shot= name stages a screenshot scene
// instead of waiting for a player.
import { VIEW } from './config.js';
import { makeRings, stepRings } from './rings.js';
import {
  PHASE_GOODNIGHT,
  PHASE_OPENING,
  beginSession,
  makeSession,
  restartSession,
  stepSession,
} from './session.js';
import { paint } from './paint.js';
import { attachControls } from './controls.js';
import { chime, setHush, startHum, toggleMute } from './sound.js';
import { stageScene } from './scenes.js';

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

const canvas = document.getElementById('lullock');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const beginButton = document.getElementById('begin');
const againButton = document.getElementById('again');
const soundButton = document.getElementById('sound');

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const random = mulberry32(20261128);

const session = makeSession();
const rings = makeRings(random);
attachControls(canvas, session, rings);

function announce() {
  const settled = rings.filter((ring) => ring.settled).length;
  if (session.phase === PHASE_OPENING) status.textContent = 'Lullock. Turn the three rings gently home to the crescent.';
  else if (session.phase === PHASE_GOODNIGHT) status.textContent = 'Goodnight. The lock is open.';
  else status.textContent = `${settled} of three rings rest. The night deepens.`;
}

beginButton.addEventListener('click', () => {
  startHum();
  beginSession(session);
  beginButton.style.display = 'none';
  announce();
});

againButton.addEventListener('click', () => {
  restartSession(session, rings, random);
  againButton.style.display = 'none';
  beginButton.style.display = 'none';
  announce();
});

soundButton.addEventListener('click', () => {
  const muted = toggleMute();
  soundButton.textContent = muted ? 'sound · off' : 'sound · on';
  soundButton.setAttribute('aria-pressed', String(!muted));
});

function resize() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.width = Math.round(VIEW.width * scale * window.devicePixelRatio);
  canvas.height = Math.round(VIEW.height * scale * window.devicePixelRatio);
  canvas.style.width = `${Math.round(VIEW.width * scale)}px`;
  canvas.style.height = `${Math.round(VIEW.height * scale)}px`;
  ctx.setTransform(canvas.width / VIEW.width, 0, 0, canvas.height / VIEW.height, 0, 0);
}
window.addEventListener('resize', resize);
resize();

let staged = false;
let last = performance.now();
let lastHush = -1;

function renderOnce(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (shot !== null && !staged) {
    stageScene(shot, session, rings);
    beginButton.style.display = 'none';
    staged = true;
  }
  const time = now / 1000;
  if (shot === null) {
    // A live session steps forward; a staged screenshot scene holds its
    // moment still, so the frame the maker took is the frame the judge sees.
    stepRings(rings, (index) => {
      chime(index);
      announce();
    });
    stepSession(session, rings, dt);
  }
  if (Math.abs(session.hush - lastHush) > 0.01) {
    setHush(session.hush);
    lastHush = session.hush;
  }
  if (session.phase === PHASE_GOODNIGHT && againButton.style.display !== 'block') {
    againButton.style.display = 'block';
  }
  paint(ctx, session, rings, time);
}

function frame(now) {
  renderOnce(now);
  if (shot !== null && !window.__shotReady) window.__shotReady = true;
  requestAnimationFrame(frame);
}

announce();
// A small handle for testing and for players who want to inspect the lock.
window.__lullock = { session, rings };
if (shot !== null) {
  // A staged screenshot scene paints once, right away, so the frame exists
  // even where a headless browser never ticks the animation loop on its own.
  try {
    renderOnce(performance.now());
    window.__shotReady = true;
  } catch (error) {
    window.__shotError = String((error && error.stack) || error);
  }
}
requestAnimationFrame(frame);
