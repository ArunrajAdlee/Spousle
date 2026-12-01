// Data storage. Same shapes in Firebase and demo (localStorage) mode:
//
//   settings/players = { p1: { name, emoji }, p2: {...} }
//   settings/lobby   = { options, rev, ready }                          // see versus.js
//   sessions/{id}    = {
//     date: "2026-11-30", startedAt: 1764500000000,
//     results: { connections: { picks: { p1: "p2", p2: "p2" } }, ... },
//     versus: { mode, order, pool, total, index, nextAt, stakes },     // see versus.js
//   }
//
// Taps are plain writes (Firebase shows them instantly and syncs in the
// background). Only tryStart / tryAdvance / chooseNext use transactions.
import { FIREBASE_CONFIG } from "./config";
import { advance, applyChoice, buildVersus, canAdvance, canStart, lobbyRev } from "./versus";

export function createStore() {
  return FIREBASE_CONFIG ? firebaseStore(FIREBASE_CONFIG) : Promise.resolve(localStore());
}

const newSession = (date, options) => ({ date, startedAt: Date.now(), results: {}, versus: buildVersus(options) });

// ─── Firebase ─────────────────────────────────────────────────────────────
async function firebaseStore(cfg) {
  // Loaded on demand so demo mode doesn't download Firebase.
  const [{ initializeApp }, fs] = await Promise.all([import("firebase/app"), import("firebase/firestore")]);
  const db = fs.getFirestore(initializeApp(cfg));
  const sessions = fs.collection(db, "sessions");
  const playersDoc = fs.doc(db, "settings", "players");
  const lobbyDoc = fs.doc(db, "settings", "lobby");
  const watchDoc = (ref, cb, onError) => fs.onSnapshot(ref, (snap) => cb(snap.data() ?? {}), onError);
  const mergeLobby = (data) => fs.setDoc(lobbyDoc, data, { merge: true });
  // Changing a setting bumps rev, which un-readies everyone.
  const setOptionField = (key, value) => mergeLobby({ options: { [key]: value }, rev: fs.increment(1) });

  return {
    mode: "firebase",
    subscribePlayers: (cb, onError) => watchDoc(playersDoc, cb, onError),
    subscribeLobby: (cb, onError) => watchDoc(lobbyDoc, cb, onError),
    savePlayers: (players) => fs.setDoc(playersDoc, players, { merge: true }),

    subscribeAll(cb, onError) {
      return fs.onSnapshot(
        sessions,
        (snap) => {
          const out = {};
          snap.forEach((d) => (out[d.id] = d.data()));
          cb(out);
        },
        onError
      );
    },

    // ── Lobby (plain writes) ──
    setOption: setOptionField,
    // arrayUnion/arrayRemove apply on the server, so two simultaneous toggles both stick.
    toggleGame: (gameId, include) =>
      setOptionField("exclude", include ? fs.arrayRemove(gameId) : fs.arrayUnion(gameId)),
    setReady: (playerId, ready, rev) => mergeLobby({ ready: { [playerId]: ready ? rev : fs.deleteField() } }),

    // ── Starting (transaction; safe to call from both phones) ──
    // Resolves true if this call started the match. Waits for this device's own
    // taps to reach the server first, since the transaction reads server data.
    async tryStart(date) {
      await fs.waitForPendingWrites(db);
      return fs.runTransaction(db, async (tx) => {
        const lobby = (await tx.get(lobbyDoc)).data() ?? {};
        if (!canStart(lobby)) return false;
        tx.set(fs.doc(sessions), newSession(date, lobby.options));
        tx.update(lobbyDoc, { rev: lobbyRev(lobby) + 1 });
        return true;
      });
    },

    // ── In a match (plain writes) ──
    pickWinner: (sessionId, gameId, playerId, pick) =>
      fs.updateDoc(fs.doc(sessions, sessionId), new fs.FieldPath("results", gameId, "picks", playerId), pick ?? fs.deleteField()),
    pressNext: (sessionId, playerId, index) =>
      fs.updateDoc(fs.doc(sessions, sessionId), new fs.FieldPath("versus", "nextAt", playerId), index),
    endVersus: (sessionId, total) => fs.updateDoc(fs.doc(sessions, sessionId), { "versus.index": total }),

    // ── Advancing / choosing (transactions) ──
    // Resolves true if this call advanced, or the game had already moved on.
    async tryAdvance(sessionId, index) {
      await fs.waitForPendingWrites(db);
      const ref = fs.doc(sessions, sessionId);
      return fs.runTransaction(db, async (tx) => {
        const s = (await tx.get(ref)).data();
        if (s?.versus?.index !== index) return true; // the other phone already advanced
        if (!canAdvance(s)) return false;
        tx.update(ref, { versus: advance(s) });
        return true;
      });
    },
    chooseNext(sessionId, playerId, gameId) {
      const ref = fs.doc(sessions, sessionId);
      return fs.runTransaction(db, async (tx) => {
        const s = (await tx.get(ref)).data();
        tx.update(ref, { versus: applyChoice(s, playerId, gameId) });
      });
    },
  };
}

// ─── Demo mode (localStorage) ─────────────────────────────────────────────
// A tiny synced key: the storage event lets two tabs act like two devices.
function localKey(key) {
  const listeners = new Set();
  const read = () => JSON.parse(localStorage.getItem(key) || "{}");
  return {
    read,
    write(value) {
      localStorage.setItem(key, JSON.stringify(value));
      listeners.forEach((cb) => cb(value));
    },
    update(fn) {
      const value = read();
      fn(value);
      this.write(value);
    },
    subscribe(cb) {
      const onStorage = (e) => e.key === key && cb(read());
      window.addEventListener("storage", onStorage);
      listeners.add(cb);
      cb(read());
      return () => {
        listeners.delete(cb);
        window.removeEventListener("storage", onStorage);
      };
    },
  };
}

function localStore() {
  const sessions = localKey("spousle-sessions");
  const players = localKey("spousle-players");
  const lobby = localKey("spousle-lobby");
  const updateSession = (id, fn) => sessions.update((data) => fn(data[id]));
  const updateOptions = (fn) =>
    lobby.update((l) => {
      fn((l.options ??= {}));
      l.rev = lobbyRev(l) + 1;
    });

  return {
    mode: "local",
    subscribePlayers: (cb) => players.subscribe(cb),
    subscribeLobby: (cb) => lobby.subscribe(cb),
    subscribeAll: (cb) => sessions.subscribe(cb),
    async savePlayers(p) {
      players.write({ ...players.read(), ...p });
    },

    async setOption(key, value) {
      updateOptions((o) => (o[key] = value));
    },
    async toggleGame(gameId, include) {
      updateOptions((o) => {
        const ex = new Set(o.exclude ?? []);
        if (include) ex.delete(gameId);
        else ex.add(gameId);
        o.exclude = [...ex];
      });
    },
    async setReady(playerId, ready, rev) {
      lobby.update((l) => {
        l.ready ??= {};
        if (ready) l.ready[playerId] = rev;
        else delete l.ready[playerId];
      });
    },
    async tryStart(date) {
      const l = lobby.read();
      if (!canStart(l)) return false;
      sessions.update((data) => (data[crypto.randomUUID()] = newSession(date, l.options)));
      lobby.update((x) => (x.rev = lobbyRev(l) + 1));
      return true;
    },

    async pickWinner(sessionId, gameId, playerId, pick) {
      updateSession(sessionId, (s) => {
        const picks = (((s.results ??= {})[gameId] ??= {}).picks ??= {});
        if (pick == null) delete picks[playerId];
        else picks[playerId] = pick;
      });
    },
    async pressNext(sessionId, playerId, index) {
      updateSession(sessionId, (s) => ((s.versus.nextAt ??= {})[playerId] = index));
    },
    async endVersus(sessionId, total) {
      updateSession(sessionId, (s) => (s.versus.index = total));
    },
    async tryAdvance(sessionId, index) {
      const s = sessions.read()[sessionId];
      if (s.versus.index !== index) return true;
      if (!canAdvance(s)) return false;
      updateSession(sessionId, (x) => (x.versus = advance(x)));
      return true;
    },
    async chooseNext(sessionId, playerId, gameId) {
      updateSession(sessionId, (s) => (s.versus = applyChoice(s, playerId, gameId)));
    },
  };
}
