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
    $("empty").hidden = words.length > 0;
    $("word").focus();
  });

  item.append(label, remove);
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
  $("empty").hidden = true;
  $("word").value = "";
  item.scrollIntoView({ block: "nearest", inline: "center" });
});

words.forEach((word) => addPlant(word, false));
$("empty").hidden = words.length > 0;
