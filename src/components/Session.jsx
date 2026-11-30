import { GAMES, PLAYERS } from "../config";
import { colorClass, doneBy, sessionTally } from "../scoring";
import PlayerTag from "./PlayerTag";
import GameCard from "./GameCard";

export default function Session({ session, label, me, onSave, onStart }) {
  if (!session) {
    return (
      <div className="empty">
        <p className="muted">No session going today.</p>
        <button className="big primary" onClick={onStart}>
          Start session
        </button>
      </div>
    );
  }

  const t = sessionTally(session);
  const [p1, p2] = PLAYERS;
  const next = GAMES.find((g) => !doneBy(g, session.results?.[g.id], me));
  const finished = t.pending === 0;

  let status;
  if (!finished) status = `${t.pending} game${t.pending === 1 ? "" : "s"} still to finish`;
  else if (t[p1.id] === t[p2.id]) status = "All done: it's a tie 🤝";
  else status = <>All done: <PlayerTag id={t[p1.id] > t[p2.id] ? p1.id : p2.id} /> wins the session 🏆</>;

  return (
    <>
      <section className="scoreboard">
        <div className="date">{label}</div>
        <div className="score">
          <PlayerTag id={p1.id} />
          <strong className={colorClass(p1.id)}>{t[p1.id]}</strong>
          <span className="muted">–</span>
          <strong className={colorClass(p2.id)}>{t[p2.id]}</strong>
          <PlayerTag id={p2.id} />
        </div>
        <div className="muted">{status}</div>
      </section>

      {GAMES.map((g) => (
        <GameCard
          key={g.id}
          game={g}
          result={session.results?.[g.id] ?? {}}
          me={me}
          isNext={g === next}
          onSave={(key, value) => onSave(session.id, g.id, key, value)}
        />
      ))}

      <button className={`big ${finished ? "primary" : "ghost"}`} onClick={onStart}>
        {finished ? "Start another session" : "Start a new session"}
      </button>
    </>
  );
}
