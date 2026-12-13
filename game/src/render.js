// Canvas renderer: a lantern-lit boat over a bioluminescent abyss.
// HUD is screenshot-first: catch tally, coins, night value and the journal/shop
// panel are always on screen, beside the water, the line and the hooked fish.
import { W, H, ZONES, LURES, SHOP, RARITY_COLOR } from './config.js';
import { zoneOf, lureOf, nightClock, unsoldValue, strainLimit } from './state.js';

const ROD_TIP = { x: 632, y: 136 };
const SURFACE = 252;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function panel(ctx, x, y, w, h, fill = 'rgba(6,24,38,0.82)') {
  rr(ctx, x, y, w, h, 14); ctx.fillStyle = fill; ctx.fill();
  ctx.strokeStyle = 'rgba(90,220,210,0.45)'; ctx.lineWidth = 1.5; ctx.stroke();
}
function text(ctx, str, x, y, size, color = '#eaf7ff', weight = 700, align = 'left', font = 'system-ui, sans-serif') {
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillStyle = color; ctx.fillText(str, x, y);
}
function button(s, ctx, x, y, w, h, label, action, opts = {}) {
  const { active = false, accent = '#39d5c0', size = 15, sub = '' } = opts;
  rr(ctx, x, y, w, h, 10);
  ctx.fillStyle = active ? 'rgba(57,213,192,0.28)' : 'rgba(16,48,72,0.88)'; ctx.fill();
  ctx.strokeStyle = active ? accent : 'rgba(120,190,220,0.4)';
  ctx.lineWidth = active ? 2.4 : 1.2; ctx.stroke();
  text(ctx, label, x + w / 2, y + (sub ? h / 2 - 9 : h / 2), size, active ? '#ffffff' : '#cfeaff', 800, 'center');
  if (sub) text(ctx, sub, x + w / 2, y + h / 2 + 12, 11.5, '#8fc3dd', 600, 'center');
  s.buttons.push({ x, y, w, h, action });
}
function bar(ctx, x, y, w, h, frac, color, label, valueText) {
  text(ctx, label, x, y - 9, 12, '#9fd8e8', 800);
  text(ctx, valueText, x + w, y - 9, 12, '#ffffff', 800, 'right');
  rr(ctx, x, y, w, h, h / 2); ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fill();
  if (frac > 0) { rr(ctx, x, y, Math.max(h, w * Math.min(1, frac)), h, h / 2); ctx.fillStyle = color; ctx.fill(); }
}

// ---------- fish ----------
export function drawFish(ctx, sp, x, y, size, dir, t, opts = {}) {
  const { alpha = 1, hooked = false } = opts;
  ctx.save();
  ctx.translate(x, y); ctx.scale(dir, 1); ctx.globalAlpha = alpha;
  const bob = Math.sin(t * 3 + x * 0.01) * size * 0.03;
  ctx.translate(0, bob);
  // bioluminescent halo
  const halo = ctx.createRadialGradient(0, 0, 4, 0, 0, size * 1.15);
  halo.addColorStop(0, sp.glow + '55'); halo.addColorStop(1, sp.glow + '00');
  ctx.fillStyle = halo;
  ctx.beginPath(); ctx.arc(0, 0, size * 1.15, 0, 6.29); ctx.fill();
  ctx.shadowColor = sp.glow; ctx.shadowBlur = 18;
  const L = size, B = size * 0.42; // half-length, half-height

  if (sp.shape === 'eel') {
    // tapering segmented body, thick at the head, whip-thin at the tail
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i <= 26; i++) {
        const f = i / 26;
        const px = -L + f * L * 2;
        const py = Math.sin(i * 0.55 + t * 4) * size * 0.16 * f;
        const r = size * (0.035 + 0.13 * f) * (pass === 0 ? 1.7 : 1);
        ctx.globalAlpha = alpha * (pass === 0 ? 0.30 : 0.95);
        ctx.fillStyle = pass === 0 ? sp.glow : sp.body;
        ctx.beginPath(); ctx.arc(px, py, r, 0, 6.29); ctx.fill();
      }
    }
    ctx.globalAlpha = alpha;
    // translucent dorsal fin ribbon along the back
    ctx.strokeStyle = sp.fin + 'aa'; ctx.lineWidth = size * 0.05; ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 4; i <= 24; i++) {
      const f = i / 26;
      const px = -L + f * L * 2;
      const py = Math.sin(i * 0.55 + t * 4) * size * 0.16 * f - size * (0.05 + 0.13 * f);
      i === 4 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.fillStyle = sp.body;
    ctx.beginPath(); ctx.ellipse(L * 0.92, Math.sin(13.2 + t * 4) * size * 0.16, size * 0.24, size * 0.17, 0, 0, 6.29); ctx.fill();
    eye(ctx, L * 1.0, Math.sin(13.2 + t * 4) * size * 0.16 - size * 0.04, size * 0.05, sp.glow);
    glowDots(ctx, sp, L, size, t, 9);
  } else if (sp.shape === 'ray') {
    const flap = Math.sin(t * 2.6) * size * 0.14;
    ctx.fillStyle = sp.body;
    ctx.beginPath();
    ctx.moveTo(L, 0);
    ctx.quadraticCurveTo(0, -B * 2.1 - flap, -L * 0.75, -flap * 0.4);
    ctx.quadraticCurveTo(0, B * 1.7 + flap, L, 0);
    ctx.fill();
    ctx.strokeStyle = sp.fin; ctx.lineWidth = size * 0.05; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-L * 0.75, 0);
    ctx.quadraticCurveTo(-L * 1.5, size * 0.25, -L * 2.0, size * 0.1 + Math.sin(t * 3) * 6); ctx.stroke();
    eye(ctx, L * 0.62, -size * 0.1, size * 0.055, sp.glow);
    glowDots(ctx, sp, L * 0.7, size * 0.8, t, 7);
  } else if (sp.shape === 'squid') {
    ctx.fillStyle = sp.body;
    ctx.beginPath();
    ctx.moveTo(L, 0);
    ctx.quadraticCurveTo(L * 0.2, -B * 1.25, -L * 0.45, -B * 0.8);
    ctx.quadraticCurveTo(-L * 0.7, 0, -L * 0.45, B * 0.8);
    ctx.quadraticCurveTo(L * 0.2, B * 1.25, L, 0);
    ctx.fill();
    ctx.strokeStyle = sp.fin; ctx.lineWidth = size * 0.07; ctx.lineCap = 'round';
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.moveTo(-L * 0.55, i * size * 0.09);
      ctx.quadraticCurveTo(-L * 1.15, i * size * 0.2 + Math.sin(t * 5 + i) * 7, -L * 1.55, i * size * 0.26 + Math.cos(t * 4 + i) * 9);
      ctx.stroke();
    }
    eye(ctx, L * 0.45, -size * 0.08, size * 0.09, sp.glow);
    glowDots(ctx, sp, L * 0.8, size, t, 8);
  } else {
    const round = sp.shape === 'angler' ? 1.35 : sp.shape === 'grouper' ? 1.2 : sp.shape === 'lantern' ? 0.95 : 0.82;
    const pointed = sp.shape === 'tuna' || sp.shape === 'minnow';
    // tail
    const wag = Math.sin(t * (hooked ? 9 : 5)) * size * 0.16;
    ctx.fillStyle = sp.fin;
    ctx.beginPath();
    ctx.moveTo(-L * 0.82, 0);
    ctx.lineTo(-L * 1.38, -B * 1.05 + wag);
    ctx.lineTo(-L * 1.22, wag * 0.4);
    ctx.lineTo(-L * 1.38, B * 1.05 + wag);
    ctx.closePath(); ctx.fill();
    // dorsal fin
    ctx.beginPath();
    ctx.moveTo(-L * 0.35, -B * round * 0.82);
    ctx.quadraticCurveTo(0, -B * round * 1.65, L * 0.42, -B * round * 0.8);
    ctx.quadraticCurveTo(0, -B * round * 0.95, -L * 0.35, -B * round * 0.82);
    ctx.fill();
    // body
    const grad = ctx.createLinearGradient(0, -B * round, 0, B * round);
    grad.addColorStop(0, sp.fin); grad.addColorStop(0.45, sp.body); grad.addColorStop(1, '#0a1c30');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(L, 0);
    ctx.quadraticCurveTo(L * (pointed ? 0.35 : 0.55), -B * round, -L * 0.55, -B * round * 0.72);
    ctx.quadraticCurveTo(-L * 0.95, 0, -L * 0.55, B * round * 0.72);
    ctx.quadraticCurveTo(L * 0.5, B * round, L, 0);
    ctx.fill();
    // belly light
    ctx.fillStyle = sp.glow + '38';
    ctx.beginPath(); ctx.ellipse(L * 0.12, B * round * 0.48, L * 0.55, B * round * 0.4, 0, 0, 6.29); ctx.fill();
    // pectoral fin
    ctx.fillStyle = sp.fin;
    ctx.beginPath();
    ctx.moveTo(L * 0.28, B * 0.35);
    ctx.quadraticCurveTo(-L * 0.05, B * 1.25 + wag * 0.5, -L * 0.38, B * 0.55);
    ctx.closePath(); ctx.fill();
    // gill + mouth
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(L * 0.52, 0, B * round * 0.72, -1.1, 1.1); ctx.stroke();
    if (sp.shape === 'angler') {
      // huge jaw with needle teeth + its own lantern lure
      ctx.fillStyle = '#170f28';
      ctx.beginPath(); ctx.ellipse(L * 0.78, B * 0.34, L * 0.34, B * 0.52, 0.25, 0, 6.29); ctx.fill();
      ctx.fillStyle = '#f4fbff';
      for (let i = 0; i < 7; i++) {
        const tx = L * (0.52 + i * 0.085);
        ctx.beginPath(); ctx.moveTo(tx, B * 0.02); ctx.lineTo(tx + 4, B * 0.42); ctx.lineTo(tx + 8, B * 0.02); ctx.fill();
        ctx.beginPath(); ctx.moveTo(tx, B * 0.72); ctx.lineTo(tx + 4, B * 0.34); ctx.lineTo(tx + 8, B * 0.72); ctx.fill();
      }
      ctx.strokeStyle = sp.fin; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(L * 0.35, -B * 1.15);
      ctx.quadraticCurveTo(L * 0.95, -B * 2.0, L * 1.3, -B * 1.35 + Math.sin(t * 3.4) * 5); ctx.stroke();
      const lg = ctx.createRadialGradient(L * 1.3, -B * 1.35, 1, L * 1.3, -B * 1.35, size * 0.42);
      lg.addColorStop(0, '#fff6c8'); lg.addColorStop(0.35, sp.glow + 'cc'); lg.addColorStop(1, sp.glow + '00');
      ctx.fillStyle = lg;
      ctx.beginPath(); ctx.arc(L * 1.3, -B * 1.35 + Math.sin(t * 3.4) * 5, size * 0.42, 0, 6.29); ctx.fill();
      ctx.fillStyle = '#fff6c8';
      ctx.beginPath(); ctx.arc(L * 1.3, -B * 1.35 + Math.sin(t * 3.4) * 5, size * 0.09, 0, 6.29); ctx.fill();
    } else {
      ctx.strokeStyle = 'rgba(10,25,40,0.7)'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(L * 0.86, B * 0.12, size * 0.11, 0.4, 2.2); ctx.stroke();
    }
    eye(ctx, L * 0.68, -B * 0.34, size * (sp.shape === 'angler' ? 0.075 : 0.06), sp.glow);
    glowDots(ctx, sp, L, size, t, sp.shape === 'lantern' ? 10 : 6);
  }
  ctx.restore();
}
function eye(ctx, x, y, r, glow) {
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(x, y, r, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#0a1626';
  ctx.beginPath(); ctx.arc(x + r * 0.25, y, r * 0.55, 0, 6.29); ctx.fill();
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(x - r * 0.2, y - r * 0.25, r * 0.22, 0, 6.29); ctx.fill();
}
function glowDots(ctx, sp, L, size, t, n) {
  for (let i = 0; i < n; i++) {
    const fx = -L * 0.7 + (i / (n - 1)) * L * 1.35;
    const fy = size * 0.16 + Math.sin(i * 1.7) * size * 0.05;
    const pulse = 0.65 + 0.35 * Math.sin(t * 4 + i * 1.3);
    ctx.globalAlpha *= 1;
    ctx.fillStyle = sp.glow;
    ctx.beginPath(); ctx.arc(fx, fy, size * 0.045 * pulse + 1.2, 0, 6.29); ctx.fill();
  }
}

// ---------- scene ----------
function drawScene(s, ctx) {
  const t = s.time;
  // sky
  const sky = ctx.createLinearGradient(0, 0, 0, SURFACE);
  sky.addColorStop(0, '#050d24'); sky.addColorStop(0.7, '#0b2340'); sky.addColorStop(1, '#123a5c');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, SURFACE);
  // stars
  for (let i = 0; i < 90; i++) {
    const x = (i * 173) % W, y = (i * 97) % 225 + 8;
    ctx.fillStyle = `rgba(210,240,255,${0.25 + 0.55 * Math.abs(Math.sin(t * 0.7 + i))})`;
    ctx.fillRect(x, y, i % 7 === 0 ? 2.4 : 1.4, i % 7 === 0 ? 2.4 : 1.4);
  }
  // moon + halo (clear of the right panel)
  const mg = ctx.createRadialGradient(918, 108, 8, 918, 108, 95);
  mg.addColorStop(0, 'rgba(240,248,255,0.5)'); mg.addColorStop(1, 'rgba(240,248,255,0)');
  ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(918, 108, 95, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#f2f7ff'; ctx.beginPath(); ctx.arc(918, 108, 34, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#d7e6f5';
  [[906, 96, 7], [930, 120, 5], [914, 126, 4]].forEach(([x, y, r]) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 6.29); ctx.fill(); });
  // distant headland silhouettes
  ctx.fillStyle = '#081a30';
  ctx.beginPath(); ctx.moveTo(272, SURFACE); ctx.lineTo(360, 196); ctx.lineTo(452, SURFACE); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(806, SURFACE); ctx.lineTo(936, 182); ctx.lineTo(1010, SURFACE); ctx.closePath(); ctx.fill();

  // sea: teal shelf falling to indigo abyss
  const sea = ctx.createLinearGradient(0, SURFACE, 0, H);
  sea.addColorStop(0, '#0e5a6e'); sea.addColorStop(0.28, '#0a3d63');
  sea.addColorStop(0.62, '#0a2450'); sea.addColorStop(1, '#070b2e');
  ctx.fillStyle = sea; ctx.fillRect(0, SURFACE, W, H - SURFACE);
  // lantern light cone into the water
  const cone = ctx.createLinearGradient(0, SURFACE, 0, 640);
  cone.addColorStop(0, 'rgba(255,190,90,0.30)'); cone.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = cone;
  ctx.beginPath(); ctx.moveTo(392, SURFACE); ctx.lineTo(300, 650); ctx.lineTo(700, 650); ctx.closePath(); ctx.fill();
  // moon glitter path
  for (let i = 0; i < 42; i++) {
    const y = SURFACE + 8 + i * 10.5;
    const wob = Math.sin(t * 1.6 + i * 1.9) * (6 + i * 0.7);
    ctx.fillStyle = `rgba(190,230,255,${0.20 - i * 0.0035})`;
    ctx.fillRect(918 + wob - 26 - i * 0.5, y, 52 + i, 2.2);
  }
  // plankton + bubbles
  for (const p of s.plankton) {
    ctx.fillStyle = `rgba(120,255,230,${0.18 + 0.3 * Math.abs(Math.sin(t * 1.8 + p.tw))})`;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.29); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(190,240,255,0.4)'; ctx.lineWidth = 1;
  for (const b of s.bubbles) { ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 6.29); ctx.stroke(); }
  // depth zone bands + sonar labels
  ZONES.forEach((z, i) => {
    const active = i === s.zone;
    ctx.strokeStyle = active ? z.color + 'aa' : 'rgba(140,200,230,0.20)';
    ctx.lineWidth = active ? 2 : 1; ctx.setLineDash([7, 7]);
    ctx.beginPath(); ctx.moveTo(282, z.y); ctx.lineTo(1002, z.y); ctx.stroke();
    ctx.setLineDash([]);
    text(ctx, `${z.name.toUpperCase()} · ${z.depth}`, 290, z.y - 13, 12.5, active ? z.color : 'rgba(160,210,235,0.65)', 800);
  });
  // sea floor: coral + kelp silhouettes
  ctx.fillStyle = '#050a24';
  ctx.beginPath(); ctx.moveTo(272, H);
  for (let x = 272; x <= 1012; x += 46) ctx.lineTo(x, 694 + Math.sin(x * 0.021) * 12);
  ctx.lineTo(1012, H); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 12; i++) {
    const x = 310 + i * 60 + (i % 3) * 13;
    ctx.strokeStyle = i % 2 ? 'rgba(57,213,192,0.55)' : 'rgba(176,124,255,0.55)';
    ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, 706);
    ctx.quadraticCurveTo(x + Math.sin(t * 1.3 + i) * 12, 664, x + Math.sin(t + i * 2) * 18, 632 + (i % 4) * 9);
    ctx.stroke();
    ctx.fillStyle = i % 2 ? '#39d5c0' : '#ff7ad9';
    ctx.beginPath(); ctx.arc(x + Math.sin(t + i * 2) * 18, 632 + (i % 4) * 9, 3.6, 0, 6.29); ctx.fill();
  }
  // ambient glowing fish
  for (const a of s.ambient) {
    if (s.fish && Math.abs(a.y - s.fish.y) < 46 && Math.abs(a.x - s.fish.x) < 150) continue;
    drawFish(ctx, a.sp, a.x, a.y + Math.sin(t * 1.7 + a.ph) * 7, a.size, a.dir, t + a.ph, { alpha: 0.72 });
  }
  // jellyfish drifters
  [[352, 430, 26], [952, 540, 34], [880, 340, 20]].forEach(([x, y, r], i) => {
    const yy = y + Math.sin(t * 0.9 + i * 2.1) * 12;
    ctx.fillStyle = 'rgba(255,157,226,0.30)';
    ctx.beginPath(); ctx.arc(x, yy, r, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,157,226,0.45)'; ctx.lineWidth = 2;
    for (let k = -2; k <= 2; k++) {
      ctx.beginPath(); ctx.moveTo(x + k * r * 0.36, yy);
      ctx.quadraticCurveTo(x + k * r * 0.36 + Math.sin(t * 2 + k + i) * 6, yy + r * 1.1, x + k * r * 0.3, yy + r * 1.9);
      ctx.stroke();
    }
  });

  drawBoat(s, ctx);
  drawLineAndFish(s, ctx);

  // surface waves over hull waterline
  ctx.strokeStyle = 'rgba(160,240,255,0.75)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  for (let x = 282; x < 1000; x += 34) {
    ctx.beginPath();
    ctx.arc(x + Math.sin(t * 2 + x * 0.05) * 4, SURFACE + 2, 15, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
  }
  for (const p of s.splash) {
    ctx.fillStyle = 'rgba(210,250,255,0.9)';
    ctx.beginPath(); ctx.arc(p.x, p.y, 2.6, 0, 6.29); ctx.fill();
  }
}

function drawBoat(s, ctx) {
  const t = s.time;
  const bob = Math.sin(t * 1.5) * 3;
  ctx.save(); ctx.translate(0, bob);
  // reflection
  ctx.fillStyle = 'rgba(255,180,80,0.16)';
  ctx.beginPath(); ctx.ellipse(452, SURFACE + 20 - bob, 168, 15, 0, 0, 6.29); ctx.fill();
  // mast + lantern
  ctx.strokeStyle = '#3a2a1c'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(392, 238); ctx.lineTo(392, 118); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(392, 128); ctx.lineTo(448, 148); ctx.stroke();
  const lg = ctx.createRadialGradient(448, 166, 2, 448, 166, 118);
  lg.addColorStop(0, 'rgba(255,226,150,0.95)'); lg.addColorStop(0.25, 'rgba(255,180,80,0.45)');
  lg.addColorStop(1, 'rgba(255,180,80,0)');
  ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(448, 166, 118, 0, 6.29); ctx.fill();
  ctx.strokeStyle = '#2c1e12'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(448, 148); ctx.lineTo(448, 154); ctx.stroke();
  rr(ctx, 434, 154, 28, 34, 6); ctx.fillStyle = '#ffca6a'; ctx.fill();
  ctx.strokeStyle = '#5a3a18'; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(448, 154); ctx.lineTo(448, 188); ctx.stroke();
  ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(448, 171, 6.5, 0, 6.29); ctx.fill();
  // hull
  const hull = ctx.createLinearGradient(0, 196, 0, 262);
  hull.addColorStop(0, '#7a4a26'); hull.addColorStop(0.55, '#5a3419'); hull.addColorStop(1, '#38200f');
  ctx.fillStyle = hull;
  ctx.beginPath();
  ctx.moveTo(318, 206); ctx.lineTo(590, 206);
  ctx.quadraticCurveTo(566, 252, 500, 260);
  ctx.lineTo(396, 260); ctx.quadraticCurveTo(338, 250, 318, 206);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,205,140,0.55)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(318, 206); ctx.lineTo(590, 206); ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2;
  [224, 240].forEach((y) => { ctx.beginPath(); ctx.moveTo(336, y); ctx.quadraticCurveTo(452, y + 9, 574, y - 3); ctx.stroke(); });
  text(ctx, 'LANTERN', 452, 233, 15, '#ffd98f', 800, 'center', 'Georgia, serif');
  // crates of glowing catch on deck
  rr(ctx, 338, 182, 52, 24, 4); ctx.fillStyle = '#4a2f18'; ctx.fill();
  ctx.strokeStyle = '#2c1c0d'; ctx.lineWidth = 2; ctx.stroke();
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = ['#7fe7ff', '#ffe066', '#ff9de2', '#9dff57'][i];
    ctx.beginPath(); ctx.arc(350 + i * 11, 184, 4.4, 0, 6.29); ctx.fill();
  }
  // fisherman silhouette with rod
  ctx.fillStyle = '#101d33';
  ctx.beginPath(); ctx.arc(502, 158, 13, 0, 6.29); ctx.fill();               // head
  ctx.fillRect(480, 146, 46, 6);                                              // hat brim
  rr(ctx, 488, 128, 28, 20, 6); ctx.fill();                                   // hat crown
  ctx.beginPath();                                                            // coat
  ctx.moveTo(486, 206); ctx.quadraticCurveTo(484, 168, 502, 168);
  ctx.quadraticCurveTo(522, 168, 524, 206); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#101d33'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(512, 178); ctx.lineTo(548, 166); ctx.stroke(); // arm to rod
  ctx.strokeStyle = '#8a5a30'; ctx.lineWidth = 4.5;
  ctx.beginPath(); ctx.moveTo(522, 188); ctx.quadraticCurveTo(586, 150, ROD_TIP.x, ROD_TIP.y); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,220,160,0.8)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(ROD_TIP.x, ROD_TIP.y + 4, 4.5, 0, 6.29); ctx.stroke();
  ctx.restore();
}

function drawLineAndFish(s, ctx) {
  const t = s.time;
  const lure = lureOf(s);
  const fishing = ['dropping', 'jigging', 'bite', 'reeling'].includes(s.phase);
  if (s.fish && (s.phase === 'bite' || s.phase === 'reeling' || s.phase === 'caught' || s.phase === 'ended')) {
    const f = s.fish;
    const size = f.sp.shape === 'angler' ? 96 : f.sp.shape === 'eel' ? 104 : 78;
    // line from rod tip to the fish's mouth, bowing under strain
    const mouthX = f.x - size * 0.92, mouthY = f.y - 6;
    const bow = s.phase === 'reeling' ? Math.min(46, s.strain * 0.42) : 12;
    ctx.strokeStyle = s.strain > strainLimit(s) * 0.75 ? '#ff7a6a' : 'rgba(230,250,255,0.92)';
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(ROD_TIP.x, ROD_TIP.y);
    ctx.quadraticCurveTo((ROD_TIP.x + mouthX) / 2 + bow, (ROD_TIP.y + mouthY) / 2, mouthX, mouthY);
    ctx.stroke();
    // hook + lure glow at the mouth
    ctx.fillStyle = lure.color;
    ctx.shadowColor = lure.color; ctx.shadowBlur = 14;
    ctx.beginPath(); ctx.arc(mouthX, mouthY, 5.5, 0, 6.29); ctx.fill();
    ctx.shadowBlur = 0;
    drawFish(ctx, f.sp, f.x, f.y, size, -1, t, { hooked: true });
    // name plate over the hooked fish
    const label = `${f.sp.name} · ${f.kg} kg · ${f.value} coins`;
    ctx.font = '800 16px system-ui, sans-serif';
    const w = ctx.measureText(label).width + 30;
    panel(ctx, f.x - w / 2, f.y - size * 0.78 - 40, w, 32, 'rgba(5,20,36,0.88)');
    text(ctx, label, f.x, f.y - size * 0.78 - 24, 16, RARITY_COLOR[f.sp.rarity] || '#fff', 800, 'center');
    if (s.phase === 'bite') {
      text(ctx, '!', f.x + size * 0.4, f.y - size * 1.25, 54, '#ffe066', 900, 'center');
    }
    if (s.phase === 'reeling' && f.surge) {
      text(ctx, '⚠ IT SURGES — EASE OFF!', 640, 300, 21, '#ff9a7a', 900, 'center');
    }
  } else if (fishing) {
    const hookX = 632 + Math.sin(t * 1.4) * 5;
    ctx.strokeStyle = 'rgba(230,250,255,0.92)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(ROD_TIP.x, ROD_TIP.y);
    ctx.quadraticCurveTo(ROD_TIP.x + 14, (ROD_TIP.y + s.hookY) / 2, hookX, s.hookY);
    ctx.stroke();
    // pulsing jig ring: jig when it closes
    const phase = (t * 0.85) % 1;
    const ringR = 46 - phase * 34;
    ctx.strokeStyle = phase > 0.38 && phase < 0.62 ? '#9dff57' : 'rgba(140,230,255,0.75)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(hookX, s.hookY + 10, ringR, 0, 6.29); ctx.stroke();
    const lg = ctx.createRadialGradient(hookX, s.hookY + 10, 1, hookX, s.hookY + 10, 42);
    lg.addColorStop(0, lure.color + 'dd'); lg.addColorStop(1, lure.color + '00');
    ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(hookX, s.hookY + 10, 42, 0, 6.29); ctx.fill();
    ctx.fillStyle = lure.color;
    ctx.beginPath(); ctx.ellipse(hookX, s.hookY + 10, 7, 11, 0.4, 0, 6.29); ctx.fill();
    text(ctx, lure.name, hookX + 20, s.hookY + 10, 13.5, lure.color, 800);
  } else {
    // idle: lure dangling from the rod tip over the water
    const sway = Math.sin(t * 1.8) * 7;
    ctx.strokeStyle = 'rgba(230,250,255,0.85)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(ROD_TIP.x, ROD_TIP.y); ctx.lineTo(ROD_TIP.x + sway, 206); ctx.stroke();
    ctx.fillStyle = lure.color; ctx.shadowColor = lure.color; ctx.shadowBlur = 12;
    ctx.beginPath(); ctx.ellipse(ROD_TIP.x + sway, 214, 6, 10, 0.4, 0, 6.29); ctx.fill();
    ctx.shadowBlur = 0;
  }
}

// ---------- HUD ----------
function drawTopBar(s, ctx) {
  panel(ctx, 12, 10, W - 24, 52, 'rgba(5,18,34,0.88)');
  text(ctx, 'ABYSS LANTERN ANGLER', 28, 37, 24, '#ffe9b0', 900, 'left', 'Georgia, serif');
  const chips = [
    [`NIGHT ${nightClock(s)}`, '#aee9ff'],
    [`CATCH  ${s.catchCount}`, '#9dff57'],
    [`COINS  ${s.coins}`, '#ffe066'],
    [`NIGHT VALUE  ${s.nightValue}c`, '#ff9de2'],
  ];
  let x = 560;
  for (const [label, color] of chips) {
    ctx.font = '900 18px system-ui, sans-serif';
    const w = ctx.measureText(label).width + 30;
    rr(ctx, x, 19, w, 34, 17); ctx.fillStyle = 'rgba(18,52,80,0.9)'; ctx.fill();
    ctx.strokeStyle = color + '88'; ctx.lineWidth = 1.4; ctx.stroke();
    text(ctx, label, x + w / 2, 37, 18, color, 900, 'center');
    x += w + 12;
  }
}

function drawLeftPanel(s, ctx) {
  panel(ctx, 12, 72, 256, 588);
  text(ctx, 'DEPTH ZONE', 28, 94, 14, '#7fe7ff', 900);
  ZONES.forEach((z, i) => {
    button(s, ctx, 26, 108 + i * 52, 228, 46, `${i + 1} · ${z.name}`, `zone:${i}`,
      { active: s.zone === i, accent: z.color, size: 16, sub: z.depth });
  });
  text(ctx, 'LURE', 28, 282, 14, '#7fe7ff', 900);
  LURES.forEach((l, i) => {
    button(s, ctx, 26, 296 + i * 52, 228, 46, `${l.key} · ${l.name}`, `lure:${i}`,
      { active: s.lure === i, accent: l.color, size: 16 });
    ctx.fillStyle = l.color; ctx.shadowColor = l.color; ctx.shadowBlur = 9;
    ctx.beginPath(); ctx.arc(48, 319 + i * 52, 6, 0, 6.29); ctx.fill();
    ctx.shadowBlur = 0;
  });
  // sonar readout
  panel(ctx, 26, 458, 228, 58, 'rgba(8,40,52,0.9)');
  text(ctx, 'SONAR DEPTH', 40, 476, 12, '#7fe7ff', 800);
  text(ctx, `${s.hookDepth} m`, 240, 484, 27, '#9dff57', 900, 'right');
  text(ctx, zoneOf(s).name, 40, 500, 13, '#cfeaff', 700);
  // meters
  if (s.phase === 'reeling' && s.fish) {
    bar(ctx, 28, 548, 224, 13, s.fish.stamina / s.fish.maxStamina, '#39d5c0', 'FISH STAMINA', `${Math.ceil(s.fish.stamina)}`);
    bar(ctx, 28, 592, 224, 13, s.strain / strainLimit(s),
      s.strain > strainLimit(s) * 0.75 ? '#ff5a4a' : '#ffb347', 'LINE STRAIN', `${Math.round(s.strain)} / ${strainLimit(s)}`);
  } else {
    bar(ctx, 28, 548, 224, 13, s.attract / 100, '#9dff57', 'ATTRACTION', `${Math.round(s.attract)}%`);
    bar(ctx, 28, 592, 224, 13, 1 - s.nightLeft / 180, '#4aa8ff', 'NIGHT PROGRESS', nightClock(s));
  }
  const actionLabel = { idle: '▼ DROP THE LINE (Space)', dropping: 'SINKING…', jigging: 'JIG! (Space, in rhythm)',
    bite: 'STRIKE! (Space)', reeling: s.holding ? 'REELING… (release to ease)' : 'HOLD SPACE TO REEL',
    caught: 'LANDED!', ended: 'NEW NIGHT (R)' }[s.phase];
  button(s, ctx, 26, 616, 228, 40, actionLabel, 'action', { active: true, size: 14.5 });
}

function drawRightPanel(s, ctx) {
  panel(ctx, 1012, 72, 256, 588);
  if (s.shopOpen) {
    text(ctx, '⚓ HARBOUR SHOP', 1140, 96, 20, '#ffe9b0', 900, 'center', 'Georgia, serif');
    text(ctx, `Coins: ${s.coins}   ·   Unsold catch: ${unsoldValue(s)}c`, 1140, 122, 14, '#ffe066', 800, 'center');
    SHOP.forEach((item, i) => {
      const owned = item.id !== 'sell' && s.upgrades[item.id];
      const label = item.id === 'sell' ? `Sell catch (+${unsoldValue(s)}c)`
        : owned ? `${item.name} ✓` : `${item.name} — ${item.price}c`;
      button(s, ctx, 1026, 140 + i * 86, 228, 78, label, `shop:${item.id}`,
        { active: !!owned, size: 15, sub: item.desc.length > 34 ? item.desc.slice(0, 34) + '…' : item.desc });
    });
    text(ctx, `Night so far: ${s.catchCount} fish · ${s.nightValue}c`, 1140, 502, 15, '#9dff57', 800, 'center');
    text(ctx, `Sold already: ${s.soldValue}c`, 1140, 528, 14, '#cfeaff', 700, 'center');
    button(s, ctx, 1026, 556, 228, 44, '← BACK TO FISHING (S)', 'shop-toggle', { size: 15 });
    text(ctx, 'Deeper water pays more —', 1140, 626, 13, '#8fc3dd', 600, 'center');
    text(ctx, 'gear up, then drop into the abyss.', 1140, 646, 13, '#8fc3dd', 600, 'center');
    return;
  }
  text(ctx, '✎ CATCH JOURNAL', 1140, 96, 20, '#ffe9b0', 900, 'center', 'Georgia, serif');
  text(ctx, `${s.catchCount} fish landed tonight`, 1140, 122, 15, '#9dff57', 800, 'center');
  panel(ctx, 1026, 136, 228, 54, 'rgba(20,44,30,0.85)');
  text(ctx, 'NIGHT’S WORTH', 1140, 152, 12, '#9fd8b0', 800, 'center');
  text(ctx, `${s.nightValue} coins`, 1140, 174, 24, '#ffe066', 900, 'center');
  if (!s.journal.length) {
    text(ctx, 'No catch yet —', 1140, 232, 15, '#8fc3dd', 700, 'center');
    text(ctx, 'the glow is waiting below.', 1140, 256, 15, '#8fc3dd', 700, 'center');
  }
  s.journal.slice(0, 7).forEach((j, i) => {
    const y = 214 + i * 52;
    rr(ctx, 1026, y, 228, 46, 9);
    ctx.fillStyle = i === 0 ? 'rgba(57,213,192,0.20)' : 'rgba(16,48,72,0.75)'; ctx.fill();
    ctx.strokeStyle = (RARITY_COLOR[j.rarity] || '#888') + '77'; ctx.lineWidth = 1.2; ctx.stroke();
    text(ctx, j.name, 1038, y + 15, 15, RARITY_COLOR[j.rarity] || '#fff', 800);
    text(ctx, `${j.kg} kg · ${j.rarity}${j.sold ? ' · sold' : ''}`, 1038, y + 34, 12, '#9fc6dd', 600);
    text(ctx, `${j.value}c`, 1242, y + 23, 17, '#ffe066', 900, 'right');
  });
  const by = 214 + Math.min(7, Math.max(1, s.journal.length)) * 52 + 8;
  if (s.best) text(ctx, `Best: ${s.best.name} (${s.best.value}c)`, 1140, Math.min(by, 580), 13.5, '#ff9de2', 800, 'center');
  button(s, ctx, 1026, 600, 228, 44, '⚓ SHOP — SELL & GEAR UP (S)', 'shop-toggle', { size: 14.5 });
}

function drawBanner(s, ctx) {
  panel(ctx, 282, 668, 718, 42, 'rgba(5,18,34,0.88)');
  text(ctx, s.message, 641, 689, 16.5, '#eaf7ff', 700, 'center');
}

function drawCaughtCard(s, ctx) {
  if (s.phase !== 'caught' || !s.caughtCard) return;
  const j = s.caughtCard;
  panel(ctx, 420, 300, 440, 150, 'rgba(6,28,30,0.94)');
  text(ctx, '✦ LANDED ✦', 640, 330, 17, '#9dff57', 900, 'center');
  text(ctx, j.name, 640, 366, 32, RARITY_COLOR[j.rarity] || '#fff', 900, 'center', 'Georgia, serif');
  text(ctx, `${j.kg} kg · ${j.rarity} · worth ${j.value} coins`, 640, 402, 18, '#eaf7ff', 800, 'center');
  text(ctx, `Catch #${s.catchCount} — night worth ${s.nightValue} coins`, 640, 428, 15, '#ffe066', 800, 'center');
}

function drawEndSummary(s, ctx) {
  if (s.phase !== 'ended') return;
  panel(ctx, 292, 120, 392, 500, 'rgba(6,20,40,0.94)');
  text(ctx, '🌅 DAWN — NIGHT SUMMARY', 488, 156, 23, '#ffe9b0', 900, 'center', 'Georgia, serif');
  const rows = [
    ['Fish landed', `${s.catchCount}`],
    ['Night’s worth', `${s.nightValue} coins`],
    ['Coins in purse', `${s.coins}`],
    ['Sold at shop', `${s.soldValue}c`],
    ['Casts / bites', `${s.stats.casts} / ${s.stats.bites}`],
    ['Lines snapped', `${s.stats.snapped}`],
    ['Best catch', s.best ? `${s.best.name} · ${s.best.value}c` : '—'],
  ];
  rows.forEach(([k, v], i) => {
    const y = 206 + i * 44;
    text(ctx, k, 322, y, 17, '#9fc6dd', 700);
    text(ctx, v, 654, y, 17, '#ffffff', 900, 'right');
    ctx.strokeStyle = 'rgba(120,190,220,0.18)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(322, y + 21); ctx.lineTo(654, y + 21); ctx.stroke();
  });
  const grade = s.nightValue >= 900 ? 'S — Abyss Legend' : s.nightValue >= 550 ? 'A — Lantern Master'
    : s.nightValue >= 300 ? 'B — Deep Angler' : s.nightValue >= 120 ? 'C — Night Fisher' : 'D — The dark kept its secrets';
  text(ctx, `Grade: ${grade}`, 488, 532, 19, '#ffe066', 900, 'center');
  button(s, ctx, 368, 556, 240, 46, '↻ FISH ANOTHER NIGHT (R)', 'restart', { active: true, size: 15 });
}

export function render(s, ctx) {
  s.buttons = [];
  drawScene(s, ctx);
  drawTopBar(s, ctx);
  drawLeftPanel(s, ctx);
  drawRightPanel(s, ctx);
  drawBanner(s, ctx);
  drawCaughtCard(s, ctx);
  drawEndSummary(s, ctx);
  if (s.phase === 'bite') {
    text(ctx, 'BITE! PRESS SPACE!', 640, 96, 34, '#ffe066', 900, 'center');
  }
}
