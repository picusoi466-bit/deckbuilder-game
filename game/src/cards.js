// Card definitions. Effects are plain data; battle.js interprets them.
// Fields: dmg, hits, aoe, block, blockPerCard, draw, energy, vuln, weak,
// burn, str, heal, exhaust, retain, scaleVuln (bonus dmg per Vulnerable).
export const CARDS = {
  toll:        { name: 'Toll', cost: 1, type: 'attack', rarity: 'starter', glyph: '🔔', dmg: 6, text: 'Deal 6 damage.' },
  ward:        { name: 'Ward', cost: 1, type: 'skill', rarity: 'starter', glyph: '🛡', block: 5, text: 'Gain 5 Block.' },
  first_peal:  { name: 'First Peal', cost: 1, type: 'attack', rarity: 'starter', glyph: '✦', dmg: 4, aoe: true, vuln: 1, text: 'Deal 4 damage to ALL enemies. Apply 1 Vulnerable.' },

  cinder_jab:  { name: 'Cinder Jab', cost: 0, type: 'attack', rarity: 'common', glyph: '✧', dmg: 4, text: 'Deal 4 damage.' },
  ember_guard: { name: 'Ember Guard', cost: 1, type: 'skill', rarity: 'common', glyph: '♨', block: 8, text: 'Gain 8 Block.' },
  kindling:    { name: 'Kindling Strike', cost: 1, type: 'attack', rarity: 'common', glyph: '🪵', dmg: 9, text: 'Deal 9 damage.' },
  soot_veil:   { name: 'Soot Veil', cost: 1, type: 'skill', rarity: 'common', glyph: '☁', block: 6, weak: 1, text: 'Gain 6 Block. Apply 1 Weak.' },
  ash_step:    { name: 'Ash Step', cost: 1, type: 'skill', rarity: 'common', glyph: '➤', draw: 2, text: 'Draw 2 cards.' },
  bell_rope:   { name: 'Bell Rope', cost: 0, type: 'skill', rarity: 'common', glyph: '♩', energy: 1, draw: 1, exhaust: true, text: 'Gain 1 Energy. Draw 1 card. Exhaust.' },
  spark_volley:{ name: 'Spark Volley', cost: 1, type: 'attack', rarity: 'common', glyph: '✺', dmg: 3, hits: 3, text: 'Deal 3 damage 3 times.' },
  iron_chime:  { name: 'Iron Chime', cost: 1, type: 'skill', rarity: 'common', glyph: '⬟', blockPerCard: 3, text: 'Gain 3 Block for each card in your hand.' },
  brand:       { name: 'Pyre Brand', cost: 1, type: 'attack', rarity: 'common', glyph: '♨', dmg: 5, burn: 2, text: 'Deal 5 damage. Apply 2 Burn.' },

  resonant:    { name: 'Resonant Toll', cost: 1, type: 'attack', rarity: 'uncommon', glyph: '◎', dmg: 5, blockAsDmg: true, text: 'Deal 5 damage, plus damage equal to your Block.' },
  funeral:     { name: 'Funeral Peal', cost: 1, type: 'attack', rarity: 'uncommon', glyph: '†', dmg: 8, vuln: 2, text: 'Deal 8 damage. Apply 2 Vulnerable.' },
  guard_echo:  { name: 'Guard Echo', cost: 1, type: 'skill', rarity: 'uncommon', glyph: '◐', block: 11, retain: true, text: 'Retain. Gain 11 Block.' },
  stoke:       { name: 'Stoke the Fire', cost: 1, type: 'power', rarity: 'uncommon', glyph: '♜', str: 2, exhaust: true, text: 'Gain 2 Strength. Exhaust.' },
  double_toll: { name: 'Double Toll', cost: 1, type: 'attack', rarity: 'uncommon', glyph: '♫', dmg: 5, hits: 2, text: 'Deal 5 damage twice.' },
  ash_harvest: { name: 'Ash Harvest', cost: 1, type: 'attack', rarity: 'uncommon', glyph: '☾', dmg: 7, draw: 1, text: 'Deal 7 damage. Draw 1 card.' },
  sanctuary:   { name: 'Sanctuary', cost: 1, type: 'skill', rarity: 'uncommon', glyph: '✚', heal: 6, block: 4, exhaust: true, text: 'Heal 6 HP. Gain 4 Block. Exhaust.' },
  tolling_wave:{ name: 'Tolling Wave', cost: 1, type: 'attack', rarity: 'uncommon', glyph: '≋', dmg: 7, aoe: true, weak: 1, text: 'Deal 7 damage to ALL enemies. Apply 1 Weak.' },
  ember_heart: { name: 'Ember Heart', cost: 0, type: 'skill', rarity: 'uncommon', glyph: '♥', energy: 2, exhaust: true, text: 'Gain 2 Energy. Exhaust.' },

  ninth_bell:  { name: 'The Ninth Bell', cost: 2, type: 'attack', rarity: 'rare', glyph: '🔔', dmg: 19, text: 'Deal 19 damage. The tower answers.' },
  inferno:     { name: 'Inferno Chorus', cost: 2, type: 'attack', rarity: 'rare', glyph: '☄', dmg: 12, aoe: true, burn: 2, text: 'Deal 12 damage to ALL enemies. Apply 2 Burn.' },
  eternal:     { name: 'Eternal Resonance', cost: 1, type: 'power', rarity: 'rare', glyph: '∞', str: 3, exhaust: true, text: 'Gain 3 Strength. Exhaust.' },
  phoenix_ward:{ name: 'Phoenix Ward', cost: 2, type: 'skill', rarity: 'rare', glyph: '🕊', block: 20, heal: 4, text: 'Gain 20 Block. Heal 4 HP.' },
  cascade:     { name: 'Cascade of Tolls', cost: 1, type: 'skill', rarity: 'rare', glyph: '♬', draw: 3, energy: 1, exhaust: true, text: 'Draw 3 cards. Gain 1 Energy. Exhaust.' },
  judgment:    { name: 'Judgment Toll', cost: 2, type: 'attack', rarity: 'rare', glyph: '⚖', dmg: 10, scaleVuln: 6, text: 'Deal 10 damage, plus 6 for each Vulnerable on the target.' },
};

export const REWARD_POOL = Object.keys(CARDS).filter((id) => CARDS[id].rarity !== 'starter');

// A card instance: { id, up } where up = upgraded at a rest site.
export function cardDef(inst) {
  const base = CARDS[inst.id];
  if (!inst.up) return { ...base, id: inst.id, up: false };
  const d = { ...base, id: inst.id, up: true, name: base.name + '+' };
  if (d.dmg) d.dmg += 3;
  if (d.block) d.block += 3;
  if (d.draw) d.draw += 1;
  if (d.heal) d.heal += 3;
  d.text = d.text.replace(/\d+/, (n) => String(Number(n) + 3));
  return d;
}

export function rollRewardCards(rng, count = 3) {
  const picked = [];
  let guard = 0;
  while (picked.length < count && guard++ < 200) {
    const roll = rng.next();
    const rarity = roll < 0.12 ? 'rare' : roll < 0.45 ? 'uncommon' : 'common';
    const pool = REWARD_POOL.filter((id) => CARDS[id].rarity === rarity && !picked.includes(id));
    if (pool.length) picked.push(rng.pick(pool));
  }
  return picked;
}

export const POTIONS = {
  flask: { name: 'Fire Flask', glyph: '🧪', text: 'Deal 12 damage to a random enemy.', price: 45 },
  tonic: { name: 'Guard Tonic', glyph: '⚗', text: 'Gain 12 Block.', price: 40 },
  draught: { name: 'Ember Draught', glyph: '🍶', text: 'Gain 2 Energy.', price: 50 },
};
