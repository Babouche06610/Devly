// Guided projects: one file that grows step after step. Each step starts from what you wrote in the one before.
// build(v) gives the finished code of step v, so a step can also be opened on its own.
const S = (t, tf, x, xf, c, h, hf) => ({ t: [t, tf], x: [x, xf], c, h: [h, hf] });
const has = (code, en, fr) => ({ code, h: [en, fr] });
const FR = { 'p-clicker': 'Cookie clicker', 'p-site': 'Ton propre site', 'p-quest': 'Aventure en texte', 'p-budget': 'Suivi des dépenses', 'p-rpg': 'Combat au tour par tour', 'p-words': 'Le mot en cinq lettres' };
const make = (id, name, lang, file, about, first, build, steps, js) => ({ id, name, nameFr: FR[id], lang, file, project: true, js, about, lessons: steps.map((s, i) => ({ ...s, s: i ? build(i) : first, a: build(i + 1) })) });

const snake = v => `<canvas id="game" width="400" height="400"></canvas>
<script>
const canvas = document.querySelector("#game")
const pen = canvas.getContext("2d")
const size = 20
${v >= 2 ? `let snake = [{ x: 5, y: 10 }, { x: 4, y: 10 }, { x: 3, y: 10 }]\n` : ''}${v >= 3 ? `let dir = { x: 1, y: 0 }\n` : ''}${v >= 5 ? `let apple = { x: 12, y: 10 }\n` : ''}${v >= 7 ? `let score = 0\n` : ''}
function draw() {
  pen.fillStyle = "#111122"
  pen.fillRect(0, 0, 400, 400)
${v >= 5 ? `  pen.fillStyle = "tomato"\n  pen.fillRect(apple.x * size, apple.y * size, size - 1, size - 1)\n` : ''}${v >= 2 ? `  pen.fillStyle = "lime"\n  for (const part of snake) pen.fillRect(part.x * size, part.y * size, size - 1, size - 1)\n` : ''}${v >= 7 ? `  pen.fillStyle = "white"\n  pen.fillText("Score " + score, 10, 20)\n` : ''}}
${v >= 6 ? `
function restart() {
  snake = [{ x: 5, y: 10 }, { x: 4, y: 10 }, { x: 3, y: 10 }]
  dir = { x: 1, y: 0 }
${v >= 7 ? '  score = 0\n' : ''}}
` : ''}${v >= 3 ? `
function tick() {
  const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y }
${v >= 6 ? `  const wall = head.x < 0 || head.y < 0 || head.x > 19 || head.y > 19
  const itself = snake.some(p => p.x === head.x && p.y === head.y)
  if (wall || itself) return restart()
` : ''}  snake.unshift(head)
${v >= 5 ? `  if (head.x === apple.x && head.y === apple.y) {
    apple = { x: Math.floor(Math.random() * 20), y: Math.floor(Math.random() * 20) }
${v >= 7 ? '    score = score + 1\n' : ''}  } else {
    snake.pop()
  }
` : `  snake.pop()\n`}  draw()
}
setInterval(tick, 120)
` : ''}${v >= 4 ? `
addEventListener("keydown", e => {
  if (e.key === "ArrowUp" && dir.y === 0) dir = { x: 0, y: -1 }
  if (e.key === "ArrowDown" && dir.y === 0) dir = { x: 0, y: 1 }
  if (e.key === "ArrowLeft" && dir.x === 0) dir = { x: -1, y: 0 }
  if (e.key === "ArrowRight" && dir.x === 0) dir = { x: 1, y: 0 }
})
` : ''}
draw()
</script>
`;

const clicker = v => `<style>
body { font-family: system-ui; text-align: center; background: #14141c; color: white; }
${v >= 3 ? `#cookie { font-size: 90px; background: none; border: 0; cursor: pointer; transition: transform .1s; }\n#cookie:active { transform: scale(.88); }\n` : ''}</style>

<h1 id="count">0</h1>
<button id="cookie">🍪</button>
${v >= 4 ? `<p><button id="upgrade">Stronger click (10)</button></p>\n` : ''}${v >= 5 ? `<p><button id="helper">Hire a helper (25)</button></p>\n` : ''}
<script>
let cookies = 0
${v >= 4 ? 'let power = 1\nlet upgradePrice = 10\n' : ''}${v >= 5 ? 'let helpers = 0\nlet helperPrice = 25\n' : ''}
function show() {
  document.querySelector("#count").textContent = cookies
${v >= 4 ? '  document.querySelector("#upgrade").textContent = `Stronger click (${upgradePrice})`\n' : ''}${v >= 5 ? '  document.querySelector("#helper").textContent = `Hire a helper (${helperPrice})`\n' : ''}${v >= 6 ? '  if (cookies >= 1000) document.querySelector("#count").textContent = "You win!"\n' : ''}}
${v >= 2 ? `
document.querySelector("#cookie").addEventListener("click", () => {
  cookies = cookies + ${v >= 4 ? 'power' : '1'}
  show()
})
` : ''}${v >= 4 ? `
document.querySelector("#upgrade").addEventListener("click", () => {
  if (cookies < upgradePrice) return
  cookies = cookies - upgradePrice
  power = power + 1
  upgradePrice = Math.round(upgradePrice * 1.5)
  show()
})
` : ''}${v >= 5 ? `
document.querySelector("#helper").addEventListener("click", () => {
  if (cookies < helperPrice) return
  cookies = cookies - helperPrice
  helpers = helpers + 1
  helperPrice = Math.round(helperPrice * 1.5)
  show()
})
setInterval(() => {
  cookies = cookies + helpers
  show()
}, 1000)
` : ''}
show()
</script>
`;

const site = v => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Mia, game maker</title>
<style>
${v >= 2 ? `:root { --main: #5c66ff; }
body { margin: 0; font-family: system-ui; color: #1c1c28; line-height: 1.6; }
` : ''}${v >= 3 ? `header { display: flex; justify-content: space-between; align-items: center; padding: 18px 40px; }
nav a { margin-left: 18px; color: inherit; }
` : ''}${v >= 4 ? `.hero { padding: 90px 40px; background: var(--main); color: white; }
.hero h1 { font-size: 56px; margin: 0; }
` : ''}${v >= 5 ? `.work { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; padding: 40px; }
.work article { background: #f0f0f6; padding: 24px; border-radius: 12px; }
` : ''}${v >= 6 ? `@media (max-width: 700px) {
  .work { grid-template-columns: 1fr; }
  .hero h1 { font-size: 36px; }
}
` : ''}</style>
</head>
<body>
<header>
  <strong>Mia</strong>
${v >= 3 ? `  <nav><a href="#work">Work</a><a href="#contact">Contact</a></nav>\n` : ''}</header>
<main>
  <section class="hero">
    <h1>I make small games</h1>
    <p>Hello, I am Mia.</p>
  </section>
${v >= 5 ? `  <section class="work" id="work">
    <article><h2>Snake</h2><p>My first game.</p></article>
    <article><h2>Clicker</h2><p>One more cookie.</p></article>
    <article><h2>Quest</h2><p>A text adventure.</p></article>
  </section>
` : ''}</main>
<footer id="contact">
  <p>Write to me: <a href="mailto:mia@example.com">mia@example.com</a></p>
</footer>
</body>
</html>
`;

const quest = v => `rooms = {
    "hall": {"text": "A cold hall. A door to the north.", "exits": {"north": "library"}, "items": ["lamp"]},
    "library": {"text": "Dust and books.", "exits": {"south": "hall", "east": "vault"}, "items": ["key"]},
    "vault": {"text": "Gold everywhere!", "exits": {"west": "library"}, "items": []},
}
${v >= 2 ? `
state = {"room": "hall", "bag": []}
` : ''}
def look(room):
    return rooms[room]["text"]
${v >= 2 ? `
def go(direction):
    exits = rooms[state["room"]]["exits"]
    if direction not in exits:
        return "You cannot go there."
${v >= 5 ? `    if exits[direction] == "vault" and "key" not in state["bag"]:
        return "The door is locked."
` : ''}    state["room"] = exits[direction]
    return look(state["room"])
` : ''}${v >= 3 ? `
def take(item):
    here = rooms[state["room"]]["items"]
    if item not in here:
        return "There is no " + item + " here."
    here.remove(item)
    state["bag"].append(item)
    return "You take the " + item + "."
` : ''}${v >= 4 ? `
def play(line):
    words = line.lower().split()
    if not words:
        return "Say something."
    if words[0] == "look":
        return look(state["room"])
    if words[0] == "bag":
        return ", ".join(state["bag"]) or "Empty."
    if words[0] == "go" and len(words) > 1:
        return go(words[1])
    if words[0] == "take" and len(words) > 1:
        return take(words[1])
    return "I do not understand."
` : ''}${v >= 6 ? `
def story(lines):
    for turn, line in enumerate(lines, 1):
        print("> " + line)
        print(play(line))
        if state["room"] == "vault":
            return f"You win in {turn} turns!"
    return "To be continued..."

print(story(["take lamp", "go north", "take key", "go east"]))
` : ''}`;

const budget = v => `def read(text):
    rows = []
    for line in text.splitlines():
        if line.strip():
            name, kind, price = line.split(",")
            rows.append({"name": name.strip(), "kind": kind.strip(), "price": float(price)})
    return rows
${v >= 2 ? `
def total(rows):
    return round(sum(r["price"] for r in rows), 2)
` : ''}${v >= 3 ? `
def by_kind(rows):
    result = {}
    for r in rows:
        result[r["kind"]] = result.get(r["kind"], 0) + r["price"]
    return result
` : ''}${v >= 4 ? `
def bar(value, biggest):
    return "#" * round(value / biggest * 20)
` : ''}${v >= 5 ? `
def report(rows):
    kinds = by_kind(rows)
    biggest = max(kinds.values())
    lines = []
    for kind in sorted(kinds, key=kinds.get, reverse=True):
        lines.append(f"{kind:<8} {kinds[kind]:>7.2f} {bar(kinds[kind], biggest)}")
    lines.append(f"{'TOTAL':<8} {total(rows):>7.2f}")
    return "\\n".join(lines)

print(report(read("""
bread, food, 2.50
cinema, fun, 9
pizza, food, 11.50
bus, travel, 4
""")))
` : ''}`;

const rpg = v => `function fighter(name, hp, attack, defense)
  return { name = name, hp = hp, max = hp, attack = attack, defense = defense${v >= 4 ? ', potions = 2' : ''} }
end
${v >= 2 ? `
function hit(from, to)
  local damage = math.max(1, from.attack - to.defense)
  to.hp = math.max(0, to.hp - damage)
  return damage
end
` : ''}${v >= 3 ? `
function lifebar(f)
  local full = math.floor(f.hp / f.max * 10 + 0.5)
  return string.rep("#", full) .. string.rep("-", 10 - full)
end
` : ''}${v >= 4 ? `
function heal(f)
  if f.potions == 0 then return false end
  f.potions = f.potions - 1
  f.hp = math.min(f.max, f.hp + 30)
  return true
end
` : ''}${v >= 5 ? `
function fight(a, b)
  while true do
    for _, turn in ipairs({ { a, b }, { b, a } }) do
      local me, other = turn[1], turn[2]
      if me.hp < me.max * 0.3 and heal(me) then
        print(me.name .. " drinks a potion")
      else
        print(me.name .. " hits for " .. hit(me, other))
      end
      print(other.name .. " [" .. lifebar(other) .. "]")
      if other.hp == 0 then return me.name end
    end
  end
end

print(fight(fighter("Knight", 100, 22, 8), fighter("Dragon", 160, 25, 4)) .. " wins!")
` : ''}`;

const wordle = v => `function clue(secret, guess) {
${v >= 2 ? `  const left = secret.split("")
  const out = guess.split("").map((c, i) => {
    if (secret[i] !== c) return "no"
    left[i] = null
    return "yes"
  })
  guess.split("").forEach((c, i) => {
    if (out[i] === "no" && left.includes(c)) {
      out[i] = "near"
      left[left.indexOf(c)] = null
    }
  })
  return out` : `  return guess.split("").map((c, i) => c === secret[i] ? "yes" : "no")`}
}
${v >= 3 ? `
function valid(guess) {
  return /^[a-z]{5}$/.test(guess)
}
` : ''}${v >= 4 ? `
class Game {
  constructor(secret) {
    this.secret = secret
    this.tries = []
  }
  get state() {
    if (this.tries.includes(this.secret)) return "won"
    return this.tries.length >= 6 ? "lost" : "playing"
  }
  guess(word) {
    if (this.state !== "playing" || !valid(word)) return null
    this.tries.push(word)
    return clue(this.secret, word)
  }
${v >= 5 ? `  share() {
    const box = { yes: "🟩", near: "🟨", no: "⬛" }
    return this.tries.map(w => clue(this.secret, w).map(c => box[c]).join("")).join("\\n")
  }
` : ''}}
` : ''}`;

module.exports = [
make('p-snake', 'Snake', 'html', 'html', ['The famous game, from an empty square to a score. You can play it at every step.', 'Le jeu célèbre, d\'un carré vide jusqu\'au score. Tu peux y jouer à chaque étape.'], '<canvas id="game" width="400" height="400"></canvas>\n<script>\n\n</script>\n', snake, [
S('A place to draw', 'Une surface pour dessiner', 'A `canvas` is a sheet of paper that JavaScript can paint on. First take the pen, then paint the background:\n```\nconst canvas = document.querySelector("#game")\nconst pen = canvas.getContext("2d")\nconst size = 20\n\nfunction draw() {\n  pen.fillStyle = "#111122"\n  pen.fillRect(0, 0, 400, 400)\n}\ndraw()\n```\nThe game is a grid of 20 by 20 squares of 20 pixels. Write this between the `script` tags: the preview turns dark.',
'Un `canvas` est une feuille que JavaScript peut peindre. On prend d\'abord le stylo, puis on peint le fond :\n```\nconst canvas = document.querySelector("#game")\nconst pen = canvas.getContext("2d")\nconst size = 20\n\nfunction draw() {\n  pen.fillStyle = "#111122"\n  pen.fillRect(0, 0, 400, 400)\n}\ndraw()\n```\nLe jeu est une grille de 20 cases sur 20, de 20 pixels chacune. Écris ça entre les balises `script` : l\'aperçu devient sombre.',
[has('getContext\\(\\s*["\']2d["\']\\s*\\)', 'Take the pen with `getContext("2d")`.', 'Prends le stylo avec `getContext("2d")`.'), has('function\\s+draw[\\s\\S]*fillRect\\(', 'A function `draw` that paints with `fillRect`.', 'Une fonction `draw` qui peint avec `fillRect`.'), has('\\}\\s*[\\s\\S]*\\n\\s*draw\\(\\)', 'Call `draw()` at the end.', 'Appelle `draw()` à la fin.')], 'Type the example as it is. `fillRect(x, y, width, height)`.', 'Tape l\'exemple tel quel. `fillRect(x, y, largeur, hauteur)`.'),
S('The snake', 'Le serpent', 'The snake is a list of squares. The first one is its head:\n```\nlet snake = [{ x: 5, y: 10 }, { x: 4, y: 10 }, { x: 3, y: 10 }]\n```\nAt the end of `draw`, choose another colour and paint one square per part. Multiply by `size` to go from the grid to pixels.', 'Le serpent est une liste de cases. La première est sa tête :\n```\nlet snake = [{ x: 5, y: 10 }, { x: 4, y: 10 }, { x: 3, y: 10 }]\n```\nÀ la fin de `draw`, choisis une autre couleur et peins un carré par morceau. Multiplie par `size` pour passer de la grille aux pixels.',
[has('snake\\s*=\\s*\\[\\s*\\{', 'A list called `snake`.', 'Une liste appelée `snake`.'), has('(for\\s*\\([^)]*\\bsnake\\b|snake\\.forEach)', 'Go through `snake` with a loop.', 'Parcours `snake` avec une boucle.'), has('\\*\\s*size', 'Multiply the positions by `size`.', 'Multiplie les positions par `size`.')], '`for (const part of snake) pen.fillRect(part.x * size, part.y * size, size - 1, size - 1)`', '`for (const part of snake) pen.fillRect(part.x * size, part.y * size, size - 1, size - 1)`'),
S('It moves', 'Il bouge', 'To move, add a new head in front and remove the end of the tail:\n```\nlet dir = { x: 1, y: 0 }\n\nfunction tick() {\n  const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y }\n  snake.unshift(head)   // add in front\n  snake.pop()           // remove the last\n  draw()\n}\nsetInterval(tick, 120)  // every 120 milliseconds\n```\nIt will leave the screen: that is normal for now.', 'Pour avancer, on ajoute une nouvelle tête devant et on enlève le bout de la queue :\n```\nlet dir = { x: 1, y: 0 }\n\nfunction tick() {\n  const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y }\n  snake.unshift(head)   // ajoute devant\n  snake.pop()           // enlève le dernier\n  draw()\n}\nsetInterval(tick, 120)  // toutes les 120 millisecondes\n```\nIl va sortir de l\'écran : c\'est normal pour l\'instant.',
[has('dir\\s*=\\s*\\{', 'A direction called `dir`.', 'Une direction appelée `dir`.'), has('snake\\.unshift\\(', 'Add the new head with `unshift`.', 'Ajoute la nouvelle tête avec `unshift`.'), has('snake\\.pop\\(\\)', 'Remove the tail with `pop`.', 'Enlève la queue avec `pop`.'), has('setInterval\\(\\s*tick', 'Repeat `tick` with `setInterval`.', 'Répète `tick` avec `setInterval`.')], 'Put `let dir` next to `let snake`, and `tick` after `draw`.', 'Mets `let dir` à côté de `let snake`, et `tick` après `draw`.'),
S('The keyboard', 'Le clavier', '```\naddEventListener("keydown", e => {\n  if (e.key === "ArrowUp" && dir.y === 0) dir = { x: 0, y: -1 }\n})\n```\nUp makes `y` smaller. The part `dir.y === 0` stops the snake from turning back on itself.\n\nWrite the four arrows: `ArrowUp`, `ArrowDown`, `ArrowLeft`, `ArrowRight`. Click the game once, then steer.', '```\naddEventListener("keydown", e => {\n  if (e.key === "ArrowUp" && dir.y === 0) dir = { x: 0, y: -1 }\n})\n```\nMonter diminue `y`. Le bout `dir.y === 0` empêche le serpent de faire demi-tour sur lui-même.\n\nÉcris les quatre flèches : `ArrowUp`, `ArrowDown`, `ArrowLeft`, `ArrowRight`. Clique une fois sur le jeu, puis dirige.',
[has('addEventListener\\(\\s*["\']keydown', 'Listen to `keydown`.', 'Écoute `keydown`.'), has('ArrowUp[\\s\\S]*Arrow|Arrow[\\s\\S]*ArrowUp', '`ArrowUp` and the others.', '`ArrowUp` et les autres.'), has('(?=[\\s\\S]*ArrowDown)(?=[\\s\\S]*ArrowLeft)[\\s\\S]*ArrowRight', 'All four arrows.', 'Les quatre flèches.')], 'Left and right change `x`, and need `dir.x === 0`.', 'Gauche et droite changent `x`, et demandent `dir.x === 0`.'),
S('The apple', 'La pomme', 'Create `let apple = { x: 12, y: 10 }` and paint it in `draw`.\n\nIn `tick`, when the head is on the apple, the snake grows: just do **not** remove the tail, and move the apple:\n```\nif (head.x === apple.x && head.y === apple.y) {\n  apple = { x: Math.floor(Math.random() * 20), y: Math.floor(Math.random() * 20) }\n} else {\n  snake.pop()\n}\n```', 'Crée `let apple = { x: 12, y: 10 }` et peins-la dans `draw`.\n\nDans `tick`, quand la tête est sur la pomme, le serpent grandit : il suffit de **ne pas** enlever la queue, et de déplacer la pomme :\n```\nif (head.x === apple.x && head.y === apple.y) {\n  apple = { x: Math.floor(Math.random() * 20), y: Math.floor(Math.random() * 20) }\n} else {\n  snake.pop()\n}\n```',
[has('apple\\s*=\\s*\\{', 'An `apple` with `x` and `y`.', 'Une `apple` avec `x` et `y`.'), has('fillRect\\(\\s*apple\\.x', 'Paint the apple in `draw`.', 'Peins la pomme dans `draw`.'), has('head\\.x\\s*===?\\s*apple\\.x', 'Compare the head with the apple.', 'Compare la tête avec la pomme.'), has('Math\\.random\\(\\)', 'Move it at random.', 'Déplace-la au hasard.')], 'The old `snake.pop()` line goes inside the `else`. There must be only one.', 'L\'ancienne ligne `snake.pop()` va dans le `else`. Il ne doit y en avoir qu\'une.'),
S('Losing', 'Perdre', 'The game stops on a wall or on the snake itself. Before `unshift`, check:\n```\nconst wall = head.x < 0 || head.y < 0 || head.x > 19 || head.y > 19\nconst itself = snake.some(p => p.x === head.x && p.y === head.y)\nif (wall || itself) return restart()\n```\nWrite the function `restart` that puts the snake and the direction back to the start.', 'Le jeu s\'arrête sur un mur ou sur le serpent lui-même. Avant `unshift`, vérifie :\n```\nconst wall = head.x < 0 || head.y < 0 || head.x > 19 || head.y > 19\nconst itself = snake.some(p => p.x === head.x && p.y === head.y)\nif (wall || itself) return restart()\n```\nÉcris la fonction `restart` qui remet le serpent et la direction au départ.',
[has('function\\s+restart[\\s\\S]*?snake\\s*=', 'A function `restart` that resets `snake`.', 'Une fonction `restart` qui remet `snake`.'), has('snake\\.some\\(', 'Look for the head in the body with `some`.', 'Cherche la tête dans le corps avec `some`.'), has('return\\s+restart\\(\\)', 'Leave `tick` with `return restart()`.', 'Quitte `tick` avec `return restart()`.')], 'Inside `restart`, no `let`: you change the variables that already exist.', 'Dans `restart`, pas de `let` : tu changes les variables qui existent déjà.'),
S('The score', 'Le score', 'Last step. Create `score`, add 1 for each apple, put it back to 0 in `restart`, and write it on the screen:\n```\npen.fillStyle = "white"\npen.fillText("Score " + score, 10, 20)\n```\nThen make it yours: colours, speed, size. Your Snake is finished!', 'Dernière étape. Crée `score`, ajoute 1 à chaque pomme, remets-le à 0 dans `restart`, et écris-le à l\'écran :\n```\npen.fillStyle = "white"\npen.fillText("Score " + score, 10, 20)\n```\nEnsuite, mets-le à ton goût : couleurs, vitesse, taille. Ton Snake est fini !',
[has('score\\s*(\\+=\\s*1|\\+\\+|=\\s*score\\s*\\+)', 'Add 1 to `score`.', 'Ajoute 1 à `score`.'), has('fillText\\([^)]*score', 'Show it with `fillText`.', 'Affiche-le avec `fillText`.'), has('function\\s+restart[\\s\\S]{0,300}?score\\s*=\\s*0', 'Back to 0 in `restart`.', 'Retour à 0 dans `restart`.')], 'Three places: the variable at the top, the apple, `restart`. Then the text in `draw`.', 'Trois endroits : la variable en haut, la pomme, `restart`. Puis le texte dans `draw`.'),
], true),

make('p-clicker', 'Cookie clicker', 'html', 'html', ['Click, earn, buy upgrades that click for you. Your first real buttons.', 'Clique, gagne, achète des améliorations qui cliquent pour toi. Tes premiers vrais boutons.'], '', clicker, [
S('The page', 'La page', 'Every page has three layers: HTML for what is there, CSS for how it looks, JavaScript for what it does.\n\nWrite:\n- an `h1` with `id="count"` that contains 0\n- a `button` with `id="cookie"` that contains a cookie or any emoji\n- a `script` with `let cookies = 0`, and a function `show` that writes the number on the page:\n```\nfunction show() {\n  document.querySelector("#count").textContent = cookies\n}\nshow()\n```', 'Chaque page a trois couches : le HTML pour ce qu\'il y a, le CSS pour l\'apparence, JavaScript pour ce que ça fait.\n\nÉcris :\n- un `h1` avec `id="count"` qui contient 0\n- un `button` avec `id="cookie"` qui contient un cookie ou un autre emoji\n- un `script` avec `let cookies = 0`, et une fonction `show` qui écrit le nombre dans la page :\n```\nfunction show() {\n  document.querySelector("#count").textContent = cookies\n}\nshow()\n```',
[has('<h1[^>]+id="count"', 'An `h1` with `id="count"`.', 'Un `h1` avec `id="count"`.'), has('<button[^>]+id="cookie"', 'A `button` with `id="cookie"`.', 'Un `button` avec `id="cookie"`.'), has('function\\s+show[\\s\\S]*textContent\\s*=\\s*cookies', '`show` writes `cookies` in the page.', '`show` écrit `cookies` dans la page.')], 'The `script` goes after the button, at the end of the file.', 'Le `script` va après le bouton, à la fin du fichier.'),
S('The click', 'Le clic', 'A button does nothing until you listen to it:\n```\ndocument.querySelector("#cookie").addEventListener("click", () => {\n  // what happens at each click\n})\n```\nAt each click, add 1 to `cookies` and call `show()`.', 'Un bouton ne fait rien tant qu\'on ne l\'écoute pas :\n```\ndocument.querySelector("#cookie").addEventListener("click", () => {\n  // ce qui se passe à chaque clic\n})\n```\nÀ chaque clic, ajoute 1 à `cookies` et appelle `show()`.',
[has('addEventListener\\(\\s*["\']click["\']', 'Listen to `click`.', 'Écoute `click`.'), has('cookies\\s*(\\+=|\\+\\+|=\\s*cookies\\s*\\+)', 'Add to `cookies`.', 'Ajoute à `cookies`.'), has('click[\\s\\S]*show\\(\\)', 'Call `show()` after the change.', 'Appelle `show()` après le changement.')], '`cookies = cookies + 1`, then `show()`.', '`cookies = cookies + 1`, puis `show()`.'),
S('It feels good', 'C\'est agréable', 'A game is also a feeling. Make the cookie big, remove the look of the button, and squeeze it when it is pressed:\n```\n#cookie { font-size: 90px; background: none; border: 0; transition: transform .1s; }\n#cookie:active { transform: scale(.88); }\n```\n`:active` applies while the mouse button is down.', 'Un jeu, c\'est aussi une sensation. Grossis le cookie, enlève l\'allure de bouton, et écrase-le quand on appuie :\n```\n#cookie { font-size: 90px; background: none; border: 0; transition: transform .1s; }\n#cookie:active { transform: scale(.88); }\n```\n`:active` s\'applique tant que le bouton de la souris est enfoncé.',
[has('#cookie\\s*\\{[^}]*font-size', 'A big `font-size` on `#cookie`.', 'Une grande `font-size` sur `#cookie`.'), has('#cookie:active\\s*\\{[^}]*transform', 'A `transform` on `#cookie:active`.', 'Un `transform` sur `#cookie:active`.'), has('transition\\s*:', 'A `transition` so it is smooth.', 'Une `transition` pour que ce soit doux.')], 'The `#` calls an element by its id.', 'Le `#` appelle un élément par son id.'),
S('Stronger clicks', 'Des clics plus forts', 'Add a button `upgrade` and two variables: `power` (1) and `upgradePrice` (10). A click now gives `power` cookies.\n\nWhen the player buys:\n```\nif (cookies < upgradePrice) return   // too expensive: stop here\ncookies = cookies - upgradePrice\npower = power + 1\nupgradePrice = Math.round(upgradePrice * 1.5)\nshow()\n```\nShow the price on the button too.', 'Ajoute un bouton `upgrade` et deux variables : `power` (1) et `upgradePrice` (10). Un clic donne maintenant `power` cookies.\n\nQuand le joueur achète :\n```\nif (cookies < upgradePrice) return   // trop cher : on s\'arrête là\ncookies = cookies - upgradePrice\npower = power + 1\nupgradePrice = Math.round(upgradePrice * 1.5)\nshow()\n```\nAffiche aussi le prix sur le bouton.',
[has('<button[^>]+id="upgrade"', 'A button with `id="upgrade"`.', 'Un bouton avec `id="upgrade"`.'), has('cookies\\s*(\\+=|=\\s*cookies\\s*\\+)\\s*power', 'A click adds `power`.', 'Un clic ajoute `power`.'), has('if\\s*\\(\\s*cookies\\s*<\\s*upgradePrice', 'Refuse when there are not enough cookies.', 'Refuse s\'il n\'y a pas assez de cookies.')], 'Copy the way you listened to the cookie, with `#upgrade`.', 'Reprends la façon dont tu écoutes le cookie, avec `#upgrade`.'),
S('Helpers', 'Des assistants', 'The best part: cookies that come by themselves. Add a button `helper`, with `helpers` (0) and `helperPrice` (25), bought like the upgrade.\n\nThen, every second:\n```\nsetInterval(() => {\n  cookies = cookies + helpers\n  show()\n}, 1000)\n```', 'Le meilleur moment : des cookies qui arrivent tout seuls. Ajoute un bouton `helper`, avec `helpers` (0) et `helperPrice` (25), achetés comme l\'amélioration.\n\nPuis, chaque seconde :\n```\nsetInterval(() => {\n  cookies = cookies + helpers\n  show()\n}, 1000)\n```',
[has('<button[^>]+id="helper"', 'A button with `id="helper"`.', 'Un bouton avec `id="helper"`.'), has('helpers\\s*(\\+=\\s*1|\\+\\+|=\\s*helpers\\s*\\+)', 'Buying adds a helper.', 'L\'achat ajoute un assistant.'), has('setInterval\\([\\s\\S]*cookies\\s*(\\+=|=\\s*cookies\\s*\\+)\\s*helpers', '`setInterval` adds `helpers` each second.', '`setInterval` ajoute `helpers` chaque seconde.')], 'It is the same code as the upgrade, with other names.', 'C\'est le même code que l\'amélioration, avec d\'autres noms.'),
S('A goal', 'Un but', 'A game needs an end. In `show`, when there are 1000 cookies or more, write `You win!` in place of the number.\n\nThen play it for real, and balance it: are the prices too high? Too low? This is what game designers do all day.', 'Un jeu a besoin d\'une fin. Dans `show`, quand il y a 1000 cookies ou plus, écris `You win!` à la place du nombre.\n\nEnsuite, joue pour de vrai et équilibre : les prix sont trop hauts ? trop bas ? C\'est ce que font les game designers toute la journée.',
[has('cookies\\s*>=?\\s*(1000|999)', 'Test `cookies >= 1000`.', 'Teste `cookies >= 1000`.'), has('You win', 'Write `You win!`.', 'Écris `You win!`.')], 'An `if` at the end of `show`.', 'Un `if` à la fin de `show`.'),
], true),

make('p-site', 'Your own website', 'html', 'html', ['A real page to show who you are, that also works on a phone.', 'Une vraie page pour montrer qui tu es, qui marche aussi sur téléphone.'], '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<title>My site</title>\n<style>\n\n</style>\n</head>\n<body>\n\n</body>\n</html>\n', site, [
S('The skeleton', 'Le squelette', 'Good pages use tags that say what each part is for: `header` (top), `main` (the content), `section` (a part), `footer` (bottom).\n\nIn the `body`, write a `header` with your name, a `main` with a `section class="hero"` that holds an `h1` and a `p`, and a `footer id="contact"` with a link `mailto:`.', 'Les bonnes pages utilisent des balises qui disent à quoi sert chaque partie : `header` (le haut), `main` (le contenu), `section` (une partie), `footer` (le bas).\n\nDans le `body`, écris un `header` avec ton nom, un `main` avec une `section class="hero"` qui contient un `h1` et un `p`, et un `footer id="contact"` avec un lien `mailto:`.',
[has('<header[\\s\\S]*</header>', 'A `header`.', 'Un `header`.'), has('<main[\\s\\S]*<section[^>]+class="hero"[\\s\\S]*<h1[\\s\\S]*</section>[\\s\\S]*</main>', 'A `section class="hero"` with an `h1`, in `main`.', 'Une `section class="hero"` avec un `h1`, dans `main`.'), has('<footer[^>]+id="contact"[\\s\\S]*href="mailto:', 'A `footer id="contact"` with a `mailto:` link.', 'Un `footer id="contact"` avec un lien `mailto:`.')], '`<a href="mailto:me@example.com">me@example.com</a>`', '`<a href="mailto:moi@example.com">moi@example.com</a>`'),
S('One colour, one font', 'Une couleur, une police', 'Set the base. A main colour with a name in `:root`, and on the `body`: no `margin`, a font, and lines with some air (`line-height`).\n```\n:root { --main: #5c66ff; }\nbody { margin: 0; font-family: system-ui; line-height: 1.6; }\n```', 'Pose les bases. Une couleur principale avec un nom dans `:root`, et sur le `body` : pas de `margin`, une police, et des lignes aérées (`line-height`).\n```\n:root { --main: #5c66ff; }\nbody { margin: 0; font-family: system-ui; line-height: 1.6; }\n```',
[has('--main\\s*:', 'The variable `--main`.', 'La variable `--main`.'), has('body\\s*\\{[^}]*font-family', 'A `font-family` on the `body`.', 'Une `font-family` sur le `body`.'), has('body\\s*\\{[^}]*line-height', 'A `line-height` on the `body`.', 'Un `line-height` sur le `body`.')], 'In the `style` tag, at the top.', 'Dans la balise `style`, en haut.'),
S('The menu', 'Le menu', 'In the `header`, add a `nav` with two links: `#work` and `#contact`. A link that starts with `#` jumps to the element with that id.\n\nThen push the name to the left and the menu to the right: `display: flex` and `justify-content: space-between` on the `header`.', 'Dans le `header`, ajoute un `nav` avec deux liens : `#work` et `#contact`. Un lien qui commence par `#` saute à l\'élément qui porte cet id.\n\nPuis pousse le nom à gauche et le menu à droite : `display: flex` et `justify-content: space-between` sur le `header`.',
[has('<nav[\\s\\S]*href="#work"[\\s\\S]*href="#contact"', 'A `nav` with `#work` and `#contact`.', 'Un `nav` avec `#work` et `#contact`.'), has('header\\s*\\{[^}]*display\\s*:\\s*flex', '`display: flex` on `header`.', '`display: flex` sur `header`.'), has('justify-content\\s*:\\s*space-between', '`justify-content: space-between`', '`justify-content: space-between`')], 'Add some `padding` to the header, it will breathe.', 'Ajoute du `padding` au header, il respirera.'),
S('The big entrance', 'La grande entrée', 'The first thing people see. Give `.hero` a lot of `padding`, the main colour as background with `var(--main)`, white text, and make its `h1` really big (48px or more).', 'La première chose qu\'on voit. Donne à `.hero` beaucoup de `padding`, la couleur principale en fond avec `var(--main)`, un texte blanc, et un `h1` vraiment grand (48px ou plus).',
[has('\\.hero\\s*\\{[^}]*background[^;}]*var\\(--main\\)', '`background: var(--main)` on `.hero`.', '`background: var(--main)` sur `.hero`.'), has('\\.hero\\s*\\{[^}]*padding', '`padding` on `.hero`.', 'Du `padding` sur `.hero`.'), has('\\.hero\\s+h1\\s*\\{[^}]*font-size\\s*:\\s*(4[89]|[5-9]\\d|1\\d\\d)px', 'A big `font-size` on `.hero h1`.', 'Une grande `font-size` sur `.hero h1`.')], '`.hero h1` means: the h1 that is inside .hero.', '`.hero h1` veut dire : le h1 qui est dans .hero.'),
S('Your work', 'Tes créations', 'After the hero, add a `section class="work" id="work"` with three `article`, each with an `h2` and a `p`. Show what you did: the lessons of Devly count!\n\nPut them on three columns with `grid`, a gap, and a soft background for each article.', 'Après le hero, ajoute une `section class="work" id="work"` avec trois `article`, chacun avec un `h2` et un `p`. Montre ce que tu as fait : les leçons de Devly comptent !\n\nMets-les sur trois colonnes avec `grid`, un espace, et un fond doux pour chaque article.',
[has('id="work"[\\s\\S]*(<article[\\s\\S]*?</article>\\s*){3}', 'Three `article` in `#work`.', 'Trois `article` dans `#work`.'), has('\\.work\\s*\\{[^}]*display\\s*:\\s*grid', '`display: grid` on `.work`.', '`display: grid` sur `.work`.'), has('grid-template-columns', 'Columns with `grid-template-columns`.', 'Des colonnes avec `grid-template-columns`.')], '`grid-template-columns: repeat(3, 1fr);`', '`grid-template-columns: repeat(3, 1fr);`'),
S('On a phone', 'Sur un téléphone', 'Three columns are too narrow on a phone. Below 700 pixels, use only one column and a smaller title:\n```\n@media (max-width: 700px) {\n  .work { grid-template-columns: 1fr; }\n}\n```\nMake the lesson panel narrower to test it. Your site is ready: keep it in a folder with the button below.', 'Trois colonnes, c\'est trop étroit sur un téléphone. Sous 700 pixels, passe à une seule colonne et réduis le titre :\n```\n@media (max-width: 700px) {\n  .work { grid-template-columns: 1fr; }\n}\n```\nRétrécis le panneau de la leçon pour tester. Ton site est prêt : garde-le dans un dossier avec le bouton en dessous.',
[has('@media[^{]*max-width\\s*:\\s*700px', '`@media (max-width: 700px)`', '`@media (max-width: 700px)`'), has('@media[\\s\\S]*\\.work\\s*\\{[^}]*grid-template-columns\\s*:\\s*1fr\\s*[;}]', 'One column inside it.', 'Une seule colonne dedans.')], 'Write it at the end of the style, so it wins over the other rules.', 'Écris-la à la fin du style, pour qu\'elle l\'emporte sur les autres règles.'),
], true),

make('p-quest', 'Text adventure', 'python', 'py', ['Rooms, objects, a locked door: a whole game with only words.', 'Des pièces, des objets, une porte fermée : tout un jeu avec seulement des mots.'], 'rooms = {\n    "hall": {"text": "A cold hall. A door to the north.", "exits": {"north": "library"}, "items": ["lamp"]},\n    "library": {"text": "Dust and books.", "exits": {"south": "hall", "east": "vault"}, "items": ["key"]},\n    "vault": {"text": "Gold everywhere!", "exits": {"west": "library"}, "items": []},\n}\n', quest, [
S('The map', 'La carte', 'The world is a dictionary of rooms. Each room has a text, exits and items. You reach a detail by going down one step at a time:\n```\nrooms["hall"]["text"]\nrooms["hall"]["exits"]["north"]   # "library"\n```\nRead the map in the file, then write `look(room)` that returns the text of a room.', 'Le monde est un dictionnaire de pièces. Chaque pièce a un texte, des sorties et des objets. On atteint un détail en descendant marche par marche :\n```\nrooms["hall"]["text"]\nrooms["hall"]["exits"]["north"]   # "library"\n```\nLis la carte dans le fichier, puis écris `look(room)` qui renvoie le texte d\'une pièce.',
[{ call: 'look("hall")', eq: 'A cold hall. A door to the north.' }, { call: 'look("vault")', eq: 'Gold everywhere!' }], '`return rooms[room]["text"]`', '`return rooms[room]["text"]`'),
S('Walking', 'Marcher', 'The game must remember where the player is. Create the state:\n```\nstate = {"room": "hall", "bag": []}\n```\nWrite `go(direction)`. If the direction is not in the exits of the current room, return `You cannot go there.` Otherwise change `state["room"]` and return `look` of the new room.', 'Le jeu doit se souvenir d\'où est le joueur. Crée l\'état :\n```\nstate = {"room": "hall", "bag": []}\n```\nÉcris `go(direction)`. Si la direction n\'est pas dans les sorties de la pièce actuelle, renvoie `You cannot go there.` Sinon, change `state["room"]` et renvoie `look` de la nouvelle pièce.',
[{ call: 'go("west")', eq: 'You cannot go there.' }, { call: 'go("north")', eq: 'Dust and books.' }, { call: 'state["room"]', eq: 'library' }], 'Start with `exits = rooms[state["room"]]["exits"]`, then `if direction not in exits:`.', 'Commence par `exits = rooms[state["room"]]["exits"]`, puis `if direction not in exits:`.'),
S('The bag', 'Le sac', 'Write `take(item)`:\n- the item is in the room: remove it from the room, add it to the bag, return `You take the lamp.`\n- it is not: return `There is no lamp here.`\n\n`list.remove(x)` takes something out, `list.append(x)` puts something in.', 'Écris `take(item)` :\n- l\'objet est dans la pièce : enlève-le de la pièce, ajoute-le au sac, renvoie `You take the lamp.`\n- il n\'y est pas : renvoie `There is no lamp here.`\n\n`liste.remove(x)` enlève quelque chose, `liste.append(x)` l\'ajoute.',
[{ call: 'take("lamp")', eq: 'You take the lamp.' }, { call: 'take("lamp")', eq: 'There is no lamp here.' }, { call: 'state["bag"]', eq: ['lamp'] }], 'Glue with `+` or use an f-string: `f"You take the {item}."`', 'Colle avec `+` ou une f-string : `f"You take the {item}."`'),
S('Understanding the player', 'Comprendre le joueur', 'The player types sentences like `go north`. Write `play(line)`:\n- `look` returns the text of the room\n- `bag` returns the bag, items separated by `, `, or `Empty.`\n- `go X` and `take X` use your functions\n- an empty line returns `Say something.`\n- anything else returns `I do not understand.`\n\n`line.lower().split()` gives the list of words in small letters.', 'Le joueur tape des phrases comme `go north`. Écris `play(line)` :\n- `look` renvoie le texte de la pièce\n- `bag` renvoie le sac, objets séparés par `, `, ou `Empty.`\n- `go X` et `take X` utilisent tes fonctions\n- une ligne vide renvoie `Say something.`\n- le reste renvoie `I do not understand.`\n\n`line.lower().split()` donne la liste des mots en minuscules.',
[{ call: 'play("bag")', eq: 'Empty.' }, { call: 'play("Take lamp")', eq: 'You take the lamp.' }, { call: 'play("bag")', eq: 'lamp' }, { call: 'play("go NORTH")', eq: 'Dust and books.' }, { call: 'play("dance")', eq: 'I do not understand.' }, { call: 'play("")', eq: 'Say something.' }], 'Check the empty line first: `if not words:`. Then one `if` per command.', 'Vérifie la ligne vide d\'abord : `if not words:`. Puis un `if` par commande.'),
S('The locked door', 'La porte fermée', 'No adventure without a locked door. In `go`, when the next room is `vault` and the `key` is not in the bag, return `The door is locked.` and do not move.', 'Pas d\'aventure sans porte fermée. Dans `go`, quand la pièce suivante est `vault` et que la `key` n\'est pas dans le sac, renvoie `The door is locked.` sans bouger.',
[{ call: '[play("go north"), play("go east")][1]', eq: 'The door is locked.' }, { call: 'state["room"]', eq: 'library' }, { call: '[play("take key"), play("go east")][1]', eq: 'Gold everywhere!' }], 'After checking that the exit exists, before changing the room.', 'Après avoir vérifié que la sortie existe, avant de changer de pièce.'),
S('The whole story', 'Toute l\'histoire', 'Write `story(lines)`. It plays a list of sentences, printing each one (`> go north`) and its answer. As soon as the player stands in the `vault`, it returns `You win in 4 turns!` (with the real number). If the list ends before, it returns `To be continued...`.\n\nThen add rooms, objects and traps: it is your world now.', 'Écris `story(lines)`. Elle joue une liste de phrases, en affichant chacune (`> go north`) et sa réponse. Dès que le joueur est dans `vault`, elle renvoie `You win in 4 turns!` (avec le vrai nombre). Si la liste finit avant, elle renvoie `To be continued...`.\n\nEnsuite, ajoute des pièces, des objets et des pièges : c\'est ton monde maintenant.',
[{ call: '(state.update(room="hall", bag=[]), rooms["hall"].update(items=["lamp"]), rooms["library"].update(items=["key"]), story(["look"]))[-1]', eq: 'To be continued...' }, { call: '(state.update(room="hall", bag=[]), rooms["library"].update(items=["key"]), story(["go north", "take key", "go east", "look"]))[-1]', eq: 'You win in 3 turns!' }], '`for turn, line in enumerate(lines, 1):` counts the turns for you.', '`for turn, line in enumerate(lines, 1):` compte les tours pour toi.'),
]),

make('p-budget', 'Money tracker', 'python', 'py', ['Reads your expenses, adds them up and draws a chart in the terminal.', 'Lit tes dépenses, les additionne et dessine un graphique dans le terminal.'], '# each line: name, kind, price\n', budget, [
S('Reading the lines', 'Lire les lignes', 'Write `read(text)`. Each line looks like `bread, food, 2.50`. Return a list of dictionaries:\n```\n{"name": "bread", "kind": "food", "price": 2.5}\n```\nSkip empty lines. `text.strip()` removes the spaces around, `float("2.50")` makes a number.', 'Écris `read(text)`. Chaque ligne ressemble à `bread, food, 2.50`. Renvoie une liste de dictionnaires :\n```\n{"name": "bread", "kind": "food", "price": 2.5}\n```\nSaute les lignes vides. `texte.strip()` enlève les espaces autour, `float("2.50")` fait un nombre.',
[{ call: 'read("bread, food, 2.50")', eq: [{ name: 'bread', kind: 'food', price: 2.5 }] }, { call: 'len(read("a, x, 1\\n\\nb, y, 2\\n"))', eq: 2 }, { call: 'read("")', eq: [] }], '`name, kind, price = line.split(",")`, then `strip` each one.', '`name, kind, price = line.split(",")`, puis `strip` sur chacun.'),
S('The total', 'Le total', 'Write `total(rows)`: the sum of all prices, rounded to 2 digits with `round(x, 2)`.\n\nWhy round? Try `print(0.1 + 0.2)` one day. Computers count in binary, and it shows.', 'Écris `total(rows)` : la somme des prix, arrondie à 2 chiffres avec `round(x, 2)`.\n\nPourquoi arrondir ? Essaie `print(0.1 + 0.2)` un jour. Les ordinateurs comptent en binaire, et ça se voit.',
[{ call: 'total(read("a, x, 0.1\\nb, x, 0.2"))', eq: 0.3 }, { call: 'total([])', eq: 0 }], '`sum(r["price"] for r in rows)`', '`sum(r["price"] for r in rows)`'),
S('By kind', 'Par catégorie', 'Write `by_kind(rows)` that returns how much was spent for each kind: `{"food": 14.0, "fun": 9.0}`.\n\nYou already know this recipe: it is the word counter, with prices.', 'Écris `by_kind(rows)` qui renvoie combien on a dépensé par catégorie : `{"food": 14.0, "fun": 9.0}`.\n\nTu connais déjà la recette : c\'est le compteur de mots, avec des prix.',
[{ call: 'by_kind(read("a, food, 2\\nb, fun, 9\\nc, food, 3"))', eq: { food: 5, fun: 9 } }, { call: 'by_kind([])', eq: {} }], '`result[kind] = result.get(kind, 0) + price`', '`result[kind] = result.get(kind, 0) + price`'),
S('A bar', 'Une barre', 'A chart can be made of letters. Write `bar(value, biggest)`: 20 `#` when the value is the biggest one, 10 when it is half of it, and so on. Multiplying a text repeats it: `"#" * 3` is `"###"`.', 'On peut faire un graphique avec des lettres. Écris `bar(value, biggest)` : 20 `#` quand la valeur est la plus grande, 10 quand c\'est la moitié, et ainsi de suite. Multiplier un texte le répète : `"#" * 3` donne `"###"`.',
[{ call: 'bar(10, 10)', eq: '#'.repeat(20) }, { call: 'bar(5, 10)', eq: '#'.repeat(10) }, { call: 'bar(0, 10)', eq: '' }], '`round(value / biggest * 20)` gives the number of `#`.', '`round(value / biggest * 20)` donne le nombre de `#`.'),
S('The report', 'Le rapport', 'Put it together in `report(rows)`: one line per kind, the biggest first, then the total. f-strings can line things up:\n```\nf"{kind:<8} {price:>7.2f} {bar(price, biggest)}"\n```\n`<8` means 8 letters wide, to the left. `>7.2f` means 7 wide, to the right, 2 digits.\n\nThe last line is `TOTAL` with the same widths, without a bar. Then feed it your own expenses.', 'Assemble tout dans `report(rows)` : une ligne par catégorie, la plus grosse d\'abord, puis le total. Les f-strings savent aligner :\n```\nf"{kind:<8} {price:>7.2f} {bar(price, biggest)}"\n```\n`<8` veut dire 8 lettres de large, à gauche. `>7.2f`, 7 de large, à droite, 2 chiffres.\n\nLa dernière ligne est `TOTAL` avec les mêmes largeurs, sans barre. Ensuite, donne-lui tes vraies dépenses.',
[{ call: 'report(read("a, food, 5\\nb, fun, 10"))', eq: 'fun        10.00 ' + '#'.repeat(20) + '\nfood        5.00 ' + '#'.repeat(10) + '\nTOTAL      15.00' }], 'Sort with `sorted(kinds, key=kinds.get, reverse=True)`, collect the lines in a list, `"\\n".join(lines)`.', 'Trie avec `sorted(kinds, key=kinds.get, reverse=True)`, rassemble les lignes dans une liste, `"\\n".join(lignes)`.'),
]),

make('p-rpg', 'Turn-based fight', 'lua', 'lua', ['A knight against a dragon. The same logic as a Roblox combat system.', 'Un chevalier contre un dragon. La même logique qu\'un système de combat Roblox.'], '-- knight against dragon\n', rpg, [
S('A fighter', 'Un combattant', 'Write `fighter(name, hp, attack, defense)` that returns a table with these four details, and also `max`, which remembers the starting life.\n```\nlocal k = fighter("Knight", 100, 22, 8)\nprint(k.name, k.hp, k.max)\n```', 'Écris `fighter(name, hp, attack, defense)` qui renvoie une table avec ces quatre détails, et aussi `max`, qui se souvient de la vie de départ.\n```\nlocal k = fighter("Knight", 100, 22, 8)\nprint(k.name, k.hp, k.max)\n```',
[{ call: 'fighter("Knight", 100, 22, 8).name', eq: 'Knight' }, { call: 'fighter("Knight", 100, 22, 8).max', eq: 100 }, { call: 'fighter("A", 1, 22, 8).attack - fighter("A", 1, 22, 8).defense', eq: 14 }], '`return { name = name, hp = hp, max = hp, ... }`', '`return { name = name, hp = hp, max = hp, ... }`'),
S('A blow', 'Un coup', 'Write `hit(from, to)`. The damage is the attack of one minus the defense of the other, but always at least 1. Take it from `to.hp`, never below 0, and return the damage.', 'Écris `hit(from, to)`. Les dégâts valent l\'attaque de l\'un moins la défense de l\'autre, mais toujours au moins 1. Enlève-les de `to.hp`, jamais sous 0, et renvoie les dégâts.',
[{ call: 'hit(fighter("a", 9, 22, 0), fighter("b", 100, 0, 8))', eq: 14 }, { call: 'hit(fighter("a", 9, 2, 0), fighter("b", 100, 0, 50))', eq: 1 }, { call: '(function() local b = fighter("b", 5, 0, 0) hit(fighter("a", 9, 50, 0), b) return b.hp end)()', eq: 0 }], '`math.max(1, from.attack - to.defense)`, and `math.max(0, ...)` for the life.', '`math.max(1, from.attack - to.defense)`, et `math.max(0, ...)` pour la vie.'),
S('The life bar', 'La barre de vie', 'Write `lifebar(f)`: 10 characters, `#` for the life that is left and `-` for the rest. Half the life gives `#####-----`.\n\n`string.rep("#", 3)` repeats a text. `math.floor(x + 0.5)` rounds.', 'Écris `lifebar(f)` : 10 caractères, `#` pour la vie qui reste et `-` pour le reste. La moitié de la vie donne `#####-----`.\n\n`string.rep("#", 3)` répète un texte. `math.floor(x + 0.5)` arrondit.',
[{ call: '(function() local f = fighter("a", 100, 0, 0) f.hp = 50 return lifebar(f) end)()', eq: '#####-----' }, { call: 'lifebar(fighter("a", 40, 0, 0))', eq: '##########' }, { call: '(function() local f = fighter("a", 100, 0, 0) f.hp = 0 return lifebar(f) end)()', eq: '----------' }], 'First the number of `#`: `math.floor(f.hp / f.max * 10 + 0.5)`.', 'D\'abord le nombre de `#` : `math.floor(f.hp / f.max * 10 + 0.5)`.'),
S('Potions', 'Les potions', 'Each fighter starts with `potions = 2`: add it in `fighter`.\n\nWrite `heal(f)`. Without any potion left, return `false`. Otherwise use one, give 30 life back (never above `max`) and return `true`.', 'Chaque combattant commence avec `potions = 2` : ajoute-le dans `fighter`.\n\nÉcris `heal(f)`. Sans potion, renvoie `false`. Sinon, utilise-en une, rends 30 de vie (jamais au-dessus de `max`) et renvoie `true`.',
[{ call: '(function() local f = fighter("a", 100, 0, 0) f.hp = 20 heal(f) return f.hp end)()', eq: 50 }, { call: '(function() local f = fighter("a", 100, 0, 0) f.hp = 90 heal(f) return f.hp end)()', eq: 100 }, { call: '(function() local f = fighter("a", 100, 0, 0) return heal(f) and heal(f) and not heal(f) end)()', eq: true }], '`math.min(f.max, f.hp + 30)`', '`math.min(f.max, f.hp + 30)`'),
S('The fight', 'Le combat', 'Write `fight(a, b)`. They take turns, `a` first. A fighter with less than 30 % of its life drinks a potion if it can, otherwise it hits. When someone reaches 0, return the **name** of the winner.\n\nPrint what happens at each turn, with the life bars: it makes a real fight to watch.', 'Écris `fight(a, b)`. Ils jouent chacun leur tour, `a` d\'abord. Un combattant sous 30 % de sa vie boit une potion s\'il peut, sinon il frappe. Quand quelqu\'un tombe à 0, renvoie le **nom** du gagnant.\n\nAffiche ce qui se passe à chaque tour, avec les barres de vie : ça fait un vrai combat à regarder.',
[{ call: 'fight(fighter("Knight", 100, 50, 8), fighter("Rat", 10, 5, 0))', eq: 'Knight' }, { call: 'fight(fighter("Rat", 10, 5, 0), fighter("Knight", 100, 50, 8))', eq: 'Knight' }, { call: 'fight(fighter("A", 50, 10, 0), fighter("B", 50, 10, 0))', eq: 'A' }], 'A `while true do` loop with the turn of `a`, then the turn of `b`. `if me.hp < me.max * 0.3 and heal(me) then ... else hit ... end`', 'Une boucle `while true do` avec le tour de `a`, puis celui de `b`. `if me.hp < me.max * 0.3 and heal(me) then ... else hit ... end`'),
]),

make('p-words', 'Five-letter word game', 'javascript', 'js', ['Find the hidden word in six tries. The rules are trickier than they look.', 'Trouve le mot caché en six essais. Les règles sont plus rusées qu\'elles en ont l\'air.'], 'function clue(secret, guess) {\n\n}\n', wordle, [
S('Right place', 'Bonne place', 'Write `clue(secret, guess)`. For each letter of the guess, answer `"yes"` when it is at the right place, otherwise `"no"`:\n```\nclue("apple", "angle")  // ["yes", "no", "no", "yes", "yes"]\n```\n`map` also gives the position: `list.map((letter, i) => ...)`.', 'Écris `clue(secret, guess)`. Pour chaque lettre de l\'essai, réponds `"yes"` si elle est à la bonne place, sinon `"no"` :\n```\nclue("apple", "angle")  // ["yes", "no", "no", "yes", "yes"]\n```\n`map` donne aussi la position : `list.map((lettre, i) => ...)`.',
[{ call: 'clue("apple", "angle")', eq: ['yes', 'no', 'no', 'yes', 'yes'] }, { call: 'clue("storm", "storm")', eq: ['yes', 'yes', 'yes', 'yes', 'yes'] }], '`guess.split("").map((c, i) => c === secret[i] ? "yes" : "no")`', '`guess.split("").map((c, i) => c === secret[i] ? "yes" : "no")`'),
S('Somewhere else', 'Ailleurs dans le mot', 'A letter that is in the word but at another place gives `"near"`.\n\nThe trap: each letter of the secret can be used only **once**. With `apple` and `poppy`, only two `p` count, not three.\n\nDo it in two passes. First the `"yes"`, and cross these letters out of a copy of the secret. Then the `"near"`, looking only at what is left.', 'Une lettre présente dans le mot mais à une autre place donne `"near"`.\n\nLe piège : chaque lettre du secret ne sert qu\'**une** fois. Avec `apple` et `poppy`, seulement deux `p` comptent, pas trois.\n\nFais deux passages. D\'abord les `"yes"`, en rayant ces lettres dans une copie du secret. Puis les `"near"`, en regardant seulement ce qui reste.',
[{ call: 'clue("apple", "poppy")', eq: ['near', 'no', 'yes', 'no', 'no'] }, { call: 'clue("apple", "plain")', eq: ['near', 'near', 'near', 'no', 'no'] }, { call: 'clue("storm", "motor")', eq: ['near', 'near', 'near', 'no', 'near'] }], '`const left = secret.split("")`. When a letter is used: `left[left.indexOf(c)] = null`.', '`const left = secret.split("")`. Quand une lettre est utilisée : `left[left.indexOf(c)] = null`.'),
S('Is it a word?', 'C\'est un mot ?', 'Write `valid(guess)`: `true` only for five small letters. A **regular expression** describes a text:\n```\n/^[0-9]{4}$/.test("2024")   // true: exactly four digits\n```\n`^` is the start, `$` the end, `{4}` how many.', 'Écris `valid(guess)` : `true` seulement pour cinq lettres minuscules. Une **expression régulière** décrit un texte :\n```\n/^[0-9]{4}$/.test("2024")   // true : exactement quatre chiffres\n```\n`^` est le début, `$` la fin, `{4}` combien.',
[{ call: 'valid("storm")', eq: true }, { call: 'valid("sto")', eq: false }, { call: 'valid("st0rm")', eq: false }, { call: 'valid("storms")', eq: false }], 'Replace `[0-9]` with `[a-z]`, and 4 with 5.', 'Remplace `[0-9]` par `[a-z]`, et 4 par 5.'),
S('The game', 'La partie', 'Write a class `Game`:\n- `new Game(secret)` starts with `tries`, an empty list\n- `state` (a getter: `get state() { ... }`) is `"won"`, `"lost"` after 6 tries, or `"playing"`\n- `guess(word)` returns `null` when the word is not valid or the game is over. Otherwise it remembers the word and returns the `clue`', 'Écris une classe `Game` :\n- `new Game(secret)` commence avec `tries`, une liste vide\n- `state` (un getter : `get state() { ... }`) vaut `"won"`, `"lost"` après 6 essais, ou `"playing"`\n- `guess(word)` renvoie `null` si le mot n\'est pas valide ou si la partie est finie. Sinon, elle retient le mot et renvoie le `clue`',
[{ call: '(() => { const g = new Game("storm"); g.guess("apple"); return [g.state, g.tries.length] })()', eq: ['playing', 1] }, { call: '(() => { const g = new Game("storm"); g.guess("storm"); return [g.state, g.guess("apple")] })()', eq: ['won', null] }, { call: '(() => { const g = new Game("storm"); for (let i = 0; i < 6; i++) g.guess("apple"); return g.state })()', eq: 'lost' }, { call: 'new Game("storm").guess("no")', eq: null }], '`this.tries.includes(this.secret)` tells you if it is won.', '`this.tries.includes(this.secret)` te dit si c\'est gagné.'),
S('Share it', 'Partage-le', 'Add `share()` to the class: one line per try, with 🟩 for `yes`, 🟨 for `near`, ⬛ for `no`.\n```\nconst box = { yes: "🟩", near: "🟨", no: "⬛" }\nbox["yes"]\n```\nThen print a full game with `console.log(game.share())`.', 'Ajoute `share()` à la classe : une ligne par essai, avec 🟩 pour `yes`, 🟨 pour `near`, ⬛ pour `no`.\n```\nconst box = { yes: "🟩", near: "🟨", no: "⬛" }\nbox["yes"]\n```\nPuis affiche une partie complète avec `console.log(game.share())`.',
[{ call: '(() => { const g = new Game("apple"); g.guess("angle"); g.guess("apple"); return g.share() })()', eq: '🟩⬛⬛🟩🟩\n🟩🟩🟩🟩🟩' }], '`this.tries.map(w => clue(this.secret, w).map(c => box[c]).join("")).join("\\n")`', '`this.tries.map(w => clue(this.secret, w).map(c => box[c]).join("")).join("\\n")`'),
]),
];
