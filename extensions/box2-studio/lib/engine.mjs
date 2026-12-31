// Runs one program in its own process, so a mistake (or an endless loop) never touches the editor.
// stdin: { lang, code, checks?, setup?, solution?, input?, vendor }   stdout: one JSON line at the end
import vm from 'node:vm';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import * as mod from 'node:module';
import util from 'node:util';

const chunks = [];
for await (const c of process.stdin) chunks.push(c);
const job = JSON.parse(Buffer.concat(chunks).toString('utf8'));
const vendor = (...p) => path.join(job.vendor, ...p);
let out = '';
const MAX = 200_000;
const write = s => { if (out.length < MAX) out += s; };
const same = (a, b) => util.isDeepStrictEqual(a, b) || (typeof a === 'number' && typeof b === 'number' && Math.abs(a - b) < 1e-9);
const plain = v => v === undefined ? null : JSON.parse(JSON.stringify(v));

/** Each engine returns { run(), call(expression) } */
const engines = {
	async javascript(code) {
		const show = (...a) => write(a.map(x => typeof x === 'string' ? x : util.inspect(x)).join(' ') + '\n');
		const lines = (job.input ?? '').split(/\r?\n/);
		const ctx = vm.createContext({ console: { log: show, info: show, warn: show, error: show, table: show }, setTimeout, clearTimeout, setInterval, clearInterval, URL, TextEncoder, TextDecoder, structuredClone, prompt: () => lines.shift() ?? null, input: () => lines.shift() ?? null });
		return {
			run: async () => { new vm.Script(code, { filename: 'main.js' }).runInContext(ctx); },
			call: async e => plain(await vm.runInContext(`(${e})`, ctx)),
		};
	},
	async typescript(code) {
		let js;
		try { js = mod.stripTypeScriptTypes(code, { mode: 'transform' }); }
		catch (e) {
			if (!job.typescript) throw e;
			const ts = createRequire(import.meta.url)(job.typescript);
			js = ts.transpileModule(code, { compilerOptions: { target: 'ES2022', module: 'ESNext' } }).outputText;
		}
		return engines.javascript(js);
	},
	async python(code) {
		const { loadPyodide } = await import(pathToFileURL(vendor('pyodide', 'pyodide.mjs')).href);
		const lines = (job.input ?? '').split(/\r?\n/);
		const py = await loadPyodide({ indexURL: vendor('pyodide') + path.sep, stdin: () => lines.length ? lines.shift() : null });
		py.setStdout({ batched: s => write(s + '\n') });
		py.setStderr({ batched: s => write(s + '\n') });
		return {
			run: async () => { await py.runPythonAsync(code, { filename: 'main.py' }); },
			call: async e => JSON.parse(py.runPython(`import json as _j\n_j.dumps(${e})`)),
		};
	},
	async lua(code) {
		const { LuaFactory } = createRequire(import.meta.url)(vendor('wasmoon', 'index.js'));
		const lua = await new LuaFactory(vendor('wasmoon', 'glue.wasm')).createEngine();
		const lines = (job.input ?? '').split(/\r?\n/);
		lua.global.set('__write', s => write(s));
		lua.global.set('__read', () => lines.shift());
		await lua.doString('function print(...) local t = table.pack(...) for i = 1, t.n do t[i] = tostring(t[i]) end __write(table.concat(t, "\\t") .. "\\n") end\nio.write = function(...) for _, v in ipairs({...}) do __write(tostring(v)) end end\nio.read = function() return __read() end');
		return { run: async () => { await lua.doString(code); }, call: async e => plain(await lua.doString(`return ${e}`)) };
	},
	async sql(code) {
		const init = createRequire(import.meta.url)(vendor('sqljs', 'sql-wasm.js'));
		const SQL = await init({ locateFile: f => vendor('sqljs', f) });
		const open = () => { const d = new SQL.Database(); if (job.setup) d.run(job.setup); return d; };
		const table = r => {
			if (!r) return '(no rows)\n';
			const rows = [r.columns, ...r.values.map(v => v.map(x => x === null ? 'null' : String(x)))];
			const w = r.columns.map((_, i) => Math.max(...rows.map(x => x[i].length)));
			const line = x => x.map((c, i) => c.padEnd(w[i])).join('  ').trimEnd();
			return [line(rows[0]), w.map(n => '-'.repeat(n)).join('  '), ...rows.slice(1).map(line)].join('\n') + '\n';
		};
		let last;
		return {
			run: async () => { const r = open().exec(code); last = r.at(-1); for (const x of r.length ? r : [undefined]) write(table(x)); },
			rows: () => { const want = open().exec(job.solution).at(-1); return [last?.values ?? [], want.values, last?.columns ?? [], want.columns]; },
		};
	},
	async html(code) { return { run: async () => { }, call: async () => null }; },
};

const result = { ok: false, output: '', error: null, checks: [] };
try {
	const e = await engines[job.lang](job.code);
	await e.run();
	// let timers and promises of the program finish
	if (!job.checks && (job.lang === 'javascript' || job.lang === 'typescript')) await new Promise(r => process.once('beforeExit', r));
	for (const c of job.checks ?? []) {
		if (c.out !== undefined) result.checks.push({ kind: 'out', want: c.out, got: out.trimEnd(), ok: out.trimEnd().replace(/[ \t]+$/gm, '') === c.out });
		else if (c.code) result.checks.push({ kind: 'code', hint: c.h, ok: new RegExp(c.code, 'i').test(job.code.replace(/<!--[\s\S]*?-->/g, '')) });
		else if (c.rows) {
			const [got, want, gc, wc] = e.rows();
			const cols = gc.length === wc.length && gc.every((x, i) => x.toLowerCase() === wc[i].toLowerCase());
			const ordered = /order\s+by/i.test(job.solution);
			const sort = r => ordered ? r : [...r].sort((a, b) => JSON.stringify(a) < JSON.stringify(b) ? -1 : 1);
			result.checks.push({ kind: 'rows', ok: cols && same(sort(got), sort(want)), want: `${want.length} × ${wc.join(', ')}`, got: `${got.length} × ${gc.join(', ')}` });
		} else {
			const r = { kind: 'call', expr: c.call, want: c.eq, got: null, ok: false };
			try { r.got = await e.call(c.call); r.ok = same(r.got, c.eq) || JSON.stringify(r.got) === '{}' && JSON.stringify(c.eq) === '[]' || JSON.stringify(r.got) === '[]' && JSON.stringify(c.eq) === '{}'; } catch (x) { r.error = String(x.message ?? x).split('\n').filter(Boolean).at(-1); }
			result.checks.push(r);
		}
	}
	result.ok = result.checks.every(c => c.ok);
} catch (x) {
	const m = String(x?.message ?? x).trimEnd();
	const line = /main\.(?:js|py)[":]*,? ?(?:line )?:?(\d+)/g; let hit, n;
	while ((hit = line.exec(String(x?.stack ?? m)))) n = +hit[1];
	const lua = /\]:(\d+):/.exec(m);
	result.error = { message: job.lang === 'python' ? m.split('\n').at(-1) : `${x?.name && x.name !== 'Error' ? x.name + ': ' : ''}${m}`, line: lua ? +lua[1] : n ?? null };
}
result.output = out;
process.stdout.write('\n@@devly@@' + JSON.stringify(result), () => process.exit(0));
