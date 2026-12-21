import { useEffect, useState } from "react";
import { GAMES, PLAYERS } from "../config";
import { colorClass, opponent, sessionTally } from "../scoring";
import {
  COUNT_OPTIONS,
  chooser,
  currentGameId,
  isReady,
  outcome,
  pressedNext,
  remainingGames,
  selectedGames,
  versusTotal,
  withDefaults,
} from "../versus";
import PlayerTag from "./PlayerTag";
import { GameSortPicker, sortGames, useGameSort } from "../gameSort";

const gameById = (id) => GAMES.find((g) => g.id === id);

// active: the Versus being played (or null). lastFinished: today's last
// finished Versus, for the lobby summary. lobby: { ready, options }.
export default function Versus({ active, lastFinished, label, lobby, me, counts, ...actions }) {
  if (active) return <VersusGame session={active} label={label} me={me} {...actions} />;
  return <Lobby finished={lastFinished} lobby={lobby} me={me} counts={counts} {...actions} />;
}

export function Scoreline({ session }) {
  const t = sessionTally(session);
  const [p1, p2] = PLAYERS;
  return (
    <div className="score">
      <PlayerTag id={p1.id} />
      <strong className={colorClass(p1.id)}>{t[p1.id]}</strong>
      <span className="muted">–</span>
      <strong className={colorClass(p2.id)}>{t[p2.id]}</strong>
      <PlayerTag id={p2.id} />
    </div>
  );
}

export function Stakes({ text, loser }) {
  if (!text) return null;
  return (
    <div className="stakes">
      <span className="stakes-label">Stakes</span>
      <span>{text}</span>
      {loser && (
        <span className="stakes-loser">
          <PlayerTag id={loser} /> pays up 😬
        </span>
      )}
    </div>
  );
}

// ─── Lobby ────────────────────────────────────────────────────────────────
function Lobby({ finished, lobby, me, counts, onReady, onOption, onToggleGame }) {
  const imReady = isReady(lobby, me);
  const options = withDefaults(lobby?.options);
  const noGames = selectedGames(options).length === 0;

  let summary = null;
  if (finished) {
    const t = sessionTally(finished);
    const [p1, p2] = PLAYERS;
    const winner = t[p1.id] > t[p2.id] ? p1.id : t[p2.id] > t[p1.id] ? p2.id : null;
    summary = (
      <section className="scoreboard">
        <div className="date">Last Versus</div>
        <Scoreline session={finished} />
        <div>
          {winner ? (
            <>
              <PlayerTag id={winner} /> wins 🏆
            </>
          ) : (
            "It's a tie 🤝"
          )}
        </div>
        <Stakes text={finished.versus.stakes} loser={winner && opponent(winner).id} />
      </section>
    );
  }

  return (
    <div className="split">
      {summary && <div className="area-score">{summary}</div>}

      <MatchSettings options={options} counts={counts} onOption={onOption} onToggleGame={onToggleGame} />

      <section className="card lobby area-actions">
        <h2>{finished ? "Rematch?" : "Ready up"}</h2>
        <ul className="ready-list">
          {PLAYERS.map((p) => (
            <li key={p.id}>
              <PlayerTag id={p.id} />
              {isReady(lobby, p.id) ? <b className="ok">✓ Ready</b> : <span className="muted">not ready</span>}
            </li>
          ))}
        </ul>
        <button
          className={`big ${imReady ? "ghost" : "primary"}`}
          disabled={noGames && !imReady}
          onClick={() => onReady(!imReady)}
        >
          {imReady ? "Not ready yet" : "Ready"}
        </button>
        {noGames && <p className="muted center small">Pick at least one game first.</p>}
        {imReady && (
          <p className="muted center small">
            Waiting for <PlayerTag id={opponent(me).id} />…
          </p>
        )}
        <p className="muted small center">Changing a setting un-readies you both.</p>
      </section>
    </div>
  );
}

function Segmented({ value, choices, onChange }) {
  return (
    <div className="segmented">
      {choices.map(([val, label]) => (
        <button key={val} className={value === val ? "selected" : ""} onClick={() => value !== val && onChange(val)}>
          {label}
        </button>
      ))}
    </div>
  );
}

function MatchSettings({ options, counts, onOption, onToggleGame }) {
  const [sort, setSort] = useGameSort("versus");
  const selected = selectedGames(options);
  const [stakes, setStakes] = useState(options.stakes);
  // Pick up changes made on the other phone.
  useEffect(() => setStakes(options.stakes), [options.stakes]);

  const saveStakes = () => stakes.trim() !== options.stakes && onOption("stakes", stakes.trim());
  const playing = options.count === "max" ? selected.length : Math.min(options.count, selected.length);

  return (
    <section className="card match-settings area-main">
      <h2>Match settings</h2>

      <div className="setting">
        <div className="label">Games per match</div>
        <Segmented
          value={options.count}
          choices={COUNT_OPTIONS.map((c) => [c, c === "max" ? "Max" : String(c)])}
          onChange={(count) => onOption("count", count)}
        />
        <div className="muted small">
          {selected.length > 0 &&
            (options.count !== "max" && options.count > selected.length
              ? `Only ${selected.length} game${selected.length === 1 ? "" : "s"} selected, so you'll play all of them.`
              : `You'll play ${playing} game${playing === 1 ? "" : "s"}.`)}
        </div>
      </div>

      <div className="setting">
        <div className="label">Next game</div>
        <Segmented
          value={options.order}
          choices={[
            ["random", "🎲 Random"],
            ["loser", "🫵 Loser picks"],
          ]}
          onChange={(order) => onOption("order", order)}
        />
        <div className="muted small">
          {options.order === "loser"
            ? "The first game is random. After that, whoever lost picks the next one."
            : "Games are shuffled at the start."}
        </div>
      </div>

      <div className="setting">
        <div className="label row">
          <span>
            Games ({selected.length} of {GAMES.length})
          </span>
          <span>
            <button className="link small" onClick={() => onOption("exclude", [])}>
              all
            </button>{" "}
            ·{" "}
            <button className="link small" onClick={() => onOption("exclude", GAMES.map((g) => g.id))}>
              none
            </button>
          </span>
        </div>
        <GameSortPicker sort={sort} onChange={setSort} />
        <div className="chips">
          {sortGames(sort, counts).map((g) => {
            const on = !options.exclude.includes(g.id);
            return (
              <button key={g.id} className={`chip ${on ? "on" : ""}`} onClick={() => onToggleGame(g.id, !on)}>
                {/* ✓ when included, ✕ when not, in a fixed-width slot so the pill keeps its width. */}
                <span className="chip-check" aria-hidden="true">
                  {on ? "✓" : "✕"}
                </span>
                {g.name}
              </button>
            );
          })}
        </div>
      </div>

      <div className="setting">
        <div className="label">Stakes (optional)</div>
        <input
          className="text"
          value={stakes}
          maxLength={80}
          placeholder="e.g. Loser does the dishes"
          onChange={(e) => setStakes(e.target.value)}
          onBlur={saveStakes}
          onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
        />
      </div>
    </section>
  );
}

// ─── In a match ───────────────────────────────────────────────────────────
function VersusGame({ session, label, me, onPick, onNext, onChoose, onEnd }) {
  const v = session.versus;
  const total = versusTotal(v);
  const choosing = v.index >= v.order.length; // loser mode, waiting for the next game to be picked

  return (
    <div className="split">
      <section className="scoreboard area-score">
        <div className="date">
          {label} · Game {v.index + 1} of {total}
          {v.mode === "loser" && " · loser picks"}
        </div>
        <Scoreline session={session} />
        <div className="progress">
          {Array.from({ length: total }, (_, i) => (
            <span key={i} className={i < v.index ? "past" : i === v.index ? "now" : ""} />
          ))}
        </div>
        <Stakes text={v.stakes} />
      </section>

      {choosing ? (
        <ChooseNext session={session} me={me} onChoose={onChoose} />
      ) : (
        <GameRound session={session} me={me} onPick={onPick} />
      )}

      <div className="area-actions">
        {!choosing && <NextButton session={session} me={me} onNext={onNext} />}
        <p className="center">
          <button className="link small" onClick={onEnd}>
            End this Versus early
          </button>
        </p>
      </div>
    </div>
  );
}

function ChooseNext({ session, me, onChoose }) {
  const picker = chooser(session);
  const [picked, setPicked] = useState(null); // lock the buttons as soon as one is tapped
  const choose = (id) => {
    setPicked(id);
    Promise.resolve(onChoose(id)).finally(() => setPicked(null));
  };
  const remaining = remainingGames(session.versus).map(gameById).filter(Boolean);

  return (
    <article className="card versus-card area-main">
      {picker === me ? (
        <>
          <h2 className="game-title">Your pick</h2>
          <p className="muted">You lost that one, so you choose what's next.</p>
          <div className="chips choose">
            {remaining.map((g) => (
              <button
                key={g.id}
                className={`chip ${picked === g.id ? "on" : ""}`}
                disabled={picked != null}
                onClick={() => choose(g.id)}
              >
                {g.name}
              </button>
            ))}
          </div>
        </>
      ) : (
        <>
          <h2 className="game-title">
            <PlayerTag id={picker} />
          </h2>
          <p className="muted">is choosing the next game…</p>
        </>
      )}
    </article>
  );
}

function GameRound({ session, me, onPick }) {
  const v = session.versus;
  const gameId = currentGameId(v);
  const game = gameById(gameId);
  const r = session.results?.[gameId] ?? {};
  const picks = r.picks ?? {};
  const them = opponent(me).id;
  const decided = game ? outcome(r) : "none"; // a game removed from config can just be skipped past

  const choices = [
    ...PLAYERS.map((p) => [p.id, <PlayerTag key={p.id} id={p.id} />]),
    ["tie", "🤝 Tie"],
    ["none", "Skip"],
  ];
  const pickLabel = (val) => (val === "tie" ? "Tie" : val === "none" ? "Skip" : <PlayerTag id={val} />);

  return (
    <article className="card versus-card area-main">
      <h2 className="game-title">{game?.name ?? gameId}</h2>
      {game && (
        <a className="play big-play" href={game.url} target="_blank" rel="noopener noreferrer">
          Play {game.name} ↗
        </a>
      )}

      <div className="label">Who won?</div>
      <div className="options">
        {choices.map(([val, content]) => (
          <button
            key={val}
            className={picks[me] === val ? "selected" : ""}
            onClick={() => onPick(gameId, picks[me] === val ? null : val)}
          >
            {content}
          </button>
        ))}
      </div>

      <div className="row">
        <span>
          <PlayerTag id={them} />:{" "}
          {picks[them] ? <b>{pickLabel(picks[them])}</b> : <span className="muted">hasn't picked yet</span>}
        </span>
      </div>

      {picks[me] && picks[them] && picks[me] !== picks[them] && (
        <div className="result warn">You picked different winners. One of you change yours!</div>
      )}
      {decided === "tie" && <div className="result">🤝 Tie</div>}
      {decided === "none" && <div className="result muted">Skipped</div>}
      {decided && decided !== "tie" && decided !== "none" && (
        <div className="result">
          🏆 <PlayerTag id={decided} /> wins
        </div>
      )}
    </article>
  );
}

function NextButton({ session, me, onNext }) {
  const v = session.versus;
  const gameId = currentGameId(v);
  const decided = gameById(gameId) ? outcome(session.results?.[gameId]) : "none";
  const pressed = pressedNext(v, me);
  const last = v.index === versusTotal(v) - 1;

  return (
    <button
      className={`big ${decided && !pressed ? "primary" : "ghost"}`}
      disabled={!decided || pressed}
      onClick={onNext}
    >
      {pressed ? (
        <>
          Waiting for <PlayerTag id={opponent(me).id} />…
        </>
      ) : last ? (
        "Finish"
      ) : (
        "Next game →"
      )}
    </button>
  );
}
