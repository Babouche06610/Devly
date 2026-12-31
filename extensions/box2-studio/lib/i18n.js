// The words of Devly's own pages. English is the source: a language without a text shows the English one.
const fs = require('fs'), path = require('path'), dir = path.join(__dirname, '..', 'i18n');
const list = fs.readFileSync(path.join(dir, 'languages.txt'), 'utf8').trim().split(/\r?\n/).map(l => { const [id, name, en, menus] = l.split('|'); return { id, name, en, menus }; });
const lines = f => { try { return fs.readFileSync(path.join(dir, f), 'utf8').trim().split(/\r?\n/); } catch { return null; } };
const keys = lines('en.txt'), cache = {};
/** English text -> text in that language. */
function words(id) {
	if (id === 'en' || id === 'fr') return {}; if (cache[id]) return cache[id];
	const l = lines(`${id}.txt`) ?? [], o = {};
	try { Object.assign(o, JSON.parse(fs.readFileSync(path.join(dir, 'guide', `${id}.json`), 'utf8'))); } catch { /* the tutorial is in English there */ }
	keys.forEach((k, i) => { if (l[i]) o[k] = l[i]; });
	return cache[id] = o;
}
const fill = (s, a) => a.length ? s.replace(/\{(\d)\}/g, (_, i) => a[i] ?? '') : s;
module.exports = { list, keys, words, fill, hasGuide: id => id === 'en' || id === 'fr' || fs.existsSync(path.join(dir, 'guide', `${id}.json`)), loose: new Set(['ar', 'fa', 'ur', 'he', 'hi', 'bn', 'ta', 'th', 'zh-cn', 'zh-tw', 'ja', 'ko']) };
