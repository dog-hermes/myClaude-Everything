const test = require("node:test");
const assert = require("node:assert/strict");
require("./plant.js");

const { draw, traits } = globalThis.Plant;

test("gleiches Wort ergibt die gleiche Pflanze", () => {
  assert.equal(draw("Moos"), draw("  moos "));
  assert.notEqual(draw("Moos"), draw("Maus"));
});

test("Umlaute zählen als Vokale, Leerzeichen und Ziffern gar nicht", () => {
  assert.deepEqual(traits("Übermut 7"), { letters: 7, vowels: 3, consonants: 4 });
});

test("Sonderfälle ergeben gültige Zahlen und keinen fremden Text im SVG", () => {
  for (const word of ["a", "Pst", "aeiouaeiouaeiouaeiouaeio", "<script>x", "日本"]) {
    assert.doesNotMatch(draw(word), /NaN|undefined|script/);
  }
});
