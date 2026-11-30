import { useCallback, useEffect, useMemo, useState } from "react";
import { PLAYERS } from "./config";
import { createStore } from "./store";
import { sessionLabel, sessionTally, sortSessions, todayKey } from "./scoring";
import PlayerPicker from "./components/PlayerPicker";
import PlayerTag from "./components/PlayerTag";
import Session from "./components/Session";
import Stats from "./components/Stats";
import Settings from "./components/Settings";
import { PlayersContext, mergePlayers } from "./players";

const ME_KEY = "spousle-me";

function useStore() {
  const [store, setStore] = useState(null);
  const [data, setData] = useState({});
  const [savedPlayers, setSavedPlayers] = useState({});
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    const unsubscribers = [];
    const onError = (err) => setError(err.message);
    createStore()
      .then((s) => {
        if (cancelled) return;
        setStore(s);
        unsubscribers.push(s.subscribeAll(setData, onError), s.subscribePlayers(setSavedPlayers, onError));
      })
      .catch(onError);
    return () => {
      cancelled = true;
      unsubscribers.forEach((u) => u?.());
    };
  }, []);

  const players = useMemo(() => mergePlayers(savedPlayers), [savedPlayers]);
  return { store, data, players, error };
}

// Re-checks the date every minute so a page left open rolls over at midnight.
function useToday() {
  const [today, setToday] = useState(todayKey);
  useEffect(() => {
    const id = setInterval(() => setToday(todayKey()), 60_000);
    return () => clearInterval(id);
  }, []);
  return today;
}

export default function App() {
  const { store, data, players, error } = useStore();
  const today = useToday();
  const [view, setView] = useState("play");
  const [me, setMe] = useState(() => {
    const saved = localStorage.getItem(ME_KEY);
    return PLAYERS.some((p) => p.id === saved) ? saved : null;
  });

  const sessions = useMemo(() => sortSessions(data), [data]);
  // The current session is the newest one, as long as it's from today or
  // still unfinished (so a session that runs past midnight isn't lost).
  const latest = sessions[0];
  const current = latest && (latest.date === today || sessionTally(latest).pending > 0) ? latest : null;

  const chooseMe = (id) => {
    if (id) localStorage.setItem(ME_KEY, id);
    else localStorage.removeItem(ME_KEY);
    setMe(id);
  };

  const fail = (err) => alert(`Couldn't save: ${err.message}`);

  const save = useCallback(
    (sessionId, gameId, key, value) => store.setResult(sessionId, gameId, key, value).catch(fail),
    [store]
  );

  const startSession = () => {
    if (current && sessionTally(current).pending > 0 && !confirm("This session isn't finished. Start a new one anyway?"))
      return;
    store.createSession(todayKey()).catch(fail);
  };

  if (error) return <p className="center">Couldn't load data: {error}</p>;
  if (!store) return <p className="muted center">Loading…</p>;
  return (
    <PlayersContext.Provider value={players}>
      {!me ? (
        <PlayerPicker onPick={chooseMe} />
      ) : (
        <>
          {store.mode === "local" && (
            <div className="banner">
              Demo mode: results are only saved in this browser. Add your Firebase config to sync between phones.
            </div>
          )}
          <header>
            <h1>Spousle</h1>
            <button className="link" onClick={() => chooseMe(null)}>
              Playing as <PlayerTag id={me} /> · switch
            </button>
          </header>
          <nav className="tabs">
            {[["play", "Play"], ["stats", "Stats"], ["settings", "Settings"]].map(([v, label]) => (
              <button key={v} className={view === v ? "active" : ""} onClick={() => setView(v)}>
                {label}
              </button>
            ))}
          </nav>
          <main>
            {view === "play" ? (
              <Session
                session={current}
                label={current && sessionLabel(current, sessions)}
                me={me}
                onSave={save}
                onStart={startSession}
              />
            ) : view === "stats" ? (
              <Stats sessions={sessions} currentId={current?.id} />
            ) : (
              <Settings onSave={(p) => store.savePlayers(p)} />
            )}
          </main>
        </>
      )}
    </PlayersContext.Provider>
  );
}
