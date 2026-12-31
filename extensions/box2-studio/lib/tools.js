// How to run each language. `builtin` ones need nothing installed.
const cp = require('child_process'), path = require('path'), os = require('os');
const win = process.platform === 'win32', exe = n => win ? n + '.exe' : n;
const out = f => path.join(os.tmpdir(), 'devly-run', path.basename(f).replace(/\W+/g, '_') + (win ? '.exe' : ''));
const T = (name, ext, tool, steps, winget, url, o = {}) => ({ name, ext, tool, steps, winget, url, ...o });
const list = [
	T('JavaScript', ['js', 'mjs', 'cjs'], 'node', f => [['node', f]], 'OpenJS.NodeJS.LTS', 'https://nodejs.org', { builtin: 'javascript' }),
	T('TypeScript', ['ts'], null, null, null, null, { builtin: 'typescript' }),
	T('Python', ['py'], 'python', f => [[win ? 'python' : 'python3', f]], 'Python.Python.3.13', 'https://www.python.org', { builtin: 'python', probe: [win ? 'python' : 'python3', '-c', 'print(1)'] }),
	T('Lua', ['lua', 'luau'], 'lua', f => [['lua', f]], 'DEVCOM.Lua', 'https://www.lua.org', { builtin: 'lua', probe: ['lua', '-v'] }),
	T('SQL', ['sql'], null, null, null, null, { builtin: 'sql' }),
	T('HTML', ['html', 'htm'], null, null, null, null, { preview: true }),
	T('C', ['c'], 'gcc', f => [['gcc', f, '-o', out(f), '-Wall'], [out(f)]], 'BrechtSanders.WinLibs.POSIX.UCRT', 'https://winlibs.com'),
	T('C++', ['cpp', 'cc', 'cxx'], 'g++', f => [['g++', f, '-o', out(f), '-std=c++20', '-Wall'], [out(f)]], 'BrechtSanders.WinLibs.POSIX.UCRT', 'https://winlibs.com'),
	T('C#', ['cs'], 'dotnet', f => [['dotnet', 'run', f]], 'Microsoft.DotNet.SDK.10', 'https://dotnet.microsoft.com/download'),
	T('Java', ['java'], 'java', f => [['java', f]], 'EclipseAdoptium.Temurin.21.JDK', 'https://adoptium.net', { probe: ['java', '-version'] }),
	T('Go', ['go'], 'go', f => [['go', 'run', f]], 'GoLang.Go', 'https://go.dev/dl', { probe: ['go', 'version'] }),
	T('Rust', ['rs'], 'rustc', f => [['rustc', f, '-o', out(f), '--edition', '2021'], [out(f)]], 'Rustlang.Rustup', 'https://rustup.rs'),
	T('PHP', ['php'], 'php', f => [['php', f]], null, 'https://www.php.net/downloads'),
	T('Ruby', ['rb'], 'ruby', f => [['ruby', f]], null, 'https://rubyinstaller.org'),
	T('Perl', ['pl'], 'perl', f => [['perl', f]], 'StrawberryPerl.StrawberryPerl', 'https://strawberryperl.com'),
	T('PowerShell', ['ps1'], win ? 'powershell' : 'pwsh', f => [[win ? 'powershell' : 'pwsh', '-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', f]], null, 'https://learn.microsoft.com/powershell', { probe: [win ? 'powershell' : 'pwsh', '-NoProfile', '-Command', '1'] }),
	T('Batch', ['bat', 'cmd'], 'cmd', f => [['cmd', '/c', f]], null, null, { probe: ['cmd', '/c', 'ver'] }),
	T('Shell', ['sh'], 'bash', f => [['bash', f]], 'Git.Git', 'https://git-scm.com'),
	T('Kotlin', ['kt'], 'kotlinc', f => [['kotlinc', f, '-script']], null, 'https://kotlinlang.org', { probe: ['kotlinc', '-version'] }),
	T('Swift', ['swift'], 'swift', f => [['swift', f]], 'Swift.Toolchain', 'https://www.swift.org/install'),
	T('Dart', ['dart'], 'dart', f => [['dart', 'run', f]], null, 'https://dart.dev/get-dart'),
	T('R', ['r'], 'Rscript', f => [['Rscript', f]], 'RProject.R', 'https://www.r-project.org'),
	T('Julia', ['jl'], 'julia', f => [['julia', f]], null, 'https://julialang.org/downloads'),
	T('Zig', ['zig'], 'zig', f => [['zig', 'run', f]], 'zig.zig', 'https://ziglang.org/download', { probe: ['zig', 'version'] }),
	T('Nim', ['nim'], 'nim', f => [['nim', 'r', '--hints:off', f]], null, 'https://nim-lang.org/install.html'),
	T('Haskell', ['hs'], 'runghc', f => [['runghc', f]], null, 'https://www.haskell.org/ghcup'),
	T('Elixir', ['exs', 'ex'], 'elixir', f => [['elixir', f]], null, 'https://elixir-lang.org/install.html'),
	T('Deno TSX', ['tsx', 'jsx'], 'deno', f => [['deno', 'run', f]], 'DenoLand.Deno', 'https://deno.com'),
];
const seen = new Map();
/** Is the tool of this language installed? */
function has(t) {
	if (!t.tool) return Promise.resolve(false);
	const p = t.probe ?? [t.tool, '--version'], k = p.join(' ');
	if (seen.get(k)) return Promise.resolve(true);
	return new Promise(r => cp.execFile(p[0], p.slice(1), { timeout: 15000, windowsHide: true, shell: false }, e => { const ok = !e; if (ok) seen.set(k, true); r(ok); }));
}
const forFile = f => { const e = path.extname(f).slice(1).toLowerCase(); return list.find(t => t.ext.includes(e)); };
module.exports = { list, has, forFile, exe };
