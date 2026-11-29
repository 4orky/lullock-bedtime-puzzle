// Lullock's fixed numbers, rewritten for the authorship pass: the night's
// colours, the lock's geometry, how gently it turns, how the dusk deepens,
// and the shape of the breathing close. Nothing in here counts or times
// anything — there is no score and no clock in this game, by design.
// Every value below is a design constant the game reads, never a secret.
export const STAGE = { width: 1280, height: 800 };
export const SKY_TONES = { top: '#23264d', middle: '#3a3560', horizon: '#7d6a8c', farHill: '#262a4e', nearHill: '#1c1f3d' };
export const PALE = '#f2e9d5';
export const PALE_SOFT = 'rgba(242, 233, 213, 0.62)';
export const HOOP_EDGE = 'rgba(242, 233, 213, 0.28)';
export const HOOP_WASH = 'rgba(38, 40, 76, 0.55)';
export const HONEY = '#e8c98a';
export const MIST = '#cfe3d8';
// The three hoops, outermost first, each carrying eight sleep sigils.
export const HOOP_RADII = [230, 168, 106];
export const HOOP_BAND = 52;
export const SIGILS = ['crescent', 'star', 'cloud', 'feather', 'droplet', 'leaf', 'shell', 'candle'];
// Which sigil each hoop must carry up to the crescent marker overhead.
export const HOME_SIGIL = ['crescent', 'star', 'cloud'];
// A hoop counts as home when it is this close, and only ever turns slowly.
export const SETTLE_ARC = 7;
export const EASE = 0.16;
export const KEY_ARC = 2.5;
export const TURN_CAP = 1.6;
export const SLOW_HAND_ARC = 2;
// The dusk deepens and the hum fades along the same curve as hoops rest.
export const DUSK_FROM = 0.0;
export const DUSK_TO = 0.58;
export const HUM_FROM = 0.9;
export const HUM_TO = 0.16;
// The closing cue: three unhurried breaths, in, hold, out.
export const BREATH_COUNT = 3;
export const IN_SECONDS = 4;
export const PAUSE_SECONDS = 1;
export const OUT_SECONDS = 4;
export const REST_SECONDS = 1.4;
