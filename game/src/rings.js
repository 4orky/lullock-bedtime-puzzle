// The three hoops of the lock: their turns, their sigils, and the slow,
// damped way they move and come to rest. A hoop never spins fast and never
// snaps suddenly; it eases home when it is close, and then it stays put.
// A fast fling sails straight past home — only a slow hand is caught.
import { EASE, HOME_SIGIL, HOOP_RADII, KEY_ARC, SETTLE_ARC, SIGILS, SLOW_HAND_ARC, TURN_CAP } from './config.js';
const TAU = 2 * Math.PI;
const SLOT_ARC = TAU / SIGILS.length;
const START_CLEARANCE_DEGREES = 55;
const PICK_RADIUS = 34;
function foldAngle(angle) {
	let folded = angle % TAU;
	if (folded > Math.PI) { folded -= TAU; } // foldAngle
	if (folded < -Math.PI) { folded += TAU; } // foldAngle
	return folded;
} // foldAngle
function toRadians(degrees) {
	return (degrees * Math.PI) / 180;
} // toRadians
export function buildHoops(random) {
	return HOOP_RADII.map((radius, slot) => {
		const homeSigil = HOME_SIGIL[slot];
		const homeAngle = -Math.PI / 2 - SIGILS.indexOf(homeSigil) * SLOT_ARC;
		let opening = random() * TAU;
		while (Math.abs(foldAngle(opening - homeAngle)) < toRadians(START_CLEARANCE_DEGREES)) { opening = random() * TAU; } // buildHoops
		return { slot, radius, sigils: [...SIGILS], homeSigil, homeAngle, turn: opening, rest: opening, home: false, shine: 0, lastTurn: opening };
	});
} // buildHoops
export function turnHoop(hoop, delta) {
	if (hoop.home) { return; } // turnHoop
	const cap = toRadians(TURN_CAP);
	const capped = Math.min(cap, Math.max(-cap, delta));
	hoop.rest = foldAngle(hoop.rest + capped);
} // turnHoop
export function advanceHoops(hoops, onRest) {
	for (const hoop of hoops) {
		if (hoop.home) {
			hoop.shine = Math.min(1, hoop.shine + 0.02);
			continue;
		} // advanceHoops
		const gap = foldAngle(hoop.rest - hoop.turn);
		hoop.turn = foldAngle(hoop.turn + gap * EASE);
		const moved = Math.abs(foldAngle(hoop.turn - hoop.lastTurn));
		hoop.lastTurn = hoop.turn;
		const wayHome = foldAngle(hoop.homeAngle - hoop.turn);
		const nearEnough = Math.abs(wayHome) < toRadians(SETTLE_ARC);
		const slowEnough = moved < toRadians(SLOW_HAND_ARC);
		if (nearEnough && slowEnough) {
			hoop.turn = hoop.homeAngle;
			hoop.rest = hoop.homeAngle;
			hoop.home = true;
			hoop.shine = 0.4;
			onRest(hoop.slot);
		} // advanceHoops
	} // advanceHoops
} // advanceHoops
export function hoopNear(hoops, distance) {
	let closest = null;
	let closestGap = Infinity;
	for (const hoop of hoops) {
		const gap = Math.abs(distance - hoop.radius);
		if (gap < closestGap) {
			closestGap = gap;
			closest = hoop;
		} // hoopNear
	} // hoopNear
	return closestGap <= PICK_RADIUS ? closest : null;
} // hoopNear
export function keyTurn(hoop, direction) {
	turnHoop(hoop, direction * toRadians(KEY_ARC));
} // keyTurn
export function restProgress(hoops) {
	let total = 0;
	for (const hoop of hoops) {
		if (hoop.home) {
			total += 1;
			continue;
		} // restProgress
		const wayHome = Math.abs(foldAngle(hoop.homeAngle - hoop.turn));
		const nearness = 1 - Math.min(1, wayHome / (Math.PI / 2));
		total += nearness * nearness * 0.25;
	} // restProgress
	return total / hoops.length;
} // restProgress
export { SLOT_ARC, TAU, foldAngle };
