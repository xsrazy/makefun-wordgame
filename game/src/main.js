// Bootstrap: build the game, wire input, and run the clock. A ?shot= URL
// renders one frozen screenshot scene instead of the live game (see shots.js),
// so the maker can capture the title, a round in progress and the end screen
// without playing them by hand.
import { CONFIG } from './config.js';
import { newGame, tick } from './state.js';
import { draw } from './render.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
canvas.width = CONFIG.width;
canvas.height = CONFIG.height;
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') ?? '1') || 1;

const game = newGame(shot ? seed : (Date.now() % 2147483647));
if (shot) {
  stageShot(shot, game);
  draw(ctx, game);
  document.title = `Vowel Burglar — ${shot}`;
} else {
  let best = 0;
  try {
    best = Number(window.localStorage.getItem('vowel-burglar-best') ?? '0') || 0;
  } catch {
    best = 0;
  }
  game.best = best;
  const redraw = () => {
    draw(ctx, game);
    const round = game.round;
    status.textContent = round
      ? `Round ${game.roundIndex + 1} of ${CONFIG.rounds}. ${round.entry.clue}. Score ${game.score}.`
      : `Vowel Burglar. Score ${game.score}.`;
    if (game.screen === 'over' && game.score > game.best) {
      game.best = game.score;
      try {
        window.localStorage.setItem('vowel-burglar-best', String(game.best));
      } catch {
        /* offline play without storage still works */
      }
    }
  };
  attachInput(canvas, game, redraw);
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.25, (now - last) / 1000);
    last = now;
    const before = game.screen;
    tick(game, dt);
    if (game.screen !== before || game.screen === 'play') redraw();
    requestAnimationFrame(frame);
  };
  redraw();
  requestAnimationFrame(frame);
}
