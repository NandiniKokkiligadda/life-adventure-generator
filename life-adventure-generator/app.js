const $ = id => document.getElementById(id);
const KEY = "adventure-history";
const NAMES = { 1: "Easy", 2: "Medium", 3: "Bold" };
let current = null;
let history = load();

function load() {
  try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; }
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(history)); } catch {}
}

[...new Set(CHALLENGES.map(c => c[0]))].forEach(name => $("category").add(new Option(name, name)));

function generate() {
  const cat = $("category").value, level = $("level").value;
  const done = new Set(history.map(h => h.text));
  const pool = CHALLENGES.filter(([c, l, t]) =>
    (cat === "all" || c === cat) && (level === "all" || l === Number(level)) &&
    !done.has(t) && t !== current?.text);

  if (!pool.length) {
    // Keep the current card if it is the only one left for these filters
    const fits = current && !done.has(current.text) &&
      (cat === "all" || current.category === cat) && (level === "all" || current.level === Number(level));
    if (!fits) {
      current = null;
      $("meta").textContent = "All done here";
      $("challenge").textContent = "Try another category or difficulty.";
      $("done").disabled = true;
    }
    return;
  }
  const [category, lv, text] = pool[Math.floor(Math.random() * pool.length)];
  current = { category, level: lv, text };
  $("meta").textContent = `${category} · ${NAMES[lv]} · ${lv * 10} points`;
  $("challenge").textContent = text;
  $("done").disabled = false;
}

function complete() {
  if (!current) return;
  history.unshift(current);
  current = null;
  save();
  render();
  $("meta").textContent = "Well done!";
  $("challenge").textContent = "Ready for the next one?";
  $("done").disabled = true;
}

function render() {
  $("points").textContent = history.reduce((sum, h) => sum + h.level * 10, 0);
  $("count").textContent = history.length;
  $("history").replaceChildren(...history.map(h => {
    const li = document.createElement("li");
    li.textContent = h.text;
    return li;
  }));
}

$("generate").onclick = generate;
$("done").onclick = complete;
$("reset").onclick = () => {
  if (confirm("Erase all progress?")) { history = []; save(); render(); }
};
render();
