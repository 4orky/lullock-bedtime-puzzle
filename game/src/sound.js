// Lullock's sound: a single soft hum that only ever gets quieter, plus one
// soft chime each time a hoop comes home. No melody to follow, no beat to
// keep — just a low drone that fades as the night deepens, and a bell.
import { HUM_FROM, HUM_TO } from './config.js';
let audio = null;
let humBus = null;
let bellBus = null;
let silent = false;
let loudness = HUM_FROM;
function openAudio() {
	if (audio !== null) { return audio; } // openAudio
	const AudioContextClass = window.AudioContext ?? window.webkitAudioContext;
	audio = new AudioContextClass();
	const master = audio.createGain();
	master.gain.value = loudness;
	master.connect(audio.destination);
	humBus = audio.createGain();
	humBus.gain.value = 0.5;
	const filter = audio.createBiquadFilter();
	filter.type = 'lowpass';
	filter.frequency.value = 420;
	humBus.connect(filter);
	filter.connect(master);
	for (const [frequency, gainValue] of [[98, 0.05], [147, 0.035], [196, 0.018]]) {
		const voice = audio.createOscillator();
		voice.type = 'sine';
		voice.frequency.value = frequency;
		const voiceGain = audio.createGain();
		voiceGain.gain.value = gainValue;
		voice.connect(voiceGain);
		voiceGain.connect(humBus);
		voice.start();
	} // openAudio
	const swell = audio.createOscillator();
	swell.type = 'sine';
	swell.frequency.value = 0.07;
	const swellGain = audio.createGain();
	swellGain.gain.value = 0.16;
	swell.connect(swellGain);
	swellGain.connect(humBus.gain);
	swell.start();
	bellBus = audio.createGain();
	bellBus.gain.value = 1;
	bellBus.connect(master);
	return audio;
} // openAudio
export function beginHum() {
	openAudio();
	if (audio.state === 'suspended') { void audio.resume(); } // beginHum
} // beginHum
export function setQuiet(progress) {
	const clamped = Math.min(1, Math.max(0, progress));
	loudness = HUM_FROM + (HUM_TO - HUM_FROM) * clamped;
	if (audio !== null && !silent) {
		audio.resume().catch(() => {});
		humBus.gain.setTargetAtTime(loudness, audio.currentTime, 0.8);
	} // setQuiet
} // setQuiet
export function ringChime(hoopSlot) {
	if (audio === null || silent) { return; } // ringChime
	const now = audio.currentTime;
	const notes = [523.25, 392.0];
	const base = 0.055 - hoopSlot * 0.012;
	for (let i = 0; i < notes.length; i += 1) {
		const tone = audio.createOscillator();
		tone.type = 'sine';
		tone.frequency.value = notes[i];
		const gain = audio.createGain();
		const at = now + i * 0.22;
		gain.gain.setValueAtTime(0.0001, at);
		gain.gain.exponentialRampToValueAtTime(Math.max(0.008, base), at + 0.06);
		gain.gain.exponentialRampToValueAtTime(0.0001, at + 1.4);
		tone.connect(gain);
		gain.connect(bellBus);
		tone.start(at);
		tone.stop(at + 1.5);
	} // ringChime
} // ringChime
export function flipMute() {
	silent = !silent;
	if (audio !== null) {
		const target = silent ? 0.0001 : loudness;
		humBus.gain.setTargetAtTime(target, audio.currentTime, 0.3);
	} // flipMute
	return silent;
} // flipMute
export function mutedNow() {
	return silent;
} // mutedNow
