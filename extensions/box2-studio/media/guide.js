const app = document.querySelector('#app'), send = (type, o) => vs.postMessage({ type, ...o }); let D, list = false;
const esc = s => String(s).replace(/[&<>]/g, c => `&#${c.charCodeAt(0)};`);
const inline = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*(.+?)\*\*/g, (_, x) => /^(Ctrl|Alt|Maj|Shift|F\d|Tab|Enter|Entrée|Escape|Échap|↑|Delete|Suppr)/.test(x) ? `<kbd>${x}</kbd>` : `<strong>${x}</strong>`);
const items = (l, re, tag) => `<${tag}>${l.map(x => `<li>${inline(x.replace(re, ''))}</li>`).join('')}</${tag}>`;
const md = s => s.split(/```\n?/).map((p, i) => i % 2 ? `<pre><code>${esc(p.replace(/\n$/, ''))}</code></pre>` : p.trim().split(/\n\n/).filter(Boolean).map(b => { const l = b.split('\n'), k = l.findIndex(x => /^(- |\d\. )/.test(x)); if (k < 0) return `<p>${inline(b).replace(/\n/g, '<br>')}</p>`; const n = /^\d/.test(l[k]); return (k ? `<p>${inline(l.slice(0, k).join(' '))}</p>` : '') + items(l.slice(k), /^(- |\d\. )/, n ? 'ol' : 'ul'); }).join('')).join('');
function draw() {
	const s = D.step, last = D.n + 1 === D.total;
	app.innerHTML = `<div class="top"><button id="list" aria-expanded="${list}">${D.c + 1}. ${esc(D.chapters[D.c].t)}</button><span>${D.i + 1}/${D.chapters[D.c].n}</span></div><div class="prog"><i style="width:${(D.n + 1) / D.total * 100}%"></i></div>`
		+ (list ? `<ol class="chap">${D.chapters.map((c, i) => `<li><button data-c="${i}" class="${i === D.c ? 'on' : ''}"><b>${esc(c.t)}</b><span>${c.done === c.n ? '✓' : `${c.done}/${c.n}`}</span><em>${esc(c.about)}</em></button></li>`).join('')}</ol>`
			: `<h1>${esc(s.t)}</h1><div class="txt">${md(s.x)}</div>${s.go ? `<div class="task${D.ok ? ' ok' : ''}"><b>${D.ok ? T('Done!', 'C\'est fait !') : T('Your turn', 'À toi')}</b><p>${inline(s.go)}</p></div>` : ''}<div class="acts">${s.show ? `<button class="btn${s.go && !D.ok ? '' : ' flat'}" id="show">${esc(s.show)}</button>` : ''}<button class="btn${s.go && !D.ok ? ' flat' : ''}" id="next">${last ? T('Finish', 'Terminer') : s.go && !D.ok ? T('Skip', 'Passer') : T('Next', 'Suivant')}</button></div>`)
		+ `<p class="quiet">${D.n ? `<button id="back">${T('Back', 'Retour')}</button>` : ''}<button id="quit">${T('Leave the tutorial', 'Quitter le tutoriel')}</button></p>`;
	const on = (id, f) => { const e = document.getElementById(id); if (e) e.onclick = f; };
	on('list', () => { list = !list; draw(); }); on('show', () => send('show')); on('next', () => send('next')); on('back', () => send('back')); on('quit', () => send('quit'));
	for (const b of document.querySelectorAll('[data-c]')) b.onclick = () => { list = false; send('chapter', { c: +b.dataset.c }); };
}
addEventListener('message', e => { const m = e.data; if (m.type === 'guide') { const moved = !D || D.n !== m.n; D = m; if (moved) list = false; draw(); if (moved) scrollTo(0, 0); } }); send('ready');
