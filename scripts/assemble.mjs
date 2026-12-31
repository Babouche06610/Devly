// Puts a finished core build, the Devly extensions and the icons into a packaged app folder.
// usage: node assemble.mjs <vscode checkout> <packaged app>/resources/app
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import { fileURLToPath } from 'node:url';
const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), src = path.resolve(process.argv[2]), app = path.resolve(process.argv[3]), only = process.argv[4];
const out = path.join(app, 'out');
if (only !== 'ext') {
	const keep = ['date', 'vscode-dts/vscode.d.ts'].map(f => [f, fs.existsSync(path.join(out, f)) ? fs.readFileSync(path.join(out, f)) : null]);
	fs.rmSync(out, { recursive: true, force: true }); fs.cpSync(path.join(src, 'out-vscode-min'), out, { recursive: true }); for (const [f, b] of keep) if (b && !fs.existsSync(path.join(out, f))) fs.mkdirSync(path.dirname(path.join(out, f)), { recursive: true }), fs.writeFileSync(path.join(out, f), b);
	const p = JSON.parse(fs.readFileSync(path.join(app, 'product.json'), 'utf8')); Object.assign(p, JSON.parse(fs.readFileSync(path.join(repo, 'product.devly.json'), 'utf8')));
	for (const f of Object.keys(p.checksums)) p.checksums[f] = crypto.createHash('sha256').update(fs.readFileSync(path.join(out, f))).digest('base64').replace(/=+$/, '');
	fs.writeFileSync(path.join(app, 'product.json'), JSON.stringify(p, null, '\t'));
}
for (const e of ['theme-box2', 'box2-themes', 'box2-studio']) { const d = path.join(app, 'extensions', e); fs.rmSync(d, { recursive: true, force: true }); fs.cpSync(path.join(repo, 'extensions', e), d, { recursive: true, filter: f => !/[\\/]test([\\/]|$)/.test(f) }); }
const w = path.join(app, 'resources', 'win32'); if (fs.existsSync(w)) for (const [a, b] of [['devly.ico', 'code.ico'], ['code_150x150.png', 'code_150x150.png'], ['code_70x70.png', 'code_70x70.png']]) if (fs.existsSync(path.join(w, b))) fs.copyFileSync(path.join(repo, 'branding', a), path.join(w, b));
