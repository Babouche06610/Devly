// Every solution must pass, every starting point must fail, in both senses, for every lesson.
import { spawn } from 'node:child_process'; import { createRequire } from 'node:module'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'); const req = createRequire(import.meta.url);
const run = job => new Promise(done => { const p = spawn(process.execPath, [path.join(dir, 'lib/engine.mjs')], { env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' } }); let o = '', e = ''; p.stdout.on('data', d => o += d); p.stderr.on('data', d => e += d); p.on('close', () => { const i = o.lastIndexOf('@@devly@@'); done(i < 0 ? { crash: e || o } : JSON.parse(o.slice(i + 9))); }); p.stdin.end(JSON.stringify({ vendor: path.join(dir, 'vendor'), ...job })); });
const lang = { web: 'html' }; let bad = 0, n = 0;
for (const t of req('../lessons/index.js')) {
	const id = t.id;
	await Promise.all(t.lessons.map(async (l, i) => {
		n++;
		for (const k of ['t', 'x', 'h']) if (!l[k]?.[0] || !l[k]?.[1]) { bad++; console.log(id, i + 1, 'text missing', k); }
		const base = { lang: t.lang, checks: l.c, setup: t.setup, solution: l.a };
		const a = await run({ ...base, code: l.a }), s = await run({ ...base, code: l.s });
		if (!a.ok) { bad++; console.log('SOLUTION FAILS', id, i + 1, JSON.stringify(a).slice(0, 600)); }
		if (s.ok) { bad++; console.log('START PASSES', id, i + 1); }
	}));
}
const loop = await run({ lang: 'python', code: 'n = int(input())\nfor i in range(n): print(input()[::-1])', input: '2\nabc\nhello' }); console.log('python input', JSON.stringify(loop.output));
const jsin = await run({ lang: 'javascript', code: 'const n = input(); setTimeout(() => console.log("late " + n), 50)', input: '7' }); console.log('js input', JSON.stringify(jsin.output));
const li = await run({ lang: 'lua', code: 'local a = io.read() print(a * 2)', input: '21' }); console.log('lua input', JSON.stringify(li.output ?? li));
for (const [l, c] of [['python', 'x = 1\nprint(y)'], ['javascript', 'let a = 1\n\nfoo()'], ['lua', 'local a = 1\nlocal b = a.x.y'], ['sql', 'selec 1']]) console.log(l, JSON.stringify((await run({ lang: l, code: c })).error));
console.log(`${n} lessons, ${bad} problems`); process.exit(bad ? 1 : 0);
