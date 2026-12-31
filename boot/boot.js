// Devly's launch screen. Every line it writes is something that really just loaded.
(function () {
	const steps = [], here = document.currentScript.src.replace(/[^/]*$/, ''), now = () => performance.timeOrigin + performance.now();
	const api = globalThis.devlyBoot = { done: false, step(id, a, b) { if (!steps.some(s => s.id === id)) { const s = { type: 'step', id, a, b: b ?? '' }; steps.push(s); send?.(s); } }, get steps() { return steps; } };
	let send; const read = k => { try { return localStorage.getItem(k); } catch { return null; } }, write = (k, v) => { try { localStorage.setItem(k, v); } catch { /* private storage off */ } };
	let fr = false; const T = (en, f) => fr ? f : en;
	(async () => {
		const c = await window.vscode.context.resolveConfiguration().catch(() => null); 		const lang = read('devly.lang'); fr = lang === 'fr'; api.lang = fr ? 'fr' : 'en'; if (!c || !c.isInitialStartup) { api.done = true; return; }
		const files = c.filesToOpenOrCreate?.length || c.filesToDiff?.length || c.filesToWait || c.extensionDevelopmentPath || c['disable-gpu'] && read('devly.intro.gpu') === 'off';
		let mode = read('devly.intro') ?? 'auto'; if (files) mode = 'off'; // someone double-clicked a file: no show, straight to work
		const today = new Date().toDateString(); if (mode === 'auto') mode = read('devly.intro.day') === today ? 'short' : 'full'; if (mode === 'off') { api.done = true; return; } write('devly.intro.day', today);
		const born = now(), calm = matchMedia('(prefers-reduced-motion:reduce)').matches, len = calm ? 3 : mode === 'full' ? 14 : 8; let mute = calm || read('devly.music') === 'off';
		const el = (t, p = {}, ...k) => { const e = document.createElement(t); for (const [a, v] of Object.entries(p)) a.startsWith('on') ? e[a] = v : e.setAttribute(a, v); e.append(...k); return e; };
		const cv = el('canvas', { 'aria-hidden': 'true' }), snd = el('button', { onclick: e => { e.stopPropagation(); mute = !mute; write('devly.music', mute ? 'off' : 'on'); label(); if (gain) gain.gain.setTargetAtTime(mute ? 0 : VOL, ctx.currentTime, .03); } }), label = () => { snd.textContent = mute ? T('sound off', 'son coupé') : T('sound on', 'son actif'); };
		const box = el('div', { id: 'devly-boot', role: 'progressbar', 'aria-label': T('Devly is starting', 'Devly démarre') }, cv, el('footer', {}, el('span', {}, T('press any key to skip', 'appuie sur une touche pour passer')), snd)); label(); document.body.append(box); document.body.classList.add('devly-booting');
		// ---- sound: cut on its own beats, so the drop can wait for the loading
		const VOL = .55; let ctx, gain, buf = {}, base = 0, atEpoch = 0, wait; const src = (b, when, loop, off = 0) => { const s = ctx.createBufferSource(); s.buffer = b; s.loop = !!loop; s.connect(gain); s.start(when, off); return s; };
		const sound = (async () => { if (calm) return; try { ctx = new AudioContext({ latencyHint: 'interactive' }); gain = ctx.createGain(); gain.gain.value = mute ? 0 : VOL; gain.connect(ctx.destination); await Promise.all([len === 14 ? 'full' : 'short', 'loop', 'hit'].map(async n => { buf[n] = await ctx.decodeAudioData(await (await fetch(`${here}${n}.ogg`)).arrayBuffer()); })); } catch (e) { console.warn('Devly: no sound', e); ctx = undefined; } })();
		let intro; const go = () => { if (atEpoch) return; atEpoch = now() + 70; if (ctx && buf.hit) { base = ctx.currentTime + .07; intro = src(buf.full ?? buf.short, base); wait = src(buf.loop, base + len, true); } worker?.postMessage({ type: 'go', at: atEpoch + (ctx?.outputLatency ?? 0) * 1000 }); };
		// ---- picture
		let worker; const post = (m, x) => worker.postMessage(m, x), policy = globalThis.trustedTypes?.createPolicy('devlyBoot', { createScriptURL: s => s }), plain = why => { console.warn('Devly: plain launch screen', why); write('devly.intro.gpu', 'off'); worker?.terminate(); worker = undefined; cv.remove(); box.classList.add('plain'); const p = el('p', {}); box.prepend(el('img', { src: `${here}devly.svg`, alt: '' }), p); let i = 0; const t0 = now(), id = setInterval(() => { if (steps[i]) { p.textContent = `${steps[i].a}  ${steps[i].b}`; i++; } if (i >= 7 && now() - t0 > 900 || skipped) { clearInterval(id); open(); box.classList.add('out'); setTimeout(close, 260); } }, 130); };
		let skipped = false; const skip = e => { if (e.target === snd) return; e.preventDefault?.(); e.stopImmediatePropagation?.(); if (skipped) return; skipped = true; worker?.postMessage({ type: 'skip' }); };
		const keys = e => { if (['Control', 'Shift', 'Alt', 'Meta'].includes(e.key)) return; if (e.type === 'keydown') skip(e); else { e.preventDefault(); e.stopImmediatePropagation(); } };
		for (const k of ['keydown', 'keypress', 'keyup']) window.addEventListener(k, keys, true); box.addEventListener('pointerdown', skip);
		const resize = () => worker?.postMessage({ type: 'size', w: innerWidth, h: innerHeight, dpr: devicePixelRatio }); window.addEventListener('resize', resize);
		const open = () => { api.done = true; if (!box.classList.contains('plain')) box.style.background = 'none'; box.style.pointerEvents = 'none'; for (const k of ['keydown', 'keypress', 'keyup']) window.removeEventListener(k, keys, true); document.body.classList.remove('devly-booting'); performance.mark('devly/open'); };
		let closed = false; const close = () => { if (closed) return; closed = true; window.removeEventListener('resize', resize); worker?.terminate(); box.remove(); if (ctx) setTimeout(() => ctx.close(), 4500); };
		api.stop = () => { if (!api.done) { open(); close(); } };
		send = s => { box.setAttribute('aria-valuetext', `${s.a} ${s.b}`); worker?.postMessage(s); };
		const late = setInterval(() => { if (atEpoch || api.done) clearInterval(late); else if (now() - born > 2600 && steps.length > 6) { clearInterval(late); open(); close(); } }, 200); // everything is loaded and the graphics card is still warming up: do not make them wait for a show
		setTimeout(() => { if (!api.done) skip({ target: box }); }, 30000); setTimeout(() => { if (!api.done) { open(); close(); } }, 33000); // never keep someone out of their editor
		try {
			worker = new Worker(policy ? policy.createScriptURL(`${here}boot-worker.js`) : `${here}boot-worker.js`);
			worker.onerror = e => plain(e.message); worker.onmessage = async ({ data: m }) => {
				if (m.type === 'nogl') return plain(m.why); if (m.type === 'up') { await Promise.race([sound, new Promise(r => setTimeout(r, 500))]); go(); for (const s of steps) worker.postMessage(s); send = s => { box.setAttribute('aria-valuetext', `${s.a} ${s.b}`); worker?.postMessage(s); }; }
				if (m.type === 'hit' && ctx && buf.hit) { const w = Math.max(ctx.currentTime, base + (m.at - atEpoch) / 1000); if (m.skip) { gain.gain.setTargetAtTime(0, ctx.currentTime, .12); intro?.stop(ctx.currentTime + .6); wait?.stop(ctx.currentTime + .6); } else { intro?.stop(w); wait?.stop(w); src(buf.hit, w); } }
				if (m.type === 'open') open(); if (m.type === 'done') close();
			};
			const off = cv.transferControlToOffscreen(); post({ type: 'init', canvas: off, w: innerWidth, h: innerHeight, dpr: devicePixelRatio, len, calm }, [off]); send = () => { };
		} catch (e) { plain(String(e)); }
		api.step('core', 'Devly ' + (c.product?.devlyVersion ?? ''), T('engine ready', 'moteur prêt'));
	})();
})();
