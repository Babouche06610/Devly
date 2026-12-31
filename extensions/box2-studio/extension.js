const vscode = require('vscode'), path = require('path'), fs = require('fs'), cp = require('child_process');
const tools = require('./lib/tools'), engine = require('./lib/engine'), projects = require('./lib/projects');
const i18n = require('./lib/i18n'), guide = require('./lib/guide'), tracks = require('./lessons');
const PANEL = 'https://box2-panel.runemodpro.workers.dev'; // the BOX² Studio control panel
/** @type {vscode.ExtensionContext} */ let ctx;
let home, welcome, gallery, lesson, preview, tester, guideView;

const conf = k => vscode.workspace.getConfiguration('devly').get(k);
const code = () => { const l = conf('language'); return i18n.list.some(x => x.id === l) ? l : 'en'; };
const lang = () => code() === 'fr' ? 1 : 0;
/** Devly speaks English unless you pick another language. */
const tr = (en, fr, ...a) => { const c = code(); return i18n.fill(c === 'fr' ? fr : i18n.words(c)[en] ?? en, a); };
const say = p => p && tr(p[0], p[1]);
const done = () => ctx.globalState.get('done', {});
const total = tracks.reduce((n, t) => n + t.lessons.length, 0);
const themesDir = () => vscode.extensions.getExtension('box2studio.box2-themes')?.extensionPath;
const themeList = () => { try { return JSON.parse(fs.readFileSync(path.join(themesDir(), 'index.json'), 'utf8')); } catch { return []; } };
const current = () => vscode.workspace.getConfiguration('workbench').get('colorTheme');
const setTheme = id => vscode.workspace.getConfiguration('workbench').update('colorTheme', id, vscode.ConfigurationTarget.Global);

const uiWords = () => { const w = i18n.words(code()), o = {}; for (const k of i18n.keys) if (w[k]) o[k] = w[k]; return o; };
function page(view, name, extra = '') {
	const m = f => view.asWebviewUri(vscode.Uri.file(path.join(ctx.extensionPath, 'media', f)));
	const nonce = [...Array(24)].map(() => Math.random().toString(36)[2] ?? 'x').join('');
	return `<!doctype html><html lang="${code()}"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src ${view.cspSource} data: https:; style-src ${view.cspSource} 'unsafe-inline'; script-src ${name === 'lesson' ? `'unsafe-inline' ${view.cspSource}` : `'nonce-${nonce}'`}; font-src ${view.cspSource}; connect-src ${view.cspSource}; frame-src 'self'"><link rel="stylesheet" href="${m('base.css')}"></head><body class="${name}${i18n.loose.has(code()) ? ' loose' : ''}">${extra}<div id="app"></div><script nonce="${nonce}">const vs=acquireVsCodeApi();const FR=${lang()},LG=${JSON.stringify(i18n.list.find(l => l.id === code()).name)},W=${JSON.stringify(uiWords()).replace(/</g, '\\u003c')},BASE="${m('shared')}/";const T=(en,fr,...a)=>{const s=FR?fr:W[en]??en;return a.length?s.replace(/\\{(\\d)\\}/g,(_,i)=>a[i]??''):s;};</script>${{ home: 1, welcome: 1 }[name] ? `<script nonce="${nonce}" src="${m(name === 'home' ? 'shared/moon.js' : 'shared/hole.js')}"></script>` : ''}<script nonce="${nonce}" src="${m(name + '.js')}"></script></body></html>`;
}
const webview = column => ({ viewColumn: column, options: { enableScripts: true, retainContextWhenHidden: true, localResourceRoots: [vscode.Uri.file(path.join(ctx.extensionPath, 'media'))] } });

// ------------------------------------------------------------------ home
async function homeData() {
	let recent = [];
	try { recent = (await vscode.commands.executeCommand('_workbench.getRecentlyOpened')).workspaces.filter(w => w.folderUri).slice(0, 6).map(w => ({ name: path.basename(w.folderUri.fsPath), dir: path.dirname(w.folderUri.fsPath), uri: w.folderUri.toString() })); } catch { }
	const d = done(), list = themeList();
	const fresh = !ctx.globalState.get('setup'), g = guideState();
	const strip = list.length ? [...Array(10)].map((_, i) => list[(Math.floor(Date.now() / 864e5) * 7 + i * 31) % list.length]) : [];
	return { type: 'data', recent, fresh, looks: fresh ? LOOKS.map(id => list.find(t => t.id === id)).filter(Boolean) : [], guide: { on: g.on, n: g.done.length, total: guide.count, chapters: guide.chapters.map((c, i) => ({ t: say(c.t), about: say(c.about), n: c.steps.length, done: g.done.filter(k => k.startsWith(c.id + '/')).length })) }, themes: strip, themeCount: list.length, theme: current(), total,
		tracks: tracks.map(t => ({ id: t.id, project: !!t.project, js: !!t.js, lang: t.lang, name: nameOf(t), about: say(t.about), n: t.lessons.length, done: t.lessons.map((_, i) => !!d[`${t.id}/${i}`]) })),
		projects: projects.map(p => ({ id: p.id, name: p.name, about: say(p.about) })), languages: i18n.list.length, version: vscode.extensions.getExtension('box2studio.box2-studio').packageJSON.devly ?? '' };
}
const refresh = async () => { if (home) home.webview.postMessage(await homeData()); learnTree.fire(); };
function attachHome(p) {
	home = p; p.iconPath = vscode.Uri.file(path.join(ctx.extensionPath, 'media', 'icon.png'));
	p.webview.options = { enableScripts: true, localResourceRoots: [vscode.Uri.file(path.join(ctx.extensionPath, 'media'))] };
	p.webview.html = page(p.webview, 'home');
	p.onDidDispose(() => { home = undefined; });
	p.onDidChangeViewState(() => p.visible && refresh());
	p.webview.onDidReceiveMessage(async m => {
		if (m.type === 'ready') return p.webview.postMessage(await homeData());
		if (m.type === 'cmd' && OK.has(m.id)) return vscode.commands.executeCommand(m.id, ...(m.args ?? []));
		if (m.type === 'open') return vscode.commands.executeCommand('vscode.openFolder', vscode.Uri.parse(m.uri));
		if (m.type === 'theme') { await setTheme(m.id); return refresh(); }
		if (m.type === 'lesson') { const t = tracks.find(t => t.id === m.id), d = done(); const i = m.i ?? Math.max(0, t.lessons.findIndex((_, i) => !d[`${t.id}/${i}`])); return openLesson(t.id, i); }
		if (m.type === 'support') return vscode.env.openExternal(vscode.Uri.parse('https://buymeacoffee.com/box2studio'));
		if (m.type === 'project') return newProject(m.id);
		if (m.type === 'lang') return m.id ? setLang(m.id) : pickLanguage();
		if (m.type === 'guide') return openGuide(m.c);
		if (m.type === 'setup') { await ctx.globalState.update('setup', { level: m.level, at: Date.now() }); await refresh(); if (m.go) openGuide(m.level === 'pro' ? guide.chapters.findIndex(c => c.pro) : 0); return; }
	});
}
const OK = new Set(['workbench.action.files.openFolder', 'workbench.action.files.openFile', 'workbench.action.files.newUntitledFile', 'git.clone', 'box2.themes', 'box2.randomTheme', 'box2.newProject', 'box2.tester', 'workbench.view.extensions', 'workbench.extensions.search', 'workbench.action.showCommands', 'workbench.action.openGlobalKeybindings', 'workbench.action.quickOpen', 'workbench.action.findInFiles', 'workbench.action.terminal.toggleTerminal', 'workbench.action.splitEditor', 'box2.language', 'box2.guide', 'box2.home']);
function openHome() { if (home) return home.reveal(); const w = webview(vscode.ViewColumn.Active); attachHome(vscode.window.createWebviewPanel('box2.home', tr('Home', 'Accueil'), w.viewColumn, w.options)); }
const LOOKS = ['BOX² Dark', 'Copper Mine Night', 'Moss Garden Dusk', 'Sour Cherry Abyss', 'Lighthouse Paper', 'Tidepool Noon'];
// ------------------------------------------------------------------ languages
const setLang = id => vscode.workspace.getConfiguration('devly').update('language', id, vscode.ConfigurationTarget.Global);
function newLanguage() { // every open page starts again in the new language
	if (home) { home.title = tr('Home', 'Accueil'); home.webview.html = page(home.webview, 'home'); } if (welcome) { welcome.title = tr('Welcome', 'Bienvenue'); welcome.webview.html = page(welcome.webview, 'welcome'); }
	if (gallery) gallery.webview.html = page(gallery.webview, 'themes'); if (lesson) showLesson(); if (tester) tester.webview.html = page(tester.webview, 'tester'); if (guideView) guideView.webview.html = page(guideView.webview, 'guide'); learnTree.fire();
}
async function pickLanguage() {
	const now = code(), sep = label => ({ label, kind: vscode.QuickPickItemKind.Separator }), item = l => ({ label: `${l.id === now ? '$(check) ' : ''}${l.name}`, description: l.en, detail: undefined, id: l.id });
	const full = i18n.list.filter(l => i18n.hasGuide(l.id)), rest = i18n.list.filter(l => !i18n.hasGuide(l.id));
	const r = await vscode.window.showQuickPick([{ label: '$(menu) Menus and settings of the editor', description: 'English by default, 13 languages', id: 'menus' }, sep('pages and tutorial'), ...full.map(item), sep('pages, with the tutorial in English'), ...rest.map(item)], { title: 'Language of Devly', placeHolder: 'Code, menus and lessons stay in English', matchOnDescription: true });
	if (r?.id === 'menus') return pickMenus(); if (r) await setLang(r.id);
}
/** The menus use Microsoft's open source translations (MIT), which come with Devly. */
async function pickMenus() {
	const r = await vscode.window.showQuickPick([{ label: 'English', id: 'en' }, ...i18n.list.filter(l => l.menus).map(l => ({ label: l.name, description: l.en, id: l.menus }))], { title: 'Language of the menus and settings', placeHolder: 'Devly restarts to change it. Most tutorials online use the English names.', matchOnDescription: true });
	if (!r) return; const ext = `box2studio.devly-menus-${r.id}`;
	if (r.id !== 'en' && !vscode.extensions.getExtension(ext)) await vscode.window.withProgress({ location: vscode.ProgressLocation.Notification, title: `Adding ${r.label}` }, () => vscode.commands.executeCommand('workbench.extensions.installExtension', vscode.Uri.file(path.join(ctx.extensionPath, 'packs', `${r.id}.vsix`))));
	await vscode.commands.executeCommand('_devly.menus', r.id, r.label, ext);
}
// ------------------------------------------------------------------ welcome
const today = l => l[Math.floor(Date.now() / 864e5) * 7 % l.length];
async function welcomeData() {
	const d = await homeData(), day = today(tracks.filter(t => !t.project).flatMap(t => t.lessons.map((l, i) => ({ id: t.id, i, title: say(l.t), track: `${nameOf(t)} ${i + 1}` })))), l = themeList();
	return { type: 'data', recent: d.recent, projects: projects.length, total, day, look: l.length ? today(l) : null, startup: startsWithWelcome(), language: i18n.list.find(l => l.id === code()).name };
}
const startsWithWelcome = () => /^welcomePage/.test(vscode.workspace.getConfiguration('workbench').get('startupEditor'));
function openWelcome() { if (welcome) return welcome.reveal(); const w = webview(vscode.ViewColumn.Active); attachWelcome(vscode.window.createWebviewPanel('box2.welcome', tr('Welcome', 'Bienvenue'), w.viewColumn, w.options)); }
function attachWelcome(p) {
	welcome = p; p.iconPath = vscode.Uri.file(path.join(ctx.extensionPath, 'media', 'icon.png')); p.webview.options = webview(1).options; p.webview.html = page(p.webview, 'welcome'); p.onDidDispose(() => { welcome = undefined; });
	const send = async () => p.webview.postMessage(await welcomeData()); p.onDidChangeViewState(() => p.visible && send());
	p.webview.onDidReceiveMessage(async m => {
		if (m.type === 'ready') return send();
		if (m.type === 'cmd' && OK.has(m.id)) return vscode.commands.executeCommand(m.id, ...(m.args ?? []));
		if (m.type === 'open') return vscode.commands.executeCommand('vscode.openFolder', vscode.Uri.parse(m.uri));
		if (m.type === 'lesson' && tracks.some(t => t.id === m.id)) return openLesson(m.id, m.i);
		if (m.type === 'theme') return setTheme(m.id);
		if (m.type === 'find') return vscode.commands.executeCommand('workbench.action.quickOpen', (vscode.workspace.workspaceFolders ? '' : '>') + String(m.q));
		if (m.type === 'startup') return vscode.workspace.getConfiguration('workbench').update('startupEditor', m.on ? 'welcomePage' : 'none', vscode.ConfigurationTarget.Global);
	});
}
// ------------------------------------------------------------------ the tutorial
const flat = guide.chapters.flatMap((c, ci) => c.steps.map((s, i) => ({ c, ci, i, s, key: `${c.id}/${i}` })));
let guideNow; // kept here: the stored copy can come back late when two writes follow each other
const guideState = () => guideNow ??= { on: false, n: 0, done: [], ...ctx.globalState.get('guide') };
const setGuide = async o => { guideNow = { ...guideState(), ...o }; sendGuide(); await ctx.globalState.update('guide', guideNow); };
const practiceDir = () => { const h = require('os').homedir(), d = ['Documents', 'OneDrive/Documents'].map(x => path.join(h, x)).find(fs.existsSync) ?? h; return path.join(d, 'Devly Practice'); };
const kit = { inPractice: () => vscode.workspace.workspaceFolders?.some(f => f.uri.fsPath.toLowerCase() === practiceDir().toLowerCase()) ?? false, active: n => path.basename(vscode.window.activeTextEditor?.document.fileName ?? lastRun ?? '') === n || path.basename(lastRun ?? '') === n, preview: () => !!preview, groups: () => vscode.window.tabGroups.all.length, breakpoints: () => vscode.debug.breakpoints.length };
let lastRun, okNow = '';
function sendGuide() {
	const g = guideState(), f = flat[g.n]; if (!f || !guideView) return; 
	guideView.title = tr('Tutorial', 'Tutoriel');
	guideView.webview.postMessage({ type: 'guide', n: g.n, total: flat.length, c: f.ci, i: f.i, ok: okNow === f.key || !!f.s.go && g.done.includes(f.key), chapters: guide.chapters.map(c => ({ t: say(c.t), about: say(c.about), n: c.steps.length, done: g.done.filter(k => k.startsWith(c.id + '/')).length })), step: { t: say(f.s.t), x: say(f.s.x), go: say(f.s.go), show: say(f.s.show?.label) ?? (f.s.spot ? tr('Show me', 'Montre-moi') : undefined) } });
}
/** Something happened in the window: is it what the current step was waiting for? */
function signal(name, e) {
	const g = guideState(); if (!g.on) return; const f = flat[g.n]; if (f?.s.when !== name || okNow === f.key) return;
	try { if (!f.s.ok(e, kit)) return; } catch { return; }
	okNow = f.key; spot(); setGuide({ done: [...new Set([...g.done, f.key])] }).then(() => home?.visible && refresh());
}
const spot = (s, ms) => vscode.commands.executeCommand('_devly.spot', s?.at, say(s?.label), ms).then(undefined, () => { });
async function openGuide(c) {
	if (Number.isInteger(c) && guide.chapters[c]) await moveGuide(flat.findIndex(f => f.ci === c)); else await setGuide({ on: true });
	await vscode.commands.executeCommand('box2.guideView.focus');
}
async function moveGuide(n) {
	okNow = ''; await setGuide({ on: true, n: Math.max(0, Math.min(flat.length - 1, n)) }); spot(); signal('start'); if (vscode.window.terminals.length) signal('terminal'); const s = flat[guideState().n].s;
	if (s.spot && !s.go) setTimeout(() => spot(s.spot, 6000), 250);
}
async function endGuide(finished) {
	await setGuide({ on: false }); spot(); await vscode.commands.executeCommand('workbench.action.closeAuxiliaryBar'); if (finished) { await setGuide({ n: 0 }); openHome(); refresh(); }
	else vscode.window.showInformationMessage(tr('The tutorial waits for you on the Home page.', 'Le tutoriel t\'attend sur la page d\'accueil.'));
}
async function makePractice() {
	const dir = practiceDir(); fs.mkdirSync(dir, { recursive: true });
	for (const [f, t] of Object.entries(guide.practice(lang()))) if (!fs.existsSync(path.join(dir, f))) fs.writeFileSync(path.join(dir, f), t);
	return dir;
}
const practiceFile = async f => { const dir = await makePractice(); return vscode.window.showTextDocument(vscode.Uri.file(path.join(dir, f)), { preview: false, viewColumn: vscode.ViewColumn.One }); };
const x = (...a) => vscode.commands.executeCommand(...a);
const acts = {
	explorer: () => x('workbench.view.explorer'), search: () => x('workbench.view.search'), scm: () => x('workbench.view.scm'), debug: () => x('workbench.view.debug'), ext: () => x('workbench.view.extensions'), problems: () => x('workbench.actions.view.problems'),
	palette: () => x('workbench.action.showCommands'), quick: () => x('workbench.action.quickOpen', ''), terminal: () => x('workbench.action.terminal.focus'), split: () => x('workbench.action.splitEditor'), themes: () => openGallery(), keys: () => x('workbench.action.openGlobalKeybindings'), settings: () => x('workbench.action.openSettings', 'devly'), home: () => openHome(),
	newFile: async () => { await x('workbench.view.explorer'); await x('explorer.newFile'); }, lesson: () => { const d = done(), t = tracks.find(t => t.id === 'python'); return openLesson('python', Math.max(0, t.lessons.findIndex((_, i) => !d[`python/${i}`]))); },
	tester: async () => { await practiceFile('double.py'); await x('box2.tester'); },
	practice: async () => { const dir = await makePractice(); if (kit.inPractice()) return signal('start'); await setGuide({ on: true }); await x('vscode.openFolder', vscode.Uri.file(dir), { forceReuseWindow: true }); },
	hello: () => practiceFile('hello.py'), broken: () => practiceFile('broken.py'), shop: () => practiceFile('shop.js'), messy: () => practiceFile('messy.js'), colors: () => practiceFile('colors.txt'), page: () => practiceFile('page.html'),
};
const guideProvider = { resolveWebviewView(v) {
	guideView = v; v.webview.options = webview(1).options; v.webview.html = page(v.webview, 'guide'); v.onDidDispose(() => { guideView = undefined; });
	v.webview.onDidReceiveMessage(async m => {
		const g = guideState(), f = flat[g.n];
		if (m.type === 'ready') { if (!g.on) await setGuide({ on: true }); sendGuide(); signal('start'); }
		if (m.type === 'show') { if (f.s.show) await acts[f.s.show.act](); if (f.s.spot) setTimeout(() => spot(f.s.spot), f.s.show ? 500 : 0); }
		if (m.type === 'next') { if (!f.s.go) await setGuide({ done: [...new Set([...g.done, f.key])] }); if (g.n + 1 >= flat.length) return endGuide(true); await moveGuide(g.n + 1); }
		if (m.type === 'back') await moveGuide(g.n - 1);
		if (m.type === 'chapter') await moveGuide(flat.findIndex(f => f.ci === m.c));
		if (m.type === 'quit') endGuide(false);
	});
} };
function watchForGuide(c) {
	const on = (ev, name, f = e => e) => c.subscriptions.push(ev(e => signal(name, f(e))));
	on(vscode.window.onDidChangeActiveTextEditor, 'open'); on(vscode.workspace.onDidSaveTextDocument, 'save'); on(vscode.workspace.onDidChangeTextDocument, 'edit'); on(vscode.workspace.onDidCreateFiles, 'create'); on(vscode.workspace.onDidRenameFiles, 'files'); on(vscode.workspace.onDidDeleteFiles, 'files');
	on(vscode.window.onDidChangeTextEditorSelection, 'select'); on(vscode.window.onDidOpenTerminal, 'terminal'); on(vscode.debug.onDidChangeBreakpoints, 'breakpoint'); on(vscode.window.tabGroups.onDidChangeTabGroups, 'groups');
	c.subscriptions.push(vscode.window.onDidChangeActiveTerminal(t => t && signal('terminal')), vscode.workspace.onDidChangeConfiguration(e => e.affectsConfiguration('workbench.colorTheme') && signal('theme')));
	const git = vscode.extensions.getExtension('vscode.git'); git?.activate().then(e => { const api = e.enabled && e.getAPI(1); if (!api) return; const w = r => { let head = r.state.HEAD?.commit; c.subscriptions.push(r.state.onDidChange(() => { const h = r.state.HEAD?.commit; if (h && h !== head) { head = h; signal('commit'); } })); }; api.repositories.forEach(w); c.subscriptions.push(api.onDidOpenRepository(w)); }, () => { });
}

// ------------------------------------------------------------------ themes
function openGallery() {
	if (gallery) return gallery.reveal();
	const w = webview(vscode.ViewColumn.Active);
	attachGallery(vscode.window.createWebviewPanel('box2.themes', tr('Themes', 'Thèmes'), w.viewColumn, w.options));
}
function attachGallery(p) {
	gallery = p; p.webview.options = { enableScripts: true, localResourceRoots: [vscode.Uri.file(path.join(ctx.extensionPath, 'media'))] };
	p.webview.html = page(p.webview, 'themes');
	p.onDidDispose(() => { gallery = undefined; });
	const send = () => p.webview.postMessage({ type: 'data', themes: themeList(), theme: current(), fav: ctx.globalState.get('fav', []) });
	const l = vscode.workspace.onDidChangeConfiguration(e => e.affectsConfiguration('workbench.colorTheme') && p.webview.postMessage({ type: 'theme', theme: current() }));
	p.onDidDispose(() => l.dispose());
	p.webview.onDidReceiveMessage(async m => { if (m.type === 'ready') send(); if (m.type === 'theme') await setTheme(m.id); if (m.type === 'fav') await ctx.globalState.update('fav', m.list); });
}
async function randomTheme() { const l = themeList(); if (!l.length) return; const t = l[Math.floor(Math.random() * l.length)]; await setTheme(t.id); vscode.window.setStatusBarMessage(`$(symbol-color) ${t.id}`, 5000); }

// ------------------------------------------------------------------ projects
async function newProject(id) {
	const p = projects.find(p => p.id === id) ?? (await vscode.window.showQuickPick(projects.map(p => ({ label: p.name, description: say(p.about), p })), { placeHolder: tr('What do you want to make?', 'Tu veux faire quoi ?') }))?.p;
	if (!p) return;
	const name = await vscode.window.showInputBox({ prompt: tr('Name of the project', 'Nom du projet'), value: `my-${p.id}`, validateInput: v => /^[\w][\w .-]{0,60}$/.test(v) && !/[. ]$/.test(v) ? undefined : tr('Letters, digits, spaces and dashes', 'Lettres, chiffres, espaces et tirets') });
	if (!name) return;
	const dir = await vscode.window.showOpenDialog({ canSelectFolders: true, canSelectFiles: false, openLabel: tr('Create it here', 'Créer ici'), title: tr('Where should the folder go?', 'Où mettre le dossier ?') });
	if (!dir) return;
	const root = path.join(dir[0].fsPath, name);
	if (fs.existsSync(root)) return vscode.window.showErrorMessage(tr(`There is already something called ${name} there.`, `Il y a déjà quelque chose qui s'appelle ${name} à cet endroit.`));
	for (const [f, text] of Object.entries(p.files(name))) { fs.mkdirSync(path.dirname(path.join(root, f)), { recursive: true }); fs.writeFileSync(path.join(root, f), text); }
	await ctx.globalState.update('openAfter', { root, file: path.join(root, p.open), at: Date.now() });
	await vscode.commands.executeCommand('vscode.openFolder', vscode.Uri.file(root), { forceReuseWindow: true });
}

// ------------------------------------------------------------------ run
async function runFile() {
	const ed = vscode.window.activeTextEditor; if (!ed) return;
	let doc = ed.document, file = doc.fileName, t = tools.forFile(file);
	if (doc.isUntitled) {
		const ext = { python: 'py', javascript: 'js', typescript: 'ts', lua: 'lua', sql: 'sql', html: 'html', c: 'c', cpp: 'cpp', csharp: 'cs', java: 'java', go: 'go', rust: 'rs', php: 'php', ruby: 'rb', powershell: 'ps1', bat: 'bat', shellscript: 'sh' }[doc.languageId];
		if (!ext) return vscode.window.showInformationMessage(tr('Save the file first, so Devly knows its language.', 'Enregistre d\'abord le fichier, pour que Devly connaisse son langage.'));
		const dir = path.join(ctx.globalStorageUri.fsPath, 'scratch'); fs.mkdirSync(dir, { recursive: true });
		file = path.join(dir, `scratch.${ext}`); fs.writeFileSync(file, doc.getText()); t = tools.forFile(file);
	} else if (doc.isDirty) await doc.save();
	if (!t) return vscode.window.showInformationMessage(tr(`Devly does not know how to run ${path.basename(file)} yet. The terminal is there for anything else.`, `Devly ne sait pas encore lancer ${path.basename(file)}. Le terminal est là pour tout le reste.`));
	lastRun = file; if (t.preview) return showPreview(doc.isUntitled ? doc.getText() : null, file);
	const steps = await tools.has(t) ? t.steps(file) : t.builtin ? [[process.execPath, path.join(ctx.extensionPath, 'lib', 'run.mjs'), t.builtin, file]] : null;
	if (!steps) return missing(t);
	fs.mkdirSync(path.join(require('os').tmpdir(), 'devly-run'), { recursive: true });
	let code = 0; for (const s of steps) { code = await step(t, s, path.dirname(file), steps.length > 1 && s === steps[0]); if (code !== 0) break; }
	signal('run', { code, file });
}
function step(t, [bin, ...args], cwd, quiet) {
	const env = bin === process.execPath ? { ELECTRON_RUN_AS_NODE: '1', NODE_OPTIONS: '', NODE_NO_WARNINGS: '1' } : undefined;
	const task = new vscode.Task({ type: 'devly', n: 1 }, vscode.TaskScope.Workspace, `${tr('Run', 'Lancer')} ${t.name}`, 'Devly', new vscode.ProcessExecution(bin, args, { cwd, env }));
	task.presentationOptions = { reveal: vscode.TaskRevealKind.Always, panel: vscode.TaskPanelKind.Dedicated, clear: true, echo: false, showReuseMessage: false, focus: !quiet };
	return new Promise(r => { let ex; const l = vscode.tasks.onDidEndTaskProcess(e => { if (e.execution === ex || e.execution.task.definition.n === task.definition.n) { l.dispose(); r(e.exitCode); } }); vscode.tasks.executeTask(task).then(e => { ex = e; }, e => { l.dispose(); vscode.window.showErrorMessage(String(e.message ?? e)); r(1); }); });
}
async function missing(t) {
	const cmd = process.platform === 'win32' && t.winget ? `winget install --id ${t.winget} -e` : null, a = tr('Prepare the install', 'Préparer l\'installation'), b = tr('Open the website', 'Ouvrir le site');
	const r = await vscode.window.showInformationMessage(tr(`${t.name} is not installed on this PC yet.`, `${t.name} n'est pas encore installé sur ce PC.`), ...(cmd ? [a] : []), ...(t.url ? [b] : []));
	if (r === a) { const term = vscode.window.createTerminal(tr('Install', 'Installation') + ' ' + t.name); term.show(); term.sendText(cmd, false); vscode.window.showInformationMessage(tr('The command is ready in the terminal: press Enter to install, then restart Devly.', 'La commande est prête dans le terminal : appuie sur Entrée pour installer, puis redémarre Devly.')); }
	if (r === b) vscode.env.openExternal(vscode.Uri.parse(t.url));
}
/** Live page, with its own scripts, styles and pictures. */
function showPreview(text, file) {
	const dir = path.dirname(file);
	if (!preview) { preview = vscode.window.createWebviewPanel('box2.preview', '', { viewColumn: vscode.ViewColumn.Beside, preserveFocus: true }, { enableScripts: true, localResourceRoots: [vscode.Uri.file(dir), ...(vscode.workspace.workspaceFolders ?? []).map(f => f.uri)] }); preview.onDidDispose(() => { preview = undefined; }); }
	else { preview.webview.options = { enableScripts: true, localResourceRoots: [vscode.Uri.file(dir), ...(vscode.workspace.workspaceFolders ?? []).map(f => f.uri)] }; preview.reveal(undefined, true); }
	preview.title = path.basename(file); preview.file = file;
	const base = preview.webview.asWebviewUri(vscode.Uri.file(dir + path.sep)).toString().replace(/\/?$/, '/');
	const body = text ?? vscode.workspace.textDocuments.find(d => d.fileName === file)?.getText() ?? fs.readFileSync(file, 'utf8');
	preview.webview.html = `<base href="${base}"><style>html{background:#fff;color:#000}body{padding:0}</style><!-- ${Date.now()} -->` + body;
}

// ------------------------------------------------------------------ lessons
const learnTree = Object.assign(new vscode.EventEmitter(), {});
const provider = { onDidChangeTreeData: learnTree.event,
	getTreeItem: n => n,
	getChildren: n => {
		const d = done();
		if (!n) return tracks.map(t => { const k = t.lessons.filter((_, i) => d[`${t.id}/${i}`]).length; const x = new vscode.TreeItem(nameOf(t), vscode.TreeItemCollapsibleState.Collapsed); x.id = t.id; x.description = `${k}/${t.lessons.length}`; x.tooltip = say(t.about); x.iconPath = new vscode.ThemeIcon(k === t.lessons.length ? 'pass-filled' : t.project ? 'rocket' : 'mortar-board'); return x; });
		const t = tracks.find(t => t.id === n.id);
		return t.lessons.map((l, i) => { const x = new vscode.TreeItem(`${i + 1}. ${say(l.t)}`); x.id = `${t.id}/${i}`; x.iconPath = new vscode.ThemeIcon(d[x.id] ? 'pass-filled' : 'circle-large-outline'); x.command = { command: 'box2.lesson', title: '', arguments: [t.id, i] }; return x; });
	} };
const nameOf = t => lang() && t.nameFr || t.name;
const slug = s => s.normalize('NFD').replace(/[^\w ]/g, '').trim().replace(/ +/g, '-').toLowerCase();
const lessonFile = (t, i) => path.join(ctx.globalStorageUri.fsPath, 'learn', t.id, `${String(i + 1).padStart(2, '0')}-${slug(t.lessons[i].t[0])}.${t.file}`);
let at; // { t, i }
async function openLesson(id, i, reset) {
	if (id === undefined) { const p = await vscode.window.showQuickPick(tracks.flatMap(t => t.lessons.map((l, i) => ({ label: `${nameOf(t)} ${i + 1}`, description: say(l.t), t, i }))), { placeHolder: tr('Which lesson?', 'Quelle leçon ?') }); if (!p) return; id = p.t.id; i = p.i; }
	const t = tracks.find(t => t.id === id); at = { t, i };
	const f = lessonFile(t, i);
	const from = t.project && i && done()[`${id}/${i - 1}`] && fs.existsSync(lessonFile(t, i - 1)) ? fs.readFileSync(lessonFile(t, i - 1), 'utf8') : t.lessons[i].s; // a project goes on from what you wrote
	if (reset || !fs.existsSync(f)) { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, from); }
	const doc = await vscode.workspace.openTextDocument(f);
	if (reset && doc.isDirty) { const e = new vscode.WorkspaceEdit(); e.replace(doc.uri, new vscode.Range(0, 0, doc.lineCount, 0), from); await vscode.workspace.applyEdit(e); await doc.save(); }
	await vscode.window.showTextDocument(doc, { viewColumn: vscode.ViewColumn.One, preview: true });
	if (!lesson) { const w = webview(vscode.ViewColumn.Two); lesson = vscode.window.createWebviewPanel('box2.lesson', 'DevDumies', { viewColumn: w.viewColumn, preserveFocus: true }, w.options); lesson.iconPath = vscode.Uri.file(path.join(ctx.extensionPath, 'media', 'learn.svg')); lesson.onDidDispose(() => { lesson = undefined; });
		lesson.webview.onDidReceiveMessage(m => { if (m.type === 'ready') sendLesson(); if (m.type === 'check') check(); if (m.type === 'go') openLesson(at.t.id, m.i); if (m.type === 'reset') openLesson(at.t.id, at.i, true); if (m.type === 'home') openHome(); if (m.type === 'solution') solution(); if (m.type === 'keep') keepProject(); });
		showLesson(); } else sendLesson();
}
const showLesson = () => { lesson.webview.html = page(lesson.webview, 'lesson'); };
function sendLesson() {
	if (!lesson || !at) return; const { t, i } = at, l = t.lessons[i], d = done(); lesson.title = `${nameOf(t)} ${i + 1}`;
	lesson.webview.postMessage({ type: 'lesson', track: nameOf(t), code_: t.lang, i, n: t.lessons.length, title: say(l.t), text: say(l.x), hint: say(l.h), done: t.lessons.map((_, k) => !!d[`${t.id}/${k}`]), live: t.lang === 'html', js: !!t.js, project: !!t.project, code: vscode.workspace.textDocuments.find(x => x.fileName === lessonFile(t, i))?.getText() ?? '', data: t.setup && i < 5 ? 1 : 0 });
}
async function solution() { const { t, i } = at; const d = await vscode.workspace.openTextDocument({ content: t.lessons[i].a, language: { py: 'python', js: 'javascript', ts: 'typescript', lua: 'lua', sql: 'sql', html: 'html' }[t.file] }); vscode.window.showTextDocument(d, { viewColumn: vscode.ViewColumn.One, preview: true }); }
/** A finished guided project becomes a folder of its own. */
async function keepProject() {
	const { t, i } = at, name = await vscode.window.showInputBox({ prompt: tr('Name of the project', 'Nom du projet'), value: t.id.slice(2), validateInput: v => /^[\w][\w .-]{0,60}$/.test(v) && !/[. ]$/.test(v) ? undefined : tr('Letters, digits, spaces and dashes', 'Lettres, chiffres, espaces et tirets') }); if (!name) return;
	const dir = await vscode.window.showOpenDialog({ canSelectFolders: true, canSelectFiles: false, openLabel: tr('Keep it here', 'Le garder ici') }); if (!dir) return;
	const root = path.join(dir[0].fsPath, name), file = path.join(root, t.lang === 'html' ? 'index.html' : `main.${t.file}`); if (fs.existsSync(root)) return vscode.window.showErrorMessage(tr(`There is already something called ${name} there.`, `Il y a déjà quelque chose qui s'appelle ${name} à cet endroit.`));
	fs.mkdirSync(root, { recursive: true }); fs.copyFileSync(lessonFile(t, i), file); await ctx.globalState.update('openAfter', { root, file, at: Date.now() }); await vscode.commands.executeCommand('vscode.openFolder', vscode.Uri.file(root), { forceReuseWindow: true });
}
let checking = false;
async function check() {
	if (!at || checking) return; checking = true;
	try {
		const { t, i } = at, l = t.lessons[i], f = lessonFile(t, i), doc = await vscode.workspace.openTextDocument(f); if (doc.isDirty) await doc.save();
		lesson?.webview.postMessage({ type: 'busy' });
		const r = await engine({ lang: t.lang, code: doc.getText(), checks: l.c, setup: t.setup, solution: l.a }, vscode, 12);
		for (const c of r.checks) if (c.hint) c.hint = say(c.hint);
		if (r.ok) { const d = { ...done(), [`${t.id}/${i}`]: Date.now() }; await ctx.globalState.update('done', d); refresh(); }
		signal('checked', r); const d = done(); lesson?.webview.postMessage({ type: 'result', r, done: t.lessons.map((_, k) => !!d[`${t.id}/${k}`]) });
	} finally { checking = false; }
}

// ------------------------------------------------------------------ tester: input -> expected output, any language
const casesFile = () => { const w = vscode.workspace.workspaceFolders?.[0]; return w ? path.join(w.uri.fsPath, '.devly', 'tests.json') : path.join(ctx.globalStorageUri.fsPath, 'tests.json'); };
const loadCases = () => { try { return JSON.parse(fs.readFileSync(casesFile(), 'utf8')); } catch { return {}; } };
const keyOf = f => { const w = vscode.workspace.workspaceFolders?.[0]; return w && f.startsWith(w.uri.fsPath) ? path.relative(w.uri.fsPath, f).replace(/\\/g, '/') : f; };
let target;
function sendTester() { const e = vscode.window.activeTextEditor; if (e && e.document.uri.scheme === 'file' && tools.forFile(e.document.fileName) && !tools.forFile(e.document.fileName).preview) target = e.document.fileName; tester?.webview.postMessage({ type: 'cases', file: target ? path.basename(target) : null, cases: target ? loadCases()[keyOf(target)] ?? [] : [] }); }
const testerView = { resolveWebviewView(v) { tester = v; v.webview.options = webview(1).options; v.webview.html = page(v.webview, 'tester'); v.onDidDispose(() => { tester = undefined; });
	v.webview.onDidReceiveMessage(async m => {
		if (m.type === 'ready') sendTester();
		if (m.type === 'save' && target) { const all = loadCases(); all[keyOf(target)] = m.cases; fs.mkdirSync(path.dirname(casesFile()), { recursive: true }); fs.writeFileSync(casesFile(), JSON.stringify(all, null, 2)); }
		if (m.type === 'run' && target) runCases(m.cases);
	}); } };
async function runCases(cases) {
	const doc = vscode.workspace.textDocuments.find(d => d.fileName === target); if (doc?.isDirty) await doc.save();
	const t = tools.forFile(target), real = await tools.has(t), post = m => tester?.webview.postMessage(m), clean = s => String(s).replace(/\r/g, '').replace(/[ \t]+$/gm, '').trimEnd();
	if (!real && !t.builtin) { post({ type: 'stop' }); return missing(t); }
	const steps = real ? t.steps(target) : null; fs.mkdirSync(path.join(require('os').tmpdir(), 'devly-run'), { recursive: true });
	if (steps?.length > 1) { const b = await exec(steps[0], ''); if (b.code) return post({ type: 'result', all: cases.map(() => ({ ok: false, got: b.err || b.out })) }); }
	const all = [];
	for (const c of cases) {
		const s = Date.now(); let got, ok;
		if (steps) { const r = await exec(steps.at(-1), c.in); got = r.slow ? tr('Stopped after 10 seconds', 'Arrêté après 10 secondes') : r.code ? clean(r.out + '\n' + r.err) : clean(r.out); ok = !r.code && !r.slow && got === clean(c.out); }
		else { const r = await engine({ lang: t.builtin, code: fs.readFileSync(target, 'utf8'), input: c.in }, vscode); got = r.error ? clean(r.output + '\n' + r.error.message) : clean(r.output); ok = !r.error && got === clean(c.out); }
		all.push({ ok, got, ms: Date.now() - s }); post({ type: 'result', all: [...all] });
	}
	post({ type: 'result', all, end: true }); signal('tested', { ok: all.length > 0 && all.every(a => a.ok) });
}
const exec = ([bin, ...args], input) => new Promise(r => { const p = cp.spawn(bin, args, { cwd: path.dirname(target), windowsHide: true }); let out = '', err = '', slow = false; const t = setTimeout(() => { slow = true; p.kill(); }, 10000); p.stdout.on('data', d => { if (out.length < 2e5) out += d; }); p.stderr.on('data', d => { if (err.length < 2e5) err += d; }); p.on('error', e => { clearTimeout(t); r({ code: 1, out, err: String(e.message) }); }); p.on('close', code => { clearTimeout(t); r({ code, out, err, slow }); }); p.stdin.on('error', () => { }); p.stdin.end(input && !input.endsWith('\n') ? input + '\n' : input); });

// ------------------------------------------------------------------ updates
const newer = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 4; i++) if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) > (y[i] ?? 0); return false; };
async function checkUpdate(asked) {
	const mine = vscode.extensions.getExtension('box2studio.box2-studio').packageJSON.devly; if (!mine || !asked && (!conf('updates.check') || Date.now() - ctx.globalState.get('asked', 0) < 864e5)) return;
	try {
		const r = await fetch(`${PANEL}/v1/check?app=devly&v=${mine}`, { signal: AbortSignal.timeout(8000) }); if (!r.ok) throw new Error(r.status); const j = await r.json(); await ctx.globalState.update('asked', Date.now());
		if (j.message && ctx.globalState.get('msg') !== j.message.id) { await ctx.globalState.update('msg', j.message.id); vscode.window.showInformationMessage(String(j.message.text)); }
		if (j.version && newer(j.version, mine)) { const a = tr('Download', 'Télécharger'); if (await vscode.window.showInformationMessage(tr(`Devly ${j.version} is out. ${j.notes ?? ''}`, `Devly ${j.version} est sorti. ${j.notes ?? ''}`), a) === a) vscode.env.openExternal(vscode.Uri.parse(`${PANEL}/dl/devly`)); }
		else if (asked) vscode.window.showInformationMessage(tr(`Devly ${mine} is up to date.`, `Devly ${mine} est à jour.`));
	} catch { if (asked) vscode.window.showWarningMessage(tr('The update server did not answer.', 'Le serveur de mises à jour n\'a pas répondu.')); }
}

async function activate(c) {
	ctx = c; const on = (id, f) => c.subscriptions.push(vscode.commands.registerCommand(id, f));
	on('box2.home', openHome); on('box2.welcome', openWelcome); on('box2.language', pickLanguage); c.subscriptions.push(vscode.workspace.onDidChangeConfiguration(e => e.affectsConfiguration('devly.language') && newLanguage())); on('box2.themes', openGallery); on('box2.randomTheme', randomTheme); on('box2.newProject', newProject); on('box2.run', runFile); on('box2.lesson', openLesson); on('box2.check', check); on('box2.checkUpdate', () => checkUpdate(true));
	on('box2.guide', () => openGuide()); on('box2.tester', async () => { await vscode.commands.executeCommand('box2.testerView.focus'); sendTester(); });
	on('box2.resetProgress', async () => { const y = tr('Start over', 'Recommencer'); if (await vscode.window.showWarningMessage(tr('Forget which lessons are done? Your files stay.', 'Oublier les leçons terminées ? Tes fichiers restent.'), { modal: true }, y) === y) { await c.globalState.update('done', {}); refresh(); } });
	watchForGuide(c); c.subscriptions.push(vscode.window.registerWebviewViewProvider('box2.guideView', guideProvider, { webviewOptions: { retainContextWhenHidden: true } }), vscode.window.registerTreeDataProvider('box2.learn', provider), vscode.window.registerWebviewViewProvider('box2.testerView', testerView, { webviewOptions: { retainContextWhenHidden: true } }),
		vscode.window.registerWebviewPanelSerializer('box2.home', { deserializeWebviewPanel: async p => attachHome(p) }), vscode.window.registerWebviewPanelSerializer('box2.welcome', { deserializeWebviewPanel: async p => attachWelcome(p) }), vscode.window.registerWebviewPanelSerializer('box2.themes', { deserializeWebviewPanel: async p => attachGallery(p) }));
	const learnDir = path.join(c.globalStorageUri.fsPath, 'learn');
	const active = e => { const f = e?.document.fileName ?? '', isLesson = f.toLowerCase().startsWith(learnDir.toLowerCase()); vscode.commands.executeCommand('setContext', 'box2.lessonFile', isLesson); vscode.commands.executeCommand('setContext', 'box2.canRun', !!e && (!!tools.forFile(f) || e.document.isUntitled)); if (e) sendTester(); };
	active(vscode.window.activeTextEditor); c.subscriptions.push(vscode.window.onDidChangeActiveTextEditor(active));
	let later; c.subscriptions.push(vscode.workspace.onDidChangeTextDocument(e => { const f = e.document.fileName;
		if (lesson && at?.t.lang === 'html' && f === lessonFile(at.t, at.i)) lesson.webview.postMessage({ type: 'live', code: e.document.getText() });
		if (preview?.file && (f === preview.file || path.dirname(f) === path.dirname(preview.file) && f === preview.file)) { clearTimeout(later); later = setTimeout(() => preview && showPreview(null, preview.file), 350); } }),
		vscode.workspace.onDidSaveTextDocument(d => { if (preview?.file && d.fileName !== preview.file && path.dirname(d.fileName).startsWith(path.dirname(preview.file))) showPreview(null, preview.file); }));
	const run = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 1000); run.text = '$(home)'; run.tooltip = tr('Devly home', 'Accueil Devly'); run.command = 'box2.home'; run.show(); c.subscriptions.push(run);
	const after = c.globalState.get('openAfter');
	if (after && Date.now() - after.at < 120000 && vscode.workspace.workspaceFolders?.[0]?.uri.fsPath.toLowerCase() === after.root.toLowerCase()) { c.globalState.update('openAfter', undefined); vscode.window.showTextDocument(vscode.Uri.file(after.file), { preview: false }); }
	else if (conf('home.showOnStartup') && !startsWithWelcome() && !vscode.window.tabGroups.all.some(g => g.tabs.length)) openHome();
	if (guideState().on) vscode.commands.executeCommand('box2.guideView.focus').then(() => vscode.window.activeTextEditor || vscode.commands.executeCommand('workbench.action.focusActiveEditorGroup'));
	setTimeout(() => checkUpdate(false), 15000);
	return { engine, tools, guide: { state: guideState, move: moveGuide, steps: flat, acts, runCases: async (f, c) => { target = f; await runCases(c); }, solve: async () => { const f = lessonFile(at.t, at.i); fs.writeFileSync(f, at.t.lessons[at.i].a); await new Promise(r => setTimeout(r, 1500)); await check(); } } }; // used by the tests
}
module.exports = { activate, deactivate() { } };
