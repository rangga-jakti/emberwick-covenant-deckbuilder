// Emberwick Covenant content: every card, enemy and relic in one table.
// Cards are declarative: the engine reads these fields, so a new card is a
// new row, never new code. Text is at most two short keyword lines, sized
// to stay readable in a judging thumbnail.
//
// The design spine is KINDLE: any card in hand can be kindled (burned)
// instead of played. Kindling deals its Burn value to the enemy and raises
// Heat by 1. At Heat 6+ you are OVERHEATED: attacks hit +3, card edges
// crack with fire, and the candle bites you for 2 HP each turn end.
// Some cards are built to be kindled (fat Burn, kindle riders), some only
// pay off while overheated, so the discard pile is a weapon, not a bin.

export const CARDS = {
  // ---- starter deck ----
  strike:   { name: 'Wick Strike', cost: 1, type: 'attack', rarity: 'starter', icon: 'sword',
              dmg: 7, burn: 2, text: ['Deal 7 damage.'] },
  guard:    { name: 'Tallow Guard', cost: 1, type: 'skill', rarity: 'starter', icon: 'shield',
              block: 8, burn: 2, text: ['Gain 8 Block.'] },
  dart:     { name: 'Ember Dart', cost: 0, type: 'attack', rarity: 'starter', icon: 'flame',
              dmg: 4, burn: 3, text: ['Deal 4 damage.', 'Kindle: Burn 3.'] },
  // ---- commons ----
  slash:    { name: 'Cinder Slash', cost: 1, type: 'attack', rarity: 'common', icon: 'sword',
              dmg: 9, burn: 2, text: ['Deal 9 damage.'] },
  wall:     { name: 'Wax Wall', cost: 1, type: 'skill', rarity: 'common', icon: 'shield',
              block: 11, burn: 2, text: ['Gain 11 Block.'] },
  flare:    { name: 'Flare Up', cost: 1, type: 'skill', rarity: 'common', icon: 'flame',
              heat: 3, burn: 1, text: ['Gain 3 Heat.'] },
  snuff:    { name: 'Snuff', cost: 0, type: 'skill', rarity: 'common', icon: 'moon',
              heatDown: 3, block: 4, burn: 1, text: ['Lose 3 Heat.', 'Gain 4 Block.'] },
  tinder:   { name: 'Tinder Bundle', cost: 0, type: 'skill', rarity: 'common', icon: 'leaf',
              burn: 7, exhaust: true, text: ['Kindle: Burn 7.', 'Exhaust.'] },
  jab:      { name: 'Soot Jab', cost: 0, type: 'attack', rarity: 'common', icon: 'sword',
              dmg: 3, draw: 1, burn: 1, text: ['Deal 3 damage.', 'Draw 1 card.'] },
  melt:     { name: 'Meltwater', cost: 1, type: 'skill', rarity: 'common', icon: 'drop',
              heal: 5, burn: 1, exhaust: true, text: ['Heal 5 HP.', 'Exhaust.'] },
  // ---- uncommons: kindle and heat synergy ----
  brand:    { name: 'Kindlebrand', cost: 1, type: 'attack', rarity: 'uncommon', icon: 'flame',
              dmg: 6, burn: 6, kindleDraw: 1, text: ['Deal 6 damage.', 'Kindle: Burn 6, draw 1.'] },
  seal:     { name: 'Wax Seal', cost: 1, type: 'skill', rarity: 'uncommon', icon: 'seal',
              block: 7, energyNext: 1, burn: 4, text: ['Gain 7 Block.', 'Next turn: +1 Energy.'] },
  pyre:     { name: 'Little Pyre', cost: 2, type: 'attack', rarity: 'uncommon', icon: 'flame',
              dmg: 8, dmgPerHeat: 2, burn: 2, text: ['Deal 8 + 2 per Heat.'] },
  overdrive:{ name: 'Overdrive Wick', cost: 1, type: 'power', rarity: 'uncommon', icon: 'sun',
              strength: 2, burn: 2, text: ['Gain 2 Strength.'] },
  ashveil:  { name: 'Ash Veil', cost: 1, type: 'skill', rarity: 'uncommon', icon: 'moon',
              weak: 2, block: 5, burn: 3, text: ['Enemy Weak 2.', 'Gain 5 Block.'] },
  crackle:  { name: 'Crackle', cost: 1, type: 'attack', rarity: 'uncommon', icon: 'bolt',
              dmg: 5, hits: 2, burn: 3, text: ['Deal 5 damage twice.'] },
  // ---- rares: run-defining ----
  inferno:  { name: 'Covenant Inferno', cost: 3, type: 'attack', rarity: 'rare', icon: 'sun',
              dmg: 16, dmgPerHeat: 3, burn: 4, text: ['Deal 16 + 3 per Heat.'] },
  phoenix:  { name: 'Phoenix Tallow', cost: 2, type: 'skill', rarity: 'rare', icon: 'flame',
              heal: 12, heat: 2, burn: 5, exhaust: true, text: ['Heal 12, gain 2 Heat.', 'Exhaust.'] },
  second:   { name: 'Second Flame', cost: 1, type: 'power', rarity: 'rare', icon: 'seal',
              kindlePlus: 3, burn: 2, text: ['Kindle Burn +3', 'this battle.'] },
  bulwark:  { name: 'Reliquary Bulwark', cost: 2, type: 'skill', rarity: 'rare', icon: 'shield',
              block: 18, draw: 1, burn: 3, text: ['Gain 18 Block.', 'Draw 1 card.'] },
};

// Upgrade (+): one clear number grows, shown in green on the card.
export const UPGRADES = {
  strike: { dmg: 10 }, guard: { block: 11 }, dart: { dmg: 6, burn: 5 },
  slash: { dmg: 12 }, wall: { block: 15 }, flare: { heat: 5 },
  snuff: { block: 7 }, tinder: { burn: 10 }, jab: { dmg: 5 },
  melt: { heal: 8 }, brand: { dmg: 9, burn: 9 }, seal: { block: 10 },
  pyre: { dmg: 12 }, overdrive: { strength: 3 }, ashveil: { weak: 3, block: 8 },
  crackle: { dmg: 7 }, inferno: { dmg: 22 }, phoenix: { heal: 18 },
  second: { kindlePlus: 5 }, bulwark: { block: 24 },
};

export function cardDef(inst) {
  const base = CARDS[inst.id];
  if (!inst.up) return base;
  return { ...base, ...(UPGRADES[inst.id] || {}), name: base.name + '+' };
}

export const STARTER_DECK = [
  'strike', 'strike', 'strike', 'strike',
  'guard', 'guard', 'guard', 'guard',
  'dart', 'dart',
];

export const REWARD_POOL = [
  'slash', 'wall', 'flare', 'snuff', 'tinder', 'jab', 'melt',
  'brand', 'seal', 'pyre', 'overdrive', 'ashveil', 'crackle',
  'inferno', 'phoenix', 'second', 'bulwark',
];

// Enemies: big silhouettes with a readable intent cycle. Each move is
// attack / block / buff / debuff, shown over the enemy before it acts.
export const ENEMIES = {
  moth:    { name: 'Gloom Moth', hp: 34, hue: 265, shape: 'moth',
             moves: [{ kind: 'attack', n: 7 }, { kind: 'attack', n: 5, hits: 2 }, { kind: 'buff', n: 2 }] },
  acolyte: { name: 'Cold Acolyte', hp: 42, hue: 210, shape: 'hood',
             moves: [{ kind: 'attack', n: 9 }, { kind: 'block', n: 10 }, { kind: 'attack', n: 12 }] },
  golem:   { name: 'Wax Golem', hp: 58, hue: 38, shape: 'golem',
             moves: [{ kind: 'block', n: 12 }, { kind: 'attack', n: 13 }, { kind: 'attack', n: 8 }] },
  hound:   { name: 'Soot Hound', hp: 38, hue: 350, shape: 'hound',
             moves: [{ kind: 'attack', n: 6, hits: 2 }, { kind: 'attack', n: 10 }, { kind: 'debuff', n: 1 }] },
  keeper:  { name: 'Bell Keeper', hp: 66, hue: 160, shape: 'hood',
             moves: [{ kind: 'attack', n: 11 }, { kind: 'buff', n: 3 }, { kind: 'attack', n: 8, hits: 2 }] },
  widow:   { name: 'Ash Widow', hp: 52, hue: 300, shape: 'moth',
             moves: [{ kind: 'debuff', n: 1 }, { kind: 'attack', n: 14 }, { kind: 'block', n: 14 }] },
  boss:    { name: 'THE UNLIT SAINT', hp: 132, hue: 275, shape: 'saint',
             moves: [{ kind: 'attack', n: 15 }, { kind: 'block', n: 18 },
                     { kind: 'attack', n: 9, hits: 3 }, { kind: 'buff', n: 3 },
                     { kind: 'attack', n: 21 }] },
};

export const RELICS = {
  brasswick: { name: 'Brass Wick', icon: 'flame', text: 'Start each battle at 2 Heat.' },
  tallowskin:{ name: 'Tallow Skin', icon: 'shield', text: 'Gain 4 Block each turn.' },
  coinpurse: { name: 'Pilgrim Purse', icon: 'seal', text: '+25 gold after each battle.' },
  longcandle:{ name: 'Long Candle', icon: 'sun', text: '+14 max HP, heal 14.' },
  ashheart:  { name: 'Ash Heart', icon: 'flame', text: 'Kindle Burn +2, always.' },
  sparewick: { name: 'Spare Wick', icon: 'bolt', text: '+1 Energy on turn 1.' },
};
