// Emberwick Covenant entry point: input, animation state, and the loop.
// All rules live in engine.js; this file only turns clicks and keys into
// engine calls and turns engine events (run.fx) into sparks and numbers.

import {
  advanceMap, endTurn, enterNode, kindleCard, newRun, playCard,
  restHeal, restUpgrade, shopBuy, takeReward,
} from './engine.js';
import { H, W, render } from './render.js';
import { sfx, unlockAudio } from './audio.js';
import { shotFromUrl, stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

let run = newRun((Math.random() * 1e9) | 0);
let zones = [];
const ui = {
  hoverCard: -1, kindleMode: false,
  flashEnemy: 0, flashPlayer: 0,
  floaters: [], sparks: [],
};

const shot = shotFromUrl();
if (shot) {
  const staged = stageShot(shot);
  run = staged.run;
  Object.assign(ui, staged.ui);
  ui.hoverCard = staged.ui.hoverCard ?? -1;
  ui.sparks = staged.ui.sparks || [];
  ui.floaters = staged.ui.floaters || [];
}

function announce() {
  status.textContent = run.screen + '. ' + (run.message || '');
}

function drainFx() {
  for (const fx of run.fx.splice(0)) {
    if (fx.kind === 'hit' && fx.side === 'enemy') {
      ui.flashEnemy = 0.25;
      ui.floaters.push({ label: '-' + fx.n, x: 930, y: 250, color: '#ffb347', life: 1 });
      sfx.hit();
    } else if (fx.kind === 'hit') {
      ui.flashPlayer = 0.25;
      ui.floaters.push({ label: '-' + fx.n, x: 300, y: 250, color: '#ff5a8a', life: 1 });
      sfx.hurt();
    } else if (fx.kind === 'kindle') {
      sfx.kindle();
      for (let i = 0; i < 26; i++) {
        ui.sparks.push({
          x: 520 + Math.random() * 60, y: 500 + Math.random() * 40,
          vx: 380 + Math.random() * 260, vy: -260 - Math.random() * 160,
          r: 2 + Math.random() * 3, life: 0.9,
        });
      }
    } else if (fx.kind === 'play') sfx.play();
    else if (fx.kind === 'win') { sfx.win(); sfx.coin(); }
  }
  if (run.screen === 'defeat') sfx.lose();
}

function act(action, data) {
  unlockAudio();
  if (shot) return; // staged screenshots stay frozen
  if (action === 'start') { run.screen = 'map'; sfx.click(); }
  else if (action === 'restart') { run = newRun((Math.random() * 1e9) | 0); run.screen = 'map'; }
  else if (action === 'node') { enterNode(run, data); sfx.click(); }
  else if (action === 'card') {
    if (ui.kindleMode) { kindleCard(run, data); ui.kindleMode = false; }
    else playCard(run, data);
  } else if (action === 'kindleMode') { ui.kindleMode = !ui.kindleMode; sfx.click(); }
  else if (action === 'endTurn') { ui.kindleMode = false; endTurn(run); }
  else if (action === 'reward') { takeReward(run, data); sfx.coin(); }
  else if (action === 'restHeal') restHeal(run);
  else if (action === 'restUpgrade') restUpgrade(run, data);
  else if (action === 'shopCard') { if (shopBuy(run, 'card', data)) sfx.coin(); }
  else if (action === 'shopRelic') { if (shopBuy(run, 'relic')) sfx.coin(); }
  else if (action === 'shopHeal') { if (shopBuy(run, 'heal')) sfx.coin(); }
  else if (action === 'leaveShop') advanceMap(run);
  drainFx();
  announce();
}

function toCanvas(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (W / rect.width),
    y: (event.clientY - rect.top) * (H / rect.height),
  };
}

canvas.addEventListener('pointermove', (event) => {
  const p = toCanvas(event);
  ui.hoverCard = -1;
  for (let i = zones.length - 1; i >= 0; i--) {
    const z = zones[i];
    if (p.x >= z.x && p.x <= z.x + z.w && p.y >= z.y && p.y <= z.y + z.h) {
      if (z.action === 'card' || z.action === 'reward') ui.hoverCard = z.data;
      break;
    }
  }
});

canvas.addEventListener('pointerdown', (event) => {
  const p = toCanvas(event);
  for (let i = zones.length - 1; i >= 0; i--) {
    const z = zones[i];
    if (p.x >= z.x && p.x <= z.x + z.w && p.y >= z.y && p.y <= z.y + z.h) {
      act(z.action, z.data);
      return;
    }
  }
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (run.screen === 'title' && (key === 'enter' || key === ' ')) act('start');
  else if ((run.screen === 'victory' || run.screen === 'defeat') && key === 'r') act('restart');
  else if (run.screen === 'battle') {
    if (key === 'e') act('endTurn');
    else if (key === 'k') act('kindleMode');
    else if (/^[1-9]$/.test(key)) act('card', Number(key) - 1);
  }
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  ui.flashEnemy = Math.max(0, ui.flashEnemy - dt);
  ui.flashPlayer = Math.max(0, ui.flashPlayer - dt);
  if (!shot) {
    ui.floaters = ui.floaters.filter(f => (f.life -= dt) > 0);
    ui.floaters.forEach(f => { f.y -= dt * 46; });
    ui.sparks = ui.sparks.filter(s => (s.life -= dt) > 0);
    ui.sparks.forEach(s => { s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 420 * dt; });
  }
  zones = render(ctx, run, now / 1000, ui);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
announce();
