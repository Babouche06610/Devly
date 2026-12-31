// Starts lib/engine.mjs with Devly's own Node and gives back its answer.
const cp = require('child_process'), path = require('path');
module.exports = (job, vscode, seconds = 10) => new Promise(done => {
	const ts = vscode ? path.join(vscode.env.appRoot, 'extensions', 'node_modules', 'typescript', 'lib', 'typescript.js') : undefined;
	const p = cp.spawn(process.execPath, [path.join(__dirname, 'engine.mjs')], { env: { ...process.env, ELECTRON_RUN_AS_NODE: '1', NODE_OPTIONS: '' }, windowsHide: true });
	let o = '', e = '', slow = false;
	const t = setTimeout(() => { slow = true; p.kill(); }, seconds * 1000);
	p.stdout.on('data', d => { o += d; }); p.stderr.on('data', d => { e += d; });
	p.on('error', x => { clearTimeout(t); done({ ok: false, output: '', checks: [], error: { message: String(x.message) } }); });
	p.on('close', () => {
		clearTimeout(t);
		if (slow) return done({ ok: false, output: '', checks: [], error: { slow: true, message: `Stopped after ${seconds} seconds` } });
		const i = o.lastIndexOf('@@devly@@');
		done(i < 0 ? { ok: false, output: o, checks: [], error: { message: e.trim().split('\n').at(-1) || 'The program stopped' } } : JSON.parse(o.slice(i + 9)));
	});
	p.stdin.on('error', () => { });
	p.stdin.end(JSON.stringify({ vendor: path.join(__dirname, '..', 'vendor'), typescript: ts, ...job }));
});
