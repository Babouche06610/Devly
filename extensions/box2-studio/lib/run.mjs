// "Run this file" without anything installed: node run.mjs <language> <file>
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL, fileURLToPath } from 'node:url'; import { createRequire } from 'node:module'; import * as mod from 'node:module';
const [, , lang, file] = process.argv, V = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'vendor'), req = createRequire(import.meta.url);
const code = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''); process.chdir(path.dirname(file));
let rest = '';
const line = () => { const b = Buffer.alloc(1024); for (;;) { const i = rest.indexOf('\n'); if (i >= 0) { const l = rest.slice(0, i).replace(/\r$/, ''); rest = rest.slice(i + 1); return l; } let n = 0; try { n = fs.readSync(0, b, 0, 1024); } catch (e) { if (e.code === 'EAGAIN') continue; if (e.code !== 'EOF') throw e; } if (!n) { const l = rest; rest = ''; return l || null; } rest += b.toString('utf8', 0, n); } };
try {
	if (lang === 'javascript') { globalThis.prompt = t => { process.stdout.write((t ?? '') + ' '); return line(); }; await import(pathToFileURL(file).href); }
	else if (lang === 'typescript') { const f = path.join(path.dirname(file), `.devly-${process.pid}.mjs`); fs.writeFileSync(f, mod.stripTypeScriptTypes(code, { mode: 'transform' })); try { await import(pathToFileURL(f).href); } finally { fs.rmSync(f, { force: true }); } }
	else if (lang === 'python') {
		const { loadPyodide } = await import(pathToFileURL(path.join(V, 'pyodide', 'pyodide.mjs')).href);
		const py = await loadPyodide({ indexURL: path.join(V, 'pyodide') + path.sep }); const dec = new TextDecoder();
		py.setStdin({ stdin: line, isatty: false }); py.setStdout({ write: b => { process.stdout.write(dec.decode(b)); return b.length; } }); py.setStderr({ write: b => { process.stderr.write(dec.decode(b)); return b.length; } });
		py.mountNodeFS('/home/project', path.dirname(file)); py.runPython('import os, sys\nos.chdir("/home/project")\nsys.path.insert(0, "/home/project")');
		await py.runPythonAsync(code, { filename: path.basename(file) });
	} else if (lang === 'lua') {
		const { LuaFactory } = req(path.join(V, 'wasmoon', 'index.js')); const lua = await new LuaFactory(path.join(V, 'wasmoon', 'glue.wasm')).createEngine();
		lua.global.set('__w', s => process.stdout.write(s)); lua.global.set('__r', () => line() ?? undefined);
		await lua.doString('function print(...) local t = table.pack(...) for i = 1, t.n do t[i] = tostring(t[i]) end __w(table.concat(t, "\\t") .. "\\n") end\nio.write = function(...) for _, v in ipairs({...}) do __w(tostring(v)) end end\nio.read = function() return __r() end');
		await lua.doString(code);
	} else if (lang === 'sql') {
		const SQL = await req(path.join(V, 'sqljs', 'sql-wasm.js'))({ locateFile: f => path.join(V, 'sqljs', f) }); const db = new SQL.Database();
		for (const r of db.exec(code)) console.table(r.values.map(v => Object.fromEntries(r.columns.map((c, i) => [c, v[i]]))));
		console.log(`${db.getRowsModified()} row(s) changed. The database lives in memory: it is new at every run.`);
	}
} catch (e) { const m = String(e?.message ?? e); console.error(lang === 'python' ? m.trimEnd() : lang === 'javascript' || lang === 'typescript' ? e?.stack ?? m : m); process.exitCode = 1; }
