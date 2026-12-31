// Every track, in the order they are shown: the languages, then the guided projects.
const more = require('./more');
const langs = ['web', 'javascript', 'python', 'lua', 'sql', 'typescript'].map(id => { const t = require(`./${id}`); return { ...t, lang: id === 'web' ? 'html' : id, lessons: [...t.lessons, ...(more[id] ?? [])] }; });
module.exports = [...langs, ...require('./guided')];
