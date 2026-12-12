// Headless playtest: a greedy bot plays full runs through the engine.
// Proves the map is traversable, battles terminate, rewards/rest/shop
// work, and a sensible player can actually light the Saint.
// Run: node playtest.js

import {
  advanceMap, endTurn, enterNode, kindleCard, newRun, playCard,
  restHeal, shopBuy, takeReward,
} from './game/src/engine.js';
import { cardDef } from './game/src/data.js';

function botBattle(run) {
  let guard = 0;
  while (run.screen === 'battle' && guard++ < 300) {
    const b = run.battle;
    let acted = true;
    while (acted && run.screen === 'battle') {
      acted = false;
      // Kindle fat-Burn cards when Heat is low; play the rest by value.
      const kindleIdx = b.hand.findIndex(c => (cardDef(c).burn || 0) >= 6 && b.heat < 6);
      if (kindleIdx >= 0) { kindleCard(run, kindleIdx); acted = true; continue; }
      let best = -1, bestScore = -1;
      b.hand.forEach((inst, i) => {
        const c = cardDef(inst);
        if (c.cost > b.energy) return;
        const score = (c.dmg || 0) * (c.hits || 1) + (c.block || 0) + (c.heal || 0)
          + (c.strength || 0) * 6 + (c.heat || 0) * 2 - c.cost;
        if (score > bestScore) { bestScore = score; best = i; }
      });
      if (best >= 0 && bestScore > 0) { playCard(run, best); acted = true; }
    }
    if (run.screen === 'battle') endTurn(run);
  }
  if (guard >= 300) throw new Error('battle did not terminate');
}

function botRun(seed) {
  const run = newRun(seed);
  run.screen = 'map';
  let guard = 0;
  while (!['victory', 'defeat'].includes(run.screen) && guard++ < 60) {
    if (run.screen === 'map') {
      const choices = run.reachable.map(id => run.map[id]);
      const prefer = run.hp < 30
        ? ['rest', 'shop', 'battle', 'elite', 'boss']
        : ['elite', 'battle', 'shop', 'rest', 'boss'];
      const node = prefer.map(k => choices.find(n => n.kind === k)).find(Boolean) || choices[0];
      enterNode(run, node.id);
    } else if (run.screen === 'battle') botBattle(run);
    else if (run.screen === 'reward') takeReward(run, 0);
    else if (run.screen === 'rest') restHeal(run);
    else if (run.screen === 'shop') {
      shopBuy(run, 'card', 0);
      if (run.hp < 45) shopBuy(run, 'heal');
      advanceMap(run);
    } else throw new Error('unknown screen ' + run.screen);
  }
  return run;
}

let wins = 0;
const N = 60;
for (let seed = 1; seed <= N; seed++) {
  const run = botRun(seed * 7919);
  if (run.screen === 'victory') wins++;
  if (!['victory', 'defeat'].includes(run.screen)) {
    throw new Error(`seed ${seed} ended on ${run.screen}`);
  }
}
console.log(`playtest: ${N} full runs, bot won ${wins} (${Math.round(wins / N * 100)}%)`);
if (wins === 0) throw new Error('bot never wins: game is unfair or broken');
if (wins === N) throw new Error('bot always wins: game has no teeth');
console.log('playtest OK');
