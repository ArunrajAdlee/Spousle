// Versus match rules. Pure functions, shared by the stores and the UI.
//
// Lobby (settings/lobby):
//   { options: { count: 1 | 5 | 15 | 25 | "max", order: "random" | "loser", exclude: [gameIds], stakes: "" },
//     rev: 3,                 // bumped whenever options change or a match starts
//     ready: { p1: 3 } }      // a player is ready only if their value equals the current rev
//
// A running match (sessions/{id}.versus):
//   { mode, order: [gameIds played/queued], pool: [eligible gameIds], total, index,
//     nextAt: { p1: 2 },     // p1 pressed Next while on game index 2
//     stakes }
//   - "random": order is the full shuffled list from the start.
//   - "loser":  order starts with one random game; after each game the loser
//               appends the next one from the pool. A tie/skip picks at random.
//
// Each player only ever writes their own pick / ready / next flag (plain,
// instant writes). The steps that combine both players — starting a match and
// advancing to the next game — run as transactions, triggered by whichever
// device sees both flags first (see canStart / canAdvance).
import { GAMES, PLAYERS } from "./config";

export const COUNT_OPTIONS = [1, 5, 15, 25, "max"];
export const DEFAULT_OPTIONS = { count: 5, order: "random", exclude: [], stakes: "" };

export const withDefaults = (options) => ({ ...DEFAULT_OPTIONS, ...options });

export const selectedGames = (options) => GAMES.filter((g) => !withDefaults(options).exclude.includes(g.id));

const randomItem = (items) => items[Math.floor(Math.random() * items.length)];

export function shuffle(items) {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ─── Results ──────────────────────────────────────────────────────────────
// A game's winner is whatever both players picked, once they agree: a player
// id, "tie", "none" (skipped), or null (not decided yet). `winner` is only
// read for results saved by older versions of the app.
export function outcome(r) {
  const picks = r?.picks;
  if (!picks || Object.keys(picks).length === 0) return r?.winner ?? null;
  const values = PLAYERS.map((p) => picks[p.id]);
  return values.every((v) => v != null && v === values[0]) ? values[0] : null;
}

// ─── Lobby ────────────────────────────────────────────────────────────────
export const lobbyRev = (lobby) => lobby?.rev ?? 0;
export const isReady = (lobby, playerId) => lobby?.ready?.[playerId] === lobbyRev(lobby);
export const canStart = (lobby) =>
  PLAYERS.every((p) => isReady(lobby, p.id)) && selectedGames(lobby?.options).length > 0;

export function buildVersus(options) {
  const o = withDefaults(options);
  const pool = selectedGames(o).map((g) => g.id);
  const total = o.count === "max" ? pool.length : Math.min(o.count, pool.length);
  const shuffled = shuffle(pool);
  const order = o.order === "loser" ? shuffled.slice(0, 1) : shuffled.slice(0, total);
  return { mode: o.order, order, pool, total, index: 0, nextAt: {}, stakes: o.stakes.trim() };
}

// ─── Reading a match ──────────────────────────────────────────────────────
export const versusTotal = (v) => v.total ?? v.order.length;
export const versusActive = (s) => !!s?.versus && s.versus.index < versusTotal(s.versus);
export const remainingGames = (v) => (v.pool ?? []).filter((id) => !v.order.includes(id));
export const currentGameId = (v) => v.order[v.index];
export const pressedNext = (v, playerId) => v.nextAt?.[playerId] === v.index;

// In "loser" mode, between games: the player who has to choose the next game.
export function chooser(session) {
  const v = session.versus;
  if (v.index < v.order.length || v.index >= versusTotal(v)) return null;
  const lastWinner = outcome(session.results?.[v.order[v.index - 1]]);
  if (!PLAYERS.some((p) => p.id === lastWinner)) return null;
  return PLAYERS.find((p) => p.id !== lastWinner).id;
}

// Both players have pressed Next on a decided game.
export function canAdvance(session) {
  const v = session?.versus;
  if (!versusActive(session) || v.index >= v.order.length) return false;
  return PLAYERS.every((p) => pressedNext(v, p.id)) && outcome(session.results?.[currentGameId(v)]) != null;
}

// ─── Transitions (run inside transactions) ────────────────────────────────
// Returns the new `versus` after moving past the current game.
export function advance(session) {
  const v = session.versus;
  const advanced = { ...v, index: v.index + 1 };
  // Loser mode: if nobody lost (tie/skip), pick the next game at random.
  const needsGame = advanced.index < versusTotal(v) && advanced.index >= v.order.length;
  if (needsGame && !chooser({ ...session, versus: advanced })) {
    advanced.order = [...v.order, randomItem(remainingGames(v))];
  }
  return advanced;
}

// Returns the new `versus` after the loser chooses the next game.
export function applyChoice(session, playerId, gameId) {
  const v = session.versus;
  if (chooser(session) !== playerId) throw new Error("It's not your turn to choose.");
  if (!remainingGames(v).includes(gameId)) throw new Error("That game isn't available.");
  return { ...v, order: [...v.order, gameId] };
}
