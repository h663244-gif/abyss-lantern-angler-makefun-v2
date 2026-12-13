// Deterministic staged scenes for screenshots: ?shot=cover|reel|shop|end&seed=1
// Each stage is real game state — a glowing fish on the line, a counted catch,
// and a journal or shop showing what the night was worth.
import { SPECIES } from './config.js';

const byId = (id) => SPECIES.find((x) => x.id === id);

function stockJournal(s, entries) {
  s.journal = entries.map(([id, kg, value, sold]) => {
    const sp = byId(id);
    return { name: sp.name, kg, value, rarity: sp.rarity, sold: !!sold };
  });
  s.catchCount = s.journal.length;
  s.nightValue = s.journal.reduce((a, j) => a + j.value, 0);
  s.best = [...s.journal].sort((a, b) => b.value - a.value)[0];
}

function hookFish(s, id, kg, value, x, y, staminaFrac = 0.62) {
  const sp = byId(id);
  const max = 55 * sp.fight + kg * 4;
  s.fish = { sp, kg, value, stamina: max * staminaFrac, maxStamina: max,
             surge: false, surgeTimer: 9, x, y, dir: -1, hooked: true };
  s.phase = 'reeling';
  s.hookY = y - 18;
}

export function applyShot(s, name) {
  s.paused = true;
  s.time = 2.4;
  if (name === 'cover') {
    // The money shot: a legendary anglerfish on the line, deep journal, rich night.
    s.zone = 2; s.lure = 2; s.coins = 186; s.nightLeft = 97; s.strain = 58; s.hookDepth = 141;
    stockJournal(s, [
      ['crystal-eel', 5.8, 214], ['starlight-tuna', 9.4, 148], ['moon-trout', 3.1, 54],
      ['lanternfish', 1.4, 24], ['ember-grouper', 5.2, 81], ['glass-minnow', 0.7, 11],
    ]);
    hookFish(s, 'abyss-angler', 16.4, 512, 662, 512, 0.58);
    s.message = 'LEGENDARY on the line! Hold SPACE to reel — ease off when it surges!';
  } else if (name === 'reel') {
    s.zone = 1; s.lure = 1; s.coins = 92; s.nightLeft = 128; s.strain = 74; s.hookDepth = 58;
    stockJournal(s, [
      ['violet-ray', 6.1, 118], ['lanternfish', 1.2, 21], ['moon-trout', 2.6, 44], ['glass-minnow', 0.5, 9],
    ]);
    hookFish(s, 'starlight-tuna', 8.7, 141, 656, 492, 0.44);
    s.fish.surge = true;
    s.message = 'Starlight Tuna surging! Release SPACE or the line snaps!';
  } else if (name === 'shop') {
    s.zone = 2; s.lure = 0; s.coins = 264; s.nightLeft = 74; s.strain = 34; s.hookDepth = 96;
    s.shopOpen = true; s.upgrades.line = true;
    stockJournal(s, [
      ['crystal-eel', 4.9, 196], ['dusk-squid', 3.8, 142], ['ember-grouper', 6.0, 88],
      ['lanternfish', 1.5, 25, true], ['moon-trout', 2.9, 49, true],
    ]);
    s.soldValue = 74;
    hookFish(s, 'crystal-eel', 6.3, 228, 660, 528, 0.7);
    s.message = 'Harbour shop open — sell the catch, gear up, drop deeper.';
  } else if (name === 'end') {
    s.zone = 2; s.lure = 2; s.coins = 418; s.nightLeft = 0; s.strain = 41; s.hookDepth = 88;
    stockJournal(s, [
      ['abyss-angler', 14.2, 468, true], ['crystal-eel', 5.5, 205], ['starlight-tuna', 10.1, 156],
      ['violet-ray', 5.4, 104], ['moon-trout', 3.3, 56], ['lanternfish', 1.3, 22],
    ]);
    s.soldValue = 468;
    s.stats = { casts: 14, bites: 11, snapped: 1, escaped: 2 };
    hookFish(s, 'moon-trout', 2.8, 47, 848, 540, 0.8);
    s.phase = 'ended';
    s.message = 'Dawn. Final catch still glowing on the line — night summary ready.';
  }
  return s;
}
