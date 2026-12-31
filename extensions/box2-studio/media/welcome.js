const app = document.querySelector('#app'), send = m => vs.postMessage(m), $ = s => document.querySelector(s);
const h = (tag, p = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(p)) if (k.startsWith('on')) e[k] = v; else if (v !== false && v != null) e.setAttribute(k, v === true ? '' : v); e.append(...kids.flat().filter(x => x != null && x !== false)); return e; };
const cmd = (id, ...args) => () => send({ type: 'cmd', id, args });
const canvas = h('canvas', { 'aria-hidden': 'true' }), box = h('input', { type: 'text', spellcheck: 'false', autocomplete: 'off' });
/** What you type falls into the hole, then Devly looks for it. */
function fall(c, from) {
	if (matchMedia('(prefers-reduced-motion:reduce)').matches || !c.trim()) return; const r = canvas.getBoundingClientRect(), X = r.left + r.width / 2, Y = r.top + r.height / 2, dx = from.x - X, dy = from.y - Y, R = Math.hypot(dx, dy), A = Math.atan2(dy, dx), dir = dx > 0 ? -1 : 1;
	const e = h('i', { class: 'fall' }, c); document.body.append(e); const N = 26, f = [...Array(N + 1)].map((_, i) => { const k = i / N, q = R * (1 - k ** 1.7) + 8 * k, a = A + dir * (2.2 * k + 5.5 * k ** 3); return { transform: `translate(${X + Math.cos(a) * q}px,${Y + Math.sin(a) * q * (.55 + .45 * (1 - k))}px) rotate(${dir * k * 260}deg) scale(${1.1 - .85 * k})`, opacity: k > .92 ? 0 : 1 }; });
	e.animate(f, { duration: 1500, easing: 'cubic-bezier(.45,.05,.8,.6)' }).onfinish = () => { e.remove(); pulse = performance.now(); };
}
let pulse = -9e9;
box.oninput = e => { if (!e.data) return; const r = box.getBoundingClientRect(), g = h('canvas').getContext('2d'); g.font = getComputedStyle(box).font; const x = Math.min(r.right - 20, r.left + 18 + g.measureText(box.value.slice(0, box.selectionStart)).width); for (const c of e.data.slice(-6)) fall(c, { x, y: r.top + r.height / 2 }); };
box.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); send({ type: 'find', q: box.value.trim() }); box.value = ''; } };
function draw(d) {
	box.placeholder = T('Find a file or a command', 'Trouver un fichier ou une commande'); box.setAttribute('aria-label', box.placeholder);
	const row = ([a, k, f]) => h('button', { onclick: f }, h('b', {}, a), h('kbd', {}, k)), c = d.look?.c;
	const start = [[T('Write a new file', 'Écrire un nouveau fichier'), 'Ctrl+N', cmd('workbench.action.files.newUntitledFile')], [T('Open a file', 'Ouvrir un fichier'), 'Ctrl+O', cmd('workbench.action.files.openFile')], [T('Open a folder', 'Ouvrir un dossier'), 'Ctrl+K Ctrl+O', cmd('workbench.action.files.openFolder')], [T('Clone a repository', 'Cloner un dépôt'), 'Git', cmd('git.clone')], [T('Start a project', 'Commencer un projet'), T('{0} starters', '{0} modèles', d.projects), cmd('box2.newProject')], [T('Learn to code', 'Apprendre à coder'), T('{0} lessons', '{0} leçons', d.total), cmd('box2.home')]];
	const keys = [['Go to a file', 'Aller à un fichier', 'Ctrl+P', 'workbench.action.quickOpen'], ['Run any command', 'Lancer une commande', 'Ctrl+Shift+P', 'workbench.action.showCommands'], ['Run this file', 'Lancer ce fichier', 'Ctrl+F9'], ['Comment a line', 'Commenter une ligne', 'Ctrl+/'], ['Select the next match', 'Sélectionner le suivant', 'Ctrl+D'], ['Move a line', 'Déplacer une ligne', 'Alt+↑ ↓'], ['Go to the definition', 'Aller à la définition', 'F12'], ['Rename everywhere', 'Renommer partout', 'F2'], ['Search in every file', 'Chercher dans tous les fichiers', 'Ctrl+Shift+F', 'workbench.action.findInFiles'], ['Open the terminal', 'Ouvrir le terminal', 'Ctrl+`', 'workbench.action.terminal.toggleTerminal'], ['Split the editor', 'Couper l\'éditeur en deux', 'Ctrl+\\', 'workbench.action.splitEditor'], ['All the shortcuts', 'Tous les raccourcis', 'Ctrl+K Ctrl+S', 'workbench.action.openGlobalKeybindings']];
	const had = document.activeElement === box, y = scrollY, still = !!$('.sky');
	const look = c ? h('pre', {}) : null; if (c) { const s = (k, x) => { const e = h('span', {}, x); e.style.color = k; return e; }; look.style.cssText = `background:${c[0]};color:${c[1]}`; look.append(s(c[4], 'while '), '(', s(c[6], 'awake'), ') {\n  ', s(c[6], 'make'), '(', s(c[5], '"something"'), ')\n}'); }
	app.className = still ? 'still' : '';
	app.replaceChildren(
		h('div', { class: 'sky' }, canvas, h('div', { class: 'ask in' }, box, h('kbd', {}, 'Enter'))),
		h('div', { class: 'cols' },
			h('section', {}, h('h2', {}, T('Start', 'Commencer')), h('div', { class: 'rows' }, start.map(row))),
			h('section', {}, h('h2', {}, T('Pick up where you left', 'Reprends où tu en étais')), d.recent.length ? h('div', { class: 'rows' }, d.recent.map(r => h('button', { onclick: () => send({ type: 'open', uri: r.uri }) }, h('b', {}, r.name), h('span', {}, r.dir)))) : h('p', { class: 'soft' }, T('Nothing yet. Your folders will wait for you here.', 'Rien pour l\'instant. Tes dossiers t\'attendront ici.')))),
		h('div', { class: 'today' },
			h('button', { onclick: () => send({ type: 'lesson', id: d.day.id, i: d.day.i }) }, h('i', {}, T('Exercise of the day', 'Exercice du jour')), h('b', {}, d.day.title), h('span', {}, d.day.track)),
			d.look ? h('button', { onclick: () => send({ type: 'theme', id: d.look.id }) }, h('i', {}, T('Theme of the day', 'Thème du jour')), look, h('span', {}, d.look.id)) : null),
		h('section', {}, h('h2', {}, T('Keys worth knowing', 'Les touches à connaître')), h('div', { class: 'keys' }, keys.map(([en, fr, k, id]) => h(id ? 'button' : 'div', id ? { onclick: cmd(id) } : {}, h('span', {}, T(en, fr)), h('kbd', {}, k))))),
		h('div', { class: 'end' }, h('label', {}, h('input', { type: 'checkbox', checked: d.startup, onchange: e => send({ type: 'startup', on: e.target.checked }) }), T('Show this page when Devly starts', 'Afficher cette page au démarrage')), h('button', { onclick: cmd('box2.language') }, d.language), h('button', { onclick: cmd('box2.guide') }, T('The tutorial', 'Le tutoriel'))));
	scrollTo(0, y); if (had) box.focus({ preventScroll: true }); hole();
}
let on; async function hole() {
	if (on) return; on = true; let H;
	try { const [code] = await Promise.all([fetch(BASE + 'code.bin').then(r => r.arrayBuffer()), document.fonts.load('46px "IBM Plex Mono"')]); H = DevlyHole.create(canvas, { code: new Uint8Array(code), font: '"IBM Plex Mono"' }); } catch (e) { console.warn(e); } if (!H) return canvas.parentElement.classList.add('flat');
	const S = H.S, probe = h('i'); probe.style.cssText = 'display:none;color:var(--vscode-foreground);background:var(--vscode-textLink-foreground)'; document.body.append(probe); const rgb = c => (c.match(/[\d.]+/g) ?? [230, 230, 240]).slice(0, 3).map(v => (v / 255) ** 1.6);
	const theme = () => { const c = getComputedStyle(probe); S.ink = rgb(c.color); S.vio = rgb(c.backgroundColor); S.body = /light/.test(document.body.className) ? 1 : 0; }; theme(); new MutationObserver(theme).observe(document.body, { attributes: true, attributeFilter: ['class', 'data-vscode-theme-id'] });
	let mx = 0, my = 0, ax = 0, ay = 0, last = 0, q = 1, slow = 0, tick = 0, drawn = false; const calm = matchMedia('(prefers-reduced-motion:reduce)'), t0 = performance.now(); addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true }); canvas.onclick = () => { pulse = performance.now(); };
	const frame = now => {
		requestAnimationFrame(frame); if (document.hidden || now - last < 30) return; const r = canvas.getBoundingClientRect(); if (r.bottom < 0 || calm.matches && drawn && canvas.width === (r.width * q | 0)) return; const dt = Math.min(.2, (now - last) / 1000); last = now;
		if (++tick > 12 && q > .4) { slow = slow * .9 + dt * .1; if (slow > .06) { q *= .75; slow = 0; tick = 0; } } // a small graphics card gets fewer pixels, not fewer frames
		const k = Math.min(devicePixelRatio, 1.5) * q, w = r.width * k | 0, hh = r.height * k | 0; if (canvas.width !== w || canvas.height !== hh) { canvas.width = w; canvas.height = hh; }
		const t = calm.matches ? 4 : (now - t0) / 1000, e = 1 - 2 ** (-6 * Math.min(1, t / 2)); ax += (mx - ax) * Math.min(1, dt * 2.5); ay += (my - ay) * Math.min(1, dt * 2.5);
		S.F = Math.min(r.width - 40, r.height * 1.95) / r.height * S.D / 19.6; S.t = t; S.open = .25 + .75 * e; S.fade = Math.min(1, t * 1.6); S.el = .17 + ay * .16 + (1 - e) * .6; S.az = ax * .5; S.roll = -.16 + ax * .05; const a = (now - pulse) / 1000; S.wave = a * 6; S.wa = 2.2 * Math.exp(-a * 1.8); H.draw(); drawn = true;
	}; requestAnimationFrame(frame);
}
addEventListener('message', e => { if (e.data.type === 'data') draw(e.data); }); send({ type: 'ready' });
