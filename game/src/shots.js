// The screenshot scenes behind ?shot=start|play|feedback|end. Each one builds a real
// game state from a fixed seed and drives the real rules forward, so a frame
// is what a short game really looks like and the same seed always gives the
// same frame. No clock runs in a shot: the timer is frozen, so two captures
// of one scene are identical.
import { CONFIG } from './config.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, newGame, startGame, startRound, submit, typeVowel } from './state.js';

/**
 * Set `game` to the named scene (start, play, feedback or end; any other name
 * is start) and return the screen to draw. The play scene fills the first two
 * vowel slots and stops, so the frame shows a round in progress; the feedback
 * scene rotates every vowel one slot along, so each lands wrong, and checks,
 * so the frame shows the red feedback. The end scene plays three rounds to a
 * finish, so the frame shows a real score, a real rank and real stats.
 */
export function stageShot(name, game) {
  if (name === 'play') {
    startGame(game);
    const round = game.round;
    // Fill the first two vowel slots correctly and stop: the frame shows a
    // round in progress, the skeleton half built, and the rack with the
    // vowels still to place.
    const slots = round.slots;
    for (let i = 0; i < Math.min(2, slots.length); i += 1) {
      typeVowel(game, round.word[slots[i].index]);
    }
    game.timeLeft = 21;
    return SCREEN_PLAY;
  }
  if (name === 'feedback') {
    startGame(game);
    const round = game.round;
    // Rotate every vowel one slot along, so each lands in the wrong place,
    // then check: the frame shows the red feedback and the message that
    // explains it, with the rack spent and the buttons still there.
    const slots = round.slots;
    const n = slots.length;
    for (let i = 0; i < n; i += 1) {
      game.selectedSlot = slots[i].index;
      typeVowel(game, round.word[slots[(i + 1) % n].index]);
    }
    game.timeLeft = 21;
    submit(game);
    game.timeLeft = 21;
    return SCREEN_PLAY;
  }
  if (name === 'end') {
    startGame(game);
    // Play three rounds: solve two cleanly, fail the third on the clock, so
    // the end screen carries a real score, streak and rank.
    for (let roundNo = 0; roundNo < 3; roundNo += 1) {
      const round = game.round;
      if (!round) break;
      if (roundNo < 2) {
        for (const slot of round.slots) typeVowel(game, round.word[slot.index]);
        game.timeLeft = 18 + roundNo;
        submit(game);
      } else {
        game.timeLeft = 0;
        game.round.submitted = true;
        game.round.failed = true;
        game.lockpicks = 0;
      }
      if (roundNo < 2) {
        game.roundIndex += 1;
        if (game.roundIndex < CONFIG.rounds) startRound(game);
      }
    }
    game.screen = SCREEN_OVER;
    game.round = null;
    return SCREEN_OVER;
  }
  game.screen = SCREEN_TITLE;
  return SCREEN_TITLE;
}

/** A fresh game for a shot: seeded from the URL, never from the clock. */
export function shotGame(seed) {
  return newGame(seed);
}
