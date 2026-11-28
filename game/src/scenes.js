// The screenshot scenes behind ?shot=cover|settling|dusk|breathe.
// Each one sets the real session to a real moment — a fresh lock, one ring
// resting, the whole lock open at deep dusk, the closing breathing cue —
// so every screenshot is a frame the game itself can reach, with the same
// seed every time.
import { PHASE_BREATHING, PHASE_TURNING } from './session.js';

function settleRingAtOnce(rings, index) {
  const ring = rings[index];
  ring.angle = ring.targetAngle;
  ring.resting = ring.targetAngle;
  ring.settled = true;
  ring.glow = 0.8;
}

/** Put `session` + `rings` into the named scene. */
export function stageScene(name, session, rings) {
  session.phase = PHASE_TURNING;
  session.dim = 0;
  session.hush = 0;
  session.settleTimer = 0;
  session.breathClock = 0;
  session.breathsDone = 0;
  session.breathPhase = 'in';
  if (name === 'settling') {
    settleRingAtOnce(rings, 2);
    session.dim = 0.24;
    session.hush = 0.33;
    return;
  }
  if (name === 'dusk') {
    for (let i = 0; i < rings.length; i += 1) settleRingAtOnce(rings, i);
    session.dim = 0.58;
    session.hush = 1;
    session.settleTimer = 0.6;
    return;
  }
  if (name === 'breathe') {
    for (let i = 0; i < rings.length; i += 1) settleRingAtOnce(rings, i);
    session.phase = PHASE_BREATHING;
    session.dim = 0.58;
    session.hush = 1;
    // Midway through the first slow breath in, the circle wide and calm.
    session.breathClock = 2.6;
    session.breathPhase = 'in';
    session.breathsDone = 0;
    return;
  }
  // cover: the bright opening, rings turned away from home.
}
