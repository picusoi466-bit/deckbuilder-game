// Relics: passive run-long effects, hooked in state.js and battle.js.
export const RELICS = {
  ember_heart: { name: 'Ember Heart', glyph: '♥', text: 'Raise max HP by 10 and heal 10.' },
  brass_clapper: { name: 'Brass Clapper', glyph: '♩', text: 'Your first Attack each battle deals +5 damage.' },
  ashen_veil: { name: 'Ashen Veil', glyph: '☁', text: 'Start each battle with 8 Block.' },
  kindling_pouch: { name: 'Kindling Pouch', glyph: '♨', text: 'Gain +1 Energy on the first turn of each battle.' },
  tollkeepers_coin: { name: "Tollkeeper's Coin", glyph: '◉', text: 'Earn 40% more gold from battles.' },
  cinder_lens: { name: 'Cinder Lens', glyph: '◎', text: 'Draw 1 extra card on the first turn of each battle.' },
  iron_bell: { name: 'Iron Bell', glyph: '⬟', text: 'Whenever you play a Skill, gain 2 Block.' },
  phoenix_feather: { name: 'Phoenix Feather', glyph: '🕊', text: 'The first time you would die, revive at 30% HP instead.' },
};

export function rollRelicChoices(rng, owned, count = 3) {
  const pool = Object.keys(RELICS).filter((id) => !owned.includes(id));
  return rng.shuffle(pool).slice(0, count);
}
