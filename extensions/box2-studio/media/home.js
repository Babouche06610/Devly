const app = document.querySelector('#app'), send = m => vs.postMessage(m);
const h = (tag, p = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(p)) if (k.startsWith('on')) e[k] = v; else if (k === 'i') e.style.setProperty('--i', v); else if (v !== false && v != null) e.setAttribute(k, v === true ? '' : v); e.append(...kids.flat().filter(x => x != null && x !== false)); return e; };
const cmd = (id, ...args) => () => send({ type: 'cmd', id, args });
const thumb = (t, on) => { const [bg, fg, panel, ac, kw, st, fn, nu, co] = t.c; const s = (c, x) => { const e = document.createElement('span'); e.style.color = c; e.textContent = x; return e; }; const p = h('pre'); p.style.cssText = `background:${bg};color:${fg}`; p.append(s(co, '// ' + t.mood + '\n'), s(kw, 'const '), 'moon ', s(kw, '= '), s(fn, 'orbit'), '(', s(nu, '27'), ')\n', s(kw, 'return '), s(st, '"hello"'), '\n'); const em = h('em', {}, h('span', {}, t.id), s(ac, '●')); em.style.cssText = `background:${panel};color:${fg}`; return h('button', { class: 'th' + (on ? ' on' : ''), onclick: () => send({ type: 'theme', id: t.id }), 'aria-label': t.id }, p, em); };

const mark = () => h('img', { src: BASE + 'devly.svg', alt: '', class: 'mark' });
let first = true, before = null, level = 'new';
/** The very first start: three questions, then the tutorial. */
function setup(d) {
	const old = document.querySelector('.hero canvas'), canvas = old ?? h('canvas', { 'aria-hidden': 'true' }), pick = (v, t) => h('button', { class: level === v ? 'on' : '', onclick: () => { level = v; setup(d); } }, t);
	const go = g => () => send({ type: 'setup', level, go: g });
	app.className = old ? 'still' : ''; first = false;
	app.replaceChildren(h('div', { class: 'hero' }, canvas, h('div', { class: 'setup' }, h('h1', { class: 'in' }, T('Welcome to Devly.', 'Bienvenue dans Devly.')), h('p', { class: 'in', i: 1 }, T('Three questions, then I show you around.', 'Trois questions, puis je te fais visiter.')),
		h('div', { class: 'in', i: 2 }, h('h3', {}, T('Your language', 'Ta langue')), h('div', { class: 'pick' }, [...new Set(['English', 'Français', LG])].map(l => h('button', { class: l === LG ? 'on' : '', onclick: () => l !== LG && send({ type: 'lang', id: l === 'English' ? 'en' : 'fr' }) }, l)), h('button', { onclick: () => send({ type: 'lang' }) }, T('{0} more', '{0} autres', d.languages - 2)))),
		h('div', { class: 'in', i: 3 }, h('h3', {}, T('You and code', 'Toi et le code')), h('div', { class: 'pick' }, pick('new', T('I have never coded', 'Je n\'ai jamais codé')), pick('some', T('I know a little', 'Je connais un peu')), pick('pro', T('I code already', 'Je code déjà')))),
		h('div', { class: 'in', i: 4 }, h('h3', {}, T('Your look', 'Ton ambiance')), h('div', { class: 'looks' }, d.looks.map(t => thumb(t, t.id === d.theme)))),
		h('div', { class: 'acts in', i: 5 }, h('button', { class: 'btn', onclick: go(true) }, level === 'pro' ? T('Show me what is different', 'Montre-moi ce qui change') : T('Start the tutorial', 'Commencer le tutoriel')), h('button', { class: 'btn flat', onclick: go(false) }, T('I will look around alone', 'Je me débrouille'))))));
	light(canvas, 0, false);
}
function draw(d) {
	if (d.fresh) return setup(d);
	const n = d.tracks.reduce((a, t) => a + t.done.filter(Boolean).length, 0), y = scrollY, seen = !first; first = false;
	const next = d.tracks.find(t => t.done.some(Boolean) && !t.done.every(Boolean)) ?? d.tracks.find(t => !t.done.every(Boolean)) ?? d.tracks[0];
	const big = [[T('Open a folder', 'Ouvrir un dossier'), 'Ctrl+K Ctrl+O', cmd('workbench.action.files.openFolder')], [T('Start a project', 'Commencer un projet'), T('{0} starters', '{0} modèles', d.projects.length), cmd('box2.newProject')], [n ? T('Continue learning', 'Continuer à apprendre') : T('Learn to code', 'Apprendre à coder'), n ? next.name : T('from zero', 'depuis zéro'), () => send({ type: 'lesson', id: next.id })], [T('Write a new file', 'Écrire un nouveau fichier'), 'Ctrl+N', cmd('workbench.action.files.newUntitledFile')], [d.guide.n ? T('Go on with the tutorial', 'Continuer le tutoriel') : T('Take the tutorial', 'Suivre le tutoriel'), d.guide.n ? `${d.guide.n}/${d.guide.total}` : T('everything, explained', 'tout, expliqué'), () => send({ type: 'guide' })]], langs = d.tracks.filter(t => !t.project), projs = d.tracks.filter(t => t.project);
	const old = document.querySelector('.hero canvas'), canvas = old ?? h('canvas', { 'aria-hidden': 'true' });
	app.className = seen ? 'still' : '';
	app.replaceChildren(
		h('div', { class: 'hero' }, canvas,
			h('div', { class: 'lang' }, h('button', { onclick: () => send({ type: 'lang' }), title: 'Language' }, LG)),
			h('div', { class: 'say' }, h('h1', { class: 'in' }, T('What are we making today?', 'On fabrique quoi aujourd\'hui ?'), h('i', { class: 'caret' })),
				h('div', { class: 'go' }, big.map(([a, b, f], i) => h('button', { class: 'in', i: i + 1, onclick: f }, h('u', {}, String(i + 1)), h('b', {}, a), h('span', {}, b)))),
				d.recent.length ? h('div', { class: 'recent in', i: 6 }, h('span', {}, T('Pick up where you left', 'Reprends où tu en étais')), d.recent.map(r => h('button', { title: r.dir, onclick: () => send({ type: 'open', uri: r.uri }) }, r.name))) : null),
			h('p', { class: 'phase in', i: 8 }, n === d.total ? T('Full moon. You finished every lesson.', 'Pleine lune. Tu as fini toutes les leçons.') : T('{0} of {1} lessons. The moon lights up as you learn.', 'Leçons : {0} sur {1}. La lune s\'éclaire quand tu apprends.', n, d.total))),
		h('section', {}, h('h2', {}, T('The tutorial', 'Le tutoriel')), h('p', {}, T('It stays on the right while you use the real Devly, points at things, and sees when you did them. Start anywhere.', 'Il reste à droite pendant que tu utilises le vrai Devly, te montre les choses, et voit quand tu les as faites. Commence où tu veux.')),
			h('div', { class: 'tour' }, d.guide.chapters.map((c, i) => h('button', { class: c.done === c.n ? 'ok' : '', onclick: () => send({ type: 'guide', c: i }) }, h('i', {}, c.done === c.n ? '✓' : c.done ? `${c.done}/${c.n}` : String(i + 1)), h('b', {}, c.t), h('p', {}, c.about))))),
		h('section', {}, h('h2', {}, 'DevDumies'), h('p', {}, T('Short lessons with real code. You write, Devly checks, and tells you what is wrong. It all works offline.', 'Des leçons courtes avec du vrai code. Tu écris, Devly vérifie et te dit ce qui cloche. Tout marche hors ligne.')),
			h('div', { class: 'tracks' }, langs.map(t => h('div', { class: 'track' }, h('b', {}, t.name), h('p', {}, t.about), h('div', { class: 'dots' }, t.done.map((x, i) => h('button', { class: x ? 'ok' : i === t.done.indexOf(false) && t.done.some(Boolean) ? 'now' : '', title: `${t.name} ${i + 1}`, 'aria-label': `${t.name} ${i + 1}`, onclick: () => send({ type: 'lesson', id: t.id, i }) }))), h('button', { class: 'btn flat', onclick: () => send({ type: 'lesson', id: t.id }) }, t.done.some(Boolean) ? T('Continue', 'Continuer') : T('Start', 'Commencer')))))),
		h('section', {}, h('h2', {}, T('Guided projects', 'Projets guidés')), h('p', {}, T('One real thing, built step by step. Your code goes on from one step to the next, and at the end you keep it.', 'Une vraie chose, construite étape par étape. Ton code continue d\'une étape à l\'autre, et à la fin tu le gardes.')),
			h('div', { class: 'proj' }, projs.map(t => h('button', { onclick: () => send({ type: 'lesson', id: t.id }) }, h('b', {}, t.name), h('p', {}, t.about), h('i', {}, `${t.js ? 'HTML, JavaScript' : { html: 'HTML, CSS', javascript: 'JavaScript', python: 'Python', lua: 'Lua' }[t.lang]}, ${T('{0} steps', '{0} étapes', t.n)}`), h('div', { class: 'dots' }, t.done.map(x => h('s', { class: x ? 'ok' : '' }))))))),
		h('section', {}, h('h2', {}, T('Start from something that works', 'Partir de quelque chose qui marche')), h('p', {}, T('Each starter runs as it is, with a list of things to try next.', 'Chaque modèle marche tel quel, avec une liste de choses à essayer ensuite.')), h('div', { class: 'starters' }, d.projects.map(p => h('button', { onclick: () => send({ type: 'project', id: p.id }) }, h('b', {}, p.name), h('span', {}, p.about))))),
		d.themes.length ? h('section', {}, h('h2', {}, T('{0} themes', '{0} thèmes', d.themeCount)), h('p', {}, T('Ten of them, different every day. One click puts it on.', 'En voici dix, différents chaque jour. Un clic et il est mis.')), h('div', { class: 'strip' }, d.themes.map(t => thumb(t, t.id === d.theme))), h('div', { class: 'acts' }, h('button', { class: 'btn', onclick: cmd('box2.themes') }, T('See them all', 'Les voir tous')), h('button', { class: 'btn flat', onclick: cmd('box2.randomTheme') }, T('Surprise me', 'Surprends-moi')))) : null,
		h('div', { class: 'foot' }, h('div', { class: 'who' }, mark(), h('button', { class: 'by', onclick: () => send({ type: 'support' }) }, 'By BOX² Studio')), h('span', {}, `Devly ${d.version}. ${T('Built on Code - OSS', 'Construit sur Code - OSS')}`)));
	scrollTo(0, y); light(canvas, n / d.total, before !== null && n > before); before = n;
}
/** The same moon as the launch screen. Its lit part is your progress, and clicking it makes a wave. */
let moon, target = 0, wave = -9;
async function light(cv, part, won) {
	target = part; if (won) wave = performance.now(); if (moon !== undefined) return; moon = null;
	try {
		const get = f => fetch(BASE + f), [map, code] = await Promise.all([get('moon.webp').then(r => r.blob()).then(b => createImageBitmap(b, { colorSpaceConversion: 'none' })), get('code.bin').then(r => r.arrayBuffer()), document.fonts.load('46px "IBM Plex Mono"')]);
		moon = DevlyMoon.create(cv, { map, code: new Uint8Array(code), font: '"IBM Plex Mono"' }); if (!moon) return cv.remove();
	} catch (e) { console.warn(e); return cv.remove(); }
	const still = matchMedia('(prefers-reduced-motion:reduce)'), S = moon.S, css = document.createElement('i'); css.style.cssText = 'display:none;color:var(--vscode-foreground);background:var(--vscode-textLink-foreground)'; document.body.append(css);
	const rgb = c => (c.match(/[\d.]+/g) ?? [230, 230, 240]).slice(0, 3).map(v => (v / 255) ** 2.2); let ink = [], vio = [], shown = 0, last = 0, mx = 0, my = 0, ax = 0, ay = 0, slow = 0, q = 1, tick = 0;
	const theme = () => { const c = getComputedStyle(css); ink = rgb(c.color); vio = rgb(c.backgroundColor); }; theme(); new MutationObserver(theme).observe(document.body, { attributes: true, attributeFilter: ['class', 'data-vscode-theme-id'] });
	addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true }); document.querySelector('#app').addEventListener('click', e => { if (e.target === cv || e.target.classList.contains('hero')) wave = performance.now(); });
	const t0 = performance.now(), frame = now => {
		requestAnimationFrame(frame); if (document.hidden || !cv.isConnected || now - last < 32 || cv.getBoundingClientRect().bottom < 0) return; const dt = Math.min(.2, (now - last) / 1000); last = now;
		if (++tick > 12 && q > .5) { slow = slow * .9 + dt * .1; if (slow > .07) { q *= .7; slow = 0; tick = 0; } }
		const r = cv.getBoundingClientRect(), k = Math.min(devicePixelRatio, 1.75) * q, w = r.width * k | 0, H = r.height * k | 0; if (cv.width !== w || cv.height !== H) { cv.width = w; cv.height = H; }
		const t = still.matches ? 3 : (now - t0) / 1000, sr = cv.parentElement.querySelector('.say,.setup')?.getBoundingClientRect(), side = innerWidth > 900, x0 = side && sr ? sr.right : r.left, top = r.top, room = r.right - x0, high = side ? r.height : Math.max(120, (sr?.top ?? 0) - top), rad = Math.max(40, Math.min(room / 2 - 44, high * (side ? .40 : .5) - (side ? 0 : 18))) / r.height, cx = (x0 + room / 2 - r.left - r.width / 2) / r.height, cy = (r.height / 2 - (side ? r.height * .47 : high / 2)) / r.height, D = Math.hypot(4 / rad, 1), e = 1 - 2 ** (-7 * Math.min(1, t / 1.6)); shown += (target - shown) * Math.min(1, dt * 1.4); ax += (mx - ax) * Math.min(1, dt * 3); ay += (my - ay) * Math.min(1, dt * 3);
		const ph = 1.98 - 1.95 * shown; // a crescent on the left, like the logo, then a full moon
		S.plain = 0; S.F = 4; S.N = 130; S.R = 1; S.ink = ink; S.vio = vio; S.stars = 0; S.logoK = 0; S.tilt = -.24; S.roll = -t * .045 - (1 - e) * .8 + ax * .25; S.C = [(cx - ax * .02) * D / 4, (cy + ay * .015 - (1 - e) * .10) * D / 4, -D];
		S.sun = [-Math.sin(ph) * .96, .22, Math.cos(ph)]; const l = Math.hypot(...S.sun); S.sun = S.sun.map(v => v / l); S.day = 1; S.night = .62 * e; const a = (now - wave) / 1000; S.wave = a * 1.9; S.wa = 1.2 * Math.exp(-a * 1.5); S.fade = e; S.t = t; moon.draw();
	}; requestAnimationFrame(frame);
}
addEventListener('message', e => { if (e.data.type === 'data') draw(e.data); }); send({ type: 'ready' });
