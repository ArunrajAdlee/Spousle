// ─── Players ──────────────────────────────────────────────────────────────
// Change the names/emoji to yours. Keep the ids ("p1", "p2") stable once you
// start recording results — they're what the saved data refers to.
export const PLAYERS = [
  { id: 'p1', name: 'Player 1', emoji: '🦊' },
  { id: 'p2', name: 'Player 2', emoji: '🐼' },
];

// ─── Games ────────────────────────────────────────────────────────────────
// Played in this order. Keep each `id` stable once results exist.
//
// scoring.type:
//   "choice" – pick one of `options`; position in the list decides who wins
//   "number" – type a number between min and max
//   "manual" – no score, just tap who won
// scoring.better: "lower" or "higher" (ignored for "manual")
export const GAMES = [
  {
    id: 'wordle',
    name: 'Wordle',
    url: 'https://www.nytimes.com/games/wordle/index.html',
    scoring: {
      type: 'choice',
      label: 'Guesses',
      options: ['1', '2', '3', '4', '5', '6', 'X'],
      better: 'lower',
    },
  },
  {
    id: 'connections',
    name: 'Connections',
    url: 'https://www.nytimes.com/games/connections',
    scoring: {
      type: 'choice',
      label: 'Mistakes',
      options: ['0', '1', '2', '3', 'Failed'],
      better: 'lower',
    },
  },
  {
    id: 'bracket-city',
    name: 'Bracket City',
    url: 'https://www.theatlantic.com/games/bracket-city/',
    scoring: {
      type: 'number',
      label: 'Score',
      min: 0,
      max: 100,
      better: 'higher',
    },
  },
];

// ─── Firebase ─────────────────────────────────────────────────────────────
// Paste the config object from the Firebase console here (see README.md).
// While this is null the site runs in "demo mode": results are saved only in
// this browser, so you can try it out before setting Firebase up.
export const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyDd28SAIZfr7kQaiDS5qb5ssRnwmT3_3Zo',
  authDomain: 'spousle.firebaseapp.com',
  projectId: 'spousle',
  storageBucket: 'spousle.firebasestorage.app',
  messagingSenderId: '471488482168',
  appId: '1:471488482168:web:a3d66552553eb5f9e3968d',
};
