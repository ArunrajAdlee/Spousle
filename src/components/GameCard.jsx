import { opponent, outcome, showScore } from "../scoring";
import { usePlayers } from "../players";
import PlayerTag from "./PlayerTag";
import ScoreInput from "./ScoreInput";

export default function GameCard({ game, result: r, me, isNext, onSave }) {
  const players = Object.values(usePlayers());
  const o = outcome(game, r);
  const manual = game.scoring.type === "manual";
  const mine = r[me];
  const them = opponent(me);
  const theirs = r[them.id];

  return (
    <article className={`card ${isNext ? "next" : ""} ${o ? "done" : ""}`}>
      <div className="card-head">
        <h2>
          {game.name} {isNext && <span className="badge">Up next</span>}
        </h2>
        <a className="play" href={game.url} target="_blank" rel="noopener noreferrer">
          Play ↗
        </a>
      </div>

      {manual ? (
        <>
          <div className="label">Who won?</div>
          <div className="options">
            {[...players.map((p) => [p.id, `${p.emoji} ${p.name}`]), ["tie", "Tie"]].map(([val, label]) => (
              <button
                key={val}
                className={r.winner === val ? "selected" : ""}
                onClick={() => onSave("winner", r.winner === val ? null : val)}
              >
                {label}
              </button>
            ))}
          </div>
        </>
      ) : (
        <>
          {mine ? (
            <div className="row">
              <span>
                You: <b>{showScore(mine)}</b>
              </span>
              <button className="link" onClick={() => onSave(me, null)}>
                change
              </button>
            </div>
          ) : (
            <>
              <div className="label">Your {game.scoring.label.toLowerCase()}</div>
              <ScoreInput game={game} onSave={(value) => onSave(me, value)} />
            </>
          )}
          <div className="row">
            <span>
              <PlayerTag id={them.id} />:{" "}
              {!theirs ? (
                <span className="muted">still playing…</span>
              ) : !mine ? (
                <span className="muted">✓ finished (enter yours to see)</span>
              ) : (
                <b>{showScore(theirs)}</b>
              )}
            </span>
          </div>
        </>
      )}

      {o === "tie" && <div className="result">🤝 Tie</div>}
      {o === "none" && <div className="result muted">No contest</div>}
      {o && o !== "tie" && o !== "none" && (manual || mine) && (
        <div className="result">
          🏆 <PlayerTag id={o} /> wins
        </div>
      )}
    </article>
  );
}
