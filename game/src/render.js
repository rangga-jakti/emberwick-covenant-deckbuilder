// Emberwick Covenant renderer: one 1280x720 canvas, hand-drawn shapes.
// Readability first: big cards, a huge intent bubble, the Heat candle,
// and an overheated frame that changes the whole screen, not just a number.

import { CARDS, RELICS, cardDef } from './data.js';
import { enemyIntent, overheated } from './engine.js';

export const W = 1280;
export const H = 720;

const GOLD = '#ffb347';
const EMBER = '#ff7a2f';
const BONE = '#f5ead6';
const VIOLET = '#2a1544';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function text(ctx, s, x, y, size, color = BONE, align = 'center', weight = 'bold') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

export function drawIcon(ctx, icon, x, y, s, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(2, s * 0.09);
  ctx.lineCap = 'round';
  const u = s / 2;
  if (icon === 'flame') {
    ctx.beginPath();
    ctx.moveTo(0, -u);
    ctx.bezierCurveTo(u * 0.9, -u * 0.1, u * 0.55, u * 0.7, 0, u);
    ctx.bezierCurveTo(-u * 0.55, u * 0.7, -u * 0.9, -u * 0.1, 0, -u);
    ctx.fill();
    ctx.fillStyle = '#ffe9b0';
    ctx.beginPath();
    ctx.ellipse(0, u * 0.35, u * 0.32, u * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (icon === 'sword') {
    ctx.beginPath(); ctx.moveTo(-u * 0.7, u * 0.7); ctx.lineTo(u * 0.75, -u * 0.75); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-u * 0.15, u * 0.55); ctx.lineTo(u * 0.35, u * 0.05); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-u * 0.75, u * 0.75); ctx.lineTo(-u * 0.45, u * 0.45); ctx.stroke();
  } else if (icon === 'shield') {
    ctx.beginPath();
    ctx.moveTo(0, -u); ctx.lineTo(u * 0.8, -u * 0.6); ctx.lineTo(u * 0.8, u * 0.2);
    ctx.quadraticCurveTo(u * 0.8, u * 0.8, 0, u);
    ctx.quadraticCurveTo(-u * 0.8, u * 0.8, -u * 0.8, u * 0.2);
    ctx.lineTo(-u * 0.8, -u * 0.6); ctx.closePath(); ctx.fill();
  } else if (icon === 'moon') {
    ctx.beginPath();
    ctx.arc(0, 0, u * 0.85, Math.PI * 0.35, Math.PI * 1.65);
    ctx.quadraticCurveTo(u * 0.1, 0, u * 0.6, -u * 0.62);
    ctx.closePath(); ctx.fill();
  } else if (icon === 'sun') {
    ctx.beginPath(); ctx.arc(0, 0, u * 0.45, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * u * 0.6, Math.sin(a) * u * 0.6);
      ctx.lineTo(Math.cos(a) * u * 0.95, Math.sin(a) * u * 0.95);
      ctx.stroke();
    }
  } else if (icon === 'bolt') {
    ctx.beginPath();
    ctx.moveTo(u * 0.25, -u); ctx.lineTo(-u * 0.55, u * 0.15); ctx.lineTo(-u * 0.02, u * 0.15);
    ctx.lineTo(-u * 0.25, u); ctx.lineTo(u * 0.55, -u * 0.15); ctx.lineTo(u * 0.02, -u * 0.15);
    ctx.closePath(); ctx.fill();
  } else if (icon === 'drop') {
    ctx.beginPath();
    ctx.moveTo(0, -u);
    ctx.bezierCurveTo(u * 0.75, -u * 0.05, u * 0.6, u * 0.85, 0, u);
    ctx.bezierCurveTo(-u * 0.6, u * 0.85, -u * 0.75, -u * 0.05, 0, -u);
    ctx.fill();
  } else if (icon === 'leaf') {
    ctx.beginPath();
    ctx.moveTo(-u * 0.7, u * 0.7);
    ctx.quadraticCurveTo(-u * 0.7, -u * 0.7, u * 0.75, -u * 0.75);
    ctx.quadraticCurveTo(u * 0.7, u * 0.7, -u * 0.7, u * 0.7);
    ctx.fill();
  } else { // seal
    ctx.beginPath(); ctx.arc(0, 0, u * 0.8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath(); ctx.arc(0, 0, u * 0.45, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function background(ctx, t, hot) {
  const g = ctx.createRadialGradient(640, 300, 80, 640, 360, 820);
  g.addColorStop(0, hot ? '#3d1a3a' : '#2e1a4d');
  g.addColorStop(0.6, '#1c0f33');
  g.addColorStop(1, '#0d0618');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // Stone arches of the reliquary.
  ctx.strokeStyle = 'rgba(150,120,220,0.16)';
  ctx.lineWidth = 26;
  for (const x of [120, 400, 680, 960, 1200]) {
    ctx.beginPath();
    ctx.arc(x, 470, 190, Math.PI, 0);
    ctx.stroke();
  }
  // Floor glow.
  const fg = ctx.createRadialGradient(640, 640, 40, 640, 640, 620);
  fg.addColorStop(0, hot ? 'rgba(255,110,30,0.30)' : 'rgba(255,150,50,0.16)');
  fg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = fg;
  ctx.fillRect(0, 380, W, 340);
  // Candles along the back wall, flickering.
  for (let i = 0; i < 14; i++) {
    const x = 46 + i * 92;
    const y = 468 + (i % 3) * 10;
    const fl = Math.sin(t * 7 + i * 1.7) * 2;
    ctx.fillStyle = '#e8dcc0';
    ctx.fillRect(x - 4, y, 8, 26);
    drawIcon(ctx, 'flame', x + fl * 0.4, y - 12, 20 + fl, EMBER);
  }
  // Rising embers.
  ctx.fillStyle = 'rgba(255,170,80,0.75)';
  for (let i = 0; i < 36; i++) {
    const speed = 14 + (i % 5) * 6;
    const x = (i * 173 + Math.sin(t + i) * 18) % W;
    const y = H - ((t * speed + i * 97) % H);
    ctx.beginPath();
    ctx.arc(x, y, 1.6 + (i % 3), 0, Math.PI * 2);
    ctx.fill();
  }
  if (hot) {
    // Overheated: the screen edge itself burns.
    const eg = ctx.createRadialGradient(640, 360, 330, 640, 360, 760);
    eg.addColorStop(0, 'rgba(255,80,0,0)');
    eg.addColorStop(1, `rgba(255,70,0,${0.34 + Math.sin(t * 5) * 0.08})`);
    ctx.fillStyle = eg;
    ctx.fillRect(0, 0, W, H);
  }
}

function topBar(ctx, run) {
  ctx.fillStyle = 'rgba(10,5,20,0.72)';
  ctx.fillRect(0, 0, W, 52);
  // HP as a candle: wax height is health.
  const frac = Math.max(0, run.hp / run.maxHp);
  ctx.fillStyle = '#3a2a55';
  rr(ctx, 22, 14, 230, 24, 12); ctx.fill();
  const hg = ctx.createLinearGradient(22, 0, 252, 0);
  hg.addColorStop(0, '#ff5a3c'); hg.addColorStop(1, GOLD);
  ctx.fillStyle = hg;
  if (frac > 0) { rr(ctx, 22, 14, 230 * frac, 24, 12); ctx.fill(); }
  text(ctx, `HP ${run.hp} / ${run.maxHp}`, 137, 27, 19, '#fff6e0');
  drawIcon(ctx, 'seal', 292, 26, 26, '#ffd34d');
  text(ctx, `${run.gold} gold`, 322, 27, 19, BONE, 'left');
  text(ctx, `Deck ${run.deck.length} cards`, 470, 27, 19, BONE, 'left');
  run.relics.forEach((id, i) => {
    drawIcon(ctx, RELICS[id].icon, 660 + i * 44, 26, 30, GOLD);
  });
  text(ctx, 'EMBERWICK COVENANT', 1258, 27, 19, GOLD, 'right');
}

function button(ctx, zones, x, y, w, h, label, action, data, opts = {}) {
  const hot = opts.hot;
  ctx.fillStyle = hot ? '#7a2c10' : 'rgba(42,21,68,0.92)';
  rr(ctx, x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = hot ? EMBER : GOLD;
  ctx.lineWidth = 2.5;
  rr(ctx, x, y, w, h, 14); ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2, opts.size || 22, hot ? '#ffe2c4' : BONE);
  zones.push({ x, y, w, h, action, data });
}

// One card face. Used in hand, reward and shop so the judge learns it once.
export function drawCard(ctx, inst, x, y, w, h, opts = {}) {
  const c = cardDef(inst);
  const rarityColor = { starter: '#9a8fb5', common: '#cbb8ff', uncommon: '#5fd4ff', rare: GOLD }[c.rarity];
  ctx.save();
  if (opts.angle) { ctx.translate(x + w / 2, y + h / 2); ctx.rotate(opts.angle); ctx.translate(-w / 2, -h / 2); x = 0; y = 0; }
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 8;
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, opts.kindleMode ? '#4a1c14' : '#37205c');
  g.addColorStop(1, opts.kindleMode ? '#2a0f1e' : '#1d1136');
  ctx.fillStyle = g;
  rr(ctx, x, y, w, h, 16); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = opts.hot ? EMBER : rarityColor;
  ctx.lineWidth = opts.hot ? 4 : 2.5;
  rr(ctx, x, y, w, h, 16); ctx.stroke();
  if (opts.hot) {
    // Overheated crackle along the card edge.
    ctx.strokeStyle = 'rgba(255,150,50,0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= 6; i++) {
      const px = x + (w / 6) * i;
      const py = y + (i % 2 ? 7 : 2);
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.stroke();
  }
  // Cost orb.
  ctx.fillStyle = '#ff8c2e';
  ctx.beginPath(); ctx.arc(x + 26, y + 26, 21, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffe2b0'; ctx.lineWidth = 2.5; ctx.stroke();
  text(ctx, String(c.cost), x + 26, y + 27, 26, '#2a1200');
  // Art window.
  const ag = ctx.createRadialGradient(x + w / 2, y + h * 0.34, 6, x + w / 2, y + h * 0.34, w * 0.55);
  ag.addColorStop(0, 'rgba(255,160,60,0.5)');
  ag.addColorStop(1, 'rgba(20,10,40,0.15)');
  ctx.fillStyle = ag;
  rr(ctx, x + 12, y + 46, w - 24, h * 0.26, 10); ctx.fill();
  drawIcon(ctx, c.icon, x + w / 2, y + 46 + h * 0.13, h * 0.2, GOLD);
  const nameSize = Math.min(21, (w - 18) / (c.name.length * 0.54));
  text(ctx, c.name, x + w / 2, y + 62 + h * 0.26, nameSize, BONE);
  if (h < 140) { ctx.restore(); return; }
  text(ctx, c.type.toUpperCase() + ' - ' + c.rarity.toUpperCase(), x + w / 2, y + 82 + h * 0.26, 12, rarityColor);
  c.text.forEach((line, i) => {
    text(ctx, line, x + w / 2, y + h - 62 + i * 21, 16, '#e9dcff', 'center', 'normal');
  });
  // Kindle badge: the burn value is always on the card.
  ctx.fillStyle = 'rgba(122,44,16,0.95)';
  rr(ctx, x + 10, y + h - 30, w - 20, 22, 11); ctx.fill();
  text(ctx, `KINDLE: BURN ${c.burn || 1}`, x + w / 2, y + h - 18, 13.5, '#ffd9a8');
  ctx.restore();
}

function drawKeeper(ctx, x, y, t, hurt) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 2) * 4);
  if (hurt) ctx.translate(-8, 0);
  // Robe.
  const g = ctx.createLinearGradient(0, -150, 0, 130);
  g.addColorStop(0, '#4b2a7a'); g.addColorStop(1, '#1d1136');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, -150);
  ctx.quadraticCurveTo(72, -110, 62, 40);
  ctx.quadraticCurveTo(58, 120, 84, 132);
  ctx.lineTo(-84, 132);
  ctx.quadraticCurveTo(-58, 120, -62, 40);
  ctx.quadraticCurveTo(-72, -110, 0, -150);
  ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 3; ctx.stroke();
  // Hood and face shadow.
  ctx.fillStyle = '#12081f';
  ctx.beginPath(); ctx.ellipse(0, -104, 34, 42, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd9a8';
  ctx.beginPath(); ctx.arc(-12, -108, 4.5, 0, Math.PI * 2); ctx.arc(12, -108, 4.5, 0, Math.PI * 2); ctx.fill();
  // Candle staff, the one candle of the covenant.
  ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(66, 128); ctx.lineTo(84, -96); ctx.stroke();
  ctx.fillStyle = '#f0e2c4';
  ctx.fillRect(74, -140, 20, 46);
  const fl = Math.sin(t * 9) * 3;
  drawIcon(ctx, 'flame', 84 + fl * 0.5, -162, 52 + fl, EMBER);
  const glow = ctx.createRadialGradient(84, -160, 4, 84, -160, 130);
  glow.addColorStop(0, 'rgba(255,170,70,0.5)');
  glow.addColorStop(1, 'rgba(255,170,70,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(84, -160, 130, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawEnemy(ctx, e, x, y, t, hurt) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 1.6 + 2) * 5);
  if (hurt) ctx.translate(10, 0);
  const body = `hsl(${e.hue} 45% 26%)`;
  const dark = `hsl(${e.hue} 55% 14%)`;
  const g = ctx.createLinearGradient(0, -170, 0, 140);
  g.addColorStop(0, body); g.addColorStop(1, dark);
  ctx.fillStyle = g;
  ctx.strokeStyle = `hsl(${e.hue} 80% 70%)`;
  ctx.lineWidth = 3;
  if (e.shape === 'moth') {
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(s * 105, -60, 105, 52, s * -0.5, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(s * 88, 26, 78, 38, s * 0.45, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    }
    ctx.beginPath(); ctx.ellipse(0, 0, 44, 118, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (e.shape === 'golem') {
    rr(ctx, -86, -120, 172, 250, 34); ctx.fill(); ctx.stroke();
    rr(ctx, -140, -70, 52, 170, 24); ctx.fill(); ctx.stroke();
    rr(ctx, 88, -70, 52, 170, 24); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f0e2c4';
    ctx.fillRect(-14, -168, 28, 52);
    drawIcon(ctx, 'flame', 0, -192, 40, '#7fd4ff');
  } else if (e.shape === 'hound') {
    ctx.beginPath(); ctx.ellipse(0, 30, 118, 66, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(-104, -38, 52, 44, -0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(-104 + s * 26, -74); ctx.lineTo(-104 + s * 44, -128); ctx.lineTo(-104 + s * 6, -84);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.strokeStyle = body; ctx.lineWidth = 16;
    ctx.beginPath(); ctx.moveTo(112, 0); ctx.quadraticCurveTo(168, -60, 150, -118); ctx.stroke();
  } else { // hood and saint share a tall robed silhouette
    ctx.beginPath();
    ctx.moveTo(0, -178);
    ctx.quadraticCurveTo(92, -130, 78, 30);
    ctx.quadraticCurveTo(74, 118, 104, 138);
    ctx.lineTo(-104, 138);
    ctx.quadraticCurveTo(-74, 118, -78, 30);
    ctx.quadraticCurveTo(-92, -130, 0, -178);
    ctx.fill(); ctx.stroke();
    if (e.shape === 'saint') {
      ctx.strokeStyle = 'rgba(200,180,255,0.85)';
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(0, -150, 74, 0, Math.PI * 2); ctx.stroke();
      for (let i = 0; i < 7; i++) {
        const a = -Math.PI / 2 + (i - 3) * 0.42;
        ctx.fillStyle = '#e8dcc0';
        ctx.fillRect(Math.cos(a) * 74 - 4, -150 + Math.sin(a) * 74 - 16, 8, 20);
      }
    }
  }
  // Eyes.
  const eyeY = e.shape === 'hound' ? -48 : e.shape === 'golem' ? -78 : e.shape === 'moth' ? -66 : -118;
  const eyeX = e.shape === 'hound' ? -118 : 0;
  ctx.fillStyle = '#ffdf8a';
  ctx.shadowColor = '#ffb347'; ctx.shadowBlur = 14;
  ctx.beginPath();
  ctx.arc(eyeX - 17, eyeY, 6, 0, Math.PI * 2);
  ctx.arc(eyeX + 17, eyeY, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.restore();
}

function hpBar(ctx, x, y, w, hp, maxHp, label) {
  ctx.fillStyle = 'rgba(10,5,20,0.8)';
  rr(ctx, x, y, w, 26, 13); ctx.fill();
  const frac = Math.max(0, hp / maxHp);
  ctx.fillStyle = frac > 0.35 ? '#e8452c' : '#ff2e4d';
  if (frac > 0) { rr(ctx, x, y, w * frac, 26, 13); ctx.fill(); }
  ctx.strokeStyle = 'rgba(245,234,214,0.5)'; ctx.lineWidth = 1.5;
  rr(ctx, x, y, w, 26, 13); ctx.stroke();
  text(ctx, `${label}  ${Math.max(0, hp)} / ${maxHp}`, x + w / 2, y + 14, 17, '#fff6e0');
}

function intentBubble(ctx, run, x, y) {
  const move = enemyIntent(run);
  const e = run.battle.enemy;
  let label, icon, color;
  if (move.kind === 'attack') {
    let n = move.n + e.strength;
    if (e.weak > 0) n = Math.floor(n * 0.75);
    label = `ATTACK ${n}${move.hits > 1 ? ' x' + move.hits : ''}`;
    icon = 'sword'; color = '#ff5a3c';
  } else if (move.kind === 'block') { label = `BLOCK ${move.n}`; icon = 'shield'; color = '#5fd4ff'; }
  else if (move.kind === 'buff') { label = `STRENGTH +${move.n}`; icon = 'sun'; color = GOLD; }
  else { label = 'SNUFFS YOUR HEAT'; icon = 'moon'; color = '#cbb8ff'; }
  ctx.fillStyle = 'rgba(12,6,24,0.92)';
  rr(ctx, x - 150, y - 30, 300, 60, 30); ctx.fill();
  ctx.strokeStyle = color; ctx.lineWidth = 3;
  rr(ctx, x - 150, y - 30, 300, 60, 30); ctx.stroke();
  drawIcon(ctx, icon, x - 112, y, 38, color);
  text(ctx, label, x + 24, y + 1, 23, '#fff6e0');
  text(ctx, 'INTENT', x, y - 46, 14, color);
}

function heatCandle(ctx, run, x, y) {
  const heat = run.battle.heat;
  const hot = heat >= 6;
  text(ctx, 'HEAT', x, y - 118, 17, hot ? EMBER : GOLD);
  // The gauge is a candle: wax level and flame size are the Heat.
  ctx.fillStyle = 'rgba(10,5,20,0.75)';
  rr(ctx, x - 30, y - 96, 60, 196, 14); ctx.fill();
  ctx.strokeStyle = hot ? EMBER : 'rgba(255,179,71,0.6)';
  ctx.lineWidth = hot ? 3.5 : 2;
  rr(ctx, x - 30, y - 96, 60, 196, 14); ctx.stroke();
  const fillH = 184 * (heat / 10);
  const g = ctx.createLinearGradient(0, y + 94 - fillH, 0, y + 94);
  g.addColorStop(0, '#ffd34d'); g.addColorStop(1, '#e8452c');
  ctx.fillStyle = g;
  if (fillH > 4) { rr(ctx, x - 22, y + 94 - fillH, 44, fillH, 10); ctx.fill(); }
  // Overheat threshold line.
  const ty = y + 94 - 184 * 0.6;
  ctx.strokeStyle = '#fff6e0'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x - 34, ty); ctx.lineTo(x + 34, ty); ctx.stroke();
  text(ctx, `${heat}/10`, x, y + 122, 22, hot ? EMBER : BONE);
  if (hot) text(ctx, 'OVERHEATED +3 DMG', x, y + 150, 15, EMBER);
}

function renderBattle(ctx, run, t, ui, zones) {
  const b = run.battle;
  const hot = overheated(run);
  background(ctx, t, hot);
  topBar(ctx, run);
  text(ctx, b.kind === 'boss' ? 'THE LAST ROOM' : b.kind === 'elite' ? 'ELITE ROOM' : 'RELIQUARY BATTLE',
       640, 84, 20, GOLD);
  text(ctx, `Turn ${b.turn}`, 640, 112, 16, '#cbb8ff');

  const hurtEnemy = ui.flashEnemy > 0;
  const hurtPlayer = ui.flashPlayer > 0;
  drawKeeper(ctx, 300, 330, t, hurtPlayer);
  drawEnemy(ctx, b.enemy, 930, 320, t, hurtEnemy);
  text(ctx, 'YOU - CANDLE KEEPER', 300, 466, 18, BONE);
  hpBar(ctx, 180, 480, 240, run.hp, run.maxHp, 'HP');
  if (b.block > 0) {
    drawIcon(ctx, 'shield', 452, 493, 34, '#5fd4ff');
    text(ctx, String(b.block), 452, 494, 19, '#06222e');
  }
  if (b.strength > 0) text(ctx, `Strength +${b.strength}`, 300, 442, 16, GOLD);
  text(ctx, b.enemy.name, 930, 466, 21, BONE);
  hpBar(ctx, 790, 480, 280, b.enemy.hp, b.enemy.maxHp, 'HP');
  if (b.enemy.block > 0) {
    drawIcon(ctx, 'shield', 1102, 493, 34, '#5fd4ff');
    text(ctx, String(b.enemy.block), 1102, 494, 19, '#06222e');
  }
  if (b.enemy.weak > 0) text(ctx, `Weak ${b.enemy.weak}`, 930, 442, 16, '#cbb8ff');
  intentBubble(ctx, run, 930, 128);
  heatCandle(ctx, run, 596, 310);

  // Floating combat numbers.
  ui.floaters.forEach(f => {
    text(ctx, f.label, f.x, f.y, 30, f.color);
  });
  // Kindle sparks flying at the enemy.
  ui.sparks.forEach(s => {
    ctx.fillStyle = 'rgba(255,170,70,0.95)';
    ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
  });

  if (run.message) text(ctx, run.message, 430, 140, 18, '#e9dcff');

  // Energy orb, piles, buttons.
  ctx.fillStyle = '#ff8c2e';
  ctx.beginPath(); ctx.arc(86, 618, 52, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffe2b0'; ctx.lineWidth = 3.5; ctx.stroke();
  text(ctx, `${b.energy}/3`, 86, 608, 34, '#2a1200');
  text(ctx, 'ENERGY', 86, 640, 14, '#2a1200');
  text(ctx, `Draw ${b.draw.length}`, 86, 690, 16, '#cbb8ff');
  text(ctx, `Discard ${b.discard.length}`, 1194, 690, 16, '#cbb8ff');
  button(ctx, zones, 1052, 596, 196, 56, 'END TURN (E)', 'endTurn', null, { size: 21 });
  button(ctx, zones, 1052, 528, 196, 56, ui.kindleMode ? 'KINDLE: PICK A CARD' : 'KINDLE MODE (K)',
         'kindleMode', null, { size: 18, hot: ui.kindleMode });

  // Hand: fanned cards along the bottom, hovered card raised.
  const n = b.hand.length;
  const cw = 158, ch = 210;
  const spread = Math.min(n > 5 ? 140 : 150, n > 1 ? 760 / (n - 1) : 0);
  const startX = (n > 5 ? 610 : 640) - (spread * (n - 1)) / 2 - cw / 2;
  b.hand.forEach((inst, i) => {
    const hovered = ui.hoverCard === i;
    const x = startX + i * spread;
    const y = 720 - ch - 8 - (hovered ? 40 : 0) + Math.abs(i - (n - 1) / 2) * 6;
    const angle = (i - (n - 1) / 2) * 0.045;
    const c = cardDef(inst);
    drawCard(ctx, inst, x, y, cw, ch, { angle, hot, kindleMode: ui.kindleMode });
    if (!ui.kindleMode && c.cost > b.energy) {
      ctx.fillStyle = 'rgba(8,4,16,0.55)';
      rr(ctx, x, y, cw, ch, 16); ctx.fill();
    }
    zones.push({ x, y, w: cw, h: ch, action: 'card', data: i });
    text(ctx, String(i + 1), x + cw - 16, y + 20, 15, 'rgba(245,234,214,0.75)');
  });
  if (ui.kindleMode) {
    text(ctx, 'Kindling burns the card: Burn damage now, +1 Heat. Click a card, or press K to cancel.',
         430, 482, 18, EMBER);
  }
}

const NODE_STYLE = {
  battle: { icon: 'sword', label: 'BATTLE', color: '#ff8c6a' },
  elite: { icon: 'sun', label: 'ELITE', color: '#ffd34d' },
  rest: { icon: 'flame', label: 'REST', color: '#8affc1' },
  shop: { icon: 'seal', label: 'SHOP', color: '#5fd4ff' },
  boss: { icon: 'moon', label: 'THE UNLIT SAINT', color: '#ff5a8a' },
};

function nodePos(node) {
  return { x: 640 + (node.col - 1) * 300, y: 636 - node.tier * 108 };
}

function renderMap(ctx, run, t, ui, zones) {
  background(ctx, t, false);
  topBar(ctx, run);
  text(ctx, 'THE RELIQUARY MAP - 12 ROOMS, THEN THE SAINT', 640, 92, 27, GOLD);
  text(ctx, 'Pick a glowing room. Every path ends at the boss.', 640, 126, 18, '#cbb8ff');
  for (const node of run.map) {
    const p = nodePos(node);
    for (const nextId of node.next) {
      const q = nodePos(run.map[nextId]);
      const lit = run.reachable.includes(nextId) && (run.at === node.id || run.at === -1);
      ctx.strokeStyle = node.done ? 'rgba(255,179,71,0.75)' : 'rgba(160,130,220,0.35)';
      ctx.lineWidth = node.done ? 4 : 2.5;
      ctx.setLineDash(node.done ? [] : [7, 7]);
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
      ctx.setLineDash([]);
      if (lit) {
        ctx.strokeStyle = 'rgba(255,179,71,0.9)';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
      }
    }
  }
  for (const node of run.map) {
    const p = nodePos(node);
    const style = NODE_STYLE[node.kind];
    const reachable = run.reachable.includes(node.id);
    const r = node.kind === 'boss' ? 56 : 44;
    if (reachable) {
      const pulse = 6 + Math.sin(t * 4) * 3;
      ctx.strokeStyle = 'rgba(255,179,71,0.85)';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(p.x, p.y, r + pulse, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = node.done ? '#4a3410' : reachable ? '#37205c' : 'rgba(24,14,44,0.9)';
    ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = node.done ? GOLD : style.color;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.stroke();
    drawIcon(ctx, node.done ? 'seal' : style.icon, p.x, p.y - 6, node.kind === 'boss' ? 52 : 42,
             node.done ? GOLD : style.color);
    text(ctx, style.label, p.x, p.y + r + 18, node.kind === 'boss' ? 19 : 15,
         reachable ? BONE : '#9a8fb5');
    if (reachable) zones.push({ x: p.x - r, y: p.y - r, w: r * 2, h: r * 2, action: 'node', data: node.id });
  }
  if (run.at >= 0) {
    const p = nodePos(run.map[run.at]);
    text(ctx, 'YOU ARE HERE', p.x - 58, p.y, 15, GOLD, 'right');
  }
}

function renderReward(ctx, run, t, ui, zones) {
  background(ctx, t, false);
  topBar(ctx, run);
  text(ctx, 'VICTORY - CHOOSE A CARD', 640, 104, 34, GOLD);
  text(ctx, `+${run.reward.gold} gold${run.reward.relic ? '  -  Relic found: ' + RELICS[run.reward.relic].name : ''}`,
       640, 146, 20, '#cbb8ff');
  run.reward.cards.forEach((id, i) => {
    const x = 300 + i * 250;
    drawCard(ctx, { id, up: false }, x, 196, 190, 262, { hot: ui.hoverCard === i });
    zones.push({ x, y: 196, w: 190, h: 262, action: 'reward', data: i });
  });
  button(ctx, zones, 540, 520, 200, 54, 'SKIP CARD', 'reward', -1);
  text(ctx, 'Your deck grows. Kindle fodder is a real strategy: fat Burn cards feed the candle.',
       640, 622, 18, '#cbb8ff');
}

function renderRest(ctx, run, t, ui, zones) {
  background(ctx, t, false);
  topBar(ctx, run);
  drawKeeper(ctx, 640, 300, t, false);
  text(ctx, 'REST AT THE ALTAR CANDLE', 640, 104, 32, GOLD);
  button(ctx, zones, 330, 500, 280, 60, `HEAL ${Math.round(run.maxHp * 0.35)} HP`, 'restHeal', null);
  text(ctx, 'or click a card below to upgrade it (+)', 640, 592, 18, '#cbb8ff');
  const upgradable = run.deck.map((c, i) => ({ c, i })).filter(o => !o.c.up).slice(0, 8);
  upgradable.forEach((o, k) => {
    const x = 180 + k * 118;
    drawCard(ctx, o.c, x, 616, 104, 92, {});
    zones.push({ x, y: 616, w: 104, h: 92, action: 'restUpgrade', data: o.i });
  });
}

function renderShop(ctx, run, t, ui, zones) {
  background(ctx, t, false);
  topBar(ctx, run);
  text(ctx, 'THE WAX MERCHANT', 640, 100, 34, GOLD);
  text(ctx, `You carry ${run.gold} gold.`, 640, 140, 19, '#cbb8ff');
  run.shop.cards.forEach((item, i) => {
    const x = 230 + i * 240;
    drawCard(ctx, { id: item.id, up: false }, x, 180, 180, 248, {});
    if (item.sold) {
      ctx.fillStyle = 'rgba(8,4,16,0.72)';
      rr(ctx, x, 180, 180, 248, 16); ctx.fill();
      text(ctx, 'SOLD', x + 90, 304, 30, GOLD);
    } else {
      button(ctx, zones, x + 25, 446, 130, 44, `${item.price} gold`, 'shopCard', i, { size: 19 });
    }
  });
  if (run.shop.relic) {
    const r = RELICS[run.shop.relic];
    drawIcon(ctx, r.icon, 1010, 250, 64, GOLD);
    text(ctx, r.name, 1010, 306, 21, BONE);
    text(ctx, r.text, 1010, 336, 15, '#cbb8ff');
    button(ctx, zones, 940, 366, 140, 44, `${run.shop.relicPrice} gold`, 'shopRelic', null, { size: 19 });
  }
  button(ctx, zones, 330, 540, 240, 54, `HEAL 20 HP - ${run.shop.healPrice}g`, 'shopHeal', null, { size: 19 });
  button(ctx, zones, 640, 540, 240, 54, 'LEAVE SHOP', 'leaveShop', null);
}

function renderTitle(ctx, run, t, ui, zones) {
  background(ctx, t, false);
  drawKeeper(ctx, 640, 330, t, false);
  text(ctx, 'EMBERWICK', 640, 118, 84, GOLD);
  text(ctx, 'C O V E N A N T', 640, 182, 40, BONE);
  text(ctx, '20 cards - 12 rooms - 1 candle', 640, 232, 24, EMBER);
  text(ctx, 'A roguelike deckbuilder where burning your own cards is the weapon.',
       640, 452, 21, '#e9dcff');
  text(ctx, 'Play cards with mouse or 1-9. Press K to KINDLE: burn a card for damage and Heat.',
       640, 486, 18, '#cbb8ff');
  text(ctx, 'At Heat 6 you overheat: +3 damage, but the candle bites back. Climb to the Unlit Saint.',
       640, 514, 18, '#cbb8ff');
  button(ctx, zones, 490, 556, 300, 64, 'LIGHT THE CANDLE', 'start', null, { size: 24, hot: true });
}

function renderEnd(ctx, run, t, ui, zones, won) {
  background(ctx, t, won);
  topBar(ctx, run);
  text(ctx, won ? 'THE SAINT IS LIT' : 'THE CANDLE DIES', 640, 170, 58, won ? GOLD : '#ff5a8a');
  text(ctx, won
    ? 'Dawn returns to the reliquary. Your deck, your burns, your covenant held.'
    : 'The reliquary goes dark. Kindle earlier, overheat on purpose, try again.',
    640, 232, 21, '#e9dcff');
  const lines = [
    `Battles won: ${run.stats.battles}`,
    `Cards played: ${run.stats.cardsPlayed}   Cards kindled: ${run.stats.kindled}`,
    `Final deck: ${run.deck.length} cards   Relics: ${run.relics.length}   Gold: ${run.gold}`,
    `HP remaining: ${run.hp} / ${run.maxHp}`,
  ];
  lines.forEach((line, i) => text(ctx, line, 640, 316 + i * 40, 22, BONE));
  button(ctx, zones, 490, 520, 300, 62, 'NEW RUN (R)', 'restart', null, { size: 23, hot: true });
}

export function render(ctx, run, t, ui) {
  const zones = [];
  if (run.screen === 'title') renderTitle(ctx, run, t, ui, zones);
  else if (run.screen === 'map') renderMap(ctx, run, t, ui, zones);
  else if (run.screen === 'battle') renderBattle(ctx, run, t, ui, zones);
  else if (run.screen === 'reward') renderReward(ctx, run, t, ui, zones);
  else if (run.screen === 'rest') renderRest(ctx, run, t, ui, zones);
  else if (run.screen === 'shop') renderShop(ctx, run, t, ui, zones);
  else if (run.screen === 'victory') renderEnd(ctx, run, t, ui, zones, true);
  else if (run.screen === 'defeat') renderEnd(ctx, run, t, ui, zones, false);
  return zones;
}
