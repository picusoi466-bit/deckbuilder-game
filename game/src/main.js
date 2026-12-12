// Boot + screen router. Wires navigation, keyboard play and node entry.
import { G, nav, newRun, nodeById, reachableIds, hasRelic } from './state.js';
import { startBattle, playCard, endTurn } from './battle.js';
import { rollRewardCards } from './cards.js';
import { rollRelicChoices } from './relics.js';
import { renderTitle, renderReward, renderRest, renderShop, renderEvent, renderDeck, renderEnd } from './render-screens.js';
import { renderMap } from './render-map.js';
import { renderBattle } from './render-battle.js';
import { applyShot } from './shots.js';

const root = document.getElementById('app');
const params = new URLSearchParams(location.search);
const seedParam = params.get('seed');
const shotParam = params.get('shot');

function render() {
  document.body.dataset.screen = G.screen;
  switch (G.screen) {
    case 'title': renderTitle(root); break;
    case 'map': renderMap(root); break;
    case 'battle': renderBattle(root); break;
    case 'reward': renderReward(root); break;
    case 'rest': renderRest(root); break;
    case 'shop': renderShop(root); break;
    case 'event': renderEvent(root); break;
    case 'deck': renderDeck(root); break;
    case 'victory': renderEnd(root, true); break;
    case 'defeat': renderEnd(root, false); break;
    default: renderTitle(root);
  }
}

nav.go = (screen) => {
  if (screen === 'restart') {
    newRun(seedParam || undefined);
    G.screen = 'title';
  } else {
    G.screen = screen;
  }
  render();
};
nav.rerender = render;

nav.enterNode = (id) => {
  if (!reachableIds().includes(id)) return;
  const node = nodeById(id);
  G.current = id;
  G.visited.push(id);
  G.floorsClimbed = Math.max(G.floorsClimbed, node.floor + 1);
  G.message = '';
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    startBattle(node.type, node.floor);
    nav.go('battle');
  } else if (node.type === 'rest') nav.go('rest');
  else if (node.type === 'shop') { G.shop = null; nav.go('shop'); }
  else { G.event = null; nav.go('event'); }
};

nav.afterBattle = () => {
  const b = G.battle;
  if (!b) { nav.go('map'); return; }
  if (!b.won) { nav.go('defeat'); return; }
  if (b.kind === 'boss') { nav.go('victory'); return; }
  let gold = b.kind === 'elite' ? G.rng.int(55, 80) : G.rng.int(18, 38) + b.floor * 3;
  if (hasRelic('tollkeepers_coin')) gold = Math.floor(gold * 1.4);
  G.gold += gold;
  let potion = null;
  if (G.potions.length < 3 && G.rng.chance(0.35)) {
    potion = G.rng.pick(['flask', 'tonic', 'draught']);
    G.potions.push(potion);
  }
  G.reward = {
    gold, potion, kind: b.kind,
    cards: rollRewardCards(G.rng, 3),
    relicChoices: b.kind === 'elite' ? rollRelicChoices(G.rng, G.relics, 3) : null,
  };
  G.battle = null;
  nav.go('reward');
};

document.addEventListener('keydown', (event) => {
  if (G.screen === 'title' && (event.key === 'Enter' || event.key === ' ')) {
    event.preventDefault();
    nav.go('map');
    return;
  }
  if (G.screen !== 'battle' || !G.battle) return;
  if (event.key >= '1' && event.key <= '9') {
    playCard(Number(event.key) - 1);
  } else if (event.key === 'e' || event.key === 'E' || event.key === ' ') {
    event.preventDefault();
    if (G.battle.over) nav.afterBattle();
    else endTurn();
  } else if (event.key === 'Escape' && G.battle.pendingCard >= 0) {
    G.battle.pendingCard = -1;
    render();
  }
});

// Harmless debug/testing hook: lets automated checks inspect the run.
window.__game = { G, nav, newRun, startBattle, playCard, endTurn };

if (shotParam && applyShot(shotParam, seedParam)) {
  document.body.classList.add('shot-mode');
  render();
} else {
  newRun(seedParam || undefined);
  G.screen = 'title';
  render();
}
