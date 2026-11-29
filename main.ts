// Lullock's hand-in program, rewritten for the authorship pass (Node 22,
// standard library only). It gathers this repository's game/ and
// screenshots/ into the output directory and writes dossier.json there
// with the vendored make.fun dossier library, so the gate can check the
// entry and the judge can read it. Away from the grader, the output
// directory is whatever MAKEFUN_OUTPUT_DIR names — locally, for example:
//     MAKEFUN_OUTPUT_DIR=out node main.ts
// The game itself ships as plain static files: serve game/ and open its index.html.
import { cpSync as copyTree, existsSync as pathExists, mkdirSync as makeDir, rmSync as removeTree, writeFileSync as writeText } from 'node:fs';
import { join as joinPath } from 'node:path';
import { fileURLToPath as urlToPath } from 'node:url';
import { buildDossier } from "./vendor/makefun-game.ts";
const repoRoot = urlToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const gameOut = joinPath(outputDir, 'game');
const shotsOut = joinPath(outputDir, 'screenshots');
removeTree(outputDir, { recursive: true, force: true });
makeDir(gameOut, { recursive: true });
copyTree(joinPath(repoRoot, 'game'), gameOut, { recursive: true });
makeDir(shotsOut, { recursive: true });
if (pathExists(joinPath(repoRoot, 'screenshots'))) { copyTree(joinPath(repoRoot, 'screenshots'), shotsOut, { recursive: true }); } // main
const dossierCaps = { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, game_max_files: 993, game_max_bytes: 50331648, game_path_max_bytes: 1000 };
try { // hand the dossier over
	const dossierPath = joinPath(outputDir, 'dossier.json');
	writeText(dossierPath, buildDossier(outputDir, dossierCaps));
	console.log(`dossier.json written to ${dossierPath}`);
} catch (error) {
	const detail = error instanceof Error ? error.message : String(error);
	console.error(`main.ts: dossier.json was not written: ${detail}`);
	process.exitCode = 1;
} // main
