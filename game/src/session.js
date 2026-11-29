// One night of Lullock, from the first turn to the last breath. The night
// moves through opening, turning, breathing and goodnight, and nothing else
// moves it: there is no score, no timer and no fail state anywhere in this
// file. The only thing that advances is the dusk, and the only thing that
// ends the night is three slow breaths.
import { DUSK_FROM, DUSK_TO, IN_SECONDS, OUT_SECONDS, PAUSE_SECONDS, REST_SECONDS, BREATH_COUNT } from './config.js';
import { restProgress } from './rings.js';
export const STAGE_OPENING = 'opening';
export const STAGE_TURNING = 'turning';
export const STAGE_BREATHING = 'breathing';
export const STAGE_GOODNIGHT = 'goodnight';
export function newNight() {
	return { stage: STAGE_OPENING, dusk: DUSK_FROM, quiet: 0, restClock: 0, breathTime: 0, breathsTaken: 0, breathStep: 'in', chosen: 1 };
} // newNight
function breathSeconds() {
	return IN_SECONDS + PAUSE_SECONDS + OUT_SECONDS;
} // breathSeconds
export function advanceNight(night, hoops, dt) {
	const progress = restProgress(hoops);
	const duskGoal = DUSK_FROM + (DUSK_TO - DUSK_FROM) * progress;
	night.dusk += (duskGoal - night.dusk) * Math.min(1, dt * 0.5);
	if (night.dusk < duskGoal) { night.dusk = Math.min(duskGoal, night.dusk + dt * 0.02); } // advanceNight
	night.quiet = progress;
	if (night.stage === STAGE_TURNING && hoops.every((hoop) => hoop.home)) {
		night.restClock += dt;
		if (night.restClock >= REST_SECONDS) {
			night.stage = STAGE_BREATHING;
			night.breathTime = 0;
			night.breathsTaken = 0;
			night.breathStep = 'in';
		} // advanceNight
		return;
	} // advanceNight
	if (night.stage === STAGE_BREATHING) {
		night.breathTime += dt;
		const cycle = breathSeconds();
		const within = night.breathTime % cycle;
		if (within < IN_SECONDS) { night.breathStep = 'in'; } // advanceNight
		else if (within < IN_SECONDS + PAUSE_SECONDS) { night.breathStep = 'hold'; } // advanceNight
		else { night.breathStep = 'out'; } // advanceNight
		const finished = Math.floor(night.breathTime / cycle);
		if (finished >= BREATH_COUNT) {
			night.stage = STAGE_GOODNIGHT;
			night.breathsTaken = BREATH_COUNT;
		} else { night.breathsTaken = finished; } // advanceNight
	} // advanceNight
} // advanceNight
export function breathFullness(night) {
	if (night.stage !== STAGE_BREATHING) { return 0; } // breathFullness
	const cycle = breathSeconds();
	const within = night.breathTime % cycle;
	if (within < IN_SECONDS) {
		const t = within / IN_SECONDS;
		return t * t * (3 - 2 * t);
	} // breathFullness
	if (within < IN_SECONDS + PAUSE_SECONDS) { return 1; } // breathFullness
	const t = (within - IN_SECONDS - PAUSE_SECONDS) / OUT_SECONDS;
	const eased = t * t * (3 - 2 * t);
	return 1 - eased;
} // breathFullness
export function beginNight(night) {
	if (night.stage === STAGE_OPENING) { night.stage = STAGE_TURNING; } // beginNight
} // beginNight
export function restartNight(night, hoops, random) {
	const fresh = newNight();
	Object.assign(night, fresh);
	night.stage = STAGE_TURNING;
	for (let i = 0; i < hoops.length; i += 1) {
		const hoop = hoops[i];
		hoop.home = false;
		hoop.shine = 0;
		hoop.turn = random() * Math.PI * 2;
		hoop.rest = hoop.turn;
	} // restartNight
} // restartNight
