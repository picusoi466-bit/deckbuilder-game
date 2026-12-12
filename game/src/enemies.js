// Enemy definitions: silhouette shape, palette and an intent cycle.
// Intent kinds: attack (dmg x hits), defend (block), buff (strength),
// debuff (weak/vuln on player), burn (burn on player).
export const ENEMIES = {
  ash_imp:      { name: 'Ash Imp', hp: [24, 30], shape: 'imp', hue: '#ff7a3c',
    intents: [{ kind: 'attack', dmg: 6 }, { kind: 'attack', dmg: 4, hits: 2 }, { kind: 'defend', block: 6 }] },
  cinder_hound: { name: 'Cinder Hound', hp: [30, 38], shape: 'hound', hue: '#e84e2b',
    intents: [{ kind: 'attack', dmg: 8 }, { kind: 'buff', str: 2 }, { kind: 'attack', dmg: 5, hits: 2 }] },
  soot_acolyte: { name: 'Soot Acolyte', hp: [26, 34], shape: 'acolyte', hue: '#9b7ede',
    intents: [{ kind: 'debuff', weak: 1 }, { kind: 'attack', dmg: 7 }, { kind: 'defend', block: 8 }] },
  bell_wraith:  { name: 'Bell Wraith', hp: [34, 42], shape: 'wraith', hue: '#7fd4c1',
    intents: [{ kind: 'attack', dmg: 9 }, { kind: 'burn', burn: 2 }, { kind: 'attack', dmg: 12 }] },
  furnace_knight:{ name: 'Furnace Knight', hp: [48, 58], shape: 'knight', hue: '#ffb03c',
    intents: [{ kind: 'defend', block: 12 }, { kind: 'attack', dmg: 11 }, { kind: 'attack', dmg: 6, hits: 2 }] },
  ember_witch:  { name: 'Ember Witch', hp: [38, 46], shape: 'witch', hue: '#ff5d8f',
    intents: [{ kind: 'burn', burn: 3 }, { kind: 'attack', dmg: 8 }, { kind: 'debuff', vuln: 1 }] },
  roof_gargoyle:{ name: 'Roof Gargoyle', hp: [44, 54], shape: 'gargoyle', hue: '#8fa3b8',
    intents: [{ kind: 'attack', dmg: 10 }, { kind: 'defend', block: 10 }, { kind: 'buff', str: 2 }] },
  choir_husk:   { name: 'Choir Husk', hp: [28, 36], shape: 'husk', hue: '#d8c26a',
    intents: [{ kind: 'attack', dmg: 5, hits: 2 }, { kind: 'debuff', weak: 1 }, { kind: 'attack', dmg: 9 }] },
  pyre_inquisitor:{ name: 'Pyre Inquisitor', hp: [86, 96], shape: 'inquisitor', hue: '#ff3c3c', elite: true,
    intents: [{ kind: 'attack', dmg: 13 }, { kind: 'burn', burn: 3 }, { kind: 'attack', dmg: 7, hits: 3 }, { kind: 'buff', str: 2 }] },
  ninth_warden: { name: 'Warden of the Ninth Bell', hp: [150, 150], shape: 'bell', hue: '#ffd23c', boss: true,
    intents: [{ kind: 'attack', dmg: 15 }, { kind: 'defend', block: 16 }, { kind: 'attack', dmg: 8, hits: 3 }, { kind: 'debuff', vuln: 1 }, { kind: 'buff', str: 3 }] },
};

export const NORMAL_ENEMIES = Object.keys(ENEMIES).filter((id) => !ENEMIES[id].elite && !ENEMIES[id].boss);

// Encounter table by floor: early floors are gentler, later floors pair up.
export function rollEncounter(rng, floor, kind) {
  if (kind === 'boss') return ['ninth_warden'];
  if (kind === 'elite') return ['pyre_inquisitor'];
  const early = ['ash_imp', 'soot_acolyte', 'choir_husk', 'cinder_hound'];
  if (floor <= 1) return [rng.pick(early)];
  if (floor <= 3) return rng.chance(0.45) ? [rng.pick(early), rng.pick(early)] : [rng.pick(NORMAL_ENEMIES)];
  return rng.chance(0.65)
    ? [rng.pick(NORMAL_ENEMIES), rng.pick(NORMAL_ENEMIES)]
    : [rng.pick(['furnace_knight', 'ember_witch', 'roof_gargoyle', 'bell_wraith'])];
}
