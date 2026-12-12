// Run state: the climber, their deck/relics/gold, and the tower map.
import { Rng } from './rng.js';
import { RELICS } from './relics.js';

// Navigation hooks, wired up by main.js so renderers stay decoupled.
export const nav = { go: () => {}, rerender: () => {} };

export const G = {
  screen: 'title',
  seed: 'emberfall',
  rng: new Rng('emberfall'),
  hp: 72, maxHp: 72, gold: 99,
  deck: [], relics: [], potions: [],
  map: [], current: null, visited: [],
  battle: null, reward: null, shop: null, event: null,
  startedAt: 0, floorsClimbed: 0, battlesWon: 0,
  message: '',
};

export function newRun(seed) {
  G.seed = seed || 'ember-' + Math.floor(Math.random() * 99999);
  G.rng = new Rng(G.seed);
  G.hp = 72; G.maxHp = 72; G.gold = 99;
  G.deck = [
    ...Array.from({ length: 5 }, () => ({ id: 'toll', up: false })),
    ...Array.from({ length: 4 }, () => ({ id: 'ward', up: false })),
    { id: 'first_peal', up: false },
  ];
  G.relics = [];
  G.potions = ['flask'];
  G.map = genMap(G.rng);
  G.current = null;
  G.visited = [];
  G.battle = null; G.reward = null; G.shop = null; G.event = null;
  G.startedAt = Date.now();
  G.floorsClimbed = 0; G.battlesWon = 0;
  G.message = '';
  return G;
}

const FLOOR_TYPES = [
  ['battle'],
  ['battle', 'battle', 'event'],
  ['battle', 'shop', 'battle', 'event'],
  ['elite', 'battle', 'rest'],
  ['battle', 'event', 'battle', 'shop'],
  ['elite', 'rest', 'battle'],
  ['rest'],
  ['boss'],
];

// 7 floors of branching rooms, crowned by the boss. Nodes carry x in 0..100
// for rendering; edges point at node ids on the floor above.
export function genMap(rng) {
  const floors = [];
  FLOOR_TYPES.forEach((types, floor) => {
    const count = floor === 7 || floor === 6 ? 1 : floor === 0 ? 3 : rng.int(3, 4);
    const nodes = [];
    for (let i = 0; i < count; i++) {
      const x = count === 1 ? 50 : 14 + (72 * i) / (count - 1) + rng.int(-4, 4);
      nodes.push({
        id: `f${floor}n${i}`, floor, x,
        type: floor === 0 ? 'battle' : rng.pick(types),
        next: [],
      });
    }
    floors.push(nodes);
  });
  for (let floor = 0; floor < floors.length - 1; floor++) {
    const above = floors[floor + 1];
    for (const node of floors[floor]) {
      const sorted = [...above].sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.next.push(sorted[0].id);
      if (above.length > 1 && rng.chance(0.55)) node.next.push(sorted[1].id);
      node.next = [...new Set(node.next)];
    }
    // Every room above must be reachable from somewhere below.
    for (const up of above) {
      if (!floors[floor].some((n) => n.next.includes(up.id))) {
        const nearest = [...floors[floor]].sort((a, b) => Math.abs(a.x - up.x) - Math.abs(b.x - up.x))[0];
        nearest.next.push(up.id);
      }
    }
  }
  return floors;
}

export function nodeById(id) {
  for (const floor of G.map) for (const node of floor) if (node.id === id) return node;
  return null;
}

export function reachableIds() {
  if (!G.current) return G.map[0].map((n) => n.id);
  const cur = nodeById(G.current);
  return cur ? cur.next : [];
}

export function hasRelic(id) { return G.relics.includes(id); }

export function gainRelic(id) {
  if (hasRelic(id)) return;
  G.relics.push(id);
  if (id === 'ember_heart') { G.maxHp += 10; G.hp = Math.min(G.maxHp, G.hp + 10); }
}

export function heal(amount) {
  G.hp = Math.min(G.maxHp, G.hp + amount);
}

export function runStats() {
  const secs = Math.max(0, Math.floor((Date.now() - G.startedAt) / 1000));
  return {
    floors: G.floorsClimbed,
    battles: G.battlesWon,
    cards: G.deck.length,
    relics: G.relics.length,
    gold: G.gold,
    hp: `${Math.max(0, G.hp)}/${G.maxHp}`,
    time: `${Math.floor(secs / 60)}m ${String(secs % 60).padStart(2, '0')}s`,
    seed: G.seed,
  };
}

export { RELICS };
