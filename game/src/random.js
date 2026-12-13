// Small seeded PRNG (mulberry32) so staged screenshots and runs are reproducible.
export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  return {
    next() {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    range(lo, hi) { return lo + (hi - lo) * this.next(); },
    int(lo, hi) { return Math.floor(this.range(lo, hi + 1)); },
    pick(list) { return list[Math.floor(this.next() * list.length)]; },
    weighted(items, weightOf) {
      let total = 0;
      for (const it of items) total += weightOf(it);
      let roll = this.next() * total;
      for (const it of items) { roll -= weightOf(it); if (roll <= 0) return it; }
      return items[items.length - 1];
    },
  };
}
export function seedFromQuery() {
  const q = new URLSearchParams(location.search);
  const n = parseInt(q.get('seed') || '7', 10);
  return Number.isFinite(n) ? n : 7;
}
