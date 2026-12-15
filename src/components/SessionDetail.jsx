import { useEffect, useRef } from "react";
import { GAMES, PLAYERS } from "../config";
import { opponent, sessionTally } from "../scoring";
import { outcome, versusTotal } from "../versus";
import PlayerTag from "./PlayerTag";
import { Scoreline, Stakes } from "./Versus";

const gameName = (id) => GAMES.find((g) => g.id === id)?.name ?? id;
const isPlayer = (id) => PLAYERS.some((p) => p.id === id);

// Icon first, then the label, so icons, pictures and names each line up in a column.
function Result({ value }) {
  if (value === "tie") return <span>🤝 Tie</span>;
  if (value === "none") return <span className="muted">⏭️ Skipped</span>;
  return (
    <span>
      🏆 <PlayerTag id={value} />
    </span>
  );
}

// A modal with every game of one session and who won it.
export default function SessionDetail({ session, label, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);

  const v = session.versus;
  const t = sessionTally(session);
  const [p1, p2] = PLAYERS;
  const winner = t[p1.id] > t[p2.id] ? p1.id : t[p2.id] > t[p1.id] ? p2.id : null;
  const finished = v && v.index >= versusTotal(v);
  const played = v ? v.order.filter((id) => outcome(session.results?.[id]) != null).length : 0;
  const started = new Date(session.startedAt).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });

  return (
    <dialog
      ref={ref}
      className="session-detail"
      onClose={onClose}
      // A click on the backdrop lands on the <dialog> itself.
      onClick={(e) => e.target === ref.current && ref.current.close()}
    >
      <div className="dialog-body">
        <header className="dialog-head">
          <div>
            <h2>{label}</h2>
            <div className="muted small">
              Started {started}
              {v && ` · ${v.mode === "loser" ? "🫵 Loser picks" : "🎲 Random order"}`}
            </div>
          </div>
          <button className="close" aria-label="Close" onClick={() => ref.current.close()}>
            ✕
          </button>
        </header>

        {!v?.order ? (
          <p className="muted">Details aren't available for this session.</p>
        ) : (
          <>
            <section className="scoreboard">
              <Scoreline session={session} />
              <div>
                {!finished ? (
                  <span className="muted">In progress</span>
                ) : winner ? (
                  <>
                    <PlayerTag id={winner} /> wins 🏆
                  </>
                ) : (
                  "It's a tie 🤝"
                )}
              </div>
              <div className="muted small">
                {played} of {versusTotal(v)} games played
                {finished && played < versusTotal(v) && " · ended early"}
              </div>
              <Stakes text={v.stakes} loser={finished && winner ? opponent(winner).id : null} />
            </section>

            <ol className="detail-list">
              {Array.from({ length: versusTotal(v) }, (_, i) => {
                const id = v.order[i];
                const result = id ? outcome(session.results?.[id]) : null;
                const prev = i > 0 ? outcome(session.results?.[v.order[i - 1]]) : null;
                const pickedBy =
                  v.mode === "loser" && i > 0 && id ? (isPlayer(prev) ? opponent(prev).id : "random") : null;

                return (
                  <li key={id ?? `slot-${i}`} className={result ? "" : "unplayed"}>
                    <span className="num">{i + 1}</span>
                    <span className="game">
                      {id ? gameName(id) : <span className="muted">—</span>}
                      {pickedBy && (
                        <span className="muted small picked-by">
                          {pickedBy === "random" ? (
                            "🎲 random pick"
                          ) : (
                            <>
                              🫵 <PlayerTag id={pickedBy} />
                              's pick
                            </>
                          )}
                        </span>
                      )}
                    </span>
                    <span className="outcome">
                      {result ? (
                        <Result value={result} />
                      ) : !finished && i === v.index ? (
                        <span className="muted">Playing now</span>
                      ) : (
                        <span className="muted">Not played</span>
                      )}
                    </span>
                  </li>
                );
              })}
            </ol>
          </>
        )}
      </div>
    </dialog>
  );
}
