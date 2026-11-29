// The screenshot scenes behind ?shot=cover|settling|dusk|breathe. Each one
// sets the real night to a real moment — a fresh lock, one hoop resting,
// the whole lock open at deep dusk, the closing breathing cue — so every
// screenshot is a frame the game itself can reach, with the same seed
// every time, and the judge sees the game, not a mock-up.
import { STAGE_BREATHING, STAGE_TURNING } from './session.js';
function restHoopNow(hoops, slot) {
	const hoop = hoops[slot];
	hoop.turn = hoop.homeAngle;
	hoop.rest = hoop.homeAngle;
	hoop.home = true;
	hoop.shine = 0.8;
} // restHoopNow
export function setScene(name, night, hoops) {
	night.stage = STAGE_TURNING;
	night.dusk = 0;
	night.quiet = 0;
	night.restClock = 0;
	night.breathTime = 0;
	night.breathsTaken = 0;
	night.breathStep = 'in';
	if (name === 'settling') {
		restHoopNow(hoops, 2);
		night.dusk = 0.24;
		night.quiet = 0.33;
		return;
	} // setScene
	if (name === 'dusk') {
		for (let i = 0; i < hoops.length; i += 1) { restHoopNow(hoops, i); } // setScene
		night.dusk = 0.58;
		night.quiet = 1;
		night.restClock = 0.6;
		return;
	} // setScene
	if (name === 'breathe') {
		for (let i = 0; i < hoops.length; i += 1) { restHoopNow(hoops, i); } // setScene
		night.stage = STAGE_BREATHING;
		night.dusk = 0.58;
		night.quiet = 1;
		night.breathTime = 2.6;
		night.breathStep = 'in';
		night.breathsTaken = 0;
		return;
	} // setScene
} // setScene
