import { useEffect, useMemo, useRef, useState } from "react";
import { PLAYERS } from "./config";
import { createStore } from "./store";
import { sessionLabel, sortSessions, todayKey } from "./scoring";
import { canAdvance, canStart, lobbyRev, versusActive, versusTotal } from "./versus";
import PlayerPicker from "./components/PlayerPicker";
import PlayerTag from "./components/PlayerTag";
import Versus from "./components/Versus";
import { playCounts } from "./gameSort";
import Games from "./components/Games";
import Stats from "./components/Stats";
import Settings from "./components/Settings";
import { PlayersContext, mergePlayers } from "./players";

const ME_KEY = "spousle-me";
const VIEW_KEY = "spousle-view";
const TABS = [
  ["versus", "Versus"],
  ["games", "Games"],
  ["stats", "Stats"],
  ["settings", "Settings"],
];

function useStore() {
  const [store, setStore] = useState(null);
  const [data, setData] = useState({});
  const [savedPlayers, setSavedPlayers] = useState({});
  const [lobby, setLobby] = useState({});
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    const unsubscribers = [];
    const onError = (err) => setError(err.message);
    createStore()
      .then((s) => {
        if (cancelled) return;
        setStore(s);
        unsubscribers.push(
          s.subscribeAll(setData, onError),
          s.subscribePlayers(setSavedPlayers, onError),
          s.subscribeLobby(setLobby, onError),
        );
      })
      .catch(onError);
    return () => {
      cancelled = true;
      unsubscribers.forEach((u) => u?.());
    };
  }, []);

  const players = useMemo(() => mergePlayers(savedPlayers), [savedPlayers]);
  return { store, data, players, lobby, error };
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
  const { store, data, players, lobby, error } = useStore();
  const today = useToday();
  const [view, setView] = useState(() => {
    const saved = localStorage.getItem(VIEW_KEY);
    return TABS.some(([v]) => v === saved) ? saved : "versus";
  });
  const [me, setMe] = useState(() => {
    const saved = localStorage.getItem(ME_KEY);
    return PLAYERS.some((p) => p.id === saved) ? saved : null;
  });

  const sessions = useMemo(() => sortSessions(data), [data]);
  const counts = useMemo(() => playCounts(sessions), [sessions]);
  const latest = sessions[0];
  // The Versus being played right now, if any.
  const active = versusActive(latest) ? latest : null;
  // Today's most recent finished Versus, shown as a summary in the lobby.
  const lastFinished = !active && latest?.versus && latest.date === today ? latest : null;

  const chooseMe = (id) => {
    if (id) localStorage.setItem(ME_KEY, id);
    else localStorage.removeItem(ME_KEY);
    setMe(id);
  };

  const changeView = (v) => {
    localStorage.setItem(VIEW_KEY, v);
    setView(v);
  };

  const fail = (err) => alert(`Couldn't save: ${err.message}`);

  // Whenever an update shows both players ready (or both pressed Next), try to
  // start (or advance). Both phones may try at once; the transaction makes
  // sure it only happens once. Each attempt is made once per step.
  const attempted = useRef(new Set());
  const attemptOnce = (key, run) => {
    if (attempted.current.has(key)) return;
    attempted.current.add(key);
    run()
      .then((done) => !done && attempted.current.delete(key)) // nothing happened yet: retry on the next update
      .catch((err) => {
        attempted.current.delete(key);
        console.error(err);
      });
  };
  useEffect(() => {
    if (store && canStart(lobby)) attemptOnce(`start:${lobbyRev(lobby)}`, () => store.tryStart(todayKey()));
  }, [store, lobby]);
  useEffect(() => {
    if (store && canAdvance(active)) {
      attemptOnce(`next:${active.id}:${active.versus.index}`, () => store.tryAdvance(active.id, active.versus.index));
    }
  }, [store, active]);

  const versusActions = {
    onReady: (ready) => store.setReady(me, ready, lobbyRev(lobby)).catch(fail),
    onOption: (key, value) => store.setOption(key, value).catch(fail),
    onToggleGame: (gameId, include) => store.toggleGame(gameId, include).catch(fail),
    onPick: (gameId, pick) => store.pickWinner(active.id, gameId, me, pick).catch(fail),
    onNext: () => store.pressNext(active.id, me, active.versus.index).catch(fail),
    onChoose: (gameId) => store.chooseNext(active.id, me, gameId).catch(fail),
    onEnd: () => {
      if (confirm("End this Versus now? Games you haven't played won't count.")) {
        store.endVersus(active.id, versusTotal(active.versus)).catch(fail);
      }
    },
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
          <header className="topbar">
            <h1>Spousle</h1>
            <nav className="tabs">
              {TABS.map(([v, label]) => (
                <button key={v} className={view === v ? "active" : ""} onClick={() => changeView(v)}>
                  {label}
                </button>
              ))}
            </nav>
            <button className="link whoami" onClick={() => chooseMe(null)}>
              Playing as <PlayerTag id={me} /> · switch
            </button>
          </header>
          <main>
            {view === "versus" && (
              <Versus
                active={active}
                lastFinished={lastFinished}
                label={active && sessionLabel(active, sessions)}
                lobby={lobby}
                me={me}
                counts={counts}
                {...versusActions}
              />
            )}
            {view === "games" && <Games counts={counts} />}
            {view === "stats" && <Stats sessions={sessions} />}
            {view === "settings" && <Settings onSave={(p) => store.savePlayers(p)} />}
          </main>
        </>
      )}
    </PlayersContext.Provider>
  );
}
