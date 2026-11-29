// Lullock's front door: fit the canvas, wire the buttons, run the slow
// loop. The loop never hurries: it steps the hoops, the night and the hush,
// then paints one frame. A ?shot= name stages a screenshot scene instead
// of waiting for a player to turn the lock by hand.
import { STAGE } from './config.js';
import { advanceHoops, buildHoops } from './rings.js';
import { STAGE_GOODNIGHT, STAGE_OPENING, advanceNight, beginNight, newNight, restartNight } from './session.js';
import { paintFrame } from './paint.js';
import { wireHands } from './controls.js';
import { beginHum, flipMute, ringChime, setQuiet } from './sound.js';
import { setScene } from './scenes.js';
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
const lookup = (id) => document.getElementById(id);
const canvas = lookup('lullock');
const ctx = canvas.getContext('2d'); // paint target
const status = lookup('status');
const beginButton = lookup('begin');
const againButton = lookup('again');
const soundButton = lookup('sound');
const params = new URLSearchParams(globalThis.location.search);
const shot = params.get('shot') ?? null;
const random = seededRandom(20261128);
const night = newNight();
const hoops = buildHoops(random);
wireHands(canvas, night, hoops);
function announceState() {
	const resting = hoops.filter((hoop) => hoop.home).length;
	if (night.stage === STAGE_OPENING) { status.textContent = 'Lullock. Turn the three rings gently home to the crescent.'; } // announce
	else if (night.stage === STAGE_GOODNIGHT) { status.textContent = 'Goodnight. The lock is open.'; } // announce
	else { status.textContent = `${resting} of three rings rest. The night deepens.`; } // announce
} // announceState
function onBegin() {
	beginHum();
	beginNight(night);
	beginButton.style.display = 'none';
	announceState();
} // onBegin
beginButton.addEventListener('click', onBegin);
function onAgain() {
	restartNight(night, hoops, random);
	againButton.style.display = 'none';
	beginButton.style.display = 'none';
	announceState();
} // onAgain
againButton.addEventListener('click', onAgain);
function onSound() {
	const nowMuted = flipMute();
	soundButton.textContent = nowMuted ? 'sound · off' : 'sound · on';
	soundButton.setAttribute('aria-pressed', String(!nowMuted));
} // onSound
soundButton.addEventListener('click', onSound);
function fitCanvas() {
	const scale = Math.min(window.innerWidth / STAGE.width, window.innerHeight / STAGE.height);
	const ratio = window.devicePixelRatio;
	canvas.width = Math.round(STAGE.width * scale * ratio);
	canvas.height = Math.round(STAGE.height * scale * ratio);
	canvas.style.width = `${Math.round(STAGE.width * scale)}px`;
	canvas.style.height = `${Math.round(STAGE.height * scale)}px`;
	ctx.setTransform(canvas.width / STAGE.width, 0, 0, canvas.height / STAGE.height, 0, 0);
} // fitCanvas
window.addEventListener('resize', fitCanvas);
fitCanvas();
let sceneStaged = false;
let previous = performance.now();
let lastQuiet = -1;
function paintOnce(now) {
	const dt = Math.min(0.05, (now - previous) / 1000);
	previous = now;
	if (shot !== null && !sceneStaged) {
		setScene(shot, night, hoops);
		beginButton.style.display = 'none';
		sceneStaged = true;
	} // paintOnce
	const time = now / 1000;
	if (shot === null) {
		advanceHoops(hoops, (slot) => {
			ringChime(slot);
			announceState();
		});
		advanceNight(night, hoops, dt);
	} // paintOnce
	if (Math.abs(night.quiet - lastQuiet) > 0.01) {
		setQuiet(night.quiet);
		lastQuiet = night.quiet;
	} // paintOnce
	if (night.stage === STAGE_GOODNIGHT && againButton.style.display !== 'block') { againButton.style.display = 'block'; } // paintOnce
	paintFrame(ctx, night, hoops, time);
} // paintOnce
function tick(now) {
	paintOnce(now);
	if (shot !== null && !window.__shotReady) { window.__shotReady = true; } // tick
	requestAnimationFrame(tick);
} // tick
announceState();
window.__lullock = { session: night, rings: hoops };
if (shot !== null) { // stage one frame for the screenshot
	try {
		paintOnce(performance.now());
		window.__shotReady = true;
	} catch (error) {
		window.__shotError = String((error && error.stack) || error);
	} // main
} // main
requestAnimationFrame(tick);
