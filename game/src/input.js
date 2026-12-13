// Mouse + keyboard input. Canvas buttons are registered by the renderer each frame.
import { chooseZone, chooseLure, dropLine, jig, strike, setHolding, toggleShop, shopAction, restart } from './state.js';

export function action(s, name) {
  if (name.startsWith('zone:')) chooseZone(s, Number(name.slice(5)));
  else if (name.startsWith('lure:')) chooseLure(s, Number(name.slice(5)));
  else if (name.startsWith('shop:')) shopAction(s, name.slice(5));
  else if (name === 'shop-toggle') toggleShop(s);
  else if (name === 'restart') restart(s);
  else if (name === 'action') primary(s);
}

export function primary(s) {
  if (s.phase === 'idle') dropLine(s);
  else if (s.phase === 'jigging') jig(s);
  else if (s.phase === 'bite') strike(s);
  else if (s.phase === 'ended') restart(s);
}

export function attachInput(s, canvas) {
  const toGame = (ev) => {
    const r = canvas.getBoundingClientRect();
    return { x: ((ev.clientX - r.left) / r.width) * canvas.width,
             y: ((ev.clientY - r.top) / r.height) * canvas.height };
  };
  canvas.addEventListener('pointerdown', (ev) => {
    const p = toGame(ev);
    const hit = [...s.buttons].reverse().find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
    if (hit) { action(s, hit.action); return; }
    if (s.phase === 'reeling') setHolding(s, true);
    else primary(s);
  });
  window.addEventListener('pointerup', () => setHolding(s, false));
  window.addEventListener('keydown', (ev) => {
    if (ev.repeat) return;
    const k = ev.key.toLowerCase();
    if (k === ' ' || k === 'enter') {
      ev.preventDefault();
      if (s.phase === 'reeling') setHolding(s, true);
      else primary(s);
    }
    else if (k === '1' || k === '2' || k === '3') chooseZone(s, Number(k) - 1);
    else if (k === 'q') chooseLure(s, 0);
    else if (k === 'w') chooseLure(s, 1);
    else if (k === 'e') chooseLure(s, 2);
    else if (k === 's') toggleShop(s);
    else if (k === 'r' && s.phase === 'ended') restart(s);
  });
  window.addEventListener('keyup', (ev) => {
    if (ev.key === ' ') setHolding(s, false);
  });
}
