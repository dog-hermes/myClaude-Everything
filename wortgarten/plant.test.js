const test = require("node:test");
const assert = require("node:assert/strict");
require("./plant.js");
require("./share.js");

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

test("ein geteilter Garten kommt unverändert an", () => {
  const { encode, decode } = globalThis.Share;
  const words = ["Übermut", "a, b", "100% #Glück", "<b>x</b>", "日本"];
  assert.deepEqual(decode(encode(words)), words);
});

test("kaputte Links werden abgefangen", () => {
  const { decode } = globalThis.Share;
  assert.equal(decode(""), null);
  assert.equal(decode("#garten="), null);
  assert.equal(decode("#garten=%E0%A4%A,123"), null);
  assert.deepEqual(decode("#garten=%ZZ,Moos,moos"), ["Moos"]);
  assert.equal(decode("#garten=" + "x".repeat(500))[0].length, 24);
  assert.equal(decode("#garten=" + Array.from({ length: 300 }, (_, i) => "w" + i)).length, 100);
});
