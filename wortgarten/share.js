// Der Garten steckt im Link selbst, hinter dem #. Dieser Teil wird nie an einen Server geschickt.
(() => {
  const PREFIX = "#garten=";
  const MAX_WORDS = 100;
  const MAX_LENGTH = 24;

  const encode = (words) => PREFIX + words.slice(0, MAX_WORDS).map(encodeURIComponent).join(",");

  // Liefert null, wenn im Link kein brauchbarer Garten steckt.
  function decode(hash) {
    if (!hash.startsWith(PREFIX)) return null;
    const words = new Map();
    for (const part of hash.slice(PREFIX.length).split(",").slice(0, MAX_WORDS)) {
      let word;
      try {
        word = decodeURIComponent(part).trim().replace(/\s+/g, " ").slice(0, MAX_LENGTH);
      } catch {
        continue;
      }
      const key = Plant.normalize(word);
      if (Plant.traits(word).letters && !words.has(key)) words.set(key, word);
    }
    return words.size ? [...words.values()] : null;
  }

  globalThis.Share = { encode, decode, MAX_WORDS };
})();
