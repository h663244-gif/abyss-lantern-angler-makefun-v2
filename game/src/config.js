// Abyss Lantern Angler — static tables: depth zones, lures, glowing species, shop stock.
export const W = 1280, H = 720;
export const NIGHT_SECONDS = 180;

export const ZONES = [
  { id: 'shallows', name: 'Shallows', depth: '12–30 m', target: 24, y: 360, color: '#39d5c0',
    blurb: 'Moonlit shelf. Gentle fish, quick bites.' },
  { id: 'mid', name: 'Midwater', depth: '45–95 m', target: 72, y: 478, color: '#4aa8ff',
    blurb: 'The twilight drift. Better coin, harder fights.' },
  { id: 'abyss', name: 'The Abyss', depth: '130–230 m', target: 186, y: 592, color: '#b07cff',
    blurb: 'Pressure and teeth. Lantern-light only.' },
];

export const LURES = [
  { id: 'worm', name: 'Glow Worm', key: 'Q', color: '#9dff57',
    blurb: 'Soft green pulse. Lanternfish swarm to it.' },
  { id: 'jig', name: 'Silver Jig', key: 'W', color: '#e8f4ff',
    blurb: 'Flashing metal. Trout and tuna strike it.' },
  { id: 'lantern', name: 'Lantern Bait', key: 'E', color: '#ffb347',
    blurb: 'A tiny caged flame. Eels — and worse — come.' },
];

// shape: body plan used by the renderer. lure: favourite lure id (weight x3).
export const SPECIES = [
  { id: 'glass-minnow', name: 'Glass Minnow', zone: 'shallows', lure: 'worm', shape: 'minnow',
    rarity: 'Common', kg: [0.2, 0.9], value: [6, 14], fight: 0.55, body: '#bfe9ff', glow: '#7fe7ff', fin: '#4aa8ff' },
  { id: 'lanternfish', name: 'Lanternfish', zone: 'shallows', lure: 'worm', shape: 'lantern',
    rarity: 'Common', kg: [0.4, 1.6], value: [12, 26], fight: 0.7, body: '#2e6fb7', glow: '#ffe066', fin: '#39d5c0' },
  { id: 'moon-trout', name: 'Moon Jelly Trout', zone: 'shallows', lure: 'jig', shape: 'trout',
    rarity: 'Uncommon', kg: [1.2, 3.4], value: [30, 58], fight: 1.0, body: '#d9c8ff', glow: '#ff9de2', fin: '#8f7bff' },
  { id: 'ember-grouper', name: 'Ember Grouper', zone: 'mid', lure: 'lantern', shape: 'grouper',
    rarity: 'Uncommon', kg: [2.5, 6.5], value: [48, 92], fight: 1.25, body: '#7a3b2e', glow: '#ff8c42', fin: '#ffb347' },
  { id: 'starlight-tuna', name: 'Starlight Tuna', zone: 'mid', lure: 'jig', shape: 'tuna',
    rarity: 'Rare', kg: [4, 11], value: [85, 160], fight: 1.5, body: '#274b8f', glow: '#aee9ff', fin: '#39d5c0' },
  { id: 'violet-ray', name: 'Violet Ray', zone: 'mid', lure: 'worm', shape: 'ray',
    rarity: 'Rare', kg: [3, 8], value: [70, 135], fight: 1.35, body: '#4b2e83', glow: '#c39bff', fin: '#7b4dff' },
  { id: 'crystal-eel', name: 'Crystal Eel', zone: 'abyss', lure: 'lantern', shape: 'eel',
    rarity: 'Rare', kg: [2, 7], value: [120, 230], fight: 1.7, body: '#9be8ff', glow: '#ffffff', fin: '#39d5c0' },
  { id: 'abyss-angler', name: 'Abyssal Anglerfish', zone: 'abyss', lure: 'lantern', shape: 'angler',
    rarity: 'LEGENDARY', kg: [8, 22], value: [320, 640], fight: 2.3, body: '#2b2340', glow: '#ffe066', fin: '#b07cff' },
  { id: 'dusk-squid', name: 'Dusk Squid', zone: 'abyss', lure: 'jig', shape: 'squid',
    rarity: 'Uncommon', kg: [1.5, 5], value: [90, 175], fight: 1.45, body: '#5b2a6e', glow: '#ff7ad9', fin: '#b07cff' },
];

export const SHOP = [
  { id: 'sell', name: 'Sell the night’s catch', desc: 'Turn every journal fish into coins.', price: 0 },
  { id: 'line', name: 'Braided deep-line', desc: '+35% line-strain limit. Fewer snaps.', price: 90 },
  { id: 'lantern-up', name: 'Brighter boat lantern', desc: '+40% attraction while jigging.', price: 120 },
  { id: 'lures-up', name: 'Master lure case', desc: 'Rarer species bite far more often.', price: 160 },
];

export const RARITY_COLOR = {
  Common: '#9fd8ff', Uncommon: '#7dffb0', Rare: '#c39bff', LEGENDARY: '#ffe066',
};
