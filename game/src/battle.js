// Combat engine: turns, energy, block, statuses, intents, potions.
import { G, nav, hasRelic } from './state.js';
import { cardDef, POTIONS } from './cards.js';
import { ENEMIES, rollEncounter } from './enemies.js';
import { sfx } from './audio.js';

let floaterSeq = 0;

export function startBattle(kind, floor) {
  const ids = rollEncounter(G.rng, floor, kind);
  const scale = Math.max(0, floor - 2);
  G.battle = {
    kind, floor, turn: 1, phase: 'player', over: false, won: false,
    energy: 3, maxEnergy: 3,
    block: hasRelic('ashen_veil') ? 8 : 0,
    status: { vuln: 0, weak: 0, burn: 0, str: 0 },
    drawPile: G.rng.shuffle(G.deck.map((c) => ({ ...c }))),
    hand: [], discard: [], exhausted: [],
    pendingCard: -1, floaters: [], log: [],
    firstAttackDone: false,
    enemies: ids.map((id) => {
      const def = ENEMIES[id];
      const hp = G.rng.int(def.hp[0], def.hp[1]) + scale * 3;
      return {
        id, name: def.name, shape: def.shape, hue: def.hue,
        hp, maxHp: hp, block: 0,
        status: { vuln: 0, weak: 0, burn: 0, str: 0 },
        intentIdx: G.rng.int(0, def.intents.length - 1),
        intent: null,
      };
    }),
  };
  if (hasRelic('kindling_pouch')) G.battle.energy += 1;
  for (const e of G.battle.enemies) rollIntent(e);
  drawCards(5 + (hasRelic('cinder_lens') ? 1 : 0));
  log(kind === 'boss' ? 'The Ninth Bell tolls for you.' : kind === 'elite' ? 'An elite bars the stair!' : 'Enemies stir in the smoke.');
  return G.battle;
}

function rollIntent(enemy) {
  const def = ENEMIES[enemy.id];
  const base = def.intents[enemy.intentIdx % def.intents.length];
  enemy.intentIdx += 1;
  enemy.intent = { ...base };
  if (enemy.intent.kind === 'attack') {
    enemy.intent.dmg = base.dmg + Math.max(0, G.battle.floor - 3);
  }
}

export function intentLabel(intent) {
  if (!intent) return '';
  switch (intent.kind) {
    case 'attack': return `${intent.dmg}${intent.hits > 1 ? '×' + intent.hits : ''}`;
    case 'defend': return `${intent.block}`;
    case 'buff': return `+${intent.str} STR`;
    case 'debuff': return intent.weak ? 'Weak' : 'Vuln';
    case 'burn': return `${intent.burn} Burn`;
    default: return '';
  }
}

export function intentIcon(intent) {
  return { attack: '⚔', defend: '🛡', buff: '☠', debuff: '▼', burn: '♨' }[intent?.kind] || '?';
}

function log(text) {
  G.battle.log.unshift(text);
  G.battle.log = G.battle.log.slice(0, 4);
}

export function floater(text, x, y, cls = '') {
  const f = { id: ++floaterSeq, text, x, y, cls };
  G.battle.floaters.push(f);
  setTimeout(() => {
    if (G.battle) G.battle.floaters = G.battle.floaters.filter((o) => o.id !== f.id);
  }, 1300);
}

export function drawCards(n) {
  const b = G.battle;
  for (let i = 0; i < n; i++) {
    if (b.hand.length >= 10) return;
    if (!b.drawPile.length) {
      if (!b.discard.length) return;
      b.drawPile = G.rng.shuffle(b.discard);
      b.discard = [];
    }
    b.hand.push(b.drawPile.pop());
  }
}

function damageEnemy(enemy, raw, x) {
  const b = G.battle;
  let amount = raw;
  if (b.status.weak > 0) amount = Math.floor(amount * 0.75);
  if (enemy.status.vuln > 0) amount = Math.floor(amount * 1.5);
  const blocked = Math.min(enemy.block, amount);
  enemy.block -= blocked;
  const dealt = amount - blocked;
  enemy.hp -= dealt;
  floater(blocked && !dealt ? `🛡 ${blocked}` : `-${dealt}`, x, 30, dealt ? 'dmg' : 'blk');
  if (enemy.hp <= 0) log(`${enemy.name} crumbles to ash.`);
  return dealt;
}

function damagePlayer(raw) {
  const b = G.battle;
  let amount = raw;
  if (b.status.vuln > 0) amount = Math.floor(amount * 1.5);
  const blocked = Math.min(b.block, amount);
  b.block -= blocked;
  const dealt = amount - blocked;
  G.hp -= dealt;
  floater(blocked && !dealt ? `🛡 ${blocked}` : `-${dealt}`, 16, 32, dealt ? 'hurt' : 'blk');
  if (dealt) sfx.hurt(); else sfx.block();
  checkPlayerDeath();
}

function checkPlayerDeath() {
  if (G.hp > 0 || G.battle.over) return;
  if (hasRelic('phoenix_feather') && !G.battle.featherUsed) {
    G.battle.featherUsed = true;
    G.hp = Math.ceil(G.maxHp * 0.3);
    floater('Phoenix Feather!', 16, 22, 'heal');
    log('The Phoenix Feather flares — you rise from ash!');
    return;
  }
  G.hp = 0;
  G.battle.over = true;
  G.battle.won = false;
  sfx.lose();
}

function checkWin() {
  const b = G.battle;
  if (!b.over && b.enemies.every((e) => e.hp <= 0)) {
    b.over = true;
    b.won = true;
    G.battlesWon += 1;
    sfx.win();
  }
  return b.over;
}

export function needsTarget(inst) {
  const d = cardDef(inst);
  return d.type === 'attack' && !d.aoe;
}

// Play hand[index]; targetIdx may be -1 when there is a single living enemy.
export function playCard(index, targetIdx = -1) {
  const b = G.battle;
  if (!b || b.over || b.phase !== 'player') return false;
  const inst = b.hand[index];
  if (!inst) return false;
  const d = cardDef(inst);
  if (d.cost > b.energy) { floater('Not enough Energy', 50, 62, 'blk'); nav.rerender(); return false; }
  const alive = b.enemies.map((e, i) => (e.hp > 0 ? i : -1)).filter((i) => i >= 0);
  if (needsTarget(inst) && alive.length > 1 && targetIdx < 0) {
    b.pendingCard = index;
    nav.rerender();
    return false;
  }
  b.pendingCard = -1;
  b.energy -= d.cost;
  b.hand.splice(index, 1);
  sfx.card();

  const target = targetIdx >= 0 ? b.enemies[targetIdx] : b.enemies[alive[0]];
  const targetX = (i) => 62 + i * 20;
  if (d.type === 'attack' && d.dmg) {
    let bonus = b.status.str;
    if (!b.firstAttackDone && hasRelic('brass_clapper')) bonus += 5;
    b.firstAttackDone = true;
    const hits = d.hits || 1;
    for (let h = 0; h < hits; h++) {
      if (d.aoe) {
        b.enemies.forEach((e, i) => { if (e.hp > 0) damageEnemy(e, d.dmg + bonus, targetX(i)); });
      } else if (target && target.hp > 0) {
        let raw = d.dmg + bonus;
        if (d.blockAsDmg) raw += b.block;
        if (d.scaleVuln) raw += d.scaleVuln * target.status.vuln;
        damageEnemy(target, raw, targetX(b.enemies.indexOf(target)));
      }
    }
    sfx.hit();
  }
  const applyTo = d.aoe ? b.enemies.filter((e) => e.hp > 0) : (target ? [target] : []);
  for (const e of applyTo) {
    if (d.vuln) e.status.vuln += d.vuln;
    if (d.weak) e.status.weak += d.weak;
    if (d.burn) e.status.burn += d.burn;
  }
  if (d.block) { b.block += d.block; floater(`🛡 +${d.block}`, 16, 40, 'blk'); sfx.block(); }
  if (d.blockPerCard) { const g = d.blockPerCard * (b.hand.length + 1); b.block += g; floater(`🛡 +${g}`, 16, 40, 'blk'); }
  if (d.type === 'skill' && hasRelic('iron_bell')) b.block += 2;
  if (d.str) { b.status.str += d.str; floater(`+${d.str} Strength`, 16, 24, 'heal'); }
  if (d.heal) { G.hp = Math.min(G.maxHp, G.hp + d.heal); floater(`+${d.heal} HP`, 16, 24, 'heal'); }
  if (d.energy) b.energy += d.energy;
  if (d.draw) drawCards(d.draw);
  log(`You play ${d.name}.`);
  if (d.exhaust || d.type === 'power') b.exhausted.push(inst);
  else b.discard.push(inst);
  checkWin();
  nav.rerender();
  return true;
}

export function usePotion(index) {
  const b = G.battle;
  if (!b || b.over || b.phase !== 'player') return;
  const id = G.potions[index];
  if (!id) return;
  G.potions.splice(index, 1);
  if (id === 'flask') {
    const alive = b.enemies.filter((e) => e.hp > 0);
    const target = alive.length ? G.rng.pick(alive) : null;
    if (target) damageEnemy(target, 12, 62 + b.enemies.indexOf(target) * 20);
    sfx.hit();
  } else if (id === 'tonic') {
    b.block += 12; floater('🛡 +12', 16, 40, 'blk'); sfx.block();
  } else if (id === 'draught') {
    b.energy += 2; floater('+2 Energy', 16, 24, 'heal');
  }
  log(`You use ${POTIONS[id].name}.`);
  checkWin();
  nav.rerender();
}

export function endTurn() {
  const b = G.battle;
  if (!b || b.over || b.phase !== 'player') return;
  b.pendingCard = -1;
  // Unplayed cards are discarded, except Retain cards.
  b.hand = b.hand.filter((inst) => {
    if (cardDef(inst).retain) return true;
    b.discard.push(inst);
    return false;
  });
  if (b.status.vuln > 0) b.status.vuln -= 1;
  if (b.status.weak > 0) b.status.weak -= 1;
  b.phase = 'enemy';
  nav.rerender();
  setTimeout(enemyTurn, 550);
}

function enemyTurn() {
  const b = G.battle;
  if (!b || b.over) return;
  // Burn ticks at the start of the burning side's turn, ignoring Block.
  for (const e of b.enemies) {
    if (e.hp > 0 && e.status.burn > 0) {
      e.hp -= e.status.burn;
      floater(`♨ -${e.status.burn}`, 62 + b.enemies.indexOf(e) * 20, 24, 'dmg');
      e.status.burn -= 1;
    }
  }
  if (checkWin()) { nav.rerender(); return; }
  let delay = 0;
  for (const e of b.enemies) {
    if (e.hp <= 0) continue;
    delay += 520;
    setTimeout(() => actEnemy(e), delay);
  }
  setTimeout(startPlayerTurn, delay + 560);
  nav.rerender();
}

function actEnemy(e) {
  const b = G.battle;
  if (!b || b.over || e.hp <= 0) return;
  e.block = 0;
  const intent = e.intent;
  if (intent.kind === 'attack') {
    let dmg = intent.dmg + e.status.str;
    if (e.status.weak > 0) dmg = Math.floor(dmg * 0.75);
    for (let h = 0; h < (intent.hits || 1); h++) damagePlayer(dmg);
    log(`${e.name} attacks for ${dmg}${intent.hits > 1 ? '×' + intent.hits : ''}.`);
  } else if (intent.kind === 'defend') {
    e.block += intent.block;
    log(`${e.name} braces behind ${intent.block} Block.`);
  } else if (intent.kind === 'buff') {
    e.status.str += intent.str;
    log(`${e.name} grows stronger (+${intent.str} Strength).`);
  } else if (intent.kind === 'debuff') {
    if (intent.weak) b.status.weak += intent.weak;
    if (intent.vuln) b.status.vuln += intent.vuln;
    log(`${e.name} curses you (${intent.weak ? 'Weak' : 'Vulnerable'}).`);
  } else if (intent.kind === 'burn') {
    b.status.burn += intent.burn;
    log(`${e.name} sets you ablaze (${intent.burn} Burn).`);
  }
  if (e.status.vuln > 0) e.status.vuln -= 1;
  if (e.status.weak > 0) e.status.weak -= 1;
  rollIntent(e);
  nav.rerender();
}

function startPlayerTurn() {
  const b = G.battle;
  if (!b || b.over) { nav.rerender(); return; }
  if (b.status.burn > 0) {
    G.hp -= b.status.burn;
    floater(`♨ -${b.status.burn}`, 16, 30, 'hurt');
    b.status.burn -= 1;
    checkPlayerDeath();
    if (b.over) { nav.rerender(); return; }
  }
  b.turn += 1;
  b.block = 0; // Block expires at the start of your turn.
  b.energy = b.maxEnergy;
  b.phase = 'player';
  drawCards(5);
  sfx.bell();
  nav.rerender();
}
