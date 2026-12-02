// The wordplay at the heart of Vowel Burglar, as pure functions with no DOM in
// them, so the rules can be tested on their own: the burglar steals every vowel
// out of a word, scrambles them into a rack, and the player must put each vowel
// back in the slot it came from. The rack holds exactly the stolen vowels, so
// the puzzle is placement, not guessing: a word with vowels A, E, E leaves a
// rack of [A, E, E] in a shuffled order, and only one arrangement spells it.
import { CONFIG } from './config.js';
import { isVowel } from './words.js';
import { shuffle } from './random.js';

/**
 * Build a round from a word entry and a random generator: the skeleton (the
 * word with its vowels blanked), the rack (the stolen vowels, shuffled), and
 * the slots (one per vowel, in word order). A slot holds the letter placed in
 * it, or null while it is still empty.
 */
export function makeRound(entry, rng) {
  const word = entry.w;
  const slots = [];
  for (let i = 0; i < word.length; i += 1) {
    if (isVowel(word[i])) slots.push({ index: i, letter: null, wrong: false });
  }
  const stolen = slots.map((slot) => word[slot.index]);
  return {
    entry,
    word,
    skeleton: word.split('').map((letter) => (isVowel(letter) ? null : letter)),
    slots,
    rack: shuffle(stolen, rng).map((letter, i) => ({ id: i, letter, used: false })),
    submitted: false,
    solved: false,
    failed: false,
  };
}

/** The first empty slot, or null when every slot is filled. */
export function firstEmptySlot(round) {
  return round.slots.find((slot) => slot.letter === null) ?? null;
}

/**
 * Place the rack tile `tileId` into `slotIndex` (a word position). The tile
 * leaves the rack while it sits in a slot; placing into a filled slot swaps
 * that letter back to the rack first. Returns false when the move is illegal
 * (a used tile, or a consonant position).
 */
export function placeVowel(round, slotIndex, tileId) {
  const slot = round.slots.find((s) => s.index === slotIndex);
  const tile = round.rack.find((t) => t.id === tileId);
  if (!slot || !tile || tile.used || round.submitted) return false;
  if (slot.letter !== null) {
    const old = round.rack.find((t) => t.used && t.letter === slot.letter && t.placedIn === slot.index);
    if (old) {
      old.used = false;
      delete old.placedIn;
    }
  }
  slot.letter = tile.letter;
  slot.wrong = false;
  tile.used = true;
  tile.placedIn = slot.index;
  return true;
}

/** Clear one slot, returning its letter to the rack. */
export function clearSlot(round, slotIndex) {
  const slot = round.slots.find((s) => s.index === slotIndex);
  if (!slot || slot.letter === null || round.submitted) return false;
  const tile = round.rack.find((t) => t.used && t.placedIn === slot.index);
  if (tile) {
    tile.used = false;
    delete tile.placedIn;
  }
  slot.letter = null;
  slot.wrong = false;
  return true;
}

/** Clear every slot, returning all placed vowels to the rack. */
export function clearAll(round) {
  for (const slot of round.slots) clearSlot(round, slot.index);
}

/** True when every vowel slot holds a letter. */
export function isComplete(round) {
  return round.slots.every((slot) => slot.letter !== null);
}

/**
 * Check a completed round: mark each slot right or wrong, and say whether
 * the word is solved. A wrong check leaves the letters in place, flagged, so
 * the player can see which guesses missed and fix only those.
 */
export function checkRound(round) {
  let correct = 0;
  for (const slot of round.slots) {
    slot.wrong = slot.letter !== round.word[slot.index];
    if (!slot.wrong) correct += 1;
  }
  round.submitted = true;
  round.solved = correct === round.slots.length;
  return { solved: round.solved, correct, total: round.slots.length };
}

/**
 * Reveal one correct vowel in place (the hint): the first wrong or empty
 * slot, filled from the rack when a matching tile is still free. Returns the
 * slot it filled, or null when nothing is left to reveal.
 */
export function revealHint(round) {
  const slot = round.slots.find((s) => s.letter === null || s.wrong);
  if (!slot) return null;
  if (slot.letter !== null) clearSlot(round, slot.index);
  const tile = round.rack.find((t) => !t.used && t.letter === round.word[slot.index]);
  if (!tile) return null;
  placeVowel(round, slot.index, tile.id);
  slot.wrong = false;
  return slot;
}

/** The word as the player has built it so far, blanks shown as underscores. */
export function currentGuess(round) {
  return round.word
    .split('')
    .map((letter, i) => {
      if (!isVowel(letter)) return letter;
      const slot = round.slots.find((s) => s.index === i);
      return slot && slot.letter ? slot.letter : '_';
    })
    .join('');
}

/**
 * Points for solving a word: a base, a bonus per letter, a bonus per second
 * left on the clock, and a bonus per step of the streak. Wrong checks and
 * timeouts score nothing for the round.
 */
export function scoreForSolve(wordLength, secondsLeft, streak) {
  return (
    CONFIG.basePoints +
    CONFIG.pointsPerLetter * wordLength +
    CONFIG.pointsPerSecondLeft * Math.max(0, Math.floor(secondsLeft)) +
    CONFIG.pointsPerStreak * streak
  );
}
