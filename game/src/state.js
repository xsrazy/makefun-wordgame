// The game state machine: title, one round at a time, and game over. It owns
// the score, the streak, the lockpicks, the hints and the clock, and answers
// every player action with a small result the renderer turns into feedback.
// Nothing here touches the DOM or the canvas; main.js drives it, render.js
// draws it.
import { CONFIG } from './config.js';
import { WORDS } from './words.js';
import { checkRound, clearAll, clearSlot, currentGuess, firstEmptySlot, makeRound, placeVowel, revealHint, scoreForSolve } from './rules.js';
import { makeRng, pickSome } from './random.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

/** A fresh game: ten words drawn from the list, score and streak at zero. */
export function newGame(seed) {
  const rng = makeRng(seed);
  const entries = pickSome(WORDS, CONFIG.rounds, rng);
  return {
    screen: SCREEN_TITLE,
    seed,
    entries,
    rng,
    roundIndex: 0,
    round: null,
    score: 0,
    streak: 0,
    bestStreak: 0,
    lockpicks: CONFIG.lockpicks,
    hintsLeft: CONFIG.hints,
    solved: 0,
    timeLeft: CONFIG.roundSeconds,
    selectedSlot: null,
    message: '',
    messageKind: '',
    gained: 0,
    lastAnswer: '',
    best: 0,
  };
}

/** Start the next round, or end the game when the words run out. */
export function startRound(game) {
  if (game.roundIndex >= game.entries.length) {
    game.screen = SCREEN_OVER;
    game.round = null;
    return false;
  }
  game.round = makeRound(game.entries[game.roundIndex], game.rng);
  game.timeLeft = CONFIG.roundSeconds;
  game.selectedSlot = firstEmptySlot(game.round)?.index ?? null;
  game.message = 'The burglar struck again. Put the vowels back!';
  game.messageKind = '';
  game.gained = 0;
  game.screen = SCREEN_PLAY;
  return true;
}

/** Begin a game from the title screen. */
export function startGame(game) {
  game.roundIndex = 0;
  game.score = 0;
  game.streak = 0;
  game.bestStreak = 0;
  game.lockpicks = CONFIG.lockpicks;
  game.hintsLeft = CONFIG.hints;
  game.solved = 0;
  startRound(game);
}

/** Tick the round clock down by `dt` seconds; a timeout costs a lockpick. */
export function tick(game, dt) {
  if (game.screen !== SCREEN_PLAY || !game.round || game.round.submitted) return;
  game.timeLeft -= dt;
  if (game.timeLeft <= 0) {
    game.timeLeft = 0;
    game.round.failed = true;
    game.round.submitted = true;
    game.lastAnswer = game.round.word;
    game.streak = 0;
    game.lockpicks -= 1;
    game.message = `Time's up! The word was ${game.round.word}.`;
    game.messageKind = 'bad';
    if (game.lockpicks <= 0) game.screen = SCREEN_OVER;
  }
}

/** Place a rack tile into a slot (or the first empty slot when none is picked). */
export function place(game, slotIndex, tileId) {
  if (game.screen !== SCREEN_PLAY || !game.round || game.round.submitted) return false;
  const target = slotIndex ?? firstEmptySlot(game.round)?.index ?? null;
  if (target === null) return false;
  const ok = placeVowel(game.round, target, tileId);
  if (ok) {
    game.selectedSlot = firstEmptySlot(game.round)?.index ?? target;
    game.message = '';
  }
  return ok;
}

/** Place a typed vowel (A E I O U) into the selected or first empty slot. */
export function typeVowel(game, letter) {
  if (game.screen !== SCREEN_PLAY || !game.round || game.round.submitted) return false;
  const tile = game.round.rack.find((t) => !t.used && t.letter === letter);
  if (!tile) return false;
  return place(game, game.selectedSlot, tile.id);
}

/** Clear the selected slot, or the last filled one. */
export function undo(game) {
  if (game.screen !== SCREEN_PLAY || !game.round || game.round.submitted) return false;
  let target = game.selectedSlot;
  if (target === null || game.round.slots.find((s) => s.index === target)?.letter === null) {
    const filled = game.round.slots.filter((s) => s.letter !== null);
    target = filled.length > 0 ? filled[filled.length - 1].index : null;
  }
  if (target === null) return false;
  const ok = clearSlot(game.round, target);
  if (ok) game.selectedSlot = target;
  return ok;
}

/** Check the filled word: solve it, or lose a lockpick and keep fixing it. */
export function submit(game) {
  if (game.screen !== SCREEN_PLAY || !game.round || game.round.submitted) return null;
  if (!game.round.slots.every((s) => s.letter !== null)) return null;
  const result = checkRound(game.round);
  if (result.solved) {
    const gained = scoreForSolve(game.round.word.length, game.timeLeft, game.streak);
    game.score += gained;
    game.gained = gained;
    game.solved += 1;
    game.streak += 1;
    game.bestStreak = Math.max(game.bestStreak, game.streak);
    game.message = `Caught red-handed! +${gained} points.`;
    game.messageKind = 'good';
    return { solved: true, gained };
  }
  game.streak = 0;
  game.lockpicks -= 1;
  game.round.submitted = false;
  game.message = `${result.correct} of ${result.total} vowels in the right spot. Fix the red ones!`;
  game.messageKind = 'bad';
  if (game.lockpicks <= 0) {
    game.lastAnswer = game.round.word;
    game.screen = SCREEN_OVER;
  }
  return { solved: false, correct: result.correct, total: result.total };
}

/** Bribe the burglar: reveal one vowel in place for points. */
export function hint(game) {
  if (game.screen !== SCREEN_PLAY || !game.round || game.round.submitted) return null;
  if (game.hintsLeft <= 0) {
    game.message = 'No bribes left. The burglar drives a hard bargain.';
    game.messageKind = 'bad';
    return null;
  }
  const slot = revealHint(game.round);
  if (!slot) return null;
  game.hintsLeft -= 1;
  game.score = Math.max(0, game.score - CONFIG.hintCost);
  game.message = `Bribed! The ${game.round.word[slot.index]} goes here. -${CONFIG.hintCost} points.`;
  game.messageKind = '';
  game.selectedSlot = firstEmptySlot(game.round)?.index ?? slot.index;
  return slot;
}

/** Clear every placed vowel back to the rack. */
export function clear(game) {
  if (game.screen !== SCREEN_PLAY || !game.round || game.round.submitted) return;
  clearAll(game.round);
  game.selectedSlot = firstEmptySlot(game.round)?.index ?? null;
  game.message = 'Rack restocked. Start again!';
  game.messageKind = '';
}

/** Move on after a solved or failed round. */
export function nextRound(game) {
  if (game.screen !== SCREEN_PLAY) return;
  game.roundIndex += 1;
  if (game.roundIndex >= game.entries.length || game.lockpicks <= 0) {
    game.screen = SCREEN_OVER;
    game.round = null;
    return;
  }
  startRound(game);
}

/** The rank title the end screen awards for a final score. */
export function rankTitle(score, solved) {
  if (solved >= 10) return 'Master Locksmith';
  if (score >= 2500) return 'Chief Inspector';
  if (score >= 1800) return 'Star Detective';
  if (score >= 1200) return 'Beat Cop';
  if (solved >= 5) return 'Rookie Sleuth';
  return 'Night Watchman';
}

export { currentGuess };
