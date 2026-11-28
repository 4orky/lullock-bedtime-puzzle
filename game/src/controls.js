// Hands on the lock: dragging a ring turns it, arrow keys nudge the chosen
// ring, Tab chooses another ring. Every movement is damped and capped, so
// even a hurried hand can only turn the lock slowly.
import { keyStep, nudgeRing, ringAtDistance } from './rings.js';
import { VIEW } from './config.js';

const CENTRE = { x: VIEW.width / 2, y: VIEW.height / 2 + 40 };

export function attachControls(canvas, session, rings, onSettled) {
  let dragging = null;
  let lastAngle = 0;

  function pointAngle(event) {
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * VIEW.width;
    const y = ((event.clientY - rect.top) / rect.height) * VIEW.height;
    return {
      angle: Math.atan2(y - CENTRE.y, x - CENTRE.x),
      distance: Math.hypot(x - CENTRE.x, y - CENTRE.y),
    };
  }

  canvas.addEventListener('pointerdown', (event) => {
    if (session.phase !== 'turning') return;
    const point = pointAngle(event);
    const ring = ringAtDistance(rings, point.distance);
    if (ring === null || ring.settled) return;
    dragging = ring;
    session.selected = ring.index;
    lastAngle = point.angle;
    canvas.setPointerCapture(event.pointerId);
  });

  canvas.addEventListener('pointermove', (event) => {
    if (dragging === null) return;
    const point = pointAngle(event);
    let delta = point.angle - lastAngle;
    if (delta > Math.PI) delta -= Math.PI * 2;
    if (delta < -Math.PI) delta += Math.PI * 2;
    lastAngle = point.angle;
    nudgeRing(dragging, delta * 0.55);
  });

  function endDrag() {
    dragging = null;
  }
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  window.addEventListener('keydown', (event) => {
    if (session.phase !== 'turning') return;
    if (event.key === 'Tab') {
      event.preventDefault();
      const direction = event.shiftKey ? -1 : 1;
      let next = session.selected;
      for (let tries = 0; tries < rings.length; tries += 1) {
        next = (next + direction + rings.length) % rings.length;
        if (!rings[next].settled) break;
      }
      session.selected = next;
      return;
    }
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const ring = rings[session.selected];
    if (ring === undefined || ring.settled) return;
    keyStep(ring, event.key === 'ArrowRight' ? 1 : -1);
  });

  void onSettled;
}
