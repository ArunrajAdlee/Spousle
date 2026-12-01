import { PLAYERS, GAMES } from "./config";
import { outcome, versusActive } from "./versus";

export { outcome };

export const opponent = (id) => PLAYERS.find((p) => p.id !== id);
export const colorClass = (id) => `c${PLAYERS.findIndex((p) => p.id === id)}`;

export function todayKey(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export const fmtDate = (key) =>
  new Date(key + "T00:00").toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });

// ─── Sessions ─────────────────────────────────────────────────────────────
// Turns the { id: session } map into an array, newest first.
export function sortSessions(map) {
  return Object.entries(map)
    .map(([id, s]) => ({ id, ...s }))
    .sort((a, b) => b.startedAt - a.startedAt);
}

// "Mon, Nov 30", or "Mon, Nov 30 · #2" when there were several that day.
export function sessionLabel(session, all) {
  const sameDay = all.filter((s) => s.date === session.date).sort((a, b) => a.startedAt - b.startedAt);
  if (sameDay.length < 2) return fmtDate(session.date);
  return `${fmtDate(session.date)} · #${sameDay.findIndex((s) => s.id === session.id) + 1}`;
}

// ─── Scoring ──────────────────────────────────────────────────────────────
const zero = () => Object.fromEntries([...PLAYERS.map((p) => [p.id, 0]), ["tie", 0]]);

export function sessionTally(session) {
  const t = { ...zero(), none: 0, pending: 0 };
  for (const g of GAMES) {
    const o = outcome(session?.results?.[g.id]);
    if (o) t[o]++;
    else t.pending++;
  }
  return t;
}

// `sessions` is newest-first (from sortSessions). A Versus still in progress
// doesn't count toward "sessions won" until it's finished (or ended early).
export function computeStats(sessions) {
  const [p1, p2] = PLAYERS;
  const totals = zero();
  const sessionsWon = zero();
  const perGame = Object.fromEntries(GAMES.map((g) => [g.id, zero()]));
  const history = [];

  for (const s of sessions) {
    const w = zero();
    let pending = 0;
    let decided = 0;
    for (const g of GAMES) {
      const o = outcome(s.results?.[g.id]);
      if (!o) pending++;
      else if (o !== "none") {
        w[o]++;
        totals[o]++;
        perGame[g.id][o]++;
        decided++;
      }
    }
    if (!decided) continue;
    const winner = w[p1.id] > w[p2.id] ? p1.id : w[p2.id] > w[p1.id] ? p2.id : "tie";
    const final = pending === 0 || !versusActive(s);
    if (final) sessionsWon[winner]++;
    history.push({ session: s, w, winner, final });
  }

  const finals = history.filter((h) => h.final);
  const streakHolder = finals[0]?.winner;
  let streak = 0;
  if (streakHolder && streakHolder !== "tie") {
    for (const h of finals) {
      if (h.winner !== streakHolder) break;
      streak++;
    }
  }

  return { totals, sessionsWon, perGame, history, streak, streakHolder };
}
