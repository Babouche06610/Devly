/*---------------------------------------------------------------------------------------------
 *  BOX² Studio. MIT License.
 *  Tells the launch screen (boot/boot.js) what has really been loaded, one line at a time.
 *--------------------------------------------------------------------------------------------*/

import { IWorkbenchContribution, registerWorkbenchContribution2, WorkbenchPhase } from '../../../common/contributions.js';
import { Disposable } from '../../../../base/common/lifecycle.js';
import { mainWindow } from '../../../../base/browser/window.js';
import { basename } from '../../../../base/common/resources.js';
import { streamToBuffer } from '../../../../base/common/buffer.js';
import { Event } from '../../../../base/common/event.js';
import { Registry } from '../../../../platform/registry/common/platform.js';
import { ConfigurationScope, Extensions, IConfigurationRegistry } from '../../../../platform/configuration/common/configurationRegistry.js';
import { IConfigurationService } from '../../../../platform/configuration/common/configuration.js';
import { FontMeasurements } from '../../../../editor/browser/config/fontMeasurements.js';
import { IWorkbenchThemeService } from '../../../services/themes/common/workbenchThemeService.js';
import { IExtensionService } from '../../../services/extensions/common/extensions.js';
import { IEditorService } from '../../../services/editor/common/editorService.js';
import { ILifecycleService, LifecyclePhase } from '../../../services/lifecycle/common/lifecycle.js';
import { IWorkingCopyBackupService } from '../../../services/workingCopy/common/workingCopyBackup.js';
import { ILocaleService } from '../../../services/localization/common/locale.js';
import { CommandsRegistry } from '../../../../platform/commands/common/commands.js';
import { IWorkspacesService, isRecentFolder } from '../../../../platform/workspaces/common/workspaces.js';

interface IDevlyBoot { readonly done: boolean; readonly lang?: string; step(id: string, what: string, detail?: string): void }

Registry.as<IConfigurationRegistry>(Extensions.Configuration).registerConfiguration({
	id: 'devlyLaunch', title: 'Devly', type: 'object', properties: {
		'devly.launchScreen': {
			type: 'string', enum: ['auto', 'full', 'short', 'off'], default: 'auto', scope: ConfigurationScope.APPLICATION,
			enumDescriptions: ['14 seconds the first time each day, 8 seconds after that.', '14 seconds every time.', '8 seconds every time.', 'Straight to the editor.'],
			description: 'The launch screen. Any key skips it, and it never shows when Devly opens a file you double-clicked.'
		},
		'devly.launchMusic': { type: 'boolean', default: true, scope: ConfigurationScope.APPLICATION, description: 'Music on the launch screen.' }
	}
});

/** The menus in another language: the pack is installed by the extension, this writes the choice and restarts. */
CommandsRegistry.registerCommand('_devly.menus', (accessor, id: string, label: string, extensionId: string) => accessor.get(ILocaleService).setLocale({ id: String(id), label: String(label), extensionId: id === 'en' ? undefined : String(extensionId) }));

/** The tutorial points at a real part of the window. Clicks go through; it leaves by itself. */
let unspot: (() => void) | undefined;
CommandsRegistry.registerCommand('_devly.spot', (_accessor, selectors?: string[], label?: string, ms = 9000) => {
	unspot?.(); if (!Array.isArray(selectors)) { return false; }
	const doc = mainWindow.document, find = () => { for (const s of selectors) { for (const e of doc.querySelectorAll<HTMLElement>(String(s))) { const r = e.getBoundingClientRect(); if (r.width > 4 && r.height > 4) { return r; } } } return undefined; };
	if (!find()) { return false; }
	const box = doc.createElement('div'), tag = doc.createElement('b'); dim = doc.createElement('div'); box.id = 'devly-spot'; dim.id = 'devly-dim'; tag.textContent = String(label ?? ''); if (label) { box.append(tag); } doc.body.append(dim, box);
	const hole = (x: number, y: number, w: number, h: number) => `M${x} ${y}h${w}v${h}h${-w}Z`;
	const place = () => {
		const r = find(); if (!r) { return; } const p = 3, W = mainWindow.innerWidth, H = mainWindow.innerHeight, l = Math.max(4, r.left - p), t = Math.max(4, r.top - p), w = Math.min(W - 4, r.right + p) - l, h = Math.min(H - 4, r.bottom + p) - t;
		Object.assign(box.style, { left: `${l}px`, top: `${t}px`, width: `${w}px`, height: `${h}px` }); const g = doc.querySelector('.part.auxiliarybar')?.getBoundingClientRect(), beside = g && g.width > 4 ? g.left : W; dim.style.clipPath = `path(evenodd,"${hole(0, 0, W, H)}${hole(l, t, w, h)}${g && g.width > 4 && r.left < g.left - 2 ? hole(g.left, g.top, g.width, g.height) : ''}")`;
		const tw = tag.offsetWidth, th = tag.offsetHeight;
		if (h > H * .4 && l + w + tw + 16 < beside) { tag.style.left = `${w + 12}px`; tag.style.top = '24px'; } else if (h > H * .4 && l > tw + 20) { tag.style.left = `${-tw - 12}px`; tag.style.top = '24px'; } else if (h > H * .4) { tag.style.left = `${Math.min(18, w - tw)}px`; tag.style.top = '18px'; } else { tag.style.left = `${Math.max(8 - l, Math.min(0, W - 8 - l - tw))}px`; tag.style.top = t > H / 2 ? `${-th - 12}px` : `${h + 12}px`; }
	};
	place(); mainWindow.requestAnimationFrame(() => { box.classList.add('on'); dim.classList.add('on'); }); const id = mainWindow.setInterval(place, 150);
	const stop = () => { if (unspot !== stop) { return; } unspot = undefined; mainWindow.clearInterval(id); mainWindow.clearTimeout(end); doc.removeEventListener('pointerdown', stop, true); box.classList.remove('on'); dim.classList.remove('on'); mainWindow.setTimeout(() => { box.remove(); dim.remove(); }, 260); }, end = mainWindow.setTimeout(() => stop(), Math.min(60000, Number(ms) || 9000));
	unspot = stop; mainWindow.setTimeout(() => { if (unspot === stop) { doc.addEventListener('pointerdown', stop, true); } }, 300); return true;
});

class DevlyBoot extends Disposable implements IWorkbenchContribution {
	static readonly ID = 'workbench.contrib.devlyBoot';

	constructor(
		@IConfigurationService private readonly configuration: IConfigurationService,
		@IWorkbenchThemeService private readonly themes: IWorkbenchThemeService,
		@IExtensionService private readonly extensions: IExtensionService,
		@IEditorService private readonly editors: IEditorService,
		@ILifecycleService private readonly lifecycle: ILifecycleService,
		@IWorkingCopyBackupService private readonly backups: IWorkingCopyBackupService,
		@IWorkspacesService private readonly workspaces: IWorkspacesService,
	) {
		super();
		// widths measured before the bundled font was ready would be wrong
		mainWindow.document.fonts.load('14px "IBM Plex Mono"').then(() => FontMeasurements.clearAllFontInfos(), () => { });
		this._register(configuration.onDidChangeConfiguration(e => { if (e.affectsConfiguration('devly')) { this.remember(); } }));
		this.remember(false);
		const boot = (mainWindow as unknown as { devlyBoot?: IDevlyBoot }).devlyBoot;
		if (boot && !boot.done) { this.report(boot); }
	}

	/** The launch screen runs before settings exist, so it reads a copy from last time. */
	private remember(sound = true): void {
		const s = mainWindow.localStorage;
		s.setItem('devly.intro', this.configuration.getValue<string>('devly.launchScreen') ?? 'auto');
		s.setItem('devly.lang', this.configuration.getValue<string>('devly.language') ?? 'en');
		if (sound || this.configuration.inspect('devly.launchMusic').userValue === false) {
			s.setItem('devly.music', this.configuration.getValue('devly.launchMusic') === false ? 'off' : 'on');
		}
	}

	private report(boot: IDevlyBoot): void {
		const T = (en: string, fr: string) => boot.lang === 'fr' ? fr : en;
		const n = (k: number, en: string, ens: string, fr: string, frs: string) => `${k} ${k === 1 ? T(en, fr) : k === 0 ? T(ens, fr) : T(ens, frs)}`;
		/** A line always arrives, even if the thing behind it fails. */
		const line = (id: string, what: string, work: () => Promise<string>, limit = 6000) => {
			Promise.race([work().catch(() => ''), new Promise<string>(r => setTimeout(() => r(''), limit))]).then(d => boot.step(id, what, d));
		};
		const names = (l: string[], max: number) => l.slice(0, max).join(', ') + (l.length > max ? ` +${l.length - max}` : '');

		line('set', T('Your settings', 'Tes réglages'), async () => { const k = this.configuration.keys().user.length; return k ? n(k, 'changed by you', 'changed by you', 'changé par toi', 'changés par toi') : T('as they came', 'ceux d\'origine'); });
		line('theme', T('Themes', 'Thèmes'), async () => { await this.extensions.whenInstalledExtensionsRegistered(); const all = await this.themes.getColorThemes(); const now = this.themes.getColorTheme().label; const shelf = `${all.length} ${T('on the shelf', 'en rayon')}`; return all.length > 1 ? now ? `${now}, ${shelf}` : shelf : now; });
		line('proj', T('Recent projects', 'Derniers projets'), async () => {
			const l = (await this.workspaces.getRecentlyOpened()).workspaces.map(w => isRecentFolder(w) ? basename(w.folderUri) : basename(w.workspace.configPath).replace(/\.code-workspace$/, ''));
			return l.length ? names(l, 3) : T('none yet, today is the day', 'aucun, c\'est le grand jour');
		});
		line('save', T('Unsaved lines', 'Lignes non enregistrées'), async () => {
			const l = await this.backups.getBackups(); if (!l.length) { return T('nothing left behind', 'rien d\'oublié'); }
			let lines = 0; for (const b of l.slice(0, 40)) { const r = await this.backups.resolve(b); if (r) { lines += (await streamToBuffer(r.value)).toString().split('\n').length; } }
			return `${n(lines, 'line', 'lines', 'ligne', 'lignes')}, ${n(l.length, 'file', 'files', 'fichier', 'fichiers')}, ${T('all back', 'tout est là')}`;
		});
		line('ext', T('Languages and extensions', 'Langages et extensions'), async () => { await this.extensions.whenInstalledExtensionsRegistered(); return n(this.extensions.extensions.length, 'loaded', 'loaded', 'chargée', 'chargées'); }, 9000);
		line('open', T('Your files', 'Tes fichiers'), async () => {
			await this.lifecycle.when(LifecyclePhase.Restored);
			// the Home page opens a moment later: wait for it, so the curtain does not rise on an empty room
			if (!this.editors.visibleEditorPanes.length && this.configuration.getValue('devly.home.showOnStartup') !== false) { await Promise.race([Event.toPromise(this.editors.onDidVisibleEditorsChange), new Promise(r => setTimeout(r, 4000))]); await new Promise(r => setTimeout(r, 250)); }
			const l = this.editors.editors.filter(e => e.resource && e.resource.scheme !== 'webview-panel').map(e => e.getName());
			return l.length ? names([...new Set(l)], 3) : T('a clean desk', 'un bureau tout propre');
		}, 9000);
	}
}

registerWorkbenchContribution2(DevlyBoot.ID, DevlyBoot, WorkbenchPhase.BlockStartup);
