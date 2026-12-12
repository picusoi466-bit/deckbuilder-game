// Title, reward, rest, shop, event and end screens + shared card/top-bar UI.
import { G, nav, gainRelic, heal, runStats, hasRelic } from './state.js';
import { CARDS, POTIONS, cardDef, rollRewardCards } from './cards.js';
import { RELICS, rollRelicChoices } from './relics.js';
import { isMuted, toggleMute, sfx } from './audio.js';

export function esc(s) {
  return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

export function cardHTML(inst, opts = {}) {
  const d = typeof inst === 'string' ? cardDef({ id: inst, up: false }) : cardDef(inst);
  const cls = ['card', `rarity-${d.rarity}`, `type-${d.type}`, opts.cls || ''].join(' ');
  const style = opts.style ? ` style="${opts.style}"` : '';
  const data = opts.index !== undefined ? ` data-card="${opts.index}"` : '';
  const disabled = opts.disabled ? ' aria-disabled="true"' : '';
  return `<button class="${cls}"${style}${data}${disabled} title="${esc(d.name)} — ${esc(d.text)}">
    <span class="card-cost">${d.cost}</span>
    <span class="card-name">${esc(d.name)}</span>
    <span class="card-art"><span class="card-glyph">${d.glyph}</span></span>
    <span class="card-type">${d.type} · ${d.rarity}</span>
    <span class="card-text">${esc(d.text)}</span>
    ${opts.key ? `<span class="card-key">${opts.key}</span>` : ''}
  </button>`;
}

export function topBar() {
  const relics = G.relics.map((id) =>
    `<span class="relic-chip" title="${esc(RELICS[id].name)}: ${esc(RELICS[id].text)}">${RELICS[id].glyph}</span>`).join('');
  const potions = G.potions.map((id, i) =>
    `<button class="potion-chip" data-potion="${i}" title="${esc(POTIONS[id].name)}: ${esc(POTIONS[id].text)}">${POTIONS[id].glyph}</button>`).join('');
  return `<header class="topbar">
    <span class="brand">🔔 EMBERFALL</span>
    <span class="stat hp-stat" title="Health">♥ ${Math.max(0, G.hp)}/${G.maxHp}</span>
    <span class="stat gold-stat" title="Gold">◉ ${G.gold}</span>
    <button class="stat deck-stat" id="view-deck" title="View deck">🂠 Deck ${G.deck.length}</button>
    <span class="relic-row">${relics || '<span class="dim">no relics yet</span>'}</span>
    <span class="potion-row">${potions}</span>
    <span class="stat seed-stat" title="Run seed">seed ${esc(G.seed)}</span>
    <button class="stat mute-btn" id="mute" title="Toggle sound">${isMuted() ? '🔇' : '🔊'}</button>
  </header>`;
}

export function bindTopBar(root, onPotion) {
  root.querySelector('#mute')?.addEventListener('click', () => { toggleMute(); nav.rerender(); });
  root.querySelector('#view-deck')?.addEventListener('click', () => {
    G.prevScreen = G.screen;
    nav.go('deck');
  });
  root.querySelectorAll('[data-potion]').forEach((el) =>
    el.addEventListener('click', () => onPotion && onPotion(Number(el.dataset.potion))));
}

function towerSVG() {
  const windows = [];
  for (let i = 0; i < 46; i++) {
    const x = 600 + ((i * 53) % 150);
    const y = 120 + ((i * 37) % 560);
    windows.push(`<rect x="${x}" y="${y}" width="7" height="11" fill="${i % 3 ? '#ffb03c' : '#ff5d2b'}" opacity="${0.45 + (i % 5) * 0.12}"/>`);
  }
  return `<svg class="tower-art" viewBox="0 0 900 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#160a24"/><stop offset="0.45" stop-color="#3d1030"/>
        <stop offset="0.75" stop-color="#8a2418"/><stop offset="1" stop-color="#e85d1f"/>
      </linearGradient>
      <radialGradient id="sun" cx="0.72" cy="0.3" r="0.35">
        <stop offset="0" stop-color="#ffd23c" stop-opacity="0.95"/>
        <stop offset="0.4" stop-color="#ff7a3c" stop-opacity="0.55"/>
        <stop offset="1" stop-color="#ff7a3c" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="900" height="800" fill="url(#sky)"/>
    <rect width="900" height="800" fill="url(#sun)"/>
    <circle cx="648" cy="240" r="86" fill="#ffcf5c" opacity="0.9"/>
    <path d="M0 800 L0 560 L90 520 L150 600 L230 500 L320 590 L420 520 L520 610 L900 560 L900 800 Z" fill="#1c0d18" opacity="0.85"/>
    <path d="M585 800 L600 300 L630 210 L648 120 L666 210 L696 300 L712 800 Z" fill="#12060f"/>
    <path d="M612 300 L648 150 L684 300 Z" fill="#0b040a"/>
    <circle cx="648" cy="255" r="34" fill="none" stroke="#ffd23c" stroke-width="7"/>
    <circle cx="648" cy="255" r="12" fill="#ffd23c"/>
    ${windows.join('')}
    <path d="M0 800 L0 690 L180 640 L360 700 L560 650 L900 710 L900 800 Z" fill="#090308"/>
    ${Array.from({ length: 70 }, (_, i) =>
      `<circle cx="${(i * 127) % 900}" cy="${(i * 89) % 760}" r="${1 + (i % 3)}" fill="#ffcf5c" opacity="${0.35 + (i % 4) * 0.15}"/>`).join('')}
  </svg>`;
}

export function renderTitle(root) {
  const preview = ['ninth_bell', 'funeral', 'phoenix_ward', 'cascade']
    .map((id, i) => cardHTML(id, { cls: 'preview-card', style: `--tilt:${(i - 1.5) * 4}deg` })).join('');
  root.innerHTML = `<main class="title-screen">
    ${towerSVG()}
    <div class="title-veil"></div>
    <section class="title-panel">
      <p class="kicker">A ROGUELIKE DECKBUILDER</p>
      <h1 class="game-name">EMBER<span>FALL</span></h1>
      <p class="subtitle">Ashes of the Ninth Bell</p>
      <p class="tagline">The tower-city burns. You are its last bell-ringer.
        Climb seven floors of ash and choir-husks, build a deck of tolls and
        embers, and silence the Warden of the Ninth Bell.</p>
      <button class="big-btn" id="begin">🔔 Begin the Climb</button>
      <div class="howto">
        <div><b>🂠 Build</b><span>Win fights, draft 1 of 3 cards, forge relics &amp; combos.</span></div>
        <div><b>⚔ Read intents</b><span>Icons above enemies show their next move. Plan around them.</span></div>
        <div><b>♨ Spend Energy</b><span>3 Energy a turn, draw 5. Keys 1–5 play cards, E ends turn.</span></div>
        <div><b>🗺 Choose the road</b><span>Elites, shops, rests and events — every floor is a gamble.</span></div>
      </div>
      <p class="seed-line">Seed <b>${esc(G.seed)}</b> · add <code>?seed=yourword</code> to the URL for a shared run</p>
    </section>
    <div class="title-deck">${preview}</div>
  </main>`;
  root.querySelector('#begin').addEventListener('click', () => { sfx.bell(); nav.go('map'); });
}

export function renderReward(root) {
  const r = G.reward || { gold: 0, cards: [], relicChoices: null, kind: 'battle' };
  let body = '';
  if (r.relicChoices && r.relicChoices.length) {
    body = `<h2>Choose a relic</h2><div class="choice-row">${r.relicChoices.map((id) => `
      <button class="relic-card" data-relic="${id}">
        <span class="relic-glyph">${RELICS[id].glyph}</span>
        <b>${esc(RELICS[id].name)}</b><span>${esc(RELICS[id].text)}</span>
      </button>`).join('')}</div>`;
  } else {
    body = `<h2>Add a card to your deck</h2>
      <div class="choice-row cards-row">${r.cards.map((id) => cardHTML(id, { cls: 'big-card' })).join('')}</div>
      <button class="ghost-btn" id="skip-card">Skip — keep the deck lean</button>`;
  }
  root.innerHTML = `<main class="screen reward-screen">${topBar()}
    <div class="screen-body">
      <p class="kicker">${r.kind === 'elite' ? 'ELITE SLAIN' : 'VICTORY'}</p>
      <h1 class="screen-title">The stair is yours</h1>
      <p class="loot-line">◉ +${r.gold} gold gathered from the ash ${r.potion ? `· found a ${esc(POTIONS[r.potion].name)} ${POTIONS[r.potion].glyph}` : ''}</p>
      ${body}
    </div></main>`;
  bindTopBar(root);
  root.querySelectorAll('[data-relic]').forEach((el) => el.addEventListener('click', () => {
    gainRelic(el.dataset.relic);
    G.reward.relicChoices = null;
    sfx.coin();
    nav.rerender();
  }));
  root.querySelectorAll('.cards-row .card').forEach((el, i) => el.addEventListener('click', () => {
    G.deck.push({ id: r.cards[i], up: false });
    sfx.card();
    nav.go('map');
  }));
  root.querySelector('#skip-card')?.addEventListener('click', () => nav.go('map'));
}

export function renderRest(root) {
  const healAmt = Math.floor(G.maxHp * 0.3);
  root.innerHTML = `<main class="screen rest-screen">${topBar()}
    <div class="screen-body">
      <p class="kicker">REST SITE</p>
      <h1 class="screen-title">A quiet landing</h1>
      <p class="loot-line">For one breath, the bells are silent. ♥ ${G.hp}/${G.maxHp}</p>
      <div class="choice-row">
        <button class="relic-card" id="rest-heal"><span class="relic-glyph">✚</span>
          <b>Rest</b><span>Heal ${healAmt} HP (30% of max).</span></button>
        <button class="relic-card" id="rest-forge"><span class="relic-glyph">♜</span>
          <b>Forge</b><span>Upgrade a card in your deck, permanently.</span></button>
      </div>
      <div id="forge-list"></div>
    </div></main>`;
  bindTopBar(root);
  root.querySelector('#rest-heal').addEventListener('click', () => { heal(healAmt); sfx.win(); nav.go('map'); });
  root.querySelector('#rest-forge').addEventListener('click', () => {
    const list = root.querySelector('#forge-list');
    const upgradable = G.deck.map((c, i) => [c, i]).filter(([c]) => !c.up);
    list.innerHTML = `<h2>Choose a card to upgrade</h2><div class="deck-grid">${
      upgradable.map(([c, i]) => cardHTML(c, { index: i })).join('') || '<p>Every card is already forged.</p>'}</div>`;
    list.querySelectorAll('[data-card]').forEach((el) => el.addEventListener('click', () => {
      G.deck[Number(el.dataset.card)].up = true;
      sfx.bell();
      nav.go('map');
    }));
  });
}

function ensureShop() {
  if (G.shop) return G.shop;
  const price = { common: 50, uncommon: 80, rare: 150 };
  G.shop = {
    cards: rollRewardCards(G.rng, 3).map((id) => ({ id, price: price[CARDS[id].rarity] + G.rng.int(-8, 12), sold: false })),
    relic: (() => { const [id] = rollRelicChoices(G.rng, G.relics, 1); return id ? { id, price: 160, sold: false } : null; })(),
    potion: { id: G.rng.pick(Object.keys(POTIONS)), sold: false },
    removePrice: 75, removed: false,
  };
  G.shop.potion.price = POTIONS[G.shop.potion.id].price;
  return G.shop;
}

export function renderShop(root) {
  const shop = ensureShop();
  const afford = (p) => G.gold >= p;
  root.innerHTML = `<main class="screen shop-screen">${topBar()}
    <div class="screen-body">
      <p class="kicker">SHOP</p>
      <h1 class="screen-title">The Ash Peddler</h1>
      <p class="loot-line">“Gold for tolls, tolls for gold.” You carry ◉ ${G.gold}.</p>
      <div class="choice-row cards-row">${shop.cards.map((item, i) => `
        <div class="shop-item">${cardHTML(item.id, { cls: 'big-card' + (item.sold ? ' sold' : '') })}
        <button class="buy-btn" data-buy-card="${i}" ${item.sold || !afford(item.price) ? 'disabled' : ''}>
          ${item.sold ? 'Sold' : `Buy ◉ ${item.price}`}</button></div>`).join('')}
      </div>
      <div class="choice-row">
        ${shop.relic ? `<button class="relic-card" data-buy-relic ${shop.relic.sold || !afford(shop.relic.price) ? 'disabled' : ''}>
          <span class="relic-glyph">${RELICS[shop.relic.id].glyph}</span><b>${esc(RELICS[shop.relic.id].name)}</b>
          <span>${esc(RELICS[shop.relic.id].text)}</span><span class="price">${shop.relic.sold ? 'Sold' : `◉ ${shop.relic.price}`}</span></button>` : ''}
        <button class="relic-card" data-buy-potion ${shop.potion.sold || !afford(shop.potion.price) || G.potions.length >= 3 ? 'disabled' : ''}>
          <span class="relic-glyph">${POTIONS[shop.potion.id].glyph}</span><b>${esc(POTIONS[shop.potion.id].name)}</b>
          <span>${esc(POTIONS[shop.potion.id].text)}</span><span class="price">${shop.potion.sold ? 'Sold' : `◉ ${shop.potion.price}`}</span></button>
        <button class="relic-card" id="shop-remove" ${shop.removed || !afford(shop.removePrice) ? 'disabled' : ''}>
          <span class="relic-glyph">✂</span><b>Card Removal</b>
          <span>Remove a card from your deck forever.</span><span class="price">${shop.removed ? 'Done' : `◉ ${shop.removePrice}`}</span></button>
      </div>
      <div id="remove-list"></div>
      <button class="big-btn" id="leave-shop">Leave the shop →</button>
    </div></main>`;
  bindTopBar(root);
  root.querySelectorAll('[data-buy-card]').forEach((el) => el.addEventListener('click', () => {
    const item = shop.cards[Number(el.dataset.buyCard)];
    if (item.sold || G.gold < item.price) return;
    G.gold -= item.price; item.sold = true;
    G.deck.push({ id: item.id, up: false });
    sfx.coin(); nav.rerender();
  }));
  root.querySelector('[data-buy-relic]')?.addEventListener('click', () => {
    if (shop.relic.sold || G.gold < shop.relic.price) return;
    G.gold -= shop.relic.price; shop.relic.sold = true;
    gainRelic(shop.relic.id); sfx.coin(); nav.rerender();
  });
  root.querySelector('[data-buy-potion]')?.addEventListener('click', () => {
    if (shop.potion.sold || G.gold < shop.potion.price || G.potions.length >= 3) return;
    G.gold -= shop.potion.price; shop.potion.sold = true;
    G.potions.push(shop.potion.id); sfx.coin(); nav.rerender();
  });
  root.querySelector('#shop-remove')?.addEventListener('click', () => {
    const list = root.querySelector('#remove-list');
    list.innerHTML = `<h2>Remove which card?</h2><div class="deck-grid">${
      G.deck.map((c, i) => cardHTML(c, { index: i })).join('')}</div>`;
    list.querySelectorAll('[data-card]').forEach((el) => el.addEventListener('click', () => {
      G.deck.splice(Number(el.dataset.card), 1);
      G.gold -= shop.removePrice; shop.removed = true;
      sfx.card(); nav.rerender();
    }));
  });
  root.querySelector('#leave-shop').addEventListener('click', () => { G.shop = null; nav.go('map'); });
}

const EVENTS = [
  {
    title: 'The Weeping Bell',
    text: 'A cracked bell weeps molten brass. Its toll could mend you — or mark you.',
    choices: [
      { label: 'Drink the brass', hint: 'Heal 14 HP, gain a relic if fate allows', apply() {
        heal(14);
        const [id] = rollRelicChoices(G.rng, G.relics, 1);
        if (id && G.rng.chance(0.6)) { gainRelic(id); return `Warmth floods you. You found the ${RELICS[id].name}!`; }
        return 'Warmth floods you. +14 HP.';
      } },
      { label: 'Strike it once', hint: 'Gain 60 gold, take 6 damage', apply() {
        G.gold += 60; G.hp = Math.max(1, G.hp - 6);
        return 'The toll shakes coins from the rafters — and your teeth. +60 gold, -6 HP.';
      } },
    ],
  },
  {
    title: 'A Choir of Cinders',
    text: 'Husks hum a harmony that almost remembers your name. Join the song?',
    choices: [
      { label: 'Sing along', hint: 'Upgrade a random card', apply() {
        const pool = G.deck.filter((c) => !c.up);
        if (pool.length) { const c = G.rng.pick(pool); c.up = true; return `The harmony forges your ${CARDS[c.id].name} into ${CARDS[c.id].name}+.`; }
        return 'Your deck already sings in perfect pitch.';
      } },
      { label: 'Cover your ears', hint: 'Gain a potion and 25 gold', apply() {
        if (G.potions.length < 3) G.potions.push(G.rng.pick(Object.keys(POTIONS)));
        G.gold += 25;
        return 'You slip past, pockets heavier. +25 gold and a potion.';
      } },
    ],
  },
  {
    title: 'The Tollkeeper’s Shrine',
    text: 'An offering bowl, still warm. The old tollkeeper collects from the living, too.',
    choices: [
      { label: 'Offer 50 gold', hint: 'Gain a rare card', apply() {
        if (G.gold < 50) return 'You cannot afford the offering. The shrine waits.';
        G.gold -= 50;
        const [id] = rollRewardCards(G.rng, 3).filter((c) => CARDS[c].rarity === 'rare');
        const card = id || 'ninth_bell';
        G.deck.push({ id: card, up: false });
        return `Ash parts. The ${CARDS[card].name} joins your deck.`;
      } },
      { label: 'Take from the bowl', hint: 'Gain 80 gold, lose 8 max HP', apply() {
        G.gold += 80; G.maxHp = Math.max(30, G.maxHp - 8); G.hp = Math.min(G.hp, G.maxHp);
        return 'The bowl is lighter. So are you. +80 gold, -8 max HP.';
      } },
    ],
  },
];

export function renderEvent(root) {
  if (!G.event) G.event = { def: G.rng.pick(EVENTS), result: '' };
  const ev = G.event;
  root.innerHTML = `<main class="screen event-screen">${topBar()}
    <div class="screen-body narrow">
      <p class="kicker">EVENT</p>
      <h1 class="screen-title">${esc(ev.def.title)}</h1>
      <p class="event-text">${esc(ev.def.text)}</p>
      ${ev.result ? `<p class="event-result">${esc(ev.result)}</p>
        <button class="big-btn" id="event-leave">Climb on →</button>`
      : `<div class="choice-col">${ev.def.choices.map((c, i) => `
        <button class="event-choice" data-choice="${i}"><b>${esc(c.label)}</b><span>${esc(c.hint)}</span></button>`).join('')}
        </div>`}
    </div></main>`;
  bindTopBar(root);
  root.querySelectorAll('[data-choice]').forEach((el) => el.addEventListener('click', () => {
    ev.result = ev.def.choices[Number(el.dataset.choice)].apply();
    sfx.bell();
    nav.rerender();
  }));
  root.querySelector('#event-leave')?.addEventListener('click', () => { G.event = null; nav.go('map'); });
}

export function renderDeck(root) {
  const sorted = [...G.deck].sort((a, b) => CARDS[a.id].name.localeCompare(CARDS[b.id].name));
  root.innerHTML = `<main class="screen deck-screen">${topBar()}
    <div class="screen-body">
      <h1 class="screen-title">Your deck (${G.deck.length})</h1>
      <div class="deck-grid">${sorted.map((c) => cardHTML(c)).join('')}</div>
      <button class="big-btn" id="deck-back">← Back</button>
    </div></main>`;
  bindTopBar(root);
  root.querySelector('#deck-back').addEventListener('click', () => nav.go(G.prevScreen || 'map'));
}

export function renderEnd(root, won) {
  const s = runStats();
  root.innerHTML = `<main class="screen end-screen ${won ? 'victory' : 'defeat'}">${topBar()}
    <div class="screen-body narrow">
      <p class="kicker">${won ? 'THE NINTH BELL FALLS SILENT' : 'THE ASH CLAIMS ANOTHER'}</p>
      <h1 class="screen-title huge">${won ? '🔔 VICTORY' : '☠ DEFEAT'}</h1>
      <p class="event-text">${won
        ? 'Dawn breaks over a quiet tower. The city below still burns — but softly, now, like embers at rest. You did that.'
        : 'Your toll fades into the smoke. Somewhere below, another bell-ringer picks up the rope.'}</p>
      <div class="stats-grid">
        <div><b>${s.floors}</b><span>floors climbed</span></div>
        <div><b>${s.battles}</b><span>battles won</span></div>
        <div><b>${s.cards}</b><span>cards in deck</span></div>
        <div><b>${s.relics}</b><span>relics held</span></div>
        <div><b>${s.hp}</b><span>final HP</span></div>
        <div><b>${s.time}</b><span>run time</span></div>
      </div>
      <p class="seed-line">Seed <b>${esc(s.seed)}</b> — share it to challenge a friend to the same tower.</p>
      <button class="big-btn" id="new-run">↻ New Run</button>
    </div></main>`;
  bindTopBar(root);
  root.querySelector('#new-run').addEventListener('click', () => nav.go('restart'));
}

export { hasRelic };
