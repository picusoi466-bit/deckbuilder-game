// Screenshot states: ?shot=cover|battle|map|reward jumps to a rich,
// real mid-game render of the same code players use.
import { G, newRun, gainRelic, nodeById } from './state.js';
import { startBattle, floater } from './battle.js';
import { rollRewardCards } from './cards.js';

export function applyShot(shot, seed) {
  newRun(seed || 'emberfall');
  if (shot === 'cover') {
    G.screen = 'title';
    return true;
  }
  // A believable mid-run climber for the other three shots.
  G.hp = 54; G.gold = 187;
  G.deck.push(
    { id: 'funeral', up: false }, { id: 'spark_volley', up: true },
    { id: 'ember_guard', up: false }, { id: 'ash_step', up: false },
    { id: 'stoke', up: false }, { id: 'tolling_wave', up: false },
  );
  gainRelic('brass_clapper');
  gainRelic('ashen_veil');
  gainRelic('cinder_lens');
  G.potions = ['flask', 'tonic'];
  G.floorsClimbed = 3;
  G.battlesWon = 4;

  if (shot === 'map') {
    // Walk a plausible road up to floor 4 so the path reads clearly.
    let node = G.map[0][1] || G.map[0][0];
    G.visited = [node.id];
    for (let floor = 1; floor <= 3; floor++) {
      node = nodeById(node.next[0]);
      G.visited.push(node.id);
    }
    G.current = node.id;
    G.message = 'Two roads up: hunt the elite for a relic, or rest before the boss…';
    G.screen = 'map';
    return true;
  }
  if (shot === 'battle') {
    const b = startBattle('battle', 4);
    // Force a readable two-enemy mid-fight: intents up, statuses on,
    // block raised, damage numbers still hanging in the air.
    if (b.enemies.length === 1) {
      const extra = startBattle('battle', 4).enemies[0];
      b.enemies.push(extra);
    }
    b.turn = 3;
    b.block = 11;
    b.energy = 2;
    b.status.str = 2;
    b.enemies[0].hp = Math.floor(b.enemies[0].maxHp * 0.55);
    b.enemies[0].status.vuln = 2;
    b.enemies[0].status.burn = 3;
    if (b.enemies[1]) {
      b.enemies[1].block = 8;
      b.enemies[1].status.weak = 1;
    }
    b.hand = [
      { id: 'funeral', up: false }, { id: 'ember_guard', up: false },
      { id: 'spark_volley', up: true }, { id: 'ash_step', up: false },
      { id: 'ninth_bell', up: false },
    ];
    b.drawPile = b.drawPile.slice(0, 7);
    b.discard = [{ id: 'toll', up: false }, { id: 'ward', up: false }, { id: 'toll', up: false }];
    b.log = ['Spark Volley crackles across the smoke.', 'The Wraith is Vulnerable — strike now!'];
    floater('-14', 58, 40, 'dmg');
    floater('♨ -3', 79, 36, 'dmg');
    floater('🛡 +11', 10, 34, 'blk');
    G.screen = 'battle';
    return true;
  }
  if (shot === 'reward') {
    const cards = rollRewardCards(G.rng, 3);
    // Guarantee a rarity spread so the draft reads at a glance.
    G.reward = { gold: 64, kind: 'elite', potion: 'draught', relicChoices: null,
      cards: ['inferno', cards.find((c) => c !== 'inferno') || 'double_toll', 'guard_echo'] };
    G.potions.push('draught');
    G.screen = 'reward';
    return true;
  }
  return false;
}
