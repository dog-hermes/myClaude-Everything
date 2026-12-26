// Macht aus einem Wort eine Pflanze (SVG). Gleiches Wort, gleiche Pflanze.
(() => {
  const COLORS = ["#d9483b", "#e8872e", "#e2b007", "#c8467f", "#7a55b5", "#3b6fc4", "#f3efe2"];
  const GREENS = ["#2f6b3c", "#4b7f35", "#23705e", "#6b7d2c"];

  const normalize = (word) => word.normalize("NFC").trim().replace(/\s+/g, " ").toLowerCase();

  // Kleiner Zufallsgenerator, dessen Startwert aus dem Wort kommt.
  function randomFrom(text) {
    let seed = 2166136261;
    for (const char of text) seed = Math.imul(seed ^ char.codePointAt(0), 16777619);
    return () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function traits(word) {
    const letters = [...normalize(word).normalize("NFD").replace(/\p{M}/gu, "")].filter((c) => /\p{L}/u.test(c));
    const vowels = letters.filter((c) => "aeiouy".includes(c)).length;
    return { letters: letters.length, vowels, consonants: letters.length - vowels };
  }

  const n = (value) => value.toFixed(1);

  function draw(word) {
    const random = randomFrom(normalize(word));
    const pick = (list) => list[Math.floor(random() * list.length)];
    const { letters, vowels, consonants } = traits(word);

    const color = pick(COLORS);
    const heart = color === "#e2b007" ? "#7b3f1d" : "#f0c53a";
    const green = pick(GREENS);
    const petals = 5 + Math.floor(random() * 5);
    const petalWidth = 3.5 + random() * 3.5;
    const leafWidth = 4 + random() * 6;
    const height = 60 + Math.min(letters, 24) * 9;
    const lean = (random() - 0.5) * 28;
    const bend = (random() - 0.5) * 40;

    // Punkt auf dem Stängel: t = 0 am Boden, t = 1 an der Spitze.
    const stem = (t) => ({
      x: 80 + 2 * (1 - t) * t * bend + t * t * lean,
      y: 320 - height * t,
    });

    const blossom = (x, y, size) => {
      const turn = random() * 360;
      let out = "";
      for (let i = 0; i < petals; i++) {
        out += `<ellipse cx="0" cy="-9" rx="${n(petalWidth)}" ry="8" transform="rotate(${n(turn + (i * 360) / petals)})"/>`;
      }
      return `<g transform="translate(${n(x)} ${n(y)}) scale(${n(size)})" fill="${color}" stroke="#0003" stroke-width=".6">${out}<circle r="4.5" fill="${heart}"/></g>`;
    };

    const tip = stem(1);
    let lines = `<path d="M80 320Q${n(80 + bend)} ${n(320 - height / 2)} ${n(tip.x)} ${n(tip.y)}"/>`;
    let leaves = "";
    let blossoms = "";

    const leafCount = Math.min(consonants, 14);
    for (let i = 0; i < leafCount; i++) {
      const p = stem(0.1 + (0.65 * i) / Math.max(leafCount, 5));
      const side = i % 2 ? 1 : -1;
      const length = 20 + random() * 14;
      const angle = side * (50 + random() * 25);
      leaves += `<path d="M0 0Q${n(leafWidth)} ${n(-length / 2)} 0 ${n(-length)}Q${n(-leafWidth)} ${n(-length / 2)} 0 0" transform="translate(${n(p.x)} ${n(p.y)}) rotate(${n(angle)})"/>`;
    }

    // Eine Blüte sitzt an der Spitze, jede weitere auf einem Seitenzweig.
    const branches = Math.min(vowels, 8) - 1;
    for (let i = 0; i < branches; i++) {
      const p = stem(0.86 - (0.46 * i) / Math.max(branches, 3));
      const side = i % 2 ? 1 : -1;
      const x = p.x + side * (22 + random() * 16);
      const y = p.y - 12 - random() * 14;
      lines += `<path d="M${n(p.x)} ${n(p.y)}Q${n(x)} ${n(p.y)} ${n(x)} ${n(y)}" stroke-width="2"/>`;
      blossoms += blossom(x, y, 0.6 + random() * 0.25);
    }
    blossoms += vowels
      ? blossom(tip.x, tip.y, 1.15)
      : `<ellipse cx="${n(tip.x)}" cy="${n(tip.y)}" rx="5" ry="10" fill="${green}"/>`;

    return `<svg viewBox="0 0 160 320" aria-hidden="true"><g class="grow"><g fill="none" stroke="${green}" stroke-width="3.5" stroke-linecap="round">${lines}</g><g fill="${green}">${leaves}</g>${blossoms}</g></svg>`;
  }

  globalThis.Plant = { draw, traits, normalize };
})();
