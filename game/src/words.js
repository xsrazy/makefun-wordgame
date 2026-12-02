// The word list for Vowel Burglar: every word the burglar can steal from.
// Each entry is a word the player must rebuild, a clue that makes the skeleton
// solvable, and a category shown on its chip. Rules for the list, kept by hand:
// every word is 6 to 10 letters, holds at least two vowels (A E I O U; Y is a
// consonant here), and has no repeated consonant skeleton that another word in
// the list shares, so a skeleton plus its clue points at exactly one word.
export const WORDS = [
  { w: 'BUTTERFLY', clue: 'An insect with painted wings', cat: 'Animals' },
  { w: 'STRAWBERRY', clue: 'A red berry with seeds on the outside', cat: 'Food' },
  { w: 'CHOCOLATE', clue: 'A sweet brown treat that melts in your hand', cat: 'Food' },
  { w: 'OCTOPUS', clue: 'Eight arms and three hearts', cat: 'Animals' },
  { w: 'VOLCANO', clue: 'A mountain that sometimes explodes', cat: 'Nature' },
  { w: 'GUITAR', clue: 'Six strings you strum to make music', cat: 'Things' },
  { w: 'PENGUIN', clue: 'A bird that swims but cannot fly', cat: 'Animals' },
  { w: 'RAINBOW', clue: 'Colours in the sky after the rain', cat: 'Nature' },
  { w: 'LIBRARY', clue: 'A quiet house full of borrowed stories', cat: 'Places' },
  { w: 'MEADOW', clue: 'A field of grass and wild flowers', cat: 'Nature' },
  { w: 'JUNGLE', clue: 'A wild green place full of hidden animals', cat: 'Nature' },
  { w: 'COMPASS', clue: 'It always knows which way is north', cat: 'Things' },
  { w: 'LANTERN', clue: 'A little lamp you carry into the dark', cat: 'Things' },
  { w: 'HARBOR', clue: 'Where ships rest safe from the sea', cat: 'Places' },
  { w: 'THUNDER', clue: "The sky's loud drum after lightning", cat: 'Nature' },
  { w: 'WHISPER', clue: 'Talking so softly only one person hears', cat: 'Fun' },
  { w: 'PUZZLE', clue: 'Pieces that only fit together one way', cat: 'Fun' },
  { w: 'GALAXY', clue: 'A city of stars, spinning in space', cat: 'Nature' },
  { w: 'BICYCLE', clue: 'Two wheels and a lot of leg power', cat: 'Things' },
  { w: 'ELEPHANT', clue: 'The biggest land animal, with a trunk', cat: 'Animals' },
  { w: 'DOLPHIN', clue: 'A clever sea animal that loves to jump', cat: 'Animals' },
  { w: 'TORNADO', clue: 'A spinning storm that touches the ground', cat: 'Nature' },
  { w: 'CUPCAKE', clue: 'A tiny cake with frosting on top', cat: 'Food' },
  { w: 'POPCORN', clue: 'It pops when the movie starts', cat: 'Food' },
  { w: 'SNOWMAN', clue: 'Built from snow, with a carrot nose', cat: 'Fun' },
  { w: 'FIREFLY', clue: 'A tiny bug that glows in the dark', cat: 'Animals' },
  { w: 'SEASHELL', clue: 'You hold it to your ear to hear the sea', cat: 'Nature' },
  { w: 'BACKPACK', clue: 'You carry your school on your shoulders', cat: 'Things' },
  { w: 'MOONLIGHT', clue: "The sun's silver echo at night", cat: 'Nature' },
  { w: 'SUNFLOWER', clue: 'A tall flower that follows the sun', cat: 'Nature' },
  { w: 'TREASURE', clue: 'Buried gold that pirates dream about', cat: 'Fun' },
  { w: 'ADVENTURE', clue: 'A journey full of surprises and danger', cat: 'Fun' },
  { w: 'NOTEBOOK', clue: 'Paper pages waiting for your ideas', cat: 'Things' },
  { w: 'KEYBOARD', clue: 'You type on it to talk to a computer', cat: 'Things' },
  { w: 'AIRPLANE', clue: 'It carries people through the clouds', cat: 'Things' },
  { w: 'CAMPFIRE', clue: 'Crackling flames under the stars', cat: 'Nature' },
  { w: 'DRAGON', clue: 'A fire-breathing beast from old stories', cat: 'Fun' },
  { w: 'WIZARD', clue: 'A wise one who casts spells', cat: 'Fun' },
  { w: 'CASTLE', clue: "A king's stone home with tall towers", cat: 'Places' },
  { w: 'FOREST', clue: 'A quiet world of trees and birdsong', cat: 'Nature' },
  { w: 'DESERT', clue: 'Miles of sand and almost no rain', cat: 'Places' },
  { w: 'ISLAND', clue: 'Land with water all around it', cat: 'Places' },
  { w: 'ROCKET', clue: 'It blasts off toward the stars', cat: 'Things' },
  { w: 'PLANET', clue: 'Earth is one; Mars is another', cat: 'Nature' },
  { w: 'CIRCUS', clue: 'Clowns, acrobats and a big top tent', cat: 'Fun' },
  { w: 'BRIDGE', clue: 'It lets you walk over the river', cat: 'Places' },
  { w: 'MARKET', clue: 'Stalls full of food, noise and bargains', cat: 'Places' },
  { w: 'PYRAMID', clue: 'A giant stone triangle in the desert', cat: 'Places' },
];

/** The vowels the burglar steals. Y is a consonant in this game. */
export const VOWELS = ['A', 'E', 'I', 'O', 'U'];

export function isVowel(letter) {
  return VOWELS.includes(letter);
}

/** How many vowels a word holds; the list keeps this at two or more. */
export function vowelCount(word) {
  let n = 0;
  for (const letter of word) if (isVowel(letter)) n += 1;
  return n;
}
