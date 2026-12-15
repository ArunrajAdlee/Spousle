import { useState } from "react";
import { GAMES, PLAYERS } from "../config";
import { colorClass, computeStats, sessionLabel } from "../scoring";
import PlayerTag from "./PlayerTag";
import Avatar from "./Avatar";
import SessionDetail from "./SessionDetail";

const [p1, p2] = PLAYERS;

const played = (c) => c[p1.id] + c[p2.id] + c.tie;
const other = (id) => (id === p1.id ? p2.id : p1.id);
// How far ahead `id` is in a game: wins minus the other player's wins.
const lead = (c, id) => c[id] - c[other(id)];

function StatLine({ label, counts: c, leadFor }) {
  const n = played(c) || 1;
  const pct = (x) => `${(x / n) * 100}%`;
  const margin = leadFor ? lead(c, leadFor) : 0;
  return (
    <div className="stat">
      <div className="row">
        <span>
          {label}
          {leadFor && played(c) > 0 && (
            <span
              className={`lead-badge ${margin > 0 ? colorClass(leadFor) : margin < 0 ? colorClass(other(leadFor)) : "muted"}`}
            >
              {margin > 0 ? `+${margin}` : margin < 0 ? `−${-margin}` : "even"}
            </span>
          )}
        </span>
        <span>
          <b className="c0">{c[p1.id]}</b> – <b className="c1">{c[p2.id]}</b>
          {c.tie > 0 && (
            <span className="muted">
              {" "}
              ({c.tie} tie{c.tie === 1 ? "" : "s"})
            </span>
          )}
        </span>
      </div>
      <div className="bar">
        <span className="c0-bg" style={{ width: pct(c[p1.id]) }} />
        <span className="tie-bg" style={{ width: pct(c.tie) }} />
        <span className="c1-bg" style={{ width: pct(c[p2.id]) }} />
      </div>
    </div>
  );
}

// ─── Each player's best games ─────────────────────────────────────────────
function BestGames({ perGame }) {
  return (
    <div className="best-games">
      {PLAYERS.map((p) => {
        const best = GAMES.filter((g) => lead(perGame[g.id], p.id) > 0)
          .sort(
            (a, b) =>
              lead(perGame[b.id], p.id) - lead(perGame[a.id], p.id) || played(perGame[b.id]) - played(perGame[a.id]),
          )
          .slice(0, 3);
        return (
          <div key={p.id} className="best">
            <div className="best-title">
              <PlayerTag id={p.id} />
              <span className="muted">'s best</span>
            </div>
            {best.length === 0 ? (
              <div className="muted small">No clear wins yet</div>
            ) : (
              <ul>
                {best.map((g) => (
                  <li key={g.id}>
                    <span>{g.name}</span>
                    <span>
                      <b className={colorClass(p.id)}>{perGame[g.id][p.id]}</b>–{perGame[g.id][other(p.id)]}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─── By game, sortable ────────────────────────────────────────────────────
const SORT_KEY = "spousle-stats-sort";
const SORTS = ["az", `lead:${p1.id}`, `lead:${p2.id}`, "played"];

function ByGame({ perGame }) {
  const [sort, setSortState] = useState(() => {
    const saved = localStorage.getItem(SORT_KEY);
    return SORTS.includes(saved) ? saved : "az";
  });
  const [showUnplayed, setShowUnplayed] = useState(false);
  const setSort = (v) => {
    localStorage.setItem(SORT_KEY, v);
    setSortState(v);
  };

  const leadFor = sort.startsWith("lead:") ? sort.slice(5) : null;
  const byName = (a, b) => a.name.localeCompare(b.name);
  const playedGames = GAMES.filter((g) => played(perGame[g.id]) > 0);
  const unplayed = GAMES.filter((g) => played(perGame[g.id]) === 0);

  const sorted = [...playedGames].sort((a, b) => {
    const ca = perGame[a.id],
      cb = perGame[b.id];
    if (leadFor) {
      // Biggest lead first, then best win rate, then most played.
      return (
        lead(cb, leadFor) - lead(ca, leadFor) ||
        cb[leadFor] / played(cb) - ca[leadFor] / played(ca) ||
        played(cb) - played(ca) ||
        byName(a, b)
      );
    }
    if (sort === "played") return played(cb) - played(ca) || byName(a, b);
    return byName(a, b);
  });

  return (
    <section className="card">
      <div className="row by-game-head">
        <h2>By game</h2>
      </div>
      <div className="segmented sort-picker" role="group" aria-label="Sort games">
        <button className={sort === "az" ? "selected" : ""} onClick={() => setSort("az")}>
          A–Z
        </button>
        {PLAYERS.map((p) => (
          <button
            key={p.id}
            className={sort === `lead:${p.id}` ? "selected" : ""}
            onClick={() => setSort(`lead:${p.id}`)}
            title={`Games ${p.name} is furthest ahead in`}
          >
            <Avatar id={p.id} /> leads
          </button>
        ))}
        <button className={sort === "played" ? "selected" : ""} onClick={() => setSort("played")}>
          Most played
        </button>
      </div>

      {sorted.length === 0 && <p className="muted small">No games played yet.</p>}
      {sorted.map((g) => (
        <StatLine key={g.id} label={g.name} counts={perGame[g.id]} leadFor={leadFor} />
      ))}

      {unplayed.length > 0 && (
        <>
          {showUnplayed &&
            unplayed.map((g) => (
              <StatLine key={g.id} label={<span className="muted">{g.name}</span>} counts={perGame[g.id]} />
            ))}
          <button className="link small show-unplayed" onClick={() => setShowUnplayed((v) => !v)}>
            {showUnplayed
              ? "Hide unplayed games"
              : `Show ${unplayed.length} unplayed game${unplayed.length === 1 ? "" : "s"}`}
          </button>
        </>
      )}
    </section>
  );
}

export default function Stats({ sessions }) {
  const [openId, setOpenId] = useState(null);
  const { totals, sessionsWon, perGame, history, streak, streakHolder } = computeStats(sessions);
  // Looked up live, so an open dialog updates if the session changes.
  const open = openId && sessions.find((s) => s.id === openId);

  if (!history.length) return <p className="muted center">No results yet. Go play something!</p>;

  return (
    <div className="stats-grid">
      <div>
        <section className="card">
          <div className="legend">
            <PlayerTag id={p1.id} /> vs <PlayerTag id={p2.id} />
          </div>
          <StatLine label="Games won" counts={totals} />
          <StatLine label="Sessions won" counts={sessionsWon} />
          {streak > 1 && (
            <p>
              🔥 <PlayerTag id={streakHolder} /> has won {streak} sessions in a row
            </p>
          )}
          <BestGames perGame={perGame} />
        </section>

        <ByGame perGame={perGame} />
      </div>

      <section className="card">
        <h2>History</h2>
        <ul className="history">
          {history.slice(0, 30).map((h) => (
            <li key={h.session.id}>
              <button className="history-row" onClick={() => setOpenId(h.session.id)}>
                <span>
                  {sessionLabel(h.session, sessions)} {!h.final && <span className="muted">(in progress)</span>}
                </span>
                <span>
                  <b className="c0">{h.w[p1.id]}</b> – <b className="c1">{h.w[p2.id]}</b>{" "}
                  {/* Fixed-width slot, so a picture, 🤝 or nothing all line up. */}
                  <span className="history-mark">
                    {h.final && (h.winner === "tie" ? "🤝" : <Avatar id={h.winner} />)}
                  </span>
                  <span className="chevron">›</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
        <p className="muted small">Tap a session to see every game.</p>
      </section>

      {open && (
        <SessionDetail
          key={open.id}
          session={open}
          label={sessionLabel(open, sessions)}
          onClose={() => setOpenId(null)}
        />
      )}
    </div>
  );
}
