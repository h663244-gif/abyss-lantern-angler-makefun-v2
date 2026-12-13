// Game state and rules for Abyss Lantern Angler.
// Phases: idle (choose zone+lure) -> dropping -> jigging -> bite -> reeling -> caught card -> idle.
// The shop is a panel over the scene; the night timer ends the run into a summary.
import { ZONES, LURES, SPECIES, SHOP, NIGHT_SECONDS } from './config.js';
import { makeRng } from './random.js';
import { sfx } from './audio.js';

export function createState(seed) {
  const rng = makeRng(seed);
  const s = {
    rng, time: 0, paused: false,
    phase: 'idle',            // idle | dropping | jigging | bite | reeling | caught | ended
    zone: 2, lure: 2,         // start aimed at the abyss with lantern bait
    hookY: 252, hookDepth: 0, attract: 0, jigPulse: 0, biteTimer: 0,
    fish: null,               // {sp, kg, value, stamina, maxStamina, surge, surgeTimer, x, y, dir}
    strain: 0, holding: false,
    catchCount: 0, coins: 40, nightValue: 0, soldValue: 0,
    journal: [],              // {name, kg, value, rarity, sold}
    best: null,
    upgrades: { line: false, 'lantern-up': false, 'lures-up': false },
    shopOpen: false, message: 'Pick a depth and a lure, then DROP THE LINE.',
    messageT: 0, splash: [], bubbles: [], plankton: [], ambient: [],
    nightLeft: NIGHT_SECONDS, buttons: [], caughtCard: null, cardTimer: 0,
    stats: { casts: 0, bites: 0, snapped: 0, escaped: 0 },
  };
  for (let i = 0; i < 130; i++) s.plankton.push({ x: rng.range(0, 1280), y: rng.range(258, 712), r: rng.range(0.8, 2.6), tw: rng.range(0, 6.28) });
  for (let i = 0; i < 46; i++) s.bubbles.push({ x: rng.range(300, 960), y: rng.range(270, 700), r: rng.range(1.5, 4.5), sp: rng.range(9, 26) });
  const ambientSp = ['lanternfish', 'glass-minnow', 'moon-trout', 'crystal-eel', 'violet-ray', 'dusk-squid'];
  for (let i = 0; i < 9; i++) {
    s.ambient.push({
      sp: SPECIES.find((x) => x.id === ambientSp[i % ambientSp.length]),
      x: rng.range(320, 940), y: rng.range(310, 650), dir: i % 2 ? -1 : 1,
      speed: rng.range(14, 34), size: rng.range(26, 52), ph: rng.range(0, 6.28),
    });
  }
  return s;
}

export const zoneOf = (s) => ZONES[s.zone];
export const lureOf = (s) => LURES[s.lure];
export function strainLimit(s) { return s.upgrades.line ? 135 : 100; }

function say(s, text) { s.message = text; s.messageT = 4.5; }

export function chooseZone(s, i) {
  if (s.phase !== 'idle' && s.phase !== 'caught') return;
  s.zone = i; say(s, `${ZONES[i].name} — ${ZONES[i].blurb}`);
}
export function chooseLure(s, i) {
  if (s.phase !== 'idle' && s.phase !== 'caught') return;
  s.lure = i; say(s, `${LURES[i].name} tied on. ${LURES[i].blurb}`);
}

export function dropLine(s) {
  if (s.phase !== 'idle') return;
  s.shopOpen = false;
  s.phase = 'dropping'; s.attract = 0; s.fish = null; s.strain = 0;
  s.stats.casts++; sfx.drop();
  say(s, `Line sinking to ${zoneOf(s).name} (${zoneOf(s).depth})…`);
}

function rollSpecies(s) {
  const zone = zoneOf(s), lure = lureOf(s);
  const pool = SPECIES.filter((sp) => sp.zone === zone.id);
  const rarityW = { Common: 10, Uncommon: 6, Rare: 3, LEGENDARY: 0.9 };
  return s.rng.weighted(pool, (sp) => {
    let w = rarityW[sp.rarity];
    if (sp.lure === lure.id) w *= 3.2;
    if (s.upgrades['lures-up'] && (sp.rarity === 'Rare' || sp.rarity === 'LEGENDARY')) w *= 2.4;
    return w;
  });
}

function makeFish(s, sp) {
  const kg = Math.round(s.rng.range(sp.kg[0], sp.kg[1]) * 10) / 10;
  const value = Math.round(s.rng.range(sp.value[0], sp.value[1]) * (0.8 + kg / (sp.kg[1] * 2)));
  const stamina = 55 * sp.fight + kg * 4;
  return { sp, kg, value, stamina, maxStamina: stamina, surge: false, surgeTimer: s.rng.range(1.2, 2.4),
           x: 648, y: zoneOf(s).y + 26, dir: -1, hooked: false };
}

export function jig(s) {
  if (s.phase === 'idle') { dropLine(s); return; }
  if (s.phase !== 'jigging') return;
  // Rhythm: the pulse ring sweeps 0..1; striking near the top of the pulse is a perfect jig.
  const phase = (s.time * 0.85) % 1;
  const quality = 1 - Math.abs(phase - 0.5) * 2; // 1 at centre
  const gain = (5 + quality * 17) * (s.upgrades['lantern-up'] ? 1.4 : 1);
  s.attract = Math.min(100, s.attract + gain);
  s.jigPulse = 1;
  sfx.jig(quality > 0.55);
  say(s, quality > 0.8 ? 'Perfect jig! Something huge turns toward the glow…'
       : quality > 0.45 ? 'Good rhythm — shadows are circling the lure.'
       : 'Off-beat. Jig when the ring closes on the lure.');
  if (s.attract >= 100) {
    s.fish = makeFish(s, rollSpecies(s));
    s.phase = 'bite'; s.biteTimer = 0.95; s.stats.bites++; sfx.bite();
    say(s, 'BITE! Strike NOW — press SPACE!');
  }
}

export function strike(s) {
  if (s.phase === 'bite') {
    s.fish.hooked = true;
    s.phase = 'reeling'; s.strain = 18; sfx.strike();
    say(s, `Hooked! A ${s.fish.sp.name} — hold SPACE to reel, ease off when it surges!`);
  } else if (s.phase === 'jigging') jig(s);
  else if (s.phase === 'idle') dropLine(s);
}

export function setHolding(s, down) { s.holding = down; }

function landFish(s) {
  const f = s.fish;
  const entry = { name: f.sp.name, kg: f.kg, value: f.value, rarity: f.sp.rarity, sold: false };
  s.journal.unshift(entry);
  s.catchCount++; s.nightValue += f.value;
  if (!s.best || f.value > s.best.value) s.best = entry;
  s.caughtCard = entry; s.cardTimer = 3.2; s.phase = 'caught'; s.holding = false;
  for (let i = 0; i < 26; i++) s.splash.push({ x: 470 + s.rng.range(-46, 46), y: 252, vx: s.rng.range(-70, 70), vy: s.rng.range(-190, -60), life: 0.8 });
  sfx.caught();
  say(s, `Landed! ${f.sp.name}, ${f.kg} kg — worth ${f.value} coins. Journal updated.`);
}

function loseFish(s, snapped) {
  if (snapped) { s.stats.snapped++; sfx.snap(); say(s, 'SNAP! The line parted under the strain. Ease off during surges.'); }
  else { s.stats.escaped++; say(s, 'It shook the hook and melted into the dark…'); }
  s.fish = null; s.phase = 'idle'; s.hookY = 252; s.hookDepth = 0; s.strain = 0; s.holding = false;
}

export function toggleShop(s) {
  s.shopOpen = !s.shopOpen;
  say(s, s.shopOpen ? 'The harbour shop — sell the catch, gear up, fish deeper.' : 'Back to the lantern light.');
}

export function shopAction(s, id) {
  if (id === 'sell') {
    const unsold = s.journal.filter((j) => !j.sold);
    if (!unsold.length) { sfx.denied(); say(s, 'Nothing to sell yet — the journal is empty.'); return; }
    const total = unsold.reduce((a, j) => a + j.value, 0);
    unsold.forEach((j) => { j.sold = true; });
    s.coins += total; s.soldValue += total; sfx.coin();
    say(s, `Sold ${unsold.length} fish for ${total} coins. The night is paying.`);
    return;
  }
  const item = SHOP.find((x) => x.id === id);
  if (!item || s.upgrades[id]) { sfx.denied(); return; }
  if (s.coins < item.price) { sfx.denied(); say(s, `Need ${item.price} coins — sell some catch first.`); return; }
  s.coins -= item.price; s.upgrades[id] = true; sfx.buy();
  say(s, `${item.name} fitted. ${item.desc}`);
}

export function restart(s) {
  const fresh = createState(Math.floor(Math.random() * 1e9));
  Object.assign(s, fresh);
  say(s, 'A new night. The lantern is lit, the abyss is listening.');
}

export function update(s, dt) {
  if (s.paused) return;
  s.time += dt;
  if (s.messageT > 0) s.messageT -= dt;
  if (s.jigPulse > 0) s.jigPulse = Math.max(0, s.jigPulse - dt * 2.2);
  for (const b of s.bubbles) { b.y -= b.sp * dt; if (b.y < 258) { b.y = 700; b.x = s.rng.range(300, 960); } }
  for (const a of s.ambient) {
    a.x += a.dir * a.speed * dt;
    if (a.x > 980) a.dir = -1;
    if (a.x < 300) a.dir = 1;
  }
  s.splash = s.splash.filter((p) => (p.life -= dt) > 0);
  for (const p of s.splash) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt; }

  if (s.phase !== 'ended') {
    s.nightLeft -= dt;
    if (s.nightLeft <= 0) {
      s.nightLeft = 0; s.phase = 'ended'; s.holding = false;
      say(s, 'Dawn. The lantern gutters out — night summary ready.');
    }
  }

  const zone = zoneOf(s);
  if (s.phase === 'dropping') {
    s.hookY += 260 * dt;
    s.hookDepth = Math.round(((s.hookY - 252) / (zone.y - 252)) * zone.target);
    if (s.hookY >= zone.y) {
      s.hookY = zone.y; s.hookDepth = zone.target; s.phase = 'jigging';
      say(s, `At ${zone.target} m. JIG with SPACE in rhythm to draw them in.`);
    }
  } else if (s.phase === 'jigging') {
    s.attract = Math.max(0, s.attract - dt * 2.4);
    s.hookY = zone.y + Math.sin(s.time * 2.1) * 7;
  } else if (s.phase === 'bite') {
    s.biteTimer -= dt;
    if (s.fish) { s.fish.x += (560 - s.fish.x) * dt * 3; s.fish.y += (s.hookY + 16 - s.fish.y) * dt * 3; }
    if (s.biteTimer <= 0) loseFish(s, false);
  } else if (s.phase === 'reeling' && s.fish) {
    const f = s.fish;
    f.surgeTimer -= dt;
    if (f.surgeTimer <= 0) { f.surge = !f.surge; f.surgeTimer = f.surge ? s.rng.range(0.8, 1.5) : s.rng.range(1.4, 2.6); }
    const depthPressure = 1 + s.zone * 0.35;
    if (s.holding) {
      f.stamina -= dt * 26;
      s.strain += dt * (f.surge ? 46 : 15) * f.sp.fight * depthPressure * 0.62;
      f.y -= dt * 34; f.x += (520 - f.x) * dt * 0.55;
    } else {
      s.strain -= dt * 42;
      f.stamina = Math.min(f.maxStamina, f.stamina + dt * 3.2);
      f.y += dt * (f.surge ? 30 : 9);
    }
    s.strain = Math.max(0, s.strain);
    s.hookY = f.y - 18;
    s.hookDepth = Math.max(0, Math.round(zone.target * ((f.y - 252) / (zone.y + 26 - 252))));
    if (s.strain >= strainLimit(s)) loseFish(s, true);
    else if (f.stamina <= 0 || f.y <= 292) landFish(s);
  } else if (s.phase === 'caught') {
    s.cardTimer -= dt;
    if (s.cardTimer <= 0) { s.phase = 'idle'; s.fish = null; s.caughtCard = null; s.hookY = 252; s.hookDepth = 0; s.strain = 0; }
  }
}

export function nightClock(s) {
  const t = Math.max(0, Math.ceil(s.nightLeft));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
}
export function unsoldValue(s) {
  return s.journal.filter((j) => !j.sold).reduce((a, j) => a + j.value, 0);
}
