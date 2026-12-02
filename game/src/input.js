// Keyboard and mouse: every control the game promises on screen. Clicks land
// through the rectangles render.js lays out; keys mirror the buttons (Enter,
// Backspace, H, the vowels, R to restart). Coordinates arrive in canvas
// pixels; the canvas is fixed at the design resolution, so a click maps
// straight onto layout rectangles.
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, clear, hint, nextRound, place, startGame, submit, typeVowel, undo } from './state.js';
import { layout } from './render.js';

function inside(x, y, rect) {
  return rect && x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

/** Pick a rack tile by its letter for a typed vowel. */
function rackTileFor(game, letter) {
  return game.round.rack.find((t) => !t.used && t.letter === letter);
}

export function attachInput(canvas, game, redraw) {
  canvas.addEventListener('click', (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((event.clientY - rect.top) / rect.height) * canvas.height;
    const lay = layout(game);
    if (game.screen === SCREEN_TITLE) {
      if (inside(x, y, lay.buttons.start)) {
        startGame(game);
        redraw();
      }
      return;
    }
    if (game.screen === SCREEN_OVER) {
      if (inside(x, y, lay.buttons.again)) {
        startGame(game);
        redraw();
      }
      return;
    }
    if (game.screen !== SCREEN_PLAY || !game.round) return;
    if (game.round.submitted) {
      if (inside(x, y, lay.buttons.next)) {
        nextRound(game);
        redraw();
      }
      return;
    }
    for (const slot of lay.slots) {
      if (inside(x, y, slot)) {
        const wordIndex = slot.index;
        const isSlot = game.round.slots.some((s) => s.index === wordIndex);
        if (isSlot) {
          game.selectedSlot = wordIndex;
          game.message = '';
          redraw();
        }
        return;
      }
    }
    for (const tile of lay.rack) {
      if (!tile.used && inside(x, y, tile)) {
        if (place(game, game.selectedSlot, tile.id)) redraw();
        return;
      }
    }
    if (inside(x, y, lay.buttons.check)) {
      if (game.round.slots.every((s) => s.letter !== null)) {
        submit(game);
        redraw();
      }
      return;
    }
    if (inside(x, y, lay.buttons.clear)) {
      clear(game);
      redraw();
      return;
    }
    if (inside(x, y, lay.buttons.hint)) {
      hint(game);
      redraw();
    }
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key;
    if (game.screen === SCREEN_TITLE && (key === 'Enter' || key === ' ')) {
      event.preventDefault();
      startGame(game);
      redraw();
      return;
    }
    if (game.screen === SCREEN_OVER && (key === 'Enter' || key === ' ' || key.toLowerCase() === 'r')) {
      event.preventDefault();
      startGame(game);
      redraw();
      return;
    }
    if (game.screen !== SCREEN_PLAY || !game.round) return;
    if (game.round.submitted) {
      if (key === 'Enter' || key === ' ') {
        event.preventDefault();
        nextRound(game);
        redraw();
      }
      return;
    }
    const upper = key.toUpperCase();
    if (['A', 'E', 'I', 'O', 'U'].includes(upper)) {
      if (rackTileFor(game, upper)) {
        typeVowel(game, upper);
        redraw();
      }
      return;
    }
    if (key === 'Enter') {
      event.preventDefault();
      if (game.round.slots.every((s) => s.letter !== null)) {
        submit(game);
        redraw();
      }
      return;
    }
    if (key === 'Backspace' || key === 'Delete') {
      event.preventDefault();
      if (undo(game)) redraw();
      return;
    }
    if (upper === 'H') {
      hint(game);
      redraw();
      return;
    }
    if (upper === 'C') {
      clear(game);
      redraw();
    }
  });
}
