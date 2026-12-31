// Turns a vscode (Code - OSS, MIT) checkout into Devly.
// usage: node scripts/brand.mjs <path-to-vscode>
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(process.argv[2] ?? "vscode");
const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const at = (...p) => path.join(root, ...p);

/** Replaces text in a source file. Stops the build if the text moved in a newer version. */
function edit(file, pairs) {
	let s = fs.readFileSync(at(file), "utf8");
	for (const [from, to] of pairs) {
		if (typeof from === "string" ? !s.includes(from) : !from.test(s)) {
			throw new Error(`${file}: not found: ${from}`);
		}
		s = s.replace(from, to);
	}
	fs.writeFileSync(at(file), s);
}

// 1. product.json: names, ids, Open VSX instead of the Microsoft marketplace
const product = JSON.parse(fs.readFileSync(at("product.json"), "utf8"));
for (const k of ["darwinBundleIdentifier", "darwinProfileUUID", "darwinProfilePayloadUUID", "voiceWsUrl"]) delete product[k];
Object.assign(product, JSON.parse(fs.readFileSync(path.join(repo, "product.devly.json"), "utf8")));
product.onboardingKeymaps = product.onboardingKeymaps?.map(k => k.id === "vscode" ? { ...k, label: "Devly" } : k);
fs.writeFileSync(at("product.json"), JSON.stringify(product, null, "\t"));

// 2. icons and marks
const res = at("resources", "win32");
for (const [a, b] of [["devly.ico", "code.ico"], ["code_150x150.png", "code_150x150.png"], ["code_70x70.png", "code_70x70.png"]]) {
	fs.copyFileSync(path.join(repo, "branding", a), path.join(res, b));
}
fs.copyFileSync(path.join(repo, "branding", "code.png"), at("resources", "linux", "code.png"));
edit("resources/win32/VisualElementsManifest.xml", [["Code - OSS", "Devly"]]);
for (const f of fs.readdirSync(path.join(repo, "branding")).filter(f => f.startsWith("inno-"))) fs.copyFileSync(path.join(repo, "branding", f), path.join(res, f));
const mark = fs.readFileSync(path.join(repo, "branding", "mark.svg"), "utf8");
fs.copyFileSync(path.join(repo, "branding", "small.svg"), at("src/vs/workbench/browser/media/code-icon.svg"));
for (const [n, c] of [["dark", "#FFFFFF1F"], ["light", "#0000001A"], ["hcDark", "#FFFFFF80"], ["hcLight", "#00000080"]]) {
	fs.writeFileSync(at(`src/vs/workbench/browser/parts/editor/media/letterpress-${n}.svg`), mark.replaceAll("STROKE", c));
}

// 3. the BOX² theme, on by default
for (const e of ["theme-box2", "box2-themes", "box2-studio"]) fs.cpSync(path.join(repo, "extensions", e), at("extensions", e), { recursive: true });
const colors = JSON.parse(fs.readFileSync(path.join(repo, "extensions/theme-box2/themes/box2-dark.json"), "utf8")).colors;
edit("src/vs/workbench/services/themes/common/workbenchThemeService.ts", [
	["COLOR_THEME_DARK = 'Dark 2026'", "COLOR_THEME_DARK = 'BOX² Dark'"],
	// painted before the theme is loaded, so the window does not flash
	[/export const COLOR_THEME_DARK_INITIAL_COLORS = \{[\s\S]*?\n\};/, `export const COLOR_THEME_DARK_INITIAL_COLORS = {\n${Object.entries(colors).map(([k, v]) => `\t'${k}': '${v}',`).join("\n")}\n};`],
]);

for (const f of ["theme_picker", "theme_picker_small"]) {
	edit(`src/vs/workbench/contrib/welcomeGettingStarted/common/media/${f}.ts`, [["Dark Modern", "BOX² Dark"]]);
}

// 4. no subscription, no account: Copilot and the Microsoft sign-in are left out, AI panels are hidden
edit("build/lib/extensions.ts", [["const excludedExtensions = [", "const excludedExtensions = [\n\t'microsoft-authentication',\n\t'tunnel-forwarding',\n\t'prompt-basics',"]]);
edit("src/vs/workbench/contrib/chat/browser/chat.shared.contribution.ts", [
	[/(\[ChatAIDisabledSettingId\]: \{[\s\S]{0,300}?default: )false/, "$1true"],
	[/(\[ChatConfiguration\.CopilotCliCommandEnabled\]: \{[\s\S]{0,500}?default: )true/, "$1false"],
]);
edit("src/vs/workbench/contrib/welcomeGettingStarted/browser/gettingStarted.contribution.ts", [
	[/('workbench\.startupEditor': \{[\s\S]*?'default': )'welcomePage'/, "$1'none'"], // Devly has its own Home
	[/('workbench\.welcomePage\.experimentalOnboarding': \{[\s\S]{0,120}?default: )true/, "$1false"],
]);
edit("build/gulpfile.vscode.ts", [
	["\t\t\tcompileCopilotExtensionBuildTask,\n", ""],
	["\t\tensureCopilotPlatformPackage(platform, arch);\n", ""],
	["'!**/bin/darwin-arm64-87/**'", "'!**/bin/darwin-arm64-87/**', '!**/@microsoft/copilot-sdk-*/**'"],
	["'CompanyName': 'Microsoft Corporation'", "'CompanyName': 'BOX² Studio'"],
]);
// the built-in debugger comes from its own GitHub releases, checked against the pinned sha256
edit("build/lib/builtInExtensions.ts", [["} else if (productjson.extensionsGallery?.serviceUrl) {", "} else if (process.env.BUILTIN_FROM_GALLERY && productjson.extensionsGallery?.serviceUrl) {"]]);
edit("build/lib/electron.ts", [
	["companyName: 'Microsoft Corporation'", "companyName: 'BOX² Studio'"],
	["copyright: 'Copyright (C) 2026 Microsoft. All rights reserved'", "copyright: 'BOX² Studio. Built from Code - OSS, (c) Microsoft, MIT licence'"],
]);

edit("src/vs/platform/theme/electron-main/themeMainServiceImpl.ts", [["DEFAULT_BG_DARK = '#1F1F1F'", "DEFAULT_BG_DARK = '#040407'"]]);
// tidy: no empty panel on the right, no tutorial videos about another product, Luau files read as Lua
edit("src/vs/workbench/browser/workbench.contribution.ts", [["'default': 'visibleInWorkspace'", "'default': 'hidden'"]]);
edit("src/vs/workbench/contrib/welcomeGettingStarted/common/gettingStartedContent.ts", [[/\t{4}\{\n\t{5}id: 'videoTutorial',[\s\S]*?\n\t{4}\},?\n/, ""]]);
edit("extensions/lua/package.json", [['".lua"\n', '".lua",\n          ".luau"\n']]);
// version stamps need Windows tools
edit("build/gulpfile.vscode.ts", [["if (platform === 'win32') {\n\t\t\tpackageTasks.push(patch", "if (platform === 'win32' && process.platform === 'win32') {\n\t\t\tpackageTasks.push(patch"]]);

// Welcome is a page of the box2-studio extension
edit("src/vs/workbench/contrib/welcomeGettingStarted/browser/gettingStarted.contribution.ts", [["\t\t} else {\n\t\t\teditorService.openEditor({\n\t\t\t\tresource: GettingStartedInput.RESOURCE,\n\t\t\t\toptions: { preserveFocus: toSide ?? false, inactive }\n\t\t\t}, toSide ? SIDE_GROUP : undefined);", "\t\t} else {\n\t\t\tcommandService.executeCommand('box2.welcome');"]]);
edit("src/vs/workbench/contrib/welcomeGettingStarted/browser/startupPage.ts", [["\tprivate async openGettingStarted(showTelemetryNotice?: boolean) {\n", "\tprivate async openGettingStarted(showTelemetryNotice?: boolean) {\n\t\tif (this.productService.quality !== 'code-oss') { await this.commandService.executeCommand('box2.welcome'); return; }\n"]]);
edit("src/vs/workbench/contrib/welcomeGettingStarted/browser/gettingStarted.ts", [["\tpublic canSerialize(editorInput: GettingStartedInput): boolean {\n\t\treturn true;", "\tpublic canSerialize(editorInput: GettingStartedInput): boolean {\n\t\treturn !!editorInput.selectedCategory;"], ["\t\t\t\tconst { selectedCategory, selectedStep } = JSON.parse(serializedEditorInput);\n", "\t\t\t\tconst { selectedCategory, selectedStep } = JSON.parse(serializedEditorInput);\n\t\t\t\tif (!selectedCategory) { return undefined; }\n"], ["serializedEditorInput: string): GettingStartedInput {", "serializedEditorInput: string): GettingStartedInput | undefined {"]]);

// 5. the launch screen: static files next to workbench.html, and a contribution that reports what is loaded
const boot = "src/vs/code/electron-browser/workbench/devly";
fs.cpSync(path.join(repo, "boot"), at(boot), { recursive: true });
fs.mkdirSync(at("src/vs/workbench/contrib/devly/electron-browser"), { recursive: true });
fs.copyFileSync(path.join(repo, "core/devlyBoot.contribution.ts"), at("src/vs/workbench/contrib/devly/electron-browser/devlyBoot.contribution.ts"));
edit("src/vs/workbench/workbench.desktop.main.ts", [["// Policy Export\n", "// Devly\nimport './contrib/devly/electron-browser/devlyBoot.contribution.js';\n\n// Policy Export\n"]]);
for (const f of ["workbench.html", "workbench-dev.html"]) edit(`src/vs/code/electron-browser/workbench/${f}`, [
	[/(\t*)(<\/head>)/, `$1\t<link rel="stylesheet" href="./devly/boot.css">\n$1$2`],
	["	<!-- Startup (do not modify order of script tags!) -->", "	<script src=\"./devly/boot.js\"></script>\n	<!-- Startup (do not modify order of script tags!) -->"],
	["chatDebugTokenizer", "chatDebugTokenizer\n\t\t\t\t\tdevlyBoot"],
]);
edit("build/next/resources.ts", [["	'vs/code/electron-browser/workbench/workbench.html',", "	'vs/code/electron-browser/workbench/workbench.html',\n	'vs/code/electron-browser/workbench/devly/*',"]]);
edit("src/vs/platform/windows/electron-main/windows.ts", [["autoplayPolicy: 'user-gesture-required'", "autoplayPolicy: 'no-user-gesture-required'"]]); // the launch screen has music
edit("src/vs/platform/window/common/window.ts", [["	isInitialStartup?: boolean;", "	isInitialStartup?: boolean;\n	devlyLocale?: string;"]]);
edit("src/vs/platform/windows/electron-main/windowsMainService.ts", [["isInitialStartup: options.initialStartup,", "isInitialStartup: options.initialStartup,\n			devlyLocale: app.getPreferredSystemLanguages()[0],"]]);

for (const f of ["bundle", "resources", "standalone", "agentHostCrypto"]) edit(`build/next/${f}.ts`, [["sourcemap: 'linked'", "sourcemap: process.env.DEVLY_NO_MAPS ? false : 'linked'"]]); // half the download was debug maps

// 6. Devly's own name in what people read
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
let n = 0;
for (const f of walk(at("src/vs")).filter(f => f.endsWith(".ts") && !f.includes(`${path.sep}test${path.sep}`))) {
	const s = fs.readFileSync(f, "utf8");
	const t = s.split("\n").map(l => /localize2?\(/.test(l) ? l.replace(/Visual Studio Code|VS Code/g, () => (n++, "Devly")) : l).join("\n");
	if (t !== s) fs.writeFileSync(f, t);
}
console.log(`Devly branding applied to ${root} (${n} texts renamed)`);
