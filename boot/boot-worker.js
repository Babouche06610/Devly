// Draws the launch screen away from the main thread, so it stays smooth while Devly loads for real.
/* global importScripts, DevlyMoon */
importScripts('./moon.js');
const now = () => performance.timeOrigin + performance.now(), cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, sm = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); }, ex = x => x >= 1 ? 1 : x <= 0 ? 0 : 1 - 2 ** (-10 * x), io = x => { x = cl(x); return x < .5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2; };
let cv, tc, tg, M, W = 0, H = 0, scale = 1, t0 = 0, len = 4, gap = .5, steps = [], shown = [], hit = 0, end = 0, asked = false, lines = [], txtKey = '', slow = 0, lastF = 0, calm = false;
const LIMB = -.108;
self.onmessage = async ({ data: m }) => {
	if (m.type === 'init') {
		cv = m.canvas; calm = m.calm; len = m.len; gap = len / 8; size(m.w, m.h, m.dpr);
		try {
			const [map, code] = await Promise.all([fetch('./moon.webp').then(r => r.blob()).then(b => createImageBitmap(b, { colorSpaceConversion: 'none' })), fetch('./code.bin').then(r => r.arrayBuffer()), ...[['Inter', 'inter-800', '800'], ['IBM Plex Mono', 'plex-400', '400']].map(async ([f, u, w]) => { try { const x = new FontFace(f, `url(./${u}.woff2)`, { weight: w }); await x.load(); self.fonts.add(x); } catch { /* the system font does the job */ } })]);
			tc = new OffscreenCanvas(8, 8); tg = tc.getContext('2d'); M = DevlyMoon.create(cv, { map, code: new Uint8Array(code), font: '"IBM Plex Mono"' }); if (!M) throw new Error('no webgl2'); M.S.row = [0, 0, 0, 0, 0, 0, 0]; M.S.t = 0; M.S.logoK = 0; M.S.sun = [0, -.159, -.987]; M.draw();
		} catch (e) { return self.postMessage({ type: 'nogl', why: String(e?.message ?? e) }); }
		self.postMessage({ type: 'up' }); requestAnimationFrame(frame);
	}
	if (m.type === 'go') t0 = m.at;
	if (m.type === 'size') size(m.w, m.h, m.dpr);
	if (m.type === 'step') steps.push(m);
	if (m.type === 'skip' && !hit) hit = now() + 30;
};
function size(w, h, dpr) { W = w; H = h; const k = Math.min(dpr, 1.5) * scale; cv.width = Math.max(2, w * k | 0); cv.height = Math.max(2, h * k | 0); txtKey = ''; }
const TW = 1.5, TH = .46, TY = .150; // the band that holds words, in screen heights
function words(s) {
	const px = Math.min(2, cv.height * 1.0 / 900 * (scale < 1 ? 1 / scale : 1)), h = Math.round(TH * 900 * px), w = Math.round(TW * 900 * px), u = 900 * px;
	const cur = lines.slice(-4), key = [w, cur.map(l => l.a + l.b + Math.min(l.n, l.a.length + l.b.length)).join('|'), s].join();
	if (key === txtKey) return; txtKey = key; if (tc.width !== w || tc.height !== h) { tc.width = w; tc.height = h; } tg.clearRect(0, 0, w, h); tg.textBaseline = 'alphabetic';
	const Y = y => (TH / 2 - (y - TY)) * u; tg.font = `800 ${.150 * u}px Inter, "Segoe UI", sans-serif`; tg.letterSpacing = `${-.045 * .150 * u}px`; const nw = tg.measureText('Devly').width, mr = .064 * u, g = .050 * u, x0 = w / 2 - (mr * 2 + g + nw) / 2;
	M.S.lg = [(x0 + mr - w / 2) / u, .222, .064, 0]; tg.fillStyle = '#F4F2FC'; tg.fillText('Devly', x0 + mr * 2 + g, Y(.222 - .054)); tg.letterSpacing = '0px';
	cur.reverse().forEach((l, i) => { const f = [1, .66, .44, .26][i]; const fs = .0225 * u; tg.font = `400 ${fs}px "IBM Plex Mono", Consolas, monospace`; const all = l.a + (l.b ? '  ' + l.b : ''), n = Math.min(all.length, l.n), wA = tg.measureText(all).width, x = w / 2 - wA / 2, y = Y(.084 - i * .040); const a = all.slice(0, Math.min(n, l.a.length)), b = all.slice(l.a.length, n); tg.fillStyle = `rgba(244,242,252,${f})`; tg.fillText(a, x, y); if (n > l.a.length) { tg.fillStyle = `rgba(140,146,255,${f})`; tg.fillText(b, x + tg.measureText(l.a).width, y); } if (i === 0 && !hit) { tg.fillStyle = '#5560FF'; tg.fillRect(x + tg.measureText(all.slice(0, n)).width + fs * .18, y - fs * .82, fs * .5, fs * 1.04); } });
	M.S.txr = [LIMB, TY, TW, TH]; M.text(tc);
}
function frame() {
	if (end === 2) return; requestAnimationFrame(frame); const n = now(); const dt = Math.min(.25, (n - (lastF || n)) / 1000); lastF = n;
	if (!t0) { M.S.fade = 1; M.S.logoK = 0; M.S.day = .0; M.S.night = 0; M.S.stars = 0; M.S.C = [0, -2.48, -3]; M.S.R = 2.2; M.draw(); return; }
	const t = (n - t0) / 1000, S = M.S;
	// slow machine: fewer pixels, same picture
	if (t > .4 && scale > .4 && !hit) { slow = slow * .85 + dt * .15; if (slow > .045) { scale *= .7; slow = 0; size(W, H, 1); } }
	// a line of the logo is a thing that has really been loaded; it lands on the beat
	const k = shown.length; if (k < 7 && steps[k] && t >= (k + 1) * gap && (!k || n - shown[k - 1] > 110)) { shown.push(n); lines.push({ a: steps[k].a, b: steps[k].b, n: 0 }); }
	if (!steps[k] && k < 7 && t > (k + 1) * gap + .25 && k === shown.length) { /* still loading: the caret waits */ }
	if (shown.length === 7 && !hit && !asked) { asked = true; const last = (shown[6] - t0) / 1000 + (calm ? .1 : gap * .5), beat = .5, at = Math.max(len, Math.ceil(last / beat - 1e-3) * beat); hit = t0 + at * 1000; self.postMessage({ type: 'hit', at: hit }); }
	else if (hit && !asked) { asked = true; self.postMessage({ type: 'hit', at: hit, skip: true }); }
	for (const l of lines) l.n += dt * 62;
	S.row = shown.map(x => cl((n - x) / 200) + Math.max(0, (n - x) / 1000 - .2)); while (S.row.length < 7) S.row.push(0);
	const pr = shown.reduce((a, x) => a + io((n - x) / 700), 0) / 7, e = hit ? (n - hit) / 1000 : -1, up = -.16 + .44 * pr + (e > 0 ? .25 * ex(e / .8) : 0);
	S.t = t; S.rnd = Math.random(); S.fade = 1; S.stars = sm(0, .8, t); S.logoK = sm(.02, .35, t); S.N = 230; S.F = 1.2; S.R = 2.2; S.roll = -t * .035 - (e > 0 ? .5 * e * e : 0); S.sun = [0, Math.sin(up), -Math.cos(up)]; S.day = 1.15; S.night = (.35 + .5 * pr) * sm(.0, .9, t);
	S.C = [0, -2.48 + .05 * (1 - ex(t / 1.6)) * -1.4 - (e > 0 ? .10 * e : 0), -3 + (e > 0 ? .5 * e : 0)]; S.flare = (.05 + .55 * pr * pr) * sm(0, 1, t) + (e > 0 ? 5 * Math.exp(-e * 5) : 0); S.hot = e > 0 ? 1.6 * Math.exp(-e * 6) : 0;
	const lt = shown.length ? (n - shown[shown.length - 1]) / 1000 : 9; S.wave = e > 0 ? e * 1.6 : lt * 1.5; S.wa = e > 0 ? 1.3 * Math.exp(-e * 1.4) : .55 * Math.exp(-lt * 3);
	if (calm) { S.roll = 0; S.flare = .25; S.hot = 0; S.wa = 0; }
	if (e > 0) { if (calm) S.fade = 1 - sm(0, .3, e); else { const r = cl((e - .10) / .72); S.hole = r > 0 ? .02 + 1.45 * r * r * (1.6 - .6 * r) : 0; S.edge = sm(0, .08, r) * (1 - r) * 1.5; } if (!end) { end = 1; self.postMessage({ type: 'open' }); } if (e > (calm ? .35 : .95)) { end = 2; S.fade = 0; M.draw(); return self.postMessage({ type: 'done' }); } }
	words(Math.floor(t * 2) & 0); M.draw();
}
