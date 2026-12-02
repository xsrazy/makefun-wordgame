// Game constants: one place for every number the rules and the renderer share,
// so a tweak to pacing or scoring lands in both at once.
export const CONFIG = {
  /** Rounds in one short game. */
  rounds: 10,
  /** Seconds on the clock for each round. */
  roundSeconds: 30,
  /** Lockpicks (lives) for a whole game: a wrong check or a timeout costs one. */
  lockpicks: 3,
  /** Hints ("bribe the burglar") per game; each reveals one vowel in place. */
  hints: 2,
  /** Points a hint costs. */
  hintCost: 50,
  /** Points for solving a word, before the bonuses below. */
  basePoints: 100,
  /** Extra points per letter of the solved word. */
  pointsPerLetter: 15,
  /** Points per whole second left on the clock when a word is solved. */
  pointsPerSecondLeft: 5,
  /** Extra points per step of the current streak. */
  pointsPerStreak: 20,
  /** The design resolution the renderer lays out for; screenshots are 1280x480. */
  width: 1280,
  height: 480,
};

/** Colours of the night-heist look: deep navy, gold, paper, and alarm red. */
export const COLORS = {
  bg: '#141a2e',
  bg2: '#1d2542',
  panel: '#232c4d',
  panelEdge: '#39457a',
  gold: '#f2c14e',
  goldDark: '#c99a2e',
  paper: '#f4ead3',
  muted: '#9aa5c7',
  consonant: '#2e3a63',
  consonantEdge: '#4a5892',
  slotEmpty: '#20294a',
  slotEdge: '#5a68a0',
  tile: '#f2c14e',
  tileText: '#241a05',
  good: '#58c98a',
  bad: '#e5534b',
  danger: '#e5534b',
  ink: '#10142a',
};
