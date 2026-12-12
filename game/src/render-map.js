// Branching tower map: floors, room nodes, paths to the boss.
import { G, nav, nodeById, reachableIds } from './state.js';
import { topBar, bindTopBar, esc } from './render-screens.js';
import { sfx } from './audio.js';

export const NODE_META = {
  battle: { icon: '⚔', label: 'Battle' },
  elite: { icon: '☠', label: 'Elite — relic reward' },
  rest: { icon: '✚', label: 'Rest — heal or forge' },
  shop: { icon: '◉', label: 'Shop' },
  event: { icon: '?', label: 'Event — unknown' },
  boss: { icon: '🔔', label: 'BOSS — Warden of the Ninth Bell' },
};

// Map coordinates: x is 0..100 across, y derived from floor (boss at top).
function nodePos(node) {
  const floors = G.map.length;
  return { x: node.x, y: 92 - (node.floor / (floors - 1)) * 84 };
}

export function renderMap(root) {
  const reachable = new Set(reachableIds());
  const visited = new Set(G.visited);
  const edges = [];
  for (const floor of G.map) {
    for (const node of floor) {
      const a = nodePos(node);
      for (const nextId of node.next) {
        const b = nodePos(nodeById(nextId));
        const hot = (G.current === node.id && reachable.has(nextId)) ||
          (visited.has(node.id) && visited.has(nextId));
        edges.push(`<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="map-edge${hot ? ' hot' : ''}"/>`);
      }
    }
  }
  const nodes = G.map.flat().map((node) => {
    const p = nodePos(node);
    const meta = NODE_META[node.type];
    const state = G.current === node.id ? 'current'
      : reachable.has(node.id) ? 'reachable'
      : visited.has(node.id) ? 'visited' : 'locked';
    return `<button class="map-node type-${node.type} ${state}" data-node="${node.id}"
      style="left:${p.x}%;top:${p.y}%" ${state === 'reachable' ? '' : 'disabled'}
      title="Floor ${node.floor + 1}: ${meta.label}${state === 'reachable' ? ' — click to enter' : ''}">
      <span class="node-icon">${meta.icon}</span>
      <span class="node-label">${node.type === 'boss' ? 'BOSS' : meta.label.split(' ')[0]}</span>
    </button>`;
  }).join('');
  const floorLabels = G.map.map((floor, i) => {
    const y = nodePos(floor[0]).y;
    return `<span class="floor-label" style="top:${y}%">${i === G.map.length - 1 ? 'BOSS' : 'Floor ' + (i + 1)}</span>`;
  }).join('');
  const legend = Object.entries(NODE_META)
    .map(([type, m]) => `<span class="legend-item type-${type}"><i>${m.icon}</i>${m.label}</span>`).join('');

  root.innerHTML = `<main class="screen map-screen">${topBar()}
    <div class="map-head">
      <div>
        <h1 class="map-title">🗺 The Burning Tower</h1>
        <p class="map-sub">${G.current
          ? 'Choose your next room — glowing nodes are within reach.'
          : 'Pick a starting room on Floor 1. Every road ends at the Ninth Bell.'}</p>
      </div>
      <div class="map-legend">${legend}</div>
    </div>
    <div class="map-board">
      <svg class="map-paths" viewBox="0 0 100 100" preserveAspectRatio="none">${edges.join('')}</svg>
      ${floorLabels}${nodes}
      ${G.current ? `<span class="you-are-here" style="left:${nodePos(nodeById(G.current)).x}%;top:${nodePos(nodeById(G.current)).y}%">▲ you</span>` : ''}
    </div>
    ${G.message ? `<p class="map-message">${esc(G.message)}</p>` : ''}
  </main>`;
  bindTopBar(root);
  root.querySelectorAll('[data-node]').forEach((el) => el.addEventListener('click', () => {
    sfx.click();
    nav.enterNode(el.dataset.node);
  }));
}
