const KEY = "wortgarten";
const START = ["Sonnenschein", "Moos", "Schmetterling", "Aue"];
const $ = (id) => document.getElementById(id);

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (Array.isArray(saved)) return saved.filter((w) => typeof w === "string");
  } catch {}
  return [...START];
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(words));
  } catch {} // Ohne Speicher lebt der Garten nur bis zum Neuladen.
}

// Ein Garten aus einem Link wird nur angezeigt. Der eigene bleibt unberührt.
const shared = Share.decode(location.hash);
const words = load();
const count = (number, one, many) => `${number} ${number === 1 ? one : many}`;

function describe(word) {
  const { letters, vowels, consonants } = Plant.traits(word);
  return `${word}: ${count(letters, "Buchstabe", "Buchstaben")} hoch, ${count(vowels, "Vokal", "Vokale")} für die Blüten, ${count(consonants, "Konsonant", "Konsonanten")} für die Blätter.`;
}

function addPlant(word, fresh) {
  const item = document.createElement("li");
  item.innerHTML = Plant.draw(word);
  item.classList.toggle("fresh", fresh);

  const label = document.createElement("span");
  label.className = "label";
  label.textContent = word;

  const remove = document.createElement("button");
  remove.type = "button";
  remove.textContent = "Ausgraben";
  remove.setAttribute("aria-label", `${word} ausgraben`);
  remove.addEventListener("click", () => {
    words.splice(words.indexOf(word), 1);
    save();
    item.remove();
    $("status").textContent = `${word} ist ausgegraben.`;
    refresh();
    $("word").focus();
  });

  item.append(label);
  if (!shared) item.append(remove);
  $("garden").append(item);
  return item;
}

$("form").addEventListener("submit", (event) => {
  event.preventDefault();
  const word = $("word").value.trim().replace(/\s+/g, " ");
  if (!Plant.traits(word).letters) {
    $("status").textContent = "Zum Pflanzen braucht es mindestens einen Buchstaben.";
    return;
  }
  const existing = words.findIndex((w) => Plant.normalize(w) === Plant.normalize(word));
  let item;
  if (existing >= 0) {
    item = $("garden").children[existing];
    $("status").textContent = `${words[existing]} wächst hier schon.`;
  } else {
    words.push(word);
    save();
    item = addPlant(word, true);
    $("status").textContent = describe(word);
  }
  refresh();
  $("word").value = "";
  item.scrollIntoView({ block: "nearest", inline: "center" });
});

// Nach jeder Änderung: ein schon angezeigter Link wäre veraltet.
function refresh() {
  $("empty").hidden = words.length > 0;
  $("share").hidden = words.length === 0;
  $("link-box").hidden = true;
}

$("share").addEventListener("click", async () => {
  const link = location.href.split("#")[0] + Share.encode(words);
  $("link").value = link;
  $("link-box").hidden = false;
  $("link").select();

  let message = "Kopiere den Link unten und verschick ihn.";
  try {
    await navigator.clipboard.writeText(link);
    message = "Link kopiert.";
  } catch {} // Kein Zugriff auf die Zwischenablage: Der Link steht markiert im Feld.
  if (words.length > Share.MAX_WORDS) message += ` Er enthält die ersten ${Share.MAX_WORDS} Pflanzen.`;
  if (location.protocol === "file:") {
    message += " Er funktioniert nur auf diesem Gerät, weil die Seite hier als Datei geöffnet ist.";
  }
  $("status").textContent = message;
});

function openOwnGarden() {
  history.replaceState(null, "", location.pathname + location.search);
  location.reload();
}

$("own").addEventListener("click", openOwnGarden);
$("adopt").addEventListener("click", () => {
  const known = new Set(words.map(Plant.normalize));
  words.push(...shared.filter((word) => !known.has(Plant.normalize(word))));
  save();
  openOwnGarden();
});

// Wird bei offener Seite ein anderer Link eingefügt, ändert sich nur der Teil hinter dem #.
addEventListener("hashchange", () => location.reload());

(shared ?? words).forEach((word) => addPlant(word, false));
if (shared) {
  $("form").hidden = true;
  $("shared").hidden = false;
} else {
  refresh();
  if (location.hash.startsWith("#garten=")) {
    $("status").textContent = "In diesem Link steckt kein lesbarer Garten. Hier ist deiner.";
  }
}
