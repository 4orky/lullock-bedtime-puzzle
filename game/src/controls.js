// Hands on the lock: dragging a hoop turns it, arrow keys nudge the chosen
// hoop, Tab picks another hoop. Every movement is damped and capped, so
// even a hurried hand can only turn the lock slowly — that is the point.
import { hoopNear, keyTurn, turnHoop } from './rings.js';
import { STAGE } from './config.js';
import { STAGE_TURNING } from './session.js';
const HUB = { x: STAGE.width / 2, y: STAGE.height / 2 + 40 };
const DRAG_SOFTEN = 0.55;
export function wireHands(canvas, night, hoops) {
	let dragging = null;
	let lastAngle = 0;
	function pointerPolar(event) {
		const rect = canvas.getBoundingClientRect();
		const x = ((event.clientX - rect.left) / rect.width) * STAGE.width;
		const y = ((event.clientY - rect.top) / rect.height) * STAGE.height;
		const dx = x - HUB.x;
		const dy = y - HUB.y;
		return { angle: Math.atan2(dy, dx), distance: Math.hypot(dx, dy) };
	} // wireHands
	canvas.addEventListener('pointerdown', (event) => {
		if (night.stage !== STAGE_TURNING) { return; } // wireHands
		const point = pointerPolar(event);
		const hoop = hoopNear(hoops, point.distance);
		if (hoop === null || hoop.home) { return; } // wireHands
		dragging = hoop;
		night.chosen = hoop.slot;
		lastAngle = point.angle;
		canvas.setPointerCapture(event.pointerId);
	});
	canvas.addEventListener('pointermove', (event) => {
		if (dragging === null) { return; } // wireHands
		const point = pointerPolar(event);
		let delta = point.angle - lastAngle;
		if (delta > Math.PI) { delta -= Math.PI * 2; } // wireHands
		if (delta < -Math.PI) { delta += Math.PI * 2; } // wireHands
		lastAngle = point.angle;
		turnHoop(dragging, delta * DRAG_SOFTEN);
	});
	function endDrag() {
		dragging = null;
	} // wireHands
	canvas.addEventListener('pointerup', endDrag);
	canvas.addEventListener('pointercancel', endDrag);
	window.addEventListener('keydown', (event) => {
		if (night.stage !== STAGE_TURNING) { return; } // wireHands
		if (event.key === 'Tab') {
			event.preventDefault();
			const direction = event.shiftKey ? -1 : 1;
			let next = night.chosen;
			for (let tries = 0; tries < hoops.length; tries += 1) {
				next = (next + direction + hoops.length) % hoops.length;
				if (!hoops[next].home) { break; } // wireHands
			} // wireHands
			night.chosen = next;
			return;
		} // wireHands
		if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') { return; } // wireHands
		event.preventDefault();
		const hoop = hoops[night.chosen];
		if (hoop === undefined || hoop.home) { return; } // wireHands
		keyTurn(hoop, event.key === 'ArrowRight' ? 1 : -1);
	});
} // wireHands
