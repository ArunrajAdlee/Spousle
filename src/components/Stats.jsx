import { GAMES, PLAYERS } from "../config";
import { colorClass, computeStats, sessionLabel } from "../scoring";
import { usePlayers } from "../players";
import PlayerTag from "./PlayerTag";

const [p1, p2] = PLAYERS;

function StatLine({ label, counts: c }) {
  const n = c[p1.id] + c[p2.id] + c.tie || 1;
  const pct = (x) => `${(x / n) * 100}%`;
  return (
    <div className="stat">
      <div className="row">
        <span>{label}</span>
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

export default function Stats({ sessions }) {
  const players = usePlayers();
  const { totals, sessionsWon, perGame, history, streak, streakHolder } = computeStats(sessions);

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
        </section>

        <section className="card">
          <h2>By game</h2>
          {GAMES.map((g) => (
            <StatLine key={g.id} label={g.name} counts={perGame[g.id]} />
          ))}
        </section>
      </div>

      <section className="card">
        <h2>History</h2>
        <ul className="history">
          {history.slice(0, 30).map((h) => (
            <li key={h.session.id}>
              <span>
                {sessionLabel(h.session, sessions)} {!h.final && <span className="muted">(in progress)</span>}
              </span>
              <span>
                <b className="c0">{h.w[p1.id]}</b> – <b className="c1">{h.w[p2.id]}</b>{" "}
                {h.final &&
                  (h.winner === "tie" ? "🤝" : <span className={colorClass(h.winner)}>{players[h.winner].emoji}</span>)}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
