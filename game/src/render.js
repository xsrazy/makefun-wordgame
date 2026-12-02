// Everything the player sees, drawn on one canvas in a fixed 1280x480 design
// space (the canvas keeps that resolution; CSS stretches it to the window).
// Screens: the title with its how-to-play panel, the round in progress with
// its skeleton, rack and feedback, and the end screen with score and rank.
// layout() shares the exact rectangles with input.js, so a click lands where
// the drawing says it does.
import { COLORS, CONFIG } from './config.js';
import { isVowel } from './words.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, rankTitle } from './state.js';

const W = CONFIG.width;
const H = CONFIG.height;

/** A rounded rectangle path, for tiles, panels and buttons. */
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, weight = 'bold', align = 'center', font = 'system-ui, sans-serif') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

/** A little key, the lockpick icon: bow, shaft and two teeth. */
function drawKey(ctx, x, y, size, color) {
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = size * 0.14;
  ctx.beginPath();
  ctx.arc(x, y, size * 0.32, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + size * 0.28, y + size * 0.18);
  ctx.lineTo(x + size * 0.95, y + size * 0.85);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + size * 0.62, y + size * 0.55);
  ctx.lineTo(x + size * 0.62, y + size * 0.85);
  ctx.moveTo(x + size * 0.8, y + size * 0.72);
  ctx.lineTo(x + size * 0.8, y + size * 0.95);
  ctx.stroke();
}

/** The burglar's mask: a dark band with two eye holes. */
function drawMask(ctx, cx, cy, w, h) {
  ctx.fillStyle = COLORS.ink;
  rr(ctx, cx - w / 2, cy - h / 2, w, h, h * 0.45);
  ctx.fill();
  ctx.fillStyle = COLORS.paper;
  ctx.beginPath();
  ctx.ellipse(cx - w * 0.22, cy, w * 0.13, h * 0.26, 0, 0, Math.PI * 2);
  ctx.ellipse(cx + w * 0.22, cy, w * 0.13, h * 0.26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx - w / 2, cy);
  ctx.lineTo(cx - w * 0.62, cy - h * 0.28);
  ctx.moveTo(cx + w / 2, cy);
  ctx.lineTo(cx + w * 0.62, cy - h * 0.28);
  ctx.stroke();
}

function drawButton(ctx, rect, label, sub, enabled = true) {
  ctx.fillStyle = enabled ? COLORS.gold : '#5a5f78';
  rr(ctx, rect.x, rect.y, rect.w, rect.h, 10);
  ctx.fill();
  text(ctx, label, rect.x + rect.w / 2, rect.y + rect.h / 2 - (sub ? 8 : 0), 22, COLORS.tileText);
  if (sub) text(ctx, sub, rect.x + rect.w / 2, rect.y + rect.h / 2 + 14, 12, '#5c4a12', '600');
}

/**
 * Where every clickable thing sits, in design pixels. The skeleton tiles are
 * centred as a row; the rack tiles likewise; the buttons sit in a row under
 * the rack. The title and end screens centre one big button each.
 */
export function layout(game) {
  const out = { slots: [], rack: [], buttons: {} };
  if (game.screen === SCREEN_PLAY && game.round) {
    const word = game.round.word;
    const tile = 64;
    const gap = 10;
    const total = word.length * tile + (word.length - 1) * gap;
    let x = (W - total) / 2;
    const y = 148;
    for (let i = 0; i < word.length; i += 1) {
      out.slots.push({ index: i, x, y, w: tile, h: tile });
      x += tile + gap;
    }
    const rtile = 58;
    const rgap = 10;
    const rtotal = game.round.rack.length * rtile + (game.round.rack.length - 1) * rgap;
    let rx = (W - rtotal) / 2;
    const ry = 296;
    for (const tileObj of game.round.rack) {
      out.rack.push({ id: tileObj.id, letter: tileObj.letter, used: tileObj.used, x: rx, y: ry, w: rtile, h: rtile });
      rx += rtile + rgap;
    }
    const bw = 170;
    const bh = 52;
    const by = 380;
    const btotal = bw * 3 + 20 * 2;
    const bx = (W - btotal) / 2;
    out.buttons.check = { x: bx, y: by, w: bw, h: bh };
    out.buttons.clear = { x: bx + bw + 20, y: by, w: bw, h: bh };
    out.buttons.hint = { x: bx + (bw + 20) * 2, y: by, w: bw, h: bh };
    if (game.round.submitted) {
      out.buttons.next = { x: W / 2 - 110, y: 380, w: 220, h: 52 };
    }
  }
  if (game.screen === SCREEN_TITLE) {
    out.buttons.start = { x: W / 2 - 130, y: 386, w: 260, h: 56 };
  }
  if (game.screen === SCREEN_OVER) {
    out.buttons.again = { x: W / 2 - 130, y: 388, w: 260, h: 56 };
  }
  return out;
}

function drawHeader(ctx, game) {
  ctx.fillStyle = COLORS.bg2;
  ctx.fillRect(0, 0, W, 56);
  ctx.fillStyle = COLORS.panelEdge;
  ctx.fillRect(0, 56, W, 2);
  drawMask(ctx, 52, 28, 52, 26);
  text(ctx, 'VOWEL BURGLAR', 86, 30, 26, COLORS.gold, 'bold', 'left');
  text(ctx, 'every vowel has been stolen', 320, 30, 14, COLORS.muted, '600', 'left');
  const stats = [
    `SCORE ${game.score}`,
    `ROUND ${Math.min(game.roundIndex + 1, CONFIG.rounds)}/${CONFIG.rounds}`,
    `STREAK x${game.streak}`,
  ];
  text(ctx, stats.join('   •   '), W - 190, 30, 16, COLORS.paper, '600', 'right');
  // Lockpicks, top right: a key per pick left, greyed when spent.
  for (let i = 0; i < CONFIG.lockpicks; i += 1) {
    drawKey(ctx, W - 150 + i * 30, 22, 22, i < game.lockpicks ? COLORS.gold : '#454e6e');
  }
  // Timer bar under the header; red when under ten seconds.
  const frac = Math.max(0, game.timeLeft / CONFIG.roundSeconds);
  ctx.fillStyle = '#10142a';
  ctx.fillRect(0, 58, W, 6);
  ctx.fillStyle = frac <= 1 / 3 ? COLORS.danger : COLORS.gold;
  ctx.fillRect(0, 58, W * frac, 6);
}

function drawClue(ctx, game) {
  const entry = game.round.entry;
  ctx.fillStyle = COLORS.panel;
  rr(ctx, 300, 78, W - 600, 46, 12);
  ctx.fill();
  ctx.strokeStyle = COLORS.panelEdge;
  ctx.lineWidth = 1;
  rr(ctx, 300, 78, W - 600, 46, 12);
  ctx.stroke();
  text(ctx, entry.cat.toUpperCase(), 330, 101, 13, COLORS.gold, 'bold', 'left');
  text(ctx, entry.clue, 640, 101, 19, COLORS.paper, '600');
}

function drawSkeleton(ctx, game, lay) {
  const round = game.round;
  for (const slot of lay.slots) {
    const i = slot.index;
    const letter = round.word[i];
    if (!isVowel(letter)) {
      ctx.fillStyle = COLORS.consonant;
      rr(ctx, slot.x, slot.y, slot.w, slot.h, 10);
      ctx.fill();
      ctx.strokeStyle = COLORS.consonantEdge;
      ctx.lineWidth = 2;
      rr(ctx, slot.x, slot.y, slot.w, slot.h, 10);
      ctx.stroke();
      text(ctx, letter, slot.x + slot.w / 2, slot.y + slot.h / 2 + 2, 38, COLORS.paper);
    } else {
      const s = round.slots.find((x) => x.index === i);
      const selected = game.selectedSlot === i && !round.submitted;
      ctx.fillStyle = s.letter ? COLORS.tile : COLORS.slotEmpty;
      rr(ctx, slot.x, slot.y, slot.w, slot.h, 10);
      ctx.fill();
      ctx.strokeStyle = s.wrong ? COLORS.bad : selected ? COLORS.gold : COLORS.slotEdge;
      ctx.lineWidth = selected ? 4 : 2;
      if (!s.letter) ctx.setLineDash([6, 5]);
      rr(ctx, slot.x, slot.y, slot.w, slot.h, 10);
      ctx.stroke();
      ctx.setLineDash([]);
      if (s.letter) {
        text(ctx, s.letter, slot.x + slot.w / 2, slot.y + slot.h / 2 + 2, 38, s.wrong ? '#5c0f0b' : COLORS.tileText);
      } else {
        text(ctx, '?', slot.x + slot.w / 2, slot.y + slot.h / 2 + 2, 30, '#5a68a0');
      }
    }
  }
}

function drawRack(ctx, game, lay) {
  const hasWrong = game.round.slots.some((s) => s.wrong);
  const label = hasWrong
    ? 'Red vowels are in the wrong spot — Backspace undoes one, CLEAR restocks the rack'
    : 'STOLEN VOWELS — click a slot, then a tile (or just type A E I O U)';
  text(ctx, label, W / 2, 282, 13, COLORS.muted, '600');
  for (const tile of lay.rack) {
    if (tile.used) {
      ctx.fillStyle = '#1a2140';
      rr(ctx, tile.x, tile.y, tile.w, tile.h, 10);
      ctx.fill();
      ctx.strokeStyle = '#2c3763';
      ctx.lineWidth = 2;
      rr(ctx, tile.x, tile.y, tile.w, tile.h, 10);
      ctx.stroke();
      continue;
    }
    ctx.fillStyle = COLORS.tile;
    rr(ctx, tile.x, tile.y, tile.w, tile.h, 10);
    ctx.fill();
    ctx.strokeStyle = COLORS.goldDark;
    ctx.lineWidth = 2;
    rr(ctx, tile.x, tile.y, tile.w, tile.h, 10);
    ctx.stroke();
    text(ctx, tile.letter, tile.x + tile.w / 2, tile.y + tile.h / 2 + 2, 32, COLORS.tileText);
  }
}

function drawPlay(ctx, game) {
  const lay = layout(game);
  drawHeader(ctx, game);
  drawClue(ctx, game);
  drawSkeleton(ctx, game, lay);
  const msgColor = game.messageKind === 'good' ? COLORS.good : game.messageKind === 'bad' ? COLORS.bad : COLORS.paper;
  text(ctx, game.message, W / 2, 262, 17, msgColor, '600');
  if (!game.round.submitted) {
    drawRack(ctx, game, lay);
    const complete = game.round.slots.every((s) => s.letter !== null);
    drawButton(ctx, lay.buttons.check, 'CHECK WORD', 'Enter', complete);
    drawButton(ctx, lay.buttons.clear, 'CLEAR', 'Backspace');
    drawButton(ctx, lay.buttons.hint, `BRIBE  (-${CONFIG.hintCost})`, `H  •  ${game.hintsLeft} left`, game.hintsLeft > 0);
    text(ctx, 'Click a slot, then a vowel tile — or type the vowels straight in.  Enter checks, Backspace undoes, H bribes the burglar.', W / 2, 456, 13, COLORS.muted, '600');
  } else {
    const label = game.round.solved ? `SOLVED!  +${game.gained} points` : `The word was ${game.round.word}`;
    text(ctx, label, W / 2, 330, 26, game.round.solved ? COLORS.good : COLORS.bad);
    drawButton(ctx, lay.buttons.next, game.roundIndex + 1 >= CONFIG.rounds || game.lockpicks <= 0 ? 'SEE RESULTS' : 'NEXT WORD', 'Enter');
  }
  return lay;
}

function drawTitle(ctx, game) {
  ctx.fillStyle = COLORS.bg;
  ctx.fillRect(0, 0, W, H);
  drawMask(ctx, W / 2, 66, 120, 56);
  text(ctx, 'VOWEL BURGLAR', W / 2, 132, 52, COLORS.gold);
  text(ctx, 'A burglar stole every vowel in town. Only you can put them back.', W / 2, 168, 18, COLORS.paper, '600');
  // How-to-play panel: the rules, the controls and the twist, on screen.
  const px = 240;
  const py = 188;
  const pw = W - 480;
  const ph = 172;
  ctx.fillStyle = COLORS.panel;
  rr(ctx, px, py, pw, ph, 14);
  ctx.fill();
  ctx.strokeStyle = COLORS.panelEdge;
  ctx.lineWidth = 1;
  rr(ctx, px, py, pw, ph, 14);
  ctx.stroke();
  text(ctx, 'HOW TO PLAY', W / 2, py + 24, 16, COLORS.gold, 'bold');
  const rules = [
    '1.  Each word lost all its vowels — the rack holds exactly the stolen ones, shuffled.',
    '2.  Click a blank slot, then a vowel tile — or type A E I O U. Enter checks the word.',
    '3.  Wrong vowels turn red: fix only those. A wrong check costs one lockpick (you have 3).',
    '4.  THE TWIST: the rack never lies. Every tile belongs somewhere — placement is the puzzle.',
  ];
  rules.forEach((line, i) => {
    text(ctx, line, W / 2, py + 52 + i * 24, 15, COLORS.paper, '600');
  });
  text(ctx, '10 rounds  •  30 seconds each  •  Streaks multiply your score  •  H bribes the burglar for a hint', W / 2, py + 52 + 4 * 24 + 8, 13, COLORS.muted, '600');
  const lay = layout(game);
  drawButton(ctx, lay.buttons.start, 'START THE HEIST', 'Click or press Enter');
  if (game.best > 0) text(ctx, `Best score: ${game.best}`, W / 2, 458, 14, COLORS.muted, '600');
  return lay;
}

function drawOver(ctx, game) {
  ctx.fillStyle = COLORS.bg;
  ctx.fillRect(0, 0, W, H);
  const title = game.solved >= 10 ? 'CASE CLOSED — EVERY VOWEL HOME!' : game.lockpicks <= 0 ? 'THE BURGLAR GOT AWAY...' : 'CASE CLOSED!';
  text(ctx, title, W / 2, 84, 40, COLORS.gold);
  text(ctx, `You solved ${game.solved} of ${CONFIG.rounds} words`, W / 2, 126, 19, COLORS.paper, '600');
  text(ctx, `${game.score}`, W / 2, 196, 72, COLORS.paper);
  text(ctx, 'POINTS', W / 2, 240, 15, COLORS.muted, 'bold');
  text(ctx, `Rank: ${rankTitle(game.score, game.solved)}`, W / 2, 272, 22, COLORS.gold);
  text(ctx, `Best streak: x${game.bestStreak}   •   Lockpicks left: ${game.lockpicks}   •   Hints left: ${game.hintsLeft}`, W / 2, 312, 16, COLORS.paper, '600');
  const tip =
    game.solved >= 10
      ? 'Flawless. The town owes you a statue.'
      : 'Tip: the rack holds exactly the stolen vowels — if a tile is left over, a slot is wrong.';
  text(ctx, tip, W / 2, 348, 15, COLORS.muted, '600');
  const lay = layout(game);
  drawButton(ctx, lay.buttons.again, 'PLAY AGAIN', 'Click or press Enter');
  return lay;
}

/** Draw the whole game for the current screen. */
export function draw(ctx, game) {
  ctx.fillStyle = COLORS.bg;
  ctx.fillRect(0, 0, W, H);
  if (game.screen === SCREEN_TITLE) return drawTitle(ctx, game);
  if (game.screen === SCREEN_OVER) return drawOver(ctx, game);
  return drawPlay(ctx, game);
}
