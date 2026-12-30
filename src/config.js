// ─── Players ──────────────────────────────────────────────────────────────
// Default names/emoji (you can change them in the app's Settings tab). Keep the
// ids ("p1", "p2") stable — they're what the saved results refer to.
// `avatar` is a picture in src/assets/avatars/, shown instead of the emoji.
export const PLAYERS = [
  { id: 'p1', name: 'Arun', emoji: '🦊', avatar: 'p1.webp' },
  { id: 'p2', name: 'Anika', emoji: '🐼', avatar: 'p2.webp' },
];

// ─── Games ────────────────────────────────────────────────────────────────
// The library shown on the Games tab; Versus shuffles all of them each round.
// Keep each `id` stable once results exist.
export const GAMES = [
  {
    id: 'wordle',
    name: 'Wordle',
    url: 'https://www.nytimes.com/games/wordle/index.html',
  },
  {
    id: 'connections',
    name: 'Connections',
    url: 'https://www.nytimes.com/games/connections',
  },
  {
    id: 'bracket-city',
    name: 'Bracket City',
    url: 'https://www.theatlantic.com/games/bracket-city/',
  },
  {
    id: 'strands',
    name: 'Strands',
    url: 'https://www.nytimes.com/games/strands',
  },
  {
    id: 'minicrossword',
    name: 'MiniCrossword',
    url: 'https://minicrossword.com/',
  },
  {
    id: 'squaredle',
    name: 'Squaredle',
    url: 'https://squaredle.app/?level=xp',
  },
  { id: 'waffle', name: 'Waffle', url: 'https://wafflegame.net/daily' },
  { id: 'verticle', name: 'Verticle', url: 'https://verticle.netlify.app/' },
  { id: 'xordle', name: 'Xordle', url: 'https://xordle.org/' },
  { id: 'feudle', name: 'Feudle', url: 'https://googlefeud.com/feudle/' },
  { id: 'jumblie', name: 'Jumblie', url: 'https://jumblie.com/' },
  { id: 'angledle', name: 'Angledle', url: 'https://angledle.com/' },
  { id: 'nerdle', name: 'Nerdle', url: 'https://nerdlegame.com/?st=0' },
  { id: 'dodeku', name: 'Dodeku', url: 'https://dodeku.com/' },
  { id: 'padlock', name: 'Padlock', url: 'https://www.padlockgame.net/' },
  { id: 'sudoku', name: 'Sudoku', url: 'https://sudoku.com/' },
  { id: 'minigolfie', name: 'Minigolfle', url: 'https://minigolfle.com/' },
  { id: 'flagle', name: 'Flagle', url: 'https://www.flagle.io/' },
  { id: 'spellcheck', name: 'SpellCheck', url: 'https://spellcheck.xyz/' },
  {
    id: 'wikipedia-game',
    name: 'Wikipedia game',
    url: 'https://www.thewikigamedaily.com/',
  },
  {
    id: 'sedecordle',
    name: 'Sedecordle',
    url: 'https://sedecordle.com/?mode=daily',
  },
  {
    id: 'size-it-up',
    name: 'Size It Up',
    url: 'https://magnitudle.com/size-it-up',
  },
  { id: 'timed', name: 'Timed', url: 'https://freehand.fun/timed' },
  { id: 'dropped', name: 'Dropped', url: 'https://freehand.fun/dropped' },
  { id: 'marked', name: 'Marked', url: 'https://freehand.fun/marked' },
  {
    id: 'got-rhythm',
    name: 'Got Rhythm?',
    url: 'https://www.concerthotels.com/got-rhythm',
  },
  {
    id: 'reaction-time',
    name: 'Reaction Time',
    url: 'https://humanbenchmark.com/tests/reactiontime',
  },
  {
    id: 'verbal-memory',
    name: 'Verbal Memory',
    url: 'https://humanbenchmark.com/tests/verbal-memory',
  },
  { id: 'type-racer', name: 'Type Racer', url: 'https://play.typeracer.com/' },
  { id: 'krillion', name: 'Krillion', url: 'https://krillion.io/' },
  {
    id: 'battleship',
    name: 'Battleship',
    url: 'https://battleships.io/',
  },
  {
    id: 'connect-4',
    name: 'Connect 4',
    url: 'https://papergames.io/en/connect4',
  },
  {
    id: 'trivia-duel',
    name: 'Trivia Duel',
    url: 'https://www.triviaduel.com/',
  },
  { id: 'costcodle', name: 'Costcodle', url: 'https://costcodle.com/' },
  {
    id: 'timeguessr',
    name: 'TimeGuessr',
    url: 'https://timeguessr.com/play?mode=daily',
  },
  {
    id: 'foodguessr',
    name: 'Foodguessr',
    url: 'https://www.foodguessr.com/game/daily',
  },
  {
    id: 'higherlowergame',
    name: 'Higher or Lower',
    url: 'https://www.higherlowergame.com/',
  },
  {
    id: 'cartogle',
    name: 'Cartogle',
    url: 'https://www.cartogle.com/',
  },
  {
    id: '8-ball-pool',
    name: '8 Ball Pool',
    url: 'https://foony.com/games/8-ball-pool-online-billiards',
  },
  {
    id: 'meerca-chase',
    name: 'Meerca Chase',
    url: 'https://www.neopets.com/games/game.phtml?game_id=500&size=regular&quality=high&play=true',
  },
  {
    id: 'hasee-bounce',
    name: 'Hasee Bounce',
    url: 'https://www.neopets.com/games/game.phtml?game_id=368&size=regular&quality=high&play=true',
  },
  {
    id: 'find-otto',
    name: 'Find Otto',
    url: 'https://playdaily.org/otto',
  },
  {
    id: 'color-logo',
    name: 'Color Logo',
    url: 'https://dialed.gg/color2?pack=logos',
  },
  {
    id: 'high-horns',
    name: 'High Horns',
    url: 'https://highhorns.clevergoat.com/',
  },
  {
    id: 'thaalam',
    name: 'Thaalam',
    url: 'https://thaalam.arunraj-adlee.workers.dev/',
  },
  {
    id: 'sprint',
    name: 'Sprint',
    url: 'https://deansdaily.com/sprint/',
  },
  {
    id: 'glimpse',
    name: 'Glimpse',
    url: 'https://deansdaily.com/glimpse/',
  },
  {
    id: 'jetish',
    name: 'Jetish',
    url: 'https://jetish.com/play',
  },
]
  // `added` remembers the order games were added to this list (for "Recently added" sorting).
  .map((g, i) => ({ ...g, added: i }))
  .sort((a, b) =>
    a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }),
  ); // A–Z by default

// ─── Firebase ─────────────────────────────────────────────────────────────
// Paste the config object from the Firebase console here.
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
