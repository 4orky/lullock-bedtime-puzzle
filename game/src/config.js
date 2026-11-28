// Lullock's fixed numbers: the look of the night, the pace of the turn,
// and the shape of the breathing cue. Nothing here is a score or a timer.
export const VIEW = { width: 1280, height: 800 };

export const SKY = {
  top: '#23264d',
  middle: '#3a3560',
  horizon: '#7d6a8c',
  hill: '#1c1f3d',
  hillFar: '#262a4e',
};

export const INK = '#f2e9d5';
export const INK_DIM = 'rgba(242, 233, 213, 0.62)';
export const RING_LINE = 'rgba(242, 233, 213, 0.28)';
export const RING_FILL = 'rgba(38, 40, 76, 0.55)';
export const GOLD = '#e8c98a';
export const BREATH = '#cfe3d8';

// Three rings, outside in. Each ring carries eight sleep glyphs around it.
export const RING_RADII = [230, 168, 106];
export const RING_WIDTH = 52;
export const GLYPH_KINDS = [
  'crescent', 'star', 'cloud', 'feather', 'droplet', 'leaf', 'shell', 'candle',
];

// The glyph each ring must bring to the crescent marker at the top.
export const TARGET_KIND = ['crescent', 'star', 'cloud'];

// How close a ring must be to settle, and how gently it turns.
export const SNAP_DEGREES = 7;
export const DRAG_EASE = 0.16;
export const KEY_STEP_DEGREES = 2.5;
export const MAX_TURN_DEGREES_PER_FRAME = 1.6;

// Dimming: the dusk deepens as rings settle. Volume follows the same curve.
export const DIM_START = 0.0;
export const DIM_END = 0.58;
export const VOLUME_START = 0.9;
export const VOLUME_END = 0.16;

// The closing breathing cue: three slow breaths, in and out.
export const BREATHS = 3;
export const BREATHE_IN_SECONDS = 4;
export const HOLD_SECONDS = 1;
export const BREATHE_OUT_SECONDS = 4;
export const SETTLE_PAUSE_SECONDS = 1.4;
