// The sound of Lullock: one soft hum that only ever gets quieter, and one
// soft chime each time a ring settles. No melody to follow, no beat to keep.
import { VOLUME_END, VOLUME_START } from './config.js';

let context = null;
let humGain = null;
let chimeBus = null;
let muted = false;
let level = VOLUME_START;

function ensureContext() {
  if (context !== null) return context;
  const AudioContextClass = window.AudioContext ?? window.webkitAudioContext;
  context = new AudioContextClass();
  const master = context.createGain();
  master.gain.value = level;
  master.connect(context.destination);
  humGain = context.createGain();
  humGain.gain.value = 0.5;
  const filter = context.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  humGain.connect(filter);
  filter.connect(master);
  // Two low voices a fifth apart, breathing very slowly in and out.
  for (const [frequency, gainValue] of [[98, 0.05], [147, 0.035], [196, 0.018]]) {
    const voice = context.createOscillator();
    voice.type = 'sine';
    voice.frequency.value = frequency;
    const voiceGain = context.createGain();
    voiceGain.gain.value = gainValue;
    voice.connect(voiceGain);
    voiceGain.connect(humGain);
    voice.start();
  }
  const swell = context.createOscillator();
  swell.type = 'sine';
  swell.frequency.value = 0.07;
  const swellGain = context.createGain();
  swellGain.gain.value = 0.16;
  swell.connect(swellGain);
  swellGain.connect(humGain.gain);
  swell.start();
  chimeBus = context.createGain();
  chimeBus.gain.value = 1;
  chimeBus.connect(master);
  return context;
}

/** Start the hum after the player's first gesture (browsers need one). */
export function startHum() {
  ensureContext();
  if (context.state === 'suspended') void context.resume();
}

/** The dusk deepens, so the hum quiets: progress 0 is the opening, 1 is night. */
export function setHush(progress) {
  const clamped = Math.min(1, Math.max(0, progress));
  level = VOLUME_START + (VOLUME_END - VOLUME_START) * clamped;
  if (context !== null && !muted) {
    context.resume().catch(() => {});
    humGain.gain.setTargetAtTime(level, context.currentTime, 0.8);
  }
}

/** One soft two-note chime, quieter with each ring, for a ring settling home. */
export function chime(ringIndex) {
  if (context === null || muted) return;
  const now = context.currentTime;
  const notes = [523.25, 392.0];
  const base = 0.055 - ringIndex * 0.012;
  for (let i = 0; i < notes.length; i += 1) {
    const tone = context.createOscillator();
    tone.type = 'sine';
    tone.frequency.value = notes[i];
    const gain = context.createGain();
    const at = now + i * 0.22;
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.008, base), at + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 1.4);
    tone.connect(gain);
    gain.connect(chimeBus);
    tone.start(at);
    tone.stop(at + 1.5);
  }
}

export function toggleMute() {
  muted = !muted;
  if (context !== null) {
    const target = muted ? 0.0001 : level;
    humGain.gain.setTargetAtTime(target, context.currentTime, 0.3);
  }
  return muted;
}

export function isMuted() {
  return muted;
}
