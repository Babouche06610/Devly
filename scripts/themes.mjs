// Draws the BOX² theme collection. Every world is a hand-picked set of hues; every mood decides light and depth.
// Colours live in OKLCH, so two themes of the same mood feel equally bright, and text contrast is measured, not guessed.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'extensions', 'box2-themes');
//  name            background h,c     accent keyword string function number   strength
const W = `Tidepool 230 .030 195 215 165 85 40 1
Night Market 300 .030 350 330 95 200 45 1.1
Fig Tree 340 .025 145 330 130 75 25 .8
Lighthouse 250 .028 85 250 85 30 180 .95
Copper Mine 45 .018 50 45 95 190 20 .9
Moss Garden 145 .022 140 120 95 170 55 .8
Paper Lantern 25 .020 40 20 80 150 260 1
Winter Bus 240 .012 230 260 200 40 330 .7
Sour Cherry 10 .028 10 355 120 60 210 1.05
Old Cinema 60 .010 80 25 70 210 300 .75
Coral Reef 200 .032 25 15 175 210 80 1.1
Lavender Farm 290 .024 300 290 145 210 70 .75
Swimming Pool 215 .036 205 225 190 95 20 1.1
Rust Belt 35 .014 40 30 130 80 230 .85
Greenhouse 160 .028 155 150 105 200 45 .9
Neon Alley 285 .026 330 320 140 195 90 1.3
Tangerine 50 .014 55 50 130 230 330 1.1
Polar Station 235 .020 200 240 180 280 60 .8
Vinyl Room 20 .012 30 15 95 170 280 .85
Blueprint 255 .055 90 210 90 185 40 .9
Tea House 100 .014 130 95 60 175 20 .65
Midnight Tram 265 .034 95 265 60 190 340 1
Watermelon 155 .020 10 5 145 85 200 1.1
Dust Storm 70 .020 65 55 100 25 200 .7
Orchid 320 .026 325 310 165 60 215 1
Harbour 225 .024 55 235 60 175 10 .85
Pinball 275 .020 60 350 65 200 140 1.25
Olive Grove 110 .020 110 95 125 60 30 .7
Aurora 180 .026 165 300 160 195 85 1.1
Brick Lane 30 .024 35 25 75 140 250 .85
Raincoat 90 .012 95 240 95 200 25 1.05
Deep Lake 220 .040 175 210 150 70 330 .9
Bubblegum 345 .022 350 340 190 270 80 1.05
Campfire 40 .026 50 30 85 60 180 1.05
Silver Birch 120 .006 150 200 110 30 270 .5
Jazz Club 290 .016 75 45 75 300 180 .85
Kiwi 125 .024 125 135 90 200 40 1
Sailor 250 .042 25 230 25 90 170 .95
Hot Springs 15 .018 190 10 190 50 100 .9
Quiet Library 75 .012 150 30 120 230 60 .55
Arcade 295 .040 195 340 95 175 25 1.35
Peach Fuzz 45 .022 35 20 110 320 220 .8
Storm Glass 210 .014 190 220 165 45 300 .65
Cactus 140 .016 135 25 135 60 330 .95
Velvet 330 .036 15 335 60 200 120 .95
Snow Fox 230 .006 40 25 200 230 90 .75
Honeycomb 80 .024 80 60 110 25 190 1.05
Metro 270 .008 260 260 145 25 55 1
Rose Quartz 0 .018 5 350 150 230 45 .7
Submarine 195 .034 95 185 95 25 130 .95
Papaya 35 .020 25 145 40 95 200 1.1
Observatory 275 .030 80 280 170 230 25 .85
Clay 50 .016 145 40 140 220 15 .65
Electric Eel 205 .030 125 125 185 95 330 1.3
Plum Jam 325 .032 60 315 85 170 20 .85
Meadow 130 .018 85 150 85 230 350 .95
Ink Well 260 .010 25 260 25 190 95 .75
Sunday Morning 85 .016 25 200 120 45 300 .8
Radio Tower 15 .010 15 15 200 85 145 1.15
Glacier 210 .024 210 200 230 165 280 .85
Marigold 65 .018 70 330 120 215 35 1.1
Subtropic 170 .030 20 175 60 325 95 1.15
Chalkboard 165 .022 95 60 95 200 10 .7
Overnight Train 245 .026 45 300 135 45 200 .9`.split('\n').map(l => { const m = /^(.+?)\s+([\d. ]+)$/.exec(l), n = m[2].split(' ').map(Number); return { name: m[1], bh: n[0], bc: n[1], h: { ac: n[2], kw: n[3], st: n[4], fn: n[5], nu: n[6] }, k: n[7] }; });
const M = [
	{ id: 'Night', dark: 1, bg: .185, step: .030, fg: .90, tok: .78, tc: .115, bk: 1 },
	{ id: 'Dusk', dark: 1, bg: .265, step: .028, fg: .89, tok: .80, tc: .085, bk: 1.15 },
	{ id: 'Abyss', dark: 1, bg: .090, step: .040, fg: .93, tok: .80, tc: .140, bk: .7 },
	{ id: 'Paper', dark: 0, bg: .985, step: -.022, fg: .30, tok: .50, tc: .135, bk: .28 },
	{ id: 'Noon', dark: 0, bg: .935, step: -.030, fg: .27, tok: .46, tc: .120, bk: .85 },
];
const lin = v => v <= .0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - .055;
function rgb(L, C, H) { const f = c => { const a = c * Math.cos(H * Math.PI / 180), b = c * Math.sin(H * Math.PI / 180), l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3; return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s]; }; let lo = 0, hi = C, r = f(C); if (r.some(v => v < -1e-4 || v > 1.0001)) { for (let i = 0; i < 18; i++) { const c = (lo + hi) / 2; f(c).some(v => v < -1e-4 || v > 1.0001) ? hi = c : lo = c; } r = f(lo); } return r.map(v => Math.min(1, Math.max(0, v))); }
const lum = r => .2126 * r[0] + .7152 * r[1] + .0722 * r[2], ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
const hex = r => '#' + r.map(v => Math.round(lin(v) * 255).toString(16).padStart(2, '0')).join('');
/** Moves the lightness until the colour is readable on every ground it can sit on. */
function on(grounds, L, C, H, need, dark) { let r; for (let i = 0; i < 60; i++) { r = rgb(L, C, H); if (grounds.every(g => ratio(r, g) >= need)) break; L += dark ? .01 : -.01; if (L > .99 || L < .05) break; } return r; }
const bucket = (h, c) => c < .05 ? 'grey' : h < 12 || h >= 345 ? h >= 345 ? 'pink' : 'red' : h < 35 ? 'red' : h < 65 ? 'orange' : h < 108 ? 'yellow' : h < 158 ? 'green' : h < 205 ? 'teal' : h < 272 ? 'blue' : h < 318 ? 'violet' : 'pink';
fs.rmSync(path.join(out, 'themes'), { recursive: true, force: true }); fs.mkdirSync(path.join(out, 'themes'), { recursive: true });
const index = [], themes = []; let worst = 99;
for (const m of M) for (const w of W) {
	const d = !!m.dark, g = n => rgb(m.bg + m.step * n, w.bc * m.bk * (1 + n * .12), w.bh), bg = g(0), side = g(d ? .55 : 1), raise = g(d ? 1.5 : 1.6), sel = g(d ? 3.4 : 3.6), line = g(d ? 2.6 : 3), hover = g(d ? 1.9 : 2.2);
	const G = [bg, side, raise], tk = (k, need = 4.6) => on(d ? [bg, raise] : [bg, raise], m.tok, m.tc * w.k * (k === 'ac' ? 1.1 : 1), w.h[k], need, d);
	const fg = on(G, m.fg, w.bc * .35, w.bh, 9, d), soft = on(G, d ? .66 : .50, w.bc * .8, w.bh, 4.6, d), com = on([bg, raise], d ? .58 : .56, w.bc * 1.3, w.bh, 3.6, d), ac = tk('ac'), kw = tk('kw'), st = tk('st'), fn = tk('fn'), nu = tk('nu'), ty = on([bg, raise], m.tok + (d ? .06 : -.02), m.tc * w.k * .6, (w.h.fn + 25) % 360, 4.6, d);
	const red = on([bg, raise], m.tok, .16, 25, 4.5, d), grn = on([bg, raise], m.tok, .13, 148, 4.5, d), yel = on([bg, raise], m.tok, .12, 82, 4.5, d);
	const solid = rgb(d ? .52 : .48, .15 * w.k, w.h.ac), onSolid = ratio(rgb(.985, 0, 0), solid) >= 4.5 ? rgb(.985, 0, 0) : rgb(.16, .02, w.h.ac); // button
	for (const [c, n] of [[fg, 7], [kw, 4.5], [st, 4.5], [fn, 4.5], [nu, 4.5], [com, 3.5]]) worst = Math.min(worst, ratio(c, bg) / n); worst = Math.min(worst, ratio(onSolid, solid) / 4.5);
	const X = Object.fromEntries(Object.entries({ bg, side, raise, sel, line, hover, fg, soft, com, ac, kw, st, fn, nu, ty, red, grn, yel, solid, onSolid }).map(([k, v]) => [k, hex(v)])), a = (c, o) => c + o;
	const id = `${w.name} ${m.id}`, file = id.toLowerCase().replace(/\W+/g, '-') + '.json';
	const colors = {
		foreground: X.fg, descriptionForeground: X.soft, 'icon.foreground': X.soft, focusBorder: X.ac, errorForeground: X.red, 'widget.border': X.line, 'widget.shadow': d ? '#00000066' : '#00000022', 'selection.background': a(X.ac, '55'), 'textLink.foreground': X.ac, 'textLink.activeForeground': X.ac, 'textCodeBlock.background': X.raise, 'textPreformat.foreground': X.nu, 'textPreformat.background': X.raise,
		'editor.background': X.bg, 'editor.foreground': X.fg, 'editorLineNumber.foreground': X.com, 'editorLineNumber.activeForeground': X.fg, 'editorCursor.foreground': X.ac, 'editor.selectionBackground': a(X.ac, d ? '40' : '38'), 'editor.inactiveSelectionBackground': a(X.ac, '22'), 'editor.wordHighlightBackground': a(X.fn, '26'), 'editor.lineHighlightBackground': a(X.raise, d ? 'aa' : 'cc'), 'editor.findMatchBackground': a(X.yel, '66'), 'editor.findMatchHighlightBackground': a(X.yel, '33'), 'editorIndentGuide.background1': X.line, 'editorIndentGuide.activeBackground1': X.soft, 'editorBracketMatch.background': a(X.ac, '26'), 'editorBracketMatch.border': X.ac, 'editorWhitespace.foreground': X.line,
		'editorBracketHighlight.foreground1': X.fg, 'editorBracketHighlight.foreground2': X.kw, 'editorBracketHighlight.foreground3': X.fn, 'editorWidget.background': X.raise, 'editorWidget.border': X.line, 'editorHoverWidget.background': X.raise, 'editorHoverWidget.border': X.line, 'editorSuggestWidget.background': X.raise, 'editorSuggestWidget.border': X.line, 'editorSuggestWidget.selectedBackground': X.sel, 'editorSuggestWidget.highlightForeground': X.ac, 'editorError.foreground': X.red, 'editorWarning.foreground': X.yel, 'editorInfo.foreground': X.fn, 'editorGutter.addedBackground': X.grn, 'editorGutter.modifiedBackground': X.yel, 'editorGutter.deletedBackground': X.red, 'editorStickyScroll.background': X.bg, 'editorStickyScrollHover.background': X.raise, 'minimap.background': X.bg,
		'activityBar.background': X.side, 'activityBar.foreground': X.fg, 'activityBar.inactiveForeground': X.com, 'activityBar.activeBorder': X.ac, 'activityBar.border': X.line, 'activityBarBadge.background': X.solid, 'activityBarBadge.foreground': X.onSolid, 'badge.background': X.solid, 'badge.foreground': X.onSolid,
		'sideBar.background': X.side, 'sideBar.foreground': X.fg, 'sideBar.border': X.line, 'sideBarTitle.foreground': X.soft, 'sideBarSectionHeader.background': X.side, 'sideBarSectionHeader.border': X.line, 'titleBar.activeBackground': X.side, 'titleBar.activeForeground': X.fg, 'titleBar.inactiveBackground': X.side, 'titleBar.inactiveForeground': X.com, 'titleBar.border': X.line, 'commandCenter.background': X.bg, 'commandCenter.border': X.line, 'commandCenter.foreground': X.soft,
		'statusBar.background': X.side, 'statusBar.foreground': X.soft, 'statusBar.border': X.line, 'statusBar.noFolderBackground': X.side, 'statusBar.debuggingBackground': X.solid, 'statusBar.debuggingForeground': X.onSolid, 'statusBarItem.remoteBackground': X.solid, 'statusBarItem.remoteForeground': X.onSolid,
		'tab.activeBackground': X.bg, 'tab.activeForeground': X.fg, 'tab.activeBorderTop': X.ac, 'tab.inactiveBackground': X.side, 'tab.inactiveForeground': X.soft, 'tab.border': X.line, 'tab.hoverBackground': X.raise, 'editorGroupHeader.tabsBackground': X.side, 'editorGroupHeader.tabsBorder': X.line, 'editorGroup.border': X.line, 'breadcrumb.foreground': X.soft, 'breadcrumb.focusForeground': X.fg,
		'panel.background': X.side, 'panel.border': X.line, 'panelTitle.activeBorder': X.ac, 'panelTitle.activeForeground': X.fg, 'panelTitle.inactiveForeground': X.soft, 'terminal.background': X.side, 'terminal.foreground': X.fg, 'terminalCursor.foreground': X.ac,
		'terminal.ansiBlack': d ? X.line : X.fg, 'terminal.ansiRed': X.red, 'terminal.ansiGreen': X.grn, 'terminal.ansiYellow': X.yel, 'terminal.ansiBlue': X.fn, 'terminal.ansiMagenta': X.kw, 'terminal.ansiCyan': X.st, 'terminal.ansiWhite': d ? X.fg : X.soft, 'terminal.ansiBrightBlack': X.com, 'terminal.ansiBrightRed': X.red, 'terminal.ansiBrightGreen': X.grn, 'terminal.ansiBrightYellow': X.yel, 'terminal.ansiBrightBlue': X.fn, 'terminal.ansiBrightMagenta': X.kw, 'terminal.ansiBrightCyan': X.st, 'terminal.ansiBrightWhite': X.fg,
		'button.background': X.solid, 'button.foreground': X.onSolid, 'button.hoverBackground': a(X.solid, 'dd'), 'button.secondaryBackground': X.sel, 'button.secondaryForeground': X.fg, 'button.secondaryHoverBackground': X.hover, 'input.background': d ? X.raise : X.bg, 'input.foreground': X.fg, 'input.border': X.line, 'input.placeholderForeground': X.com, 'inputOption.activeBorder': X.ac, 'dropdown.background': X.raise, 'dropdown.border': X.line, 'dropdown.foreground': X.fg, 'checkbox.background': X.raise, 'checkbox.border': X.com, 'checkbox.foreground': X.fg,
		'list.activeSelectionBackground': X.sel, 'list.activeSelectionForeground': X.fg, 'list.inactiveSelectionBackground': X.hover, 'list.inactiveSelectionForeground': X.fg, 'list.hoverBackground': X.raise, 'list.focusBackground': X.sel, 'list.highlightForeground': X.ac, 'tree.indentGuidesStroke': X.line, 'quickInput.background': X.raise, 'quickInput.foreground': X.fg, 'quickInputList.focusBackground': X.sel, 'quickInputList.focusForeground': X.fg, 'menu.background': X.raise, 'menu.foreground': X.fg, 'menu.selectionBackground': X.sel, 'menu.selectionForeground': X.fg, 'menu.border': X.line, 'menu.separatorBackground': X.line, 'menubar.selectionBackground': X.hover,
		'notifications.background': X.raise, 'notifications.border': X.line, 'notificationCenterHeader.background': X.side, 'peekView.border': X.ac, 'peekViewEditor.background': X.side, 'peekViewResult.background': X.raise, 'peekViewTitle.background': X.raise, 'scrollbarSlider.background': a(X.com, '40'), 'scrollbarSlider.hoverBackground': a(X.com, '66'), 'scrollbarSlider.activeBackground': a(X.com, '88'), 'progressBar.background': X.ac, 'keybindingLabel.background': X.hover, 'keybindingLabel.foreground': X.fg, 'keybindingLabel.border': X.line, 'keybindingLabel.bottomBorder': X.line,
		'gitDecoration.modifiedResourceForeground': X.yel, 'gitDecoration.untrackedResourceForeground': X.grn, 'gitDecoration.addedResourceForeground': X.grn, 'gitDecoration.deletedResourceForeground': X.red, 'gitDecoration.ignoredResourceForeground': X.com, 'gitDecoration.conflictingResourceForeground': X.nu, 'diffEditor.insertedTextBackground': a(X.grn, '26'), 'diffEditor.removedTextBackground': a(X.red, '26'), 'testing.iconPassed': X.grn, 'testing.iconFailed': X.red, 'charts.red': X.red, 'charts.green': X.grn, 'charts.yellow': X.yel, 'charts.blue': X.fn, 'charts.purple': X.kw,
	};
	const s = (scope, foreground, fontStyle) => ({ scope, settings: { foreground, ...(fontStyle !== undefined && { fontStyle }) } });
	const tokenColors = [s(['comment', 'punctuation.definition.comment'], X.com, 'italic'), s(['keyword', 'storage', 'storage.type', 'storage.modifier', 'keyword.control', 'variable.language', 'support.type.property-name.css'], X.kw), s(['keyword.operator', 'punctuation', 'meta.brace'], X.soft), s(['string', 'string.quoted', 'string.template', 'markup.inline.raw', 'support.constant.property-value'], X.st), s(['constant.numeric', 'constant.language', 'constant.character.escape', 'constant.other', 'support.constant', 'keyword.other.unit'], X.nu), s(['entity.name.function', 'support.function', 'meta.function-call.generic', 'entity.other.attribute-name.class.css', 'entity.other.attribute-name.id.css'], X.fn), s(['entity.name.type', 'entity.name.class', 'support.type', 'support.class', 'entity.other.inherited-class', 'entity.name.namespace'], X.ty), s(['variable', 'variable.other', 'meta.object-literal.key'], X.fg), s(['variable.parameter'], X.fg, 'italic'), s(['entity.name.tag', 'markup.heading', 'entity.name.section'], X.ac), s(['entity.other.attribute-name'], X.fn), s(['string.regexp'], X.nu), s(['markup.bold'], X.fg, 'bold'), s(['markup.italic'], X.fg, 'italic'), s(['markup.underline.link'], X.ac), s(['support.type.property-name.json', 'entity.name.tag.yaml'], X.kw), s(['invalid'], X.red), s(['markup.inserted'], X.grn), s(['markup.deleted'], X.red)];
	fs.writeFileSync(path.join(out, 'themes', file), JSON.stringify({ name: id, type: d ? 'dark' : 'light', semanticHighlighting: true, colors, tokenColors, semanticTokenColors: { function: X.fn, method: X.fn, class: X.ty, interface: X.ty, type: X.ty, enumMember: X.nu, parameter: { foreground: X.fg, fontStyle: 'italic' }, property: X.fg, 'variable.readonly': X.fg } }));
	themes.push({ id, label: id, uiTheme: d ? 'vs-dark' : 'vs', path: './themes/' + file });
	index.push({ id, mood: m.id, hue: bucket(w.h.ac, m.tc * w.k), c: [X.bg, X.fg, X.side, X.ac, X.kw, X.st, X.fn, X.nu, X.com] });
}
index.sort((a, b) => W.findIndex(w => a.id.startsWith(w.name + ' ')) - W.findIndex(w => b.id.startsWith(w.name + ' ')) || 0);
// the house theme comes first
const h = JSON.parse(fs.readFileSync(path.join(out, '..', 'theme-box2', 'themes', 'box2-dark.json'))), hc = h.colors; index.unshift({ id: 'BOX² Dark', mood: 'Night', hue: 'blue', c: [hc['editor.background'], hc['editor.foreground'], hc['sideBar.background'], '#7A84FF', '#8B7BFF', '#7CF5C8', '#7FD3FF', '#FFB86B', '#6E6B80'] });
fs.writeFileSync(path.join(out, 'index.json'), JSON.stringify(index));
fs.writeFileSync(path.join(out, 'package.json'), JSON.stringify({ name: 'box2-themes', displayName: 'BOX² Themes', description: `${themes.length} themes drawn for Devly by BOX² Studio`, version: '1.0.0', publisher: 'box2studio', license: 'MIT', engines: { vscode: '*' }, categories: ['Themes'], contributes: { themes } }, null, 1));
if (new Set(themes.map(t => t.id)).size !== themes.length) throw new Error('two themes share a name'); if (worst < .97) throw new Error('contrast too low: ' + worst.toFixed(2));
console.log(`${themes.length} themes, lowest contrast at ${(worst * 100).toFixed(0)}% of the target`);
