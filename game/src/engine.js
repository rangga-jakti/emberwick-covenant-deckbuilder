// Emberwick Covenant engine: run state, map, and battle rules.
// No DOM here: main.js feeds input, render.js draws, playtest.js drives
// this file headlessly to prove a full run can be won and lost fairly.

import { CARDS, ENEMIES, RELICS, REWARD_POOL, STARTER_DECK, cardDef } from './data.js';

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const pick = (rng, arr) => arr[Math.floor(rng() * arr.length)];
const shuffle = (rng, arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

// 12 rooms in 4 tiers of 3, then the boss. Edges only to the next tier,
// so every path is 5 rooms long and the map reads at a glance.
export function makeMap(rng) {
  const tiers = [
    ['battle', 'battle', 'battle'],
    ['battle', 'rest', 'shop'],
    ['elite', 'battle', 'rest'],
    ['shop', 'elite', 'battle'],
  ];
  const nodes = [];
  tiers.forEach((row, t) => row.forEach((kind, i) => {
    nodes.push({ id: nodes.length, tier: t, col: i, kind, done: false, next: [] });
  }));
  const boss = { id: nodes.length, tier: 4, col: 1, kind: 'boss', done: false, next: [] };
  nodes.push(boss);
  for (const n of nodes) {
    if (n.tier >= 4) continue;
    const targets = n.tier === 3 ? [boss] : nodes.filter(m => m.tier === n.tier + 1);
    const near = targets.filter(m => Math.abs(m.col - n.col) <= 1);
    n.next = shuffle(rng, near).slice(0, n.tier === 3 ? 1 : 2).map(m => m.id);
    if (!n.next.length) n.next = [targets[0].id];
  }
  // Guarantee every node is reachable from tier 0.
  for (const n of nodes) {
    if (n.tier === 0 || n.tier === 4) continue;
    if (!nodes.some(m => m.next.includes(n.id))) {
      const parent = pick(rng, nodes.filter(m => m.tier === n.tier - 1 && Math.abs(m.col - n.col) <= 1));
      parent.next.push(n.id);
    }
  }
  return nodes;
}

export function newRun(seed = 7) {
  const rng = makeRng(seed);
  return {
    rng, seed, screen: 'title',
    hp: 72, maxHp: 72, gold: 60,
    deck: STARTER_DECK.map(id => ({ id, up: false })),
    relics: [], map: makeMap(rng), at: -1, reachable: [0, 1, 2],
    battle: null, reward: null, shop: null, message: '', fx: [], turn: 0,
    stats: { battles: 0, kindled: 0, cardsPlayed: 0 },
  };
}

const has = (run, relic) => run.relics.includes(relic);

export function startBattle(run, kind) {
  const pool = kind === 'boss' ? ['boss']
    : kind === 'elite' ? ['keeper', 'widow', 'golem']
    : ['moth', 'acolyte', 'hound', 'golem'];
  const def = ENEMIES[pick(run.rng, pool)];
  const scale = kind === 'elite' ? 1.35 : 1;
  run.battle = {
    kind, enemyId: Object.keys(ENEMIES).find(k => ENEMIES[k] === def),
    enemy: { ...def, maxHp: Math.round(def.hp * scale), hp: Math.round(def.hp * scale),
             block: 0, strength: 0, weak: 0, moveIdx: 0 },
    draw: shuffle(run.rng, run.deck.map(c => ({ ...c }))),
    hand: [], discard: [], exhaust: [],
    energy: 3, block: 0, heat: has(run, 'brasswick') ? 2 : 0,
    strength: 0, kindlePlus: has(run, 'ashheart') ? 2 : 0,
    energyNext: 0, turn: 1, over: false, won: false,
  };
  if (has(run, 'sparewick')) run.battle.energy += 1;
  drawCards(run, 5);
  run.screen = 'battle';
  run.message = def.name + ' blocks the reliquary door.';
}

export function drawCards(run, n) {
  const b = run.battle;
  for (let i = 0; i < n; i++) {
    if (!b.draw.length) {
      if (!b.discard.length) return;
      b.draw = shuffle(run.rng, b.discard);
      b.discard = [];
    }
    if (b.hand.length < 9) b.hand.push(b.draw.pop());
  }
}

export const overheated = (run) => run.battle && run.battle.heat >= 6;

function hurtEnemy(run, amount, label) {
  const e = run.battle.enemy;
  const blocked = Math.min(e.block, amount);
  e.block -= blocked;
  const dealt = amount - blocked;
  e.hp -= dealt;
  run.fx.push({ kind: 'hit', side: 'enemy', n: dealt, label: label || '' });
  if (e.hp <= 0) winBattle(run);
  return dealt;
}

function hurtPlayer(run, amount) {
  const b = run.battle;
  const blocked = Math.min(b.block, amount);
  b.block -= blocked;
  const dealt = amount - blocked;
  run.hp -= dealt;
  run.fx.push({ kind: 'hit', side: 'player', n: dealt, label: '' });
  if (run.hp <= 0) { run.hp = 0; b.over = true; run.screen = 'defeat'; }
  return dealt;
}

export function playCard(run, handIdx) {
  const b = run.battle;
  if (!b || b.over || handIdx < 0 || handIdx >= b.hand.length) return false;
  const inst = b.hand[handIdx];
  const c = cardDef(inst);
  if (c.cost > b.energy) { run.message = 'Not enough Energy.'; return false; }
  b.energy -= c.cost;
  b.hand.splice(handIdx, 1);
  run.stats.cardsPlayed++;
  run.fx.push({ kind: 'play', name: c.name });
  if (c.heat) b.heat = Math.min(10, b.heat + c.heat);
  if (c.heatDown) b.heat = Math.max(0, b.heat - c.heatDown);
  if (c.strength) b.strength += c.strength;
  if (c.kindlePlus) b.kindlePlus += c.kindlePlus;
  if (c.block) b.block += c.block;
  if (c.heal) run.hp = Math.min(run.maxHp, run.hp + c.heal);
  if (c.energyNext) b.energyNext += c.energyNext;
  if (c.weak) b.enemy.weak += c.weak;
  if (c.dmg) {
    const per = (c.dmgPerHeat || 0) * b.heat;
    const bonus = b.strength + (overheated(run) ? 3 : 0);
    for (let h = 0; h < (c.hits || 1); h++) {
      if (b.over) break;
      hurtEnemy(run, c.dmg + per + bonus, c.name);
    }
  }
  if (c.draw) drawCards(run, c.draw);
  (c.exhaust ? b.exhaust : b.discard).push(inst);
  return true;
}

// The signature verb: burn a card from hand instead of playing it.
export function kindleCard(run, handIdx) {
  const b = run.battle;
  if (!b || b.over || handIdx < 0 || handIdx >= b.hand.length) return false;
  const inst = b.hand[handIdx];
  const c = cardDef(inst);
  b.hand.splice(handIdx, 1);
  run.stats.kindled++;
  const burn = (c.burn || 1) + b.kindlePlus;
  b.heat = Math.min(10, b.heat + 1);
  run.fx.push({ kind: 'kindle', name: c.name, n: burn });
  hurtEnemy(run, burn, 'Kindle');
  if (c.kindleDraw && !b.over) drawCards(run, c.kindleDraw);
  b.discard.push(inst);
  run.message = 'Kindled ' + c.name + ': Burn ' + burn + ', Heat ' + b.heat + '.';
  return true;
}

export function enemyIntent(run) {
  const e = run.battle.enemy;
  return e.moves[e.moveIdx % e.moves.length];
}

export function endTurn(run) {
  const b = run.battle;
  if (!b || b.over) return;
  b.discard.push(...b.hand);
  b.hand = [];
  if (overheated(run)) {
    run.hp -= 2;
    run.fx.push({ kind: 'hit', side: 'player', n: 2, label: 'Overheated' });
    b.heat = Math.max(0, b.heat - 2);
    if (run.hp <= 0) { run.hp = 0; b.over = true; run.screen = 'defeat'; return; }
  }
  const move = enemyIntent(run);
  const e = b.enemy;
  e.block = 0;
  if (move.kind === 'attack') {
    let n = move.n + e.strength;
    if (e.weak > 0) n = Math.floor(n * 0.75);
    for (let h = 0; h < (move.hits || 1); h++) hurtPlayer(run, n);
    if (b.over) return;
  } else if (move.kind === 'block') e.block += move.n;
  else if (move.kind === 'buff') e.strength += move.n;
  else if (move.kind === 'debuff') b.heat = Math.max(0, b.heat - 2);
  if (e.weak > 0) e.weak--;
  e.moveIdx++;
  b.turn++;
  b.block = has(run, 'tallowskin') ? 4 : 0;
  b.energy = 3 + b.energyNext;
  b.energyNext = 0;
  drawCards(run, 5);
  run.message = 'Turn ' + b.turn + '. The candle holds.';
}

function winBattle(run) {
  const b = run.battle;
  b.over = true;
  b.won = true;
  run.stats.battles++;
  const gold = (b.kind === 'boss' ? 0 : b.kind === 'elite' ? 55 : 28)
    + Math.floor(run.rng() * 12) + (has(run, 'coinpurse') ? 25 : 0);
  run.gold += gold;
  run.fx.push({ kind: 'win', n: gold });
  if (b.kind === 'boss') { run.screen = 'victory'; return; }
  const pool = shuffle(run.rng, REWARD_POOL);
  const rareChance = b.kind === 'elite' ? 0.5 : 0.18;
  const choices = [];
  for (const id of pool) {
    if (choices.length >= 3) break;
    if (CARDS[id].rarity === 'rare' && run.rng() > rareChance && choices.length < 2) continue;
    choices.push(id);
  }
  run.reward = { cards: choices, gold, relic: b.kind === 'elite' ? pickRelic(run) : null };
  run.screen = 'reward';
}

function pickRelic(run) {
  const left = Object.keys(RELICS).filter(r => !run.relics.includes(r));
  return left.length ? pick(run.rng, left) : null;
}

export function takeReward(run, idx) {
  if (idx >= 0 && run.reward.cards[idx]) run.deck.push({ id: run.reward.cards[idx], up: false });
  if (run.reward.relic) gainRelic(run, run.reward.relic);
  run.reward = null;
  advanceMap(run);
}

export function gainRelic(run, id) {
  if (run.relics.includes(id)) return;
  run.relics.push(id);
  if (id === 'longcandle') { run.maxHp += 14; run.hp = Math.min(run.maxHp, run.hp + 14); }
}

export function enterNode(run, nodeId) {
  const node = run.map[nodeId];
  run.at = nodeId;
  node.done = true;
  if (node.kind === 'battle' || node.kind === 'elite' || node.kind === 'boss') {
    startBattle(run, node.kind);
  } else if (node.kind === 'rest') {
    run.screen = 'rest';
  } else if (node.kind === 'shop') {
    const cards = shuffle(run.rng, REWARD_POOL).slice(0, 3)
      .map(id => ({ id, price: CARDS[id].rarity === 'rare' ? 130 : CARDS[id].rarity === 'uncommon' ? 85 : 55, sold: false }));
    run.shop = { cards, relic: pickRelic(run), relicPrice: 150, healPrice: 40 };
    run.screen = 'shop';
  }
}

export function advanceMap(run) {
  const node = run.map[run.at];
  run.reachable = node ? node.next : [0, 1, 2];
  run.screen = 'map';
  run.battle = null;
}

export function restHeal(run) {
  run.hp = Math.min(run.maxHp, run.hp + Math.round(run.maxHp * 0.35));
  advanceMap(run);
}

export function restUpgrade(run, deckIdx) {
  const c = run.deck[deckIdx];
  if (c && !c.up) { c.up = true; advanceMap(run); return true; }
  return false;
}

export function shopBuy(run, what, idx) {
  const s = run.shop;
  if (what === 'card') {
    const item = s.cards[idx];
    if (!item || item.sold || run.gold < item.price) return false;
    run.gold -= item.price;
    item.sold = true;
    run.deck.push({ id: item.id, up: false });
    return true;
  }
  if (what === 'relic' && s.relic && run.gold >= s.relicPrice) {
    run.gold -= s.relicPrice;
    gainRelic(run, s.relic);
    s.relic = null;
    return true;
  }
  if (what === 'heal' && run.gold >= s.healPrice && run.hp < run.maxHp) {
    run.gold -= s.healPrice;
    run.hp = Math.min(run.maxHp, run.hp + 20);
    return true;
  }
  return false;
}
