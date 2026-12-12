// Battle screen: combatants, intent bubbles, fanned hand, energy orbs.
import { G, nav } from './state.js';
import { playCard, endTurn, usePotion, intentIcon, intentLabel } from './battle.js';
import { cardDef } from './cards.js';
import { topBar, bindTopBar, cardHTML, esc } from './render-screens.js';

function eyes(x1, x2, y, color) {
  return `<circle cx="${x1}" cy="${y}" r="4.5" fill="${color}"/><circle cx="${x2}" cy="${y}" r="4.5" fill="${color}"/>`;
}

// Stylized silhouettes, one per enemy shape, tinted by the enemy's hue.
export function enemySVG(shape, hue) {
  const dark = '#1a0f1e';
  const bodies = {
    imp: `<path d="M100 60 L70 20 L88 52 L112 52 L130 20 Z" fill="${dark}"/>
      <ellipse cx="100" cy="120" rx="42" ry="58" fill="${dark}"/>
      <path d="M60 100 L18 70 L34 128 Z M140 100 L182 70 L166 128 Z" fill="${hue}" opacity="0.75"/>
      <path d="M100 178 Q150 205 138 160" stroke="${hue}" stroke-width="7" fill="none"/>
      ${eyes(86, 114, 92, hue)}<path d="M84 118 Q100 130 116 118" stroke="${hue}" stroke-width="4" fill="none"/>`,
    hound: `<ellipse cx="100" cy="140" rx="66" ry="40" fill="${dark}"/>
      <circle cx="158" cy="105" r="30" fill="${dark}"/>
      <path d="M140 82 L128 48 L156 70 Z M168 80 L176 46 L186 78 Z" fill="${dark}"/>
      <path d="M40 128 Q4 108 16 74" stroke="${hue}" stroke-width="9" fill="none"/>
      <path d="M62 172 L56 208 M138 172 L146 208" stroke="${dark}" stroke-width="13"/>
      ${eyes(150, 172, 100, hue)}<path d="M160 122 L188 118 L172 136 Z" fill="${hue}"/>`,
    acolyte: `<path d="M100 34 Q138 60 132 110 L146 208 L54 208 L68 110 Q62 60 100 34Z" fill="${dark}"/>
      <circle cx="100" cy="82" r="26" fill="#0d0714"/>${eyes(90, 110, 82, hue)}
      <path d="M152 208 L152 70" stroke="${hue}" stroke-width="6"/><circle cx="152" cy="58" r="13" fill="none" stroke="${hue}" stroke-width="6"/>
      <path d="M70 150 Q100 168 130 150" stroke="${hue}" stroke-width="5" fill="none" opacity="0.8"/>`,
    wraith: `<path d="M100 30 Q150 44 146 110 L158 196 L128 168 L104 202 L82 166 L54 198 L58 108 Q54 44 100 30Z" fill="${dark}" opacity="0.92"/>
      <circle cx="100" cy="86" r="30" fill="#0d0714"/>${eyes(88, 112, 80, hue)}
      <ellipse cx="100" cy="108" rx="9" ry="15" fill="${hue}"/>
      <path d="M58 118 Q20 132 30 162 M142 118 Q180 132 170 162" stroke="${hue}" stroke-width="6" fill="none" opacity="0.7"/>`,
    knight: `<path d="M62 208 L70 108 L130 108 L138 208 Z" fill="${dark}"/>
      <rect x="72" y="44" width="56" height="62" rx="14" fill="${dark}"/>
      <path d="M100 44 Q128 8 158 22 Q126 30 112 50Z" fill="${hue}"/>
      <rect x="82" y="72" width="36" height="7" fill="${hue}"/>
      <path d="M140 100 L176 92 L182 168 L146 190 Z" fill="${hue}" opacity="0.85"/>
      <path d="M58 104 L24 150" stroke="#cfd8e3" stroke-width="8"/><path d="M78 140 L122 140" stroke="${hue}" stroke-width="6"/>`,
    witch: `<path d="M100 96 L146 208 L54 208 Z" fill="${dark}"/>
      <circle cx="100" cy="86" r="24" fill="#0d0714"/>${eyes(91, 109, 86, hue)}
      <path d="M100 6 L128 66 L72 66 Z" fill="${dark}"/><ellipse cx="100" cy="68" rx="52" ry="10" fill="${dark}"/>
      <path d="M140 208 L166 84" stroke="${hue}" stroke-width="6"/><circle cx="168" cy="74" r="11" fill="${hue}"/>
      <path d="M66 160 Q100 178 134 160" stroke="${hue}" stroke-width="5" fill="none"/>`,
    gargoyle: `<path d="M58 92 L6 34 L30 118 Z M142 92 L194 34 L170 118 Z" fill="${dark}"/>
      <ellipse cx="100" cy="142" rx="46" ry="56" fill="${dark}"/>
      <circle cx="100" cy="76" r="30" fill="${dark}"/>
      <path d="M76 58 L60 24 L90 46 Z M124 58 L140 24 L110 46 Z" fill="${dark}"/>
      ${eyes(88, 112, 74, hue)}<path d="M84 98 L92 110 L100 98 L108 110 L116 98" stroke="${hue}" stroke-width="4" fill="none"/>
      <path d="M62 196 L44 212 M138 196 L156 212" stroke="${dark}" stroke-width="12"/>`,
    husk: `<path d="M100 40 Q136 58 132 112 L144 208 L56 208 L68 112 Q64 58 100 40Z" fill="${dark}"/>
      <circle cx="100" cy="84" r="27" fill="#0d0714"/>
      <ellipse cx="100" cy="92" rx="12" ry="18" fill="${hue}"/>
      ${eyes(88, 112, 68, hue)}
      <text x="34" y="70" font-size="30" fill="${hue}">♩</text><text x="150" y="52" font-size="24" fill="${hue}">♫</text>
      <path d="M72 156 Q100 172 128 156" stroke="${hue}" stroke-width="5" fill="none" opacity="0.8"/>`,
    inquisitor: `<path d="M100 70 L140 208 L60 208 Z" fill="${dark}"/>
      <rect x="78" y="8" width="44" height="66" rx="6" fill="${dark}"/><ellipse cx="100" cy="76" rx="46" ry="9" fill="${dark}"/>
      <circle cx="100" cy="96" r="22" fill="#0d0714"/>${eyes(92, 108, 96, hue)}
      <path d="M156 208 L156 96" stroke="${hue}" stroke-width="6"/>
      <path d="M156 60 Q176 84 156 100 Q136 84 156 60Z" fill="${hue}"/>
      <path d="M74 150 L126 150" stroke="${hue}" stroke-width="6"/>`,
    bell: `<path d="M100 18 Q150 40 152 108 L168 158 L32 158 L48 108 Q50 40 100 18Z" fill="${dark}"/>
      <rect x="26" y="154" width="148" height="16" rx="8" fill="${hue}"/>
      <circle cx="100" cy="192" r="17" fill="${hue}"/>
      ${eyes(80, 120, 92, hue)}
      <path d="M72 126 Q100 142 128 126" stroke="${hue}" stroke-width="6" fill="none"/>
      <path d="M44 110 Q8 130 18 166 M156 110 Q192 130 182 166" stroke="${dark}" stroke-width="14" fill="none"/>
      <circle cx="100" cy="14" r="10" fill="none" stroke="${hue}" stroke-width="6"/>`,
  };
  return `<svg viewBox="0 0 200 220" class="enemy-art" aria-hidden="true">${bodies[shape] || bodies.imp}</svg>`;
}

export function playerSVG() {
  return `<svg viewBox="0 0 200 220" class="player-art" aria-hidden="true">
    <path d="M96 66 Q132 84 128 138 L140 210 L52 210 L64 138 Q60 84 96 66Z" fill="#241233"/>
    <path d="M96 40 Q124 52 120 88 Q96 104 72 88 Q68 52 96 40Z" fill="#2e1a42"/>
    <circle cx="96" cy="76" r="20" fill="#f2c49b"/>
    <circle cx="89" cy="74" r="3" fill="#241233"/><circle cx="103" cy="74" r="3" fill="#241233"/>
    <path d="M88 88 Q96 93 104 88" stroke="#241233" stroke-width="3" fill="none"/>
    <path d="M70 128 Q96 144 122 128" stroke="#ffb03c" stroke-width="6" fill="none"/>
    <path d="M150 210 L150 62" stroke="#8a5a2b" stroke-width="8"/>
    <path d="M150 30 Q172 42 170 66 L178 80 L122 80 L130 66 Q128 42 150 30Z" fill="#ffd23c"/>
    <circle cx="150" cy="90" r="8" fill="#e85d1f"/>
    <path d="M122 118 Q142 108 150 96" stroke="#f2c49b" stroke-width="11" fill="none"/>
    <path d="M64 140 Q40 158 46 184" stroke="#241233" stroke-width="14" fill="none"/>
    <circle cx="46" cy="188" r="9" fill="#ff7a3c"/>
  </svg>`;
}

function statusChips(status) {
  const meta = [
    ['str', '💪', 'Strength: attacks deal more'],
    ['vuln', '💔', 'Vulnerable: takes +50% damage'],
    ['weak', '▼', 'Weak: deals -25% damage'],
    ['burn', '♨', 'Burn: loses HP each turn'],
  ];
  return meta.filter(([k]) => status[k] > 0)
    .map(([k, icon, tip]) => `<span class="chip chip-${k}" title="${tip}">${icon} ${status[k]}</span>`).join('');
}

function hpBar(hp, maxHp, block) {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  return `<div class="hpbar"><div class="hpfill" style="width:${pct}%"></div>
    <span class="hptext">♥ ${Math.max(0, hp)}/${maxHp}</span>
    ${block > 0 ? `<span class="block-badge" title="Block absorbs damage">🛡 ${block}</span>` : ''}</div>`;
}

export function renderBattle(root) {
  const b = G.battle;
  if (!b) { nav.go('map'); return; }
  const aliveCount = b.enemies.filter((e) => e.hp > 0).length;
  const enemies = b.enemies.map((e, i) => {
    const dead = e.hp <= 0;
    const targetable = b.pendingCard >= 0 && !dead;
    return `<div class="enemy ${dead ? 'dead' : ''} ${targetable ? 'targetable' : ''}" data-enemy="${i}"
        style="--hue:${e.hue}" title="${esc(e.name)}">
      ${dead ? '' : `<div class="intent intent-${e.intent.kind}" title="Intent: ${e.intent.kind}">
        <span class="intent-icon">${intentIcon(e.intent)}</span>
        <span class="intent-num">${intentLabel(e.intent)}</span></div>`}
      ${enemySVG(e.shape, e.hue)}
      <div class="enemy-name">${esc(e.name)}</div>
      ${hpBar(e.hp, e.maxHp, e.block)}
      <div class="chips">${statusChips(e.status)}</div>
    </div>`;
  }).join('');

  const mid = (b.hand.length - 1) / 2;
  const hand = b.hand.map((inst, i) => {
    const d = cardDef(inst);
    const tilt = (i - mid) * 4;
    const lift = Math.abs(i - mid) * 7;
    return cardHTML(inst, {
      index: i,
      key: i + 1,
      cls: `hand-card ${d.cost > b.energy ? 'unplayable' : ''} ${b.pendingCard === i ? 'selected' : ''}`,
      style: `--tilt:${tilt}deg;--lift:${lift}px;z-index:${i + 1}`,
    });
  }).join('');

  const orbs = Array.from({ length: Math.max(b.maxEnergy, b.energy) }, (_, i) =>
    `<span class="energy-orb ${i < b.energy ? 'lit' : ''}">♨</span>`).join('');
  const banner = b.over
    ? (b.won ? '🏆 VICTORY!' : '☠ You have fallen…')
    : b.phase === 'enemy' ? 'Enemy turn…' : `Turn ${b.turn} — your move`;
  const hint = b.pendingCard >= 0
    ? 'Choose a target enemy ↑'
    : aliveCount > 1 ? 'Click a card, then a target · keys 1–5 · E ends turn'
    : 'Click a card to play it · keys 1–5 · E ends turn';

  root.innerHTML = `<main class="screen battle-screen kind-${b.kind}">${topBar()}
    <div class="battle-stage">
      <div class="stage-backdrop"></div>
      <svg class="stage-skyline" viewBox="0 0 1280 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <circle cx="1010" cy="86" r="58" fill="#ffcf5c" opacity="0.8"/>
        <path d="M0 300 L0 196 L70 160 L120 210 L190 140 L250 200 L330 158 L400 214 L480 150 L560 206 L640 164 L720 218 L800 146 L880 202 L960 162 L1040 212 L1120 152 L1200 204 L1280 168 L1280 300 Z" fill="#170a1c" opacity="0.82"/>
        <path d="M612 300 L622 118 L640 62 L658 118 L668 300 Z" fill="#0f0514"/>
        <circle cx="640" cy="104" r="21" fill="none" stroke="#ffd23c" stroke-width="5"/>
        ${Array.from({ length: 54 }, (_, i) => `<rect x="${(i * 97) % 1260}" y="${176 + (i * 29) % 96}" width="6" height="9" fill="${i % 3 ? '#ffb03c' : '#ff5d2b'}" opacity="${0.4 + (i % 4) * 0.14}"/>`).join('')}
        ${Array.from({ length: 42 }, (_, i) => `<circle cx="${(i * 151) % 1280}" cy="${(i * 67) % 250}" r="${1 + (i % 3)}" fill="#ffcf5c" opacity="${0.3 + (i % 4) * 0.15}"/>`).join('')}
      </svg>
      <div class="turn-banner ${b.over ? 'final' : ''}">${banner}</div>
      <div class="combatant player-side">
        ${playerSVG()}
        <div class="enemy-name">You, the Bell-Ringer</div>
        ${hpBar(G.hp, G.maxHp, b.block)}
        <div class="chips">${statusChips(b.status)}</div>
      </div>
      <div class="enemies">${enemies}</div>
      ${b.floaters.map((f) => `<span class="floater ${f.cls}" style="left:${f.x}%;top:${f.y}%">${esc(f.text)}</span>`).join('')}
      <div class="battle-log">${b.log.map((line) => `<p>${esc(line)}</p>`).join('')}</div>
    </div>
    <div class="battle-controls">
      <div class="pile draw-pile" title="Draw pile">🂠<b>${b.drawPile.length}</b><span>Draw</span></div>
      <div class="energy-box" title="Energy: spend it to play cards">
        <div class="energy-orbs">${orbs}</div>
        <b class="energy-num">${b.energy}/${b.maxEnergy} Energy</b>
      </div>
      <div class="hand">${hand || '<p class="empty-hand">No cards in hand</p>'}</div>
      <div class="end-box">
        <p class="battle-hint">${hint}</p>
        ${b.over
          ? `<button class="big-btn" id="battle-continue">${b.won ? 'Claim rewards →' : 'Face the ash →'}</button>`
          : `<button class="end-turn-btn" id="end-turn" ${b.phase !== 'player' ? 'disabled' : ''}>End Turn ⏭</button>`}
      </div>
      <div class="pile discard-pile" title="Discard pile">🂡<b>${b.discard.length}</b><span>Discard</span></div>
    </div>
  </main>`;

  bindTopBar(root, usePotion);
  root.querySelectorAll('[data-card]').forEach((el) => el.addEventListener('click', () =>
    playCard(Number(el.dataset.card))));
  root.querySelectorAll('[data-enemy]').forEach((el) => el.addEventListener('click', () => {
    if (b.pendingCard >= 0) playCard(b.pendingCard, Number(el.dataset.enemy));
  }));
  root.querySelector('#end-turn')?.addEventListener('click', endTurn);
  root.querySelector('#battle-continue')?.addEventListener('click', () => nav.afterBattle());
}
