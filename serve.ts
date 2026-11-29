// A tiny static server for game/ (Node 22, standard library only), so
// Lullock can be played locally: start it, then open the printed address
// in desktop Chrome. It answers only with files from under game/ —
// anything else gets a 403 or a 404, never a file from elsewhere.
//     node serve.ts [--port 8080]
import { createReadStream as openStream, statSync as fileStats } from 'node:fs';
import { createServer as startServer } from 'node:http';
import { extname as fileExt, join as joinPath, normalize as cleanPath, resolve as resolvePath, sep as pathSep } from 'node:path';
import { fileURLToPath as urlToPath } from 'node:url';
const gameRoot = resolvePath(urlToPath(new URL('./game', import.meta.url)));
const cliArgs = process.argv.slice(2);
const portFlag = cliArgs.indexOf('--port');
const wanted = portFlag === -1 ? 8080 : Number(cliArgs[portFlag + 1]);
const port = Number.isInteger(wanted) && wanted > 0 && wanted < 65536 ? wanted : 8080;
const MEDIA = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg' };
function serveFile(request, response) {
	const requestUrl = new URL(request.url ?? '/', 'http://localhost');
	let pathname;
	try {
		pathname = decodeURIComponent(requestUrl.pathname);
	} catch {
		response.writeHead(400).end('bad request');
		return;
	} // serveFile
	if (pathname.endsWith('/')) { pathname += 'index.html'; } // serveFile
	const target = resolvePath(joinPath(gameRoot, cleanPath(pathname)));
	const inside = target === gameRoot || target.startsWith(gameRoot + pathSep);
	if (!inside) {
		response.writeHead(403).end('forbidden');
		return;
	} // serveFile
	let size;
	try {
		const info = fileStats(target);
		if (!info.isFile()) { throw new Error('not a file'); } // serveFile
		size = info.size;
	} catch {
		response.writeHead(404).end('not found');
		return;
	} // serveFile
	response.writeHead(200, { 'content-type': MEDIA[fileExt(target).toLowerCase()] ?? 'application/octet-stream', 'content-length': size, 'cache-control': 'no-store' });
	openStream(target).pipe(response);
} // serveFile
startServer(serveFile).listen(port, '127.0.0.1', () => {
	console.log(`game/ is on http://localhost:${port}`);
}); // serve
