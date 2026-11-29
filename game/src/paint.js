// Painting Lullock: a quiet night meadow, the three hoops of the lock, and
// the breathing circle that closes the night. Everything is drawn with
// canvas paths — no images, no fonts fetched from anywhere — in a soft,
// low-contrast palette that stays readable as the dusk deepens over it.
import { HONEY, HOOP_BAND, HOOP_EDGE, HOOP_RADII, HOOP_WASH, MIST, PALE, PALE_SOFT, SIGILS, SKY_TONES, STAGE } from './config.js';
import { STAGE_BREATHING, STAGE_GOODNIGHT, STAGE_OPENING, breathFullness } from './session.js';
import { SLOT_ARC, TAU } from './rings.js';
const HUB = { x: STAGE.width / 2, y: STAGE.height / 2 + 40 };
function seededRandom(seed) {
	let state = seed >>> 0;
	return () => {
		state |= 0;
		state = (state + 0x6d2b79f5) | 0;
		let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
		mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
		return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
	};
} // seededRandom
const skySeed = seededRandom(20261128);
const SKY_STARS = Array.from({ length: 90 }, () => ({ x: skySeed() * STAGE.width, y: skySeed() * STAGE.height * 0.55, r: 0.6 + skySeed() * 1.5, twinkle: skySeed() * TAU }));
const flySeed = seededRandom(77);
const DRIFTERS = Array.from({ length: 14 }, (_, i) => ({ x: flySeed() * STAGE.width, y: STAGE.height * 0.55 + flySeed() * STAGE.height * 0.35, phase: i * 0.9, speed: 0.12 + flySeed() * 0.1 }));
function paintSigil(ctx, kind, x, y, size, colour) {
	ctx.save();
	ctx.translate(x, y);
	ctx.strokeStyle = colour;
	ctx.fillStyle = colour;
	ctx.lineWidth = Math.max(1.4, size * 0.11);
	ctx.lineCap = 'round';
	ctx.lineJoin = 'round';
	if (kind === 'crescent') {
		ctx.beginPath();
		ctx.arc(0, 0, size, Math.PI * 0.35, Math.PI * 1.65);
		ctx.arc(size * 0.45, -size * 0.18, size * 0.82, Math.PI * 1.55, Math.PI * 0.45, true);
		ctx.closePath();
		ctx.fill();
	} else if (kind === 'star') {
		ctx.beginPath();
		for (let point = 0; point < 10; point += 1) {
			const reach = point % 2 === 0 ? size : size * 0.45;
			const angle = -Math.PI / 2 + (point * Math.PI) / 5;
			if (point === 0) { ctx.moveTo(Math.cos(angle) * reach, Math.sin(angle) * reach); } // paintSigil
			else { ctx.lineTo(Math.cos(angle) * reach, Math.sin(angle) * reach); } // paintSigil
		} // paintSigil
		ctx.closePath();
		ctx.fill();
	} else if (kind === 'cloud') {
		ctx.beginPath();
		ctx.arc(-size * 0.45, size * 0.15, size * 0.42, 0, TAU);
		ctx.arc(0, -size * 0.25, size * 0.55, 0, TAU);
		ctx.arc(size * 0.5, size * 0.15, size * 0.42, 0, TAU);
		ctx.fill();
		ctx.fillRect(-size * 0.85, size * 0.1, size * 1.7, size * 0.42);
	} else if (kind === 'feather') {
		ctx.beginPath();
		ctx.ellipse(0, 0, size * 0.42, size * 0.95, -0.5, 0, TAU);
		ctx.fill();
		ctx.strokeStyle = SKY_TONES.top;
		ctx.beginPath();
		ctx.moveTo(size * 0.28, -size * 0.85);
		ctx.lineTo(-size * 0.3, size * 0.9);
		ctx.stroke();
	} else if (kind === 'droplet') {
		ctx.beginPath();
		ctx.moveTo(0, -size);
		ctx.bezierCurveTo(size * 0.8, -size * 0.1, size * 0.75, size * 0.55, 0, size * 0.8);
		ctx.bezierCurveTo(-size * 0.75, size * 0.55, -size * 0.8, -size * 0.1, 0, -size);
		ctx.fill();
	} else if (kind === 'leaf') {
		ctx.beginPath();
		ctx.moveTo(0, -size);
		ctx.bezierCurveTo(size * 0.9, -size * 0.3, size * 0.7, size * 0.8, 0, size);
		ctx.bezierCurveTo(-size * 0.7, size * 0.8, -size * 0.9, -size * 0.3, 0, -size);
		ctx.fill();
		ctx.strokeStyle = SKY_TONES.top;
		ctx.beginPath();
		ctx.moveTo(0, -size * 0.8);
		ctx.lineTo(0, size * 0.85);
		ctx.stroke();
	} else if (kind === 'shell') {
		ctx.beginPath();
		ctx.arc(0, size * 0.25, size * 0.85, Math.PI, 0);
		ctx.closePath();
		ctx.fill();
		for (let rib = -2; rib <= 2; rib += 1) {
			ctx.strokeStyle = SKY_TONES.top;
			ctx.beginPath();
			ctx.moveTo(0, size * 0.2);
			ctx.lineTo(rib * size * 0.38, -size * 0.55);
			ctx.stroke();
		} // paintSigil
	} else {
		ctx.beginPath();
		ctx.moveTo(0, -size);
		ctx.bezierCurveTo(size * 0.45, -size * 0.4, size * 0.35, size * 0.1, 0, size * 0.25);
		ctx.bezierCurveTo(-size * 0.35, size * 0.1, -size * 0.45, -size * 0.4, 0, -size);
		ctx.fill();
		ctx.fillRect(-size * 0.42, size * 0.38, size * 0.84, size * 0.6);
	} // paintSigil
	ctx.restore();
} // paintSigil
function paintSky(ctx, time, dusk) {
	const wash = ctx.createLinearGradient(0, 0, 0, STAGE.height);
	wash.addColorStop(0, SKY_TONES.top);
	wash.addColorStop(0.55, SKY_TONES.middle);
	wash.addColorStop(0.82, SKY_TONES.horizon);
	wash.addColorStop(1, SKY_TONES.nearHill);
	ctx.fillStyle = wash;
	ctx.fillRect(0, 0, STAGE.width, STAGE.height);
	for (const star of SKY_STARS) {
		const shine = 0.35 + 0.3 * Math.sin(time * 0.4 + star.twinkle) + dusk * 0.35;
		ctx.fillStyle = `rgba(242, 233, 213, ${Math.max(0.08, Math.min(0.9, shine))})`;
		ctx.beginPath();
		ctx.arc(star.x, star.y, star.r, 0, TAU);
		ctx.fill();
	} // paintSky
	const halo = ctx.createRadialGradient(150, 120, 8, 150, 120, 90);
	halo.addColorStop(0, 'rgba(242, 233, 213, 0.85)');
	halo.addColorStop(0.35, 'rgba(242, 233, 213, 0.22)');
	halo.addColorStop(1, 'rgba(242, 233, 213, 0)');
	ctx.fillStyle = halo;
	ctx.beginPath();
	ctx.arc(150, 120, 90, 0, TAU);
	ctx.fill();
	ctx.fillStyle = '#f2e9d5';
	ctx.beginPath();
	ctx.arc(150, 120, 34, 0, TAU);
	ctx.fill();
	ctx.fillStyle = 'rgba(35, 38, 77, 0.25)';
	ctx.beginPath();
	ctx.arc(140, 112, 7, 0, TAU);
	ctx.arc(160, 130, 5, 0, TAU);
	ctx.fill();
} // paintSky
function paintFox(ctx) {
	ctx.save();
	ctx.translate(1050, 742);
	ctx.fillStyle = '#8a5a3c';
	ctx.beginPath();
	ctx.ellipse(0, 0, 52, 20, -0.08, 0, TAU);
	ctx.fill();
	ctx.beginPath();
	ctx.ellipse(-38, -16, 26, 16, -0.5, 0, TAU);
	ctx.fill();
	ctx.beginPath();
	ctx.moveTo(-58, -30);
	ctx.lineTo(-50, -52);
	ctx.lineTo(-40, -32);
	ctx.closePath();
	ctx.fill();
	ctx.fillStyle = '#e8c98a';
	ctx.beginPath();
	ctx.ellipse(34, 6, 30, 12, 0.5, 0, TAU);
	ctx.fill();
	ctx.strokeStyle = 'rgba(242, 233, 213, 0.5)';
	ctx.lineWidth = 1.4;
	ctx.beginPath();
	ctx.arc(-40, -14, 4, Math.PI * 1.1, Math.PI * 1.9);
	ctx.stroke();
	ctx.restore();
} // paintFox
function paintMeadow(ctx, time, dusk) {
	ctx.fillStyle = SKY_TONES.farHill;
	ctx.beginPath();
	ctx.moveTo(0, 640);
	ctx.bezierCurveTo(300, 600, 600, 668, 900, 632);
	ctx.bezierCurveTo(1080, 612, 1200, 648, 1280, 636);
	ctx.lineTo(1280, 800);
	ctx.lineTo(0, 800);
	ctx.closePath();
	ctx.fill();
	ctx.fillStyle = SKY_TONES.nearHill;
	ctx.beginPath();
	ctx.moveTo(0, 700);
	ctx.bezierCurveTo(260, 668, 560, 716, 820, 690);
	ctx.bezierCurveTo(1020, 672, 1180, 706, 1280, 694);
	ctx.lineTo(1280, 800);
	ctx.lineTo(0, 800);
	ctx.closePath();
	ctx.fill();
	for (const fly of DRIFTERS) {
		const x = fly.x + Math.sin(time * fly.speed + fly.phase) * 26;
		const y = fly.y + Math.cos(time * fly.speed * 0.7 + fly.phase) * 12;
		const alpha = (0.25 + 0.45 * (0.5 + 0.5 * Math.sin(time * 0.5 + fly.phase))) * (1 - dusk * 0.4);
		ctx.fillStyle = `rgba(232, 201, 138, ${alpha.toFixed(3)})`;
		ctx.beginPath();
		ctx.arc(x, y, 3, 0, TAU);
		ctx.fill();
	} // paintMeadow
	paintFox(ctx);
} // paintMeadow
function paintHoops(ctx, hoops, chosen, stage) {
	for (const hoop of hoops) {
		const radius = hoop.radius;
		ctx.save();
		ctx.beginPath();
		ctx.arc(HUB.x, HUB.y, radius + HOOP_BAND / 2, 0, TAU);
		ctx.arc(HUB.x, HUB.y, radius - HOOP_BAND / 2, 0, TAU, true);
		ctx.fillStyle = HOOP_WASH;
		ctx.fill();
		ctx.strokeStyle = hoop.home ? `rgba(232, 201, 138, ${0.45 + hoop.shine * 0.4})` : HOOP_EDGE;
		ctx.lineWidth = hoop.slot === chosen && stage !== STAGE_GOODNIGHT ? 2.4 : 1.2;
		ctx.stroke();
		for (let slot = 0; slot < SIGILS.length; slot += 1) {
			const angle = hoop.turn + slot * SLOT_ARC;
			const x = HUB.x + Math.cos(angle) * radius;
			const y = HUB.y + Math.sin(angle) * radius;
			const kind = hoop.sigils[slot];
			const isHome = kind === hoop.homeSigil;
			const colour = hoop.home && isHome ? HONEY : PALE_SOFT;
			paintSigil(ctx, kind, x, y, 15, colour);
			if (isHome && hoop.home) {
				ctx.strokeStyle = `rgba(232, 201, 138, ${0.5 + hoop.shine * 0.4})`;
				ctx.lineWidth = 1.6;
				ctx.beginPath();
				ctx.arc(x, y, 22, 0, TAU);
				ctx.stroke();
			} // paintHoops
		} // paintHoops
		ctx.restore();
	} // paintHoops
	const markerY = HUB.y - HOOP_RADII[0] - HOOP_BAND / 2 - 26;
	paintSigil(ctx, 'crescent', HUB.x, markerY, 15, HONEY);
} // paintHoops
function paintWords(ctx, night, hoops) {
	ctx.textAlign = 'center';
	ctx.fillStyle = PALE;
	ctx.font = '300 34px Georgia, serif';
	ctx.fillText('Lullock', HUB.x, 72);
	ctx.fillStyle = PALE_SOFT;
	ctx.font = 'italic 300 17px Georgia, serif';
	if (night.stage === STAGE_OPENING) {
		ctx.fillText('one slow puzzle, to dim you to sleep', HUB.x, 102);
		ctx.fillText('drag a ring to turn it · arrow keys turn the chosen ring', HUB.x, 742);
	} else if (night.stage === STAGE_BREATHING || night.stage === STAGE_GOODNIGHT) {
		ctx.fillText('the lock is open — nothing left to solve', HUB.x, 102);
	} else {
		const resting = hoops.filter((hoop) => hoop.home).length;
		const lines = ['turn slowly, nothing is waiting', 'one ring rests — the dusk deepens', 'two rings rest — nearly night', 'the lock is opening…'];
		ctx.fillText(lines[resting], HUB.x, 102);
		ctx.fillText('drag a ring · ← → turn · tab chooses a ring', HUB.x, 742);
	} // paintWords
} // paintWords
function paintBreathing(ctx, night) {
	const fullness = breathFullness(night);
	const radius = 84 + fullness * 92;
	const glow = ctx.createRadialGradient(HUB.x, HUB.y, 10, HUB.x, HUB.y, radius + 70);
	glow.addColorStop(0, `rgba(207, 227, 216, ${0.16 + fullness * 0.14})`);
	glow.addColorStop(1, 'rgba(207, 227, 216, 0)');
	ctx.fillStyle = glow;
	ctx.beginPath();
	ctx.arc(HUB.x, HUB.y, radius + 70, 0, TAU);
	ctx.fill();
	ctx.strokeStyle = MIST;
	ctx.lineWidth = 2;
	ctx.beginPath();
	ctx.arc(HUB.x, HUB.y, radius, 0, TAU);
	ctx.stroke();
	ctx.fillStyle = `rgba(207, 227, 216, ${0.28 + fullness * 0.2})`;
	ctx.beginPath();
	ctx.arc(HUB.x, HUB.y, radius * 0.82, 0, TAU);
	ctx.fill();
	ctx.fillStyle = PALE;
	ctx.textAlign = 'center';
	ctx.font = '300 30px Georgia, serif';
	const word = night.breathStep === 'in' ? 'breathe in…' : night.breathStep === 'out' ? '…breathe out' : 'hold, softly';
	ctx.fillText(word, HUB.x, HUB.y - radius - 34);
	ctx.fillStyle = PALE_SOFT;
	ctx.font = 'italic 300 17px Georgia, serif';
	ctx.fillText('three slow breaths, then sleep', HUB.x, HUB.y + radius + 44);
	for (let i = 0; i < 3; i += 1) {
		ctx.fillStyle = i < night.breathsTaken ? MIST : 'rgba(207, 227, 216, 0.3)';
		ctx.beginPath();
		ctx.arc(HUB.x - 26 + i * 26, HUB.y + radius + 76, 5, 0, TAU);
		ctx.fill();
	} // paintBreathing
} // paintBreathing
function paintGoodnight(ctx) {
	ctx.fillStyle = PALE;
	ctx.textAlign = 'center';
	ctx.font = '300 40px Georgia, serif';
	ctx.fillText('goodnight', HUB.x, HUB.y - 20);
	ctx.fillStyle = PALE_SOFT;
	ctx.font = 'italic 300 19px Georgia, serif';
	ctx.fillText('the lock is open, the night is quiet — sleep well', HUB.x, HUB.y + 22);
} // paintGoodnight
export function paintFrame(ctx, night, hoops, time) {
	ctx.clearRect(0, 0, STAGE.width, STAGE.height);
	paintSky(ctx, time, night.dusk);
	paintMeadow(ctx, time, night.dusk);
	if (night.stage === STAGE_BREATHING) { paintBreathing(ctx, night); } // paintFrame
	else if (night.stage === STAGE_GOODNIGHT) { paintGoodnight(ctx); } // paintFrame
	else { paintHoops(ctx, hoops, night.chosen, night.stage); } // paintFrame
	paintWords(ctx, night, hoops);
	if (night.dusk > 0.001) {
		ctx.fillStyle = `rgba(12, 14, 38, ${night.dusk.toFixed(3)})`;
		ctx.fillRect(0, 0, STAGE.width, STAGE.height);
	} // paintFrame
} // paintFrame
