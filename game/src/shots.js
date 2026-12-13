// Deterministic screenshot scenes (?shot=cover|map|reward|boss).
// Each stages a real run state through the engine, so every screenshot is
// a genuine render of the game's own code at its densest moment.

import { advanceMap, enterNode, newRun, startBattle } from './engine.js';

export function stageShot(name) {
  const run = newRun(12);
  run.relics = ['brasswick', 'ashheart', 'tallowskin'];
  run.gold = 148;
  run.deck.push(
    { id: 'brand', up: true }, { id: 'pyre', up: false },
    { id: 'inferno', up: false }, { id: 'seal', up: false },
  );
  if (name === 'map') {
    run.screen = 'map';
    run.at = 1;
    run.map[1].done = true;
    run.map[4].done = true;
    run.at = 4;
    run.reachable = run.map[4].next;
    run.hp = 54;
    return { run, ui: {} };
  }
  if (name === 'reward') {
    run.screen = 'reward';
    run.hp = 47;
    run.reward = { cards: ['inferno', 'brand', 'bulwark'], gold: 41, relic: 'longcandle' };
    return { run, ui: {} };
  }
  // cover and boss: mid-battle, overheated, kindle sparks in the air.
  run.at = name === 'boss' ? 12 : 7;
  startBattle(run, name === 'boss' ? 'boss' : 'elite');
  const b = run.battle;
  run.hp = name === 'boss' ? 38 : 51;
  b.enemy.hp = Math.round(b.enemy.maxHp * (name === 'boss' ? 0.46 : 0.58));
  b.enemy.block = 9;
  b.enemy.weak = 2;
  b.turn = name === 'boss' ? 6 : 4;
  b.heat = 8; // overheated: burning frame, cracked card edges
  b.energy = 3;
  b.block = 11;
  b.strength = 2;
  b.hand = [
    { id: 'inferno', up: false }, { id: 'brand', up: true },
    { id: 'pyre', up: true }, { id: 'wall', up: false },
    { id: 'tinder', up: false }, { id: 'crackle', up: false },
  ];
  b.draw = run.deck.slice(0, 6).map(c => ({ ...c }));
  b.discard = run.deck.slice(6, 11).map(c => ({ ...c }));
  run.message = 'Kindled Kindlebrand+: Burn 11, Heat 8. OVERHEATED.';
  const sparks = [];
  for (let i = 0; i < 42; i++) {
    const f = i / 42;
    sparks.push({
      x: 470 + f * 400 + Math.sin(i * 2.4) * 26,
      y: 470 - f * 190 + Math.cos(i * 1.9) * 30,
      r: 2 + (i % 4),
    });
  }
  const ui = {
    hoverCard: 0,
    sparks,
    floaters: [
      { label: '-11 KINDLE', x: 930, y: 196, color: '#ffb347', life: 999 },
      { label: 'OVERHEATED +3', x: 300, y: 112, color: '#ff7a2f', life: 999 },
    ],
  };
  return { run, ui };
}

export function shotFromUrl() {
  const params = new URLSearchParams(location.search);
  const shot = params.get('shot');
  return ['cover', 'map', 'reward', 'boss'].includes(shot) ? shot : null;
}
