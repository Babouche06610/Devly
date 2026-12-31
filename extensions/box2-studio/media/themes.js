const app = document.querySelector('#app'), send = m => vs.postMessage(m);
let D, q = '', mood = '', hue = '', fav = new Set(), only = false; const esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const HUES = [['red', '#e5484d'], ['orange', '#f28c28'], ['yellow', '#e6c229'], ['green', '#46a758'], ['teal', '#12a594'], ['blue', '#3e8bff'], ['violet', '#8e6cef'], ['pink', '#e54fa8'], ['grey', '#8a8a8a']];
const card = t => { const [bg, fg, pa, ac, kw, st, fn, nu, co] = t.c, s = (c, x) => `<span style="color:${c}">${x}</span>`; return `<div class="cell"><button class="fav${fav.has(t.id) ? ' on' : ''}" data-f="${esc(t.id)}" aria-label="${T('Favourite', 'Favori')}">${fav.has(t.id) ? '★' : '☆'}</button><button class="th${D.theme === t.id ? ' on' : ''}" data-t="${esc(t.id)}"><pre style="background:${bg};color:${fg}">${s(co, '// a small world')}\n${s(kw, 'function')} ${s(fn, 'orbit')}(days) {\n  ${s(kw, 'const')} name = ${s(st, '"moon"')}\n  ${s(kw, 'return')} days * ${s(nu, '27.3')}\n}</pre><em style="background:${pa};color:${fg}"><span>${esc(t.id)}</span>${s(ac, '●')}</em></button></div>`; };
const moods = () => [...new Set(D.themes.map(t => t.mood))];
function draw() {
	app.innerHTML = `<header><h1>${T('Themes', 'Thèmes')} <span class="soft" id="n"></span></h1><input id="q" placeholder="${T('Find a theme', 'Chercher un thème')}" aria-label="${T('Find a theme', 'Chercher un thème')}"><button class="btn" id="r">${T('Surprise me', 'Surprends-moi')}</button><div class="f"></div></header><div class="grid"></div>`;
	document.querySelector('#q').oninput = e => { q = e.target.value.toLowerCase(); list(); };
	document.querySelector('#r').onclick = () => { const l = shown(); if (l.length) { const t = l[Math.random() * l.length | 0]; send({ type: 'theme', id: t.id }); } };
	document.querySelector('.f').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.m !== undefined) { mood = b.dataset.m; only = false; } if (b.dataset.h) hue = hue === b.dataset.h ? '' : b.dataset.h; if (b.dataset.o) { only = !only; } list(); };
	document.querySelector('.grid').onclick = e => { const f = e.target.closest('[data-f]'); if (f) { const id = f.dataset.f; fav.has(id) ? fav.delete(id) : fav.add(id); send({ type: 'fav', list: [...fav] }); f.classList.toggle('on', fav.has(id)); f.textContent = fav.has(id) ? '★' : '☆'; return; } const b = e.target.closest('[data-t]'); if (b) send({ type: 'theme', id: b.dataset.t }); };
	list();
}
const shown = () => D.themes.filter(t => (!q || t.id.toLowerCase().includes(q)) && (!mood || t.mood === mood) && (!hue || t.hue === hue) && (!only || fav.has(t.id)));
function list() {
	const l = shown(); document.querySelector('#n').textContent = l.length;
	document.querySelector('.f').innerHTML = `<button data-m="" class="${mood || only ? '' : 'on'}">${T('All', 'Tous')}</button><button data-o="1" class="${only ? 'on' : ''}">${T('Favourites', 'Favoris')}</button>` + moods().map(m => `<button data-m="${m}" class="${mood === m ? 'on' : ''}">${m}</button>`).join('') + HUES.map(([n, c]) => `<button class="hue${hue === n ? ' on' : ''}" data-h="${n}" style="background:${c}" aria-label="${n}"></button>`).join('');
	document.querySelector('.grid').innerHTML = l.map(card).join('') || `<p class="soft">${T('Nothing here. Try another colour.', 'Rien ici. Essaie une autre couleur.')}</p>`;
}
addEventListener('message', e => { const m = e.data; if (m.type === 'data') { D = m; fav = new Set(m.fav); draw(); } if (m.type === 'theme' && D) { D.theme = m.theme; document.querySelectorAll('.th').forEach(b => b.classList.toggle('on', b.dataset.t === m.theme)); } }); send({ type: 'ready' });
